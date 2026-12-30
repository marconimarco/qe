import React, { useState, useRef, useEffect } from 'react';
import DataHandlingNotice from '../DataHandlingNotice';
import { UPLOAD_LIMIT_HINT_I18N } from '../../lib/dataHandlingStrings';
import { pick10 } from '../../lib/cyberHubSubpageI18n';
import { motion } from 'motion/react';
import {
  Lock,
  Upload,
  Download,
  Key,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Copy,
  Check,
  RefreshCcw,
  ArrowRight,
  Unlock,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  KeyRound,
  Image as ImageIcon,
  FileCheck2,
} from 'lucide-react';
import { useTranslation } from '../../lib/TranslationContext';
import {
  clientEncryptVault,
  clientDecryptVaultResult,
  packVaultPayload,
  DecryptedVaultResult,
  PqcCryptoMode,
  resolvePqcSchemeLabel,
} from '../../lib/pqc/clientPqcFallback';
import { zeroizeBuffer } from '../../lib/pqc/zeroTraceMemory';
import {
  evaluatePasswordStrength,
  isPasswordProtectedVaultPayload,
} from '../../lib/pqc/passwordKdf';
import { getPqcKdfPack } from '../../lib/pqc/pqcKdfTranslations';
import { getPwaUi } from '../../lib/pwa/pwaTranslations';
import PqcGuidedWizard, { WizardChoiceStep, WizardSummaryRow } from './PqcGuidedWizard';
import { getPqcWizardUi } from '../../lib/pqc/pqcWizardTranslations';

type LockerContentChoice = 'text' | 'file' | 'both';
type LockerPwChoice = 'yes' | 'no';
type LockerDecryptSource = 'last' | 'file' | 'paste';
type LockerDecryptPwChoice = 'yes' | 'no' | 'unsure';

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function QuantumLocker({ onBack }: { onBack?: (forceHome?: boolean) => void }) {
  const { t, language } = useTranslation();
  const kdfUi = getPqcKdfPack(language);
  const wizardUi = getPqcWizardUi(language);
  const [activeMode, setActiveMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  // Guided wizard state
  const [wizStepIndex, setWizStepIndex] = useState<number>(0);
  const [wizContent, setWizContent] = useState<LockerContentChoice>('text');
  const [wizEncPw, setWizEncPw] = useState<LockerPwChoice>('yes');
  const [wizDecSource, setWizDecSource] = useState<LockerDecryptSource>('file');
  const [wizDecPw, setWizDecPw] = useState<LockerDecryptPwChoice>('unsure');
  const [wizAppliedMsg, setWizAppliedMsg] = useState<string | null>(null);

  // Encryption state
  const [cryptoMode, setCryptoMode] = useState<PqcCryptoMode>('hybrid_x25519_mlkem768');
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFilePreviewUrl, setSelectedFilePreviewUrl] = useState<string | null>(null);
  const [encryptPassword, setEncryptPassword] = useState('');
  const [showEncryptPassword, setShowEncryptPassword] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<{
    encryptedPayload: string;
    encapsulatedKey: string;
    unlockKey: string;
    algorithm: string;
    cryptoMode?: PqcCryptoMode;
    scheme?: string;
    hasPasswordKdf?: boolean;
  } | null>(null);

  // Decryption state
  const [decryptPayload, setDecryptPayload] = useState('');
  const [decryptEncKey, setDecryptEncKey] = useState('');
  const [decryptSecretKey, setDecryptSecretKey] = useState('');
  const [decryptPassword, setDecryptPassword] = useState('');
  const [showDecryptPassword, setShowDecryptPassword] = useState(false);
  const [decryptedResult, setDecryptedResult] = useState<DecryptedVaultResult | null>(null);
  const [decryptedObjectUrl, setDecryptedObjectUrl] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptError, setDecryptError] = useState<string | null>(null);

  const selectedPreviewUrlRef = useRef<string | null>(null);
  const decryptedUrlRef = useRef<string | null>(null);
  const decryptedBytesRef = useRef<Uint8Array | null>(null);

  const revokeSelectedPreview = () => {
    if (selectedPreviewUrlRef.current) {
      URL.revokeObjectURL(selectedPreviewUrlRef.current);
      selectedPreviewUrlRef.current = null;
    }
    setSelectedFilePreviewUrl(null);
  };

  const clearDecryptedArtifacts = () => {
    if (decryptedUrlRef.current) {
      URL.revokeObjectURL(decryptedUrlRef.current);
      decryptedUrlRef.current = null;
    }
    if (decryptedBytesRef.current) {
      zeroizeBuffer(decryptedBytesRef.current);
      decryptedBytesRef.current = null;
    }
    setDecryptedObjectUrl(null);
    setDecryptedResult(null);
  };

  useEffect(() => {
    return () => {
      if (selectedPreviewUrlRef.current) {
        URL.revokeObjectURL(selectedPreviewUrlRef.current);
        selectedPreviewUrlRef.current = null;
      }
      if (decryptedUrlRef.current) {
        URL.revokeObjectURL(decryptedUrlRef.current);
        decryptedUrlRef.current = null;
      }
      if (decryptedBytesRef.current) {
        zeroizeBuffer(decryptedBytesRef.current);
        decryptedBytesRef.current = null;
      }
    };
  }, []);

  // Copy status indicators
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [copiedEncKey, setCopiedEncKey] = useState(false);
  const [copiedUnlockKey, setCopiedUnlockKey] = useState(false);
  const [copiedDecrypted, setCopiedDecrypted] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const decryptFileInputRef = useRef<HTMLInputElement>(null);

  const pwStrength = evaluatePasswordStrength(encryptPassword);
  const payloadRequiresPassword = isPasswordProtectedVaultPayload(decryptPayload);

  const strengthColor =
    pwStrength === 'very_strong'
      ? 'text-emerald-400'
      : pwStrength === 'strong'
      ? 'text-cyan-400'
      : pwStrength === 'medium'
      ? 'text-amber-300'
      : 'text-red-400';

  const strengthLabelText =
    pwStrength === 'very_strong'
      ? kdfUi.strengthVeryStrong
      : pwStrength === 'strong'
      ? kdfUi.strengthStrong
      : pwStrength === 'medium'
      ? kdfUi.strengthMedium
      : kdfUi.strengthWeak;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];

      if (activeMode === 'encrypt') {
        revokeSelectedPreview();
        setSelectedFile(file);
        if (file.type.startsWith('image/')) {
          const previewUrl = URL.createObjectURL(file);
          selectedPreviewUrlRef.current = previewUrl;
          setSelectedFilePreviewUrl(previewUrl);
        }
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const content = (ev.target?.result as string) || '';
          clearDecryptedArtifacts();
          setDecryptError(null);
          setDecryptPayload(content.trim());
        };
        reader.readAsText(file);
      }
    }
  };

  const handleModeSwitch = (mode: 'encrypt' | 'decrypt') => {
    setActiveMode(mode);
    setDecryptError(null);
    clearDecryptedArtifacts();
    setWizStepIndex(0);
    if (mode === 'decrypt' && result) {
      setWizDecSource('last');
    }
  };

  const clearAll = () => {
    if (activeMode === 'encrypt') {
      setInputText('');
      setSelectedFile(null);
      revokeSelectedPreview();
      setEncryptPassword('');
      setResult(null);
      setDecryptError(null);
    } else {
      setDecryptPayload('');
      setDecryptEncKey('');
      setDecryptSecretKey('');
      setDecryptPassword('');
      clearDecryptedArtifacts();
      setDecryptError(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (decryptFileInputRef.current) decryptFileInputRef.current.value = '';
  };

  const handleEncrypt = async () => {
    if (!inputText.trim() && !selectedFile) {
      setDecryptError(t('locker_original_text_placeholder') || 'Enter text or select a file to encrypt.');
      return;
    }

    setIsProcessing(true);
    setResult(null);
    clearDecryptedArtifacts();
    setDecryptError(null);

    let fileBytes: Uint8Array | null = null;
    let payloadBytes: Uint8Array | null = null;

    try {
      // 100% Zero-Knowledge & Offline: files, associated text, and passwords stay exclusively
      // in browser RAM and are locked locally with ML-KEM-768 or Hybrid (X25519 + ML-KEM-768).
      fileBytes = selectedFile ? new Uint8Array(await selectedFile.arrayBuffer()) : null;
      payloadBytes = packVaultPayload({
        text: inputText,
        fileBytes,
        fileName: selectedFile?.name,
        mimeType: selectedFile?.type,
        cryptoMode,
      });
      const localRes = await clientEncryptVault(payloadBytes, encryptPassword || undefined, cryptoMode);
      setResult(localRes);
    } catch (error: any) {
      console.error('Encryption failed:', error);
      const errorMsg = error?.message || t('locker_error_server') || 'Encryption error';
      setDecryptError(`Error: ${errorMsg}`);
    } finally {
      if (fileBytes) zeroizeBuffer(fileBytes);
      if (payloadBytes) zeroizeBuffer(payloadBytes);
      setIsProcessing(false);
    }
  };

  const executeDecryption = async (
    payload: string,
    encKey: string,
    secKey: string,
    pw?: string
  ) => {
    const cleanPayload = (payload || '').trim();
    const cleanEnc = (encKey || '').trim();
    const cleanSec = (secKey || '').trim();
    const effectivePw = pw !== undefined ? pw : decryptPassword;

    if (!cleanPayload || !cleanEnc || !cleanSec) {
      setDecryptError(t('locker_err_all_fields'));
      return;
    }

    const needsPassword = isPasswordProtectedVaultPayload(cleanPayload);
    if (needsPassword && !effectivePw) {
      setDecryptError(kdfUi.lockerPasswordMissingErr);
      return;
    }

    setIsDecrypting(true);
    clearDecryptedArtifacts();
    setDecryptError(null);

    try {
      // 100% Zero-Knowledge & Offline: private unlockKey, password, and decrypted bytes stay in browser RAM.
      const localDecrypted = await clientDecryptVaultResult({
        encryptedPayload: cleanPayload,
        encapsulatedKey: cleanEnc,
        unlockKey: cleanSec,
        password: effectivePw || undefined,
      });

      decryptedBytesRef.current = localDecrypted.rawBytes;
      if (localDecrypted.kind === 'file') {
        const blob = new Blob([toArrayBuffer(localDecrypted.rawBytes)], {
          type: localDecrypted.mimeType || 'application/octet-stream',
        });
        const objectUrl = URL.createObjectURL(blob);
        decryptedUrlRef.current = objectUrl;
        setDecryptedObjectUrl(objectUrl);
      }

      setDecryptedResult(localDecrypted);
    } catch (error: any) {
      console.error('Decryption failed:', error);
      const errorMsg = error?.message || t('locker_error_decryption') || 'Decryption failed';
      setDecryptError(errorMsg);
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleDecrypt = () => {
    executeDecryption(decryptPayload, decryptEncKey, decryptSecretKey, decryptPassword);
  };

  const handleInstantDecrypt = () => {
    if (!result) return;
    clearDecryptedArtifacts();
    setDecryptPayload(result.encryptedPayload);
    setDecryptEncKey(result.encapsulatedKey);
    setDecryptSecretKey(result.unlockKey);
    setDecryptPassword('');
    setDecryptError(null);
    setWizDecSource('last');
    setActiveMode('decrypt');
    setWizStepIndex(3); // jump straight to password/confirm step inside wizard
  };

  const handleLoadLastEncrypted = () => {
    if (!result) return;
    clearDecryptedArtifacts();
    setDecryptPayload(result.encryptedPayload);
    setDecryptEncKey(result.encapsulatedKey);
    setDecryptSecretKey(result.unlockKey);
    setDecryptPassword('');
    setDecryptError(null);
  };

  const copyText = (text: string, type: 'payload' | 'encKey' | 'unlockKey' | 'decrypted') => {
    navigator.clipboard.writeText(text);
    if (type === 'payload') {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2000);
    } else if (type === 'encKey') {
      setCopiedEncKey(true);
      setTimeout(() => setCopiedEncKey(false), 2000);
    } else if (type === 'unlockKey') {
      setCopiedUnlockKey(true);
      setTimeout(() => setCopiedUnlockKey(false), 2000);
    } else if (type === 'decrypted') {
      setCopiedDecrypted(true);
      setTimeout(() => setCopiedDecrypted(false), 2000);
    }
  };

  const downloadEncrypted = () => {
    if (!result) return;
    const blob = new Blob([result.encryptedPayload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum_locked_${selectedFile?.name ? selectedFile.name + '.vault' : 'message.vault'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const encryptTextFieldNode = (
    <div className="space-y-2">
      <label className="text-[11px] font-mono text-gray-400 uppercase tracking-widest font-bold flex items-center justify-between">
        <span>{t('locker_original_text')}</span>
        <span className="text-[10px] text-gray-500 font-normal">
          {inputText.length} {t('locker_chars')}
        </span>
      </label>
      <textarea
        id="pqc-encrypt-input-text"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder={
          t('locker_original_text_placeholder') ||
          'Write here confidential text, keys or data to encrypt with ML-KEM-768...'
        }
        className="w-full h-32 bg-black/60 border border-white/10 rounded-2xl p-4 text-sm text-gray-100 placeholder:text-gray-600 focus:ring-2 focus:ring-quantum-primary/40 focus:border-quantum-primary/40 transition-all resize-none shadow-inner font-sans leading-relaxed outline-none"
      />
    </div>
  );

  const encryptFileFieldNode = (
    <div>
      <label className="text-[11px] font-mono text-gray-400 uppercase tracking-widest font-bold block mb-2">
        {t('locker_or_upload_file') || 'Or select a file'}
      </label>
      <div
        id="pqc-file-upload-box"
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center transition-all cursor-pointer group ${
          selectedFile
            ? 'border-quantum-primary/50 bg-quantum-primary/10'
            : 'border-white/10 hover:border-quantum-primary/40 hover:bg-white/5'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        {selectedFile && selectedFilePreviewUrl ? (
          <img
            src={selectedFilePreviewUrl}
            alt={selectedFile.name}
            className="max-h-24 w-auto rounded-xl object-contain border border-quantum-primary/40 shadow-md mb-2"
          />
        ) : (
          <Upload
            className={`w-6 h-6 mb-1.5 transition-transform group-hover:-translate-y-1 ${
              selectedFile ? 'text-quantum-primary' : 'text-gray-500'
            }`}
          />
        )}
        <p className="text-xs font-mono text-gray-300 font-bold uppercase tracking-wider text-center break-all">
          {selectedFile ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})` : t('locker_browse_files') || 'Browse File'}
        </p>
        {selectedFile ? (
          <div className="mt-2 flex flex-col items-center gap-1.5">
            <span className="text-[11px] text-emerald-300 font-sans text-center">
              {kdfUi.lockerAssociatedTextHint}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFile(null);
                revokeSelectedPreview();
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="text-[10px] text-red-400 hover:text-red-300 underline font-mono cursor-pointer"
            >
              {t('locker_remove_file')}
            </button>
          </div>
        ) : (
          <p className="text-[11px] text-amber-300/90 mt-1 font-mono text-center">
            {pick10(UPLOAD_LIMIT_HINT_I18N.locker, language)}
          </p>
        )}
      </div>
    </div>
  );

  const encryptPasswordFieldNode = (
    <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/25 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-mono text-emerald-300 uppercase tracking-wider font-bold flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5" />
          {kdfUi.lockerPasswordLabel}
        </label>
        <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono font-bold text-emerald-300">
          {kdfUi.lockerPasswordOptionalBadge}
        </span>
      </div>

      <div className="relative flex items-center">
        <input
          id="pqc-encrypt-password-input"
          type={showEncryptPassword ? 'text' : 'password'}
          value={encryptPassword}
          onChange={(e) => setEncryptPassword(e.target.value)}
          placeholder={kdfUi.lockerPasswordPlaceholder}
          className="w-full bg-black/60 border border-white/15 rounded-xl pl-3.5 pr-20 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400/40 outline-none"
        />
        <button
          type="button"
          onClick={() => setShowEncryptPassword((v) => !v)}
          className="absolute right-2.5 text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          {showEncryptPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showEncryptPassword ? kdfUi.hidePassword : kdfUi.showPassword}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
        <span className="text-gray-400">{kdfUi.kdfBadge}</span>
        {encryptPassword && (
          <span className={`font-bold ${strengthColor}`}>
            {kdfUi.strengthLabel}: {strengthLabelText}
          </span>
        )}
      </div>
      <p className="text-[11px] text-gray-400 font-sans leading-relaxed">{kdfUi.lockerPasswordHint}</p>
    </div>
  );

  const decryptSourceFieldNode = (() => {
    const effectiveSource = wizDecSource === 'last' && !result ? 'file' : wizDecSource;
    if (effectiveSource === 'last' && result) {
      return (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-sans text-emerald-200">
            Payload, chiave incapsulata e chiave di sblocco dell’ultima cifratura pronti in RAM.
          </div>
          <button
            id="pqc-load-last-btn"
            type="button"
            onClick={handleLoadLastEncrypted}
            className="px-3.5 py-2 bg-quantum-primary/20 hover:bg-quantum-primary/30 border border-quantum-primary/40 rounded-lg text-quantum-primary text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('locker_paste_last')}</span>
          </button>
        </div>
      );
    }
    if (effectiveSource === 'file') {
      return (
        <div className="space-y-3">
          <input
            type="file"
            ref={decryptFileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".vault,.txt"
          />
          <button
            type="button"
            onClick={() => decryptFileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-white/15 hover:border-quantum-primary/50 hover:bg-quantum-primary/[0.03] rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center gap-2"
          >
            <FileText className="w-7 h-7 text-cyan-400" />
            <span className="text-xs font-mono font-bold text-white uppercase">
              {t('locker_load_vault')}
            </span>
            <span className="text-[11px] font-mono text-amber-300/90">
              {pick10(UPLOAD_LIMIT_HINT_I18N.locker, language)}
            </span>
            {decryptPayload && (
              <span className="text-[11px] font-mono text-emerald-300">
                Payload caricato ({decryptPayload.length} caratteri)
              </span>
            )}
          </button>
        </div>
      );
    }
    return (
      <div className="space-y-2">
        <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold block">
          {t('locker_payload_label')}
        </label>
        <textarea
          id="pqc-decrypt-payload-input"
          value={decryptPayload}
          onChange={(e) => {
            clearDecryptedArtifacts();
            setDecryptError(null);
            setDecryptPayload(e.target.value);
          }}
          placeholder={
            t('locker_payload_placeholder') ||
            'Paste here the Base64 encrypted payload (or load a .vault file)...'
          }
          className="w-full h-28 bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-gray-200 placeholder:text-gray-600 focus:ring-2 focus:ring-quantum-primary/40 outline-none transition-all resize-none shadow-inner"
        />
      </div>
    );
  })();

  const decryptKeysStepNode = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">
            1. {t('locker_enc_key_label') || 'ML-KEM Encapsulated Key (Ciphertext HEX)'}
          </label>
          {decryptEncKey.trim().length > 0 && (
            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              {decryptEncKey.trim().length === 2240
                ? 'Rilevato: Ibrido X25519 + ML-KEM-768'
                : decryptEncKey.trim().length === 2176
                ? 'Rilevato: ML-KEM-768'
                : `${Math.floor(decryptEncKey.trim().length / 2)} B`}
            </span>
          )}
        </div>
        <input
          id="pqc-decrypt-enc-key-input"
          type="text"
          value={decryptEncKey}
          onChange={(e) => {
            clearDecryptedArtifacts();
            setDecryptError(null);
            setDecryptEncKey(e.target.value);
          }}
          placeholder={t('locker_enc_key_placeholder') || 'Paste the encapsulated key (HEX string)...'}
          className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-quantum-primary font-mono placeholder:text-gray-600 focus:ring-2 focus:ring-quantum-primary/40 outline-none transition-all shadow-inner"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold">
          2. {t('locker_unlock_key_label') || 'Unlock Key / Private Key (HEX)'}
        </label>
        <input
          id="pqc-decrypt-secret-key-input"
          type="text"
          value={decryptSecretKey}
          onChange={(e) => {
            clearDecryptedArtifacts();
            setDecryptError(null);
            setDecryptSecretKey(e.target.value);
          }}
          placeholder={t('locker_unlock_key_placeholder') || 'Paste the private unlock key (HEX)...'}
          className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-amber-300 font-mono placeholder:text-gray-600 focus:ring-2 focus:ring-quantum-primary/40 outline-none transition-all shadow-inner"
        />
      </div>
    </div>
  );

  const decryptPasswordFieldNode = (
    <div
      className={`space-y-1.5 p-4 rounded-xl border transition-all ${
        payloadRequiresPassword
          ? 'bg-emerald-950/25 border-emerald-400/45'
          : 'bg-black/40 border-white/10'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <label className="text-[10px] font-mono text-emerald-300 uppercase tracking-widest font-bold flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5" />
          {kdfUi.lockerDecryptPasswordLabel}
        </label>
        {payloadRequiresPassword && (
          <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/40 rounded text-[9px] font-mono font-bold text-emerald-300">
            {kdfUi.lockerDecryptPasswordRequired}
          </span>
        )}
      </div>
      <div className="relative flex items-center">
        <input
          id="pqc-decrypt-password-input"
          type={showDecryptPassword ? 'text' : 'password'}
          value={decryptPassword}
          onChange={(e) => {
            clearDecryptedArtifacts();
            setDecryptError(null);
            setDecryptPassword(e.target.value);
          }}
          placeholder={kdfUi.lockerDecryptPasswordPlaceholder}
          className="w-full bg-black/60 border border-white/10 rounded-xl pl-3.5 pr-20 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-inner"
        />
        <button
          type="button"
          onClick={() => setShowDecryptPassword((v) => !v)}
          className="absolute right-2.5 text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          {showDecryptPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showDecryptPassword ? kdfUi.hidePassword : kdfUi.showPassword}</span>
        </button>
      </div>
    </div>
  );

  const encryptActionAndResultsNode = (
    <div className="space-y-4">
      {decryptError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs font-mono text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{decryptError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
        <button
          id="pqc-lock-vault-btn"
          onClick={handleEncrypt}
          disabled={isProcessing || (!inputText.trim() && !selectedFile)}
          className="w-full py-4 px-4 bg-quantum-primary hover:bg-cyan-300 text-black font-black uppercase tracking-widest text-xs rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <RefreshCcw className="w-4 h-4 animate-spin" />
              <span>{t('locker_processing_lattice')}</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 fill-current" />
              <span>{t('locker_lock_vault_btn')}</span>
            </>
          )}
        </button>

        <div
          id="pqc-locker-security-notice"
          role="note"
          className="rounded-2xl border border-amber-400/35 bg-amber-950/25 p-3.5 flex items-start gap-2.5 text-left"
        >
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <p className="text-xs font-sans text-amber-100 leading-relaxed">
            {getPwaUi(language).lockerSecurityNoteBody}
          </p>
        </div>
      </div>

      {result && (
        <motion.div
          key="results-encrypt"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black/60 space-y-4 p-5 border border-quantum-primary/30 rounded-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="text-white font-display font-black uppercase tracking-wider text-xs sm:text-sm">
                {t('locker_encryption_result')}
              </h3>
            </div>
            <span className="px-3 py-1 bg-emerald-500/15 text-emerald-400 text-[10px] font-mono font-bold rounded-lg border border-emerald-500/30">
              {result.scheme || 'ML-KEM-768'}
              {result.hasPasswordKdf ? ' + PBKDF2-SHA512' : ''} · AES-256-GCM
            </span>
          </div>

          <button
            id="pqc-instant-decrypt-btn"
            onClick={handleInstantDecrypt}
            className="w-full py-3 bg-quantum-primary hover:bg-cyan-300 text-black font-black uppercase tracking-wider text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Unlock className="w-4 h-4" />
            <span>{t('locker_decrypt_now')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="space-y-2 p-4 bg-black/60 border border-white/10 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-bold">
                {t('locker_enc_payload_b64')}
              </span>
              <span className="text-[9px] font-mono text-quantum-primary">
                {result.encryptedPayload.length} {t('locker_bytes')}
              </span>
            </div>
            <div className="text-[11px] font-mono text-gray-300 break-all leading-relaxed max-h-24 overflow-y-auto pr-2">
              {result.encryptedPayload}
            </div>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                onClick={() => copyText(result.encryptedPayload, 'payload')}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPayload ? t('locker_payload_copied') : t('locker_copy_payload')}
              </button>
              <button
                onClick={downloadEncrypted}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-quantum-primary text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t('locker_download_vault')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2 p-3.5 bg-black/60 border border-white/10 rounded-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase font-bold">
                  {t('locker_enc_key_hex')}
                </span>
                <button
                  onClick={() => copyText(result.encapsulatedKey, 'encKey')}
                  className="text-[10px] text-quantum-primary hover:underline font-mono flex items-center gap-1 cursor-pointer"
                >
                  {copiedEncKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedEncKey ? t('locker_copied_short') : t('locker_copy_short')}
                </button>
              </div>
              <div className="text-[10px] font-mono text-quantum-primary break-all max-h-16 overflow-y-auto">
                {result.encapsulatedKey}
              </div>
            </div>

            <div className="space-y-2 p-3.5 bg-black/60 border border-amber-500/20 rounded-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-amber-300 uppercase font-bold flex items-center gap-1">
                  <Key className="w-3 h-3" />
                  {t('locker_unlock_sec_hex')}
                </span>
                <button
                  onClick={() => copyText(result.unlockKey, 'unlockKey')}
                  className="text-[10px] text-amber-300 hover:underline font-mono flex items-center gap-1 cursor-pointer"
                >
                  {copiedUnlockKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedUnlockKey ? t('locker_copied_short') : t('locker_copy_secret_key')}
                </button>
              </div>
              <div className="text-[10px] font-mono text-amber-200/90 break-all max-h-16 overflow-y-auto">
                {result.unlockKey}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  const decryptActionAndResultsNode = (
    <div className="space-y-4">
      {decryptError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <p className="text-[11px] font-mono text-red-300 leading-tight">{decryptError}</p>
        </div>
      )}

      <button
        id="pqc-unlock-vault-btn"
        onClick={handleDecrypt}
        disabled={
          isDecrypting ||
          !decryptPayload.trim() ||
          !decryptEncKey.trim() ||
          !decryptSecretKey.trim() ||
          (payloadRequiresPassword && !decryptPassword)
        }
        className="w-full py-4 bg-quantum-primary hover:bg-cyan-300 text-black font-black uppercase tracking-widest text-xs rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3 cursor-pointer"
      >
        {isDecrypting ? (
          <>
            <RefreshCcw className="w-4 h-4 animate-spin" />
            <span>{t('locker_decapsulating_lattice') || 'Decapsulating ML-KEM & Decrypting AES-GCM...'}</span>
          </>
        ) : (
          <>
            <Unlock className="w-4 h-4" />
            <span>{t('locker_unlock_vault_btn') || 'UNLOCK VAULT (DECRYPT NOW)'}</span>
          </>
        )}
      </button>

      {decryptedResult && (
        <motion.div
          key="results-decrypt"
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-emerald-950/30 border border-emerald-500/35 p-5 space-y-4 rounded-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-white font-display font-black uppercase tracking-wider text-xs sm:text-sm">
                {decryptedResult.kind === 'file'
                  ? kdfUi.lockerDecryptedFileLabel
                  : t('locker_decrypted_data') || 'Decrypted Plaintext Result'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {decryptedResult.scheme && (
                <span className="px-2.5 py-1 bg-quantum-primary/15 text-quantum-primary text-[10px] font-mono font-bold rounded-lg border border-quantum-primary/30">
                  QFV1: {decryptedResult.scheme}
                </span>
              )}
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold rounded-lg border border-emerald-500/40">
                {t('locker_integrity_100')}
              </span>
            </div>
          </div>

          {decryptedResult.kind === 'file' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-gray-300">
                <span className="flex items-center gap-1.5 font-bold text-emerald-300 break-all">
                  {decryptedResult.mimeType?.startsWith('image/') ? (
                    <ImageIcon className="w-4 h-4 shrink-0" />
                  ) : (
                    <FileCheck2 className="w-4 h-4 shrink-0" />
                  )}
                  {decryptedResult.fileName || 'decrypted_file'}
                </span>
                <span className="text-[10px] text-gray-400">
                  {formatFileSize(decryptedResult.fileSize ?? decryptedResult.rawBytes.byteLength)}
                </span>
              </div>
              {decryptedResult.mimeType?.startsWith('image/') && decryptedObjectUrl && (
                <div className="p-3 bg-black/70 border border-emerald-500/25 rounded-xl flex items-center justify-center">
                  <img
                    id="pqc-decrypted-image-preview"
                    src={decryptedObjectUrl}
                    alt={decryptedResult.fileName || 'Decrypted image'}
                    className="max-h-72 w-auto max-w-full rounded-lg object-contain"
                  />
                </div>
              )}
              {decryptedObjectUrl && (
                <a
                  id="pqc-download-original-file-btn"
                  href={decryptedObjectUrl}
                  download={decryptedResult.fileName || 'decrypted_file'}
                  className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {decryptedResult.mimeType?.startsWith('image/')
                      ? kdfUi.lockerDownloadOriginalImage
                      : kdfUi.lockerDownloadOriginalFile}
                  </span>
                </a>
              )}
              {decryptedResult.associatedText && (
                <div className="p-4 bg-black/70 border border-cyan-500/30 rounded-xl text-sm text-emerald-200 whitespace-pre-wrap">
                  {decryptedResult.associatedText}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-4 bg-black/70 border border-emerald-500/30 rounded-xl max-h-64 overflow-y-auto">
                <p className="text-sm text-emerald-200 leading-relaxed break-words whitespace-pre-wrap font-sans font-medium">
                  {decryptedResult.plaintext}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => copyText(decryptedResult.plaintext, 'decrypted')}
                  className="py-3 bg-white/10 hover:bg-white/15 text-white border border-white/10 text-xs font-bold uppercase rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedDecrypted ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copiedDecrypted ? t('locker_copied_short') : t('locker_copy_plaintext')}
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([decryptedResult.plaintext], {
                      type: 'text/plain;charset=utf-8',
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'decrypted_message.txt';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="py-3 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  {t('locker_download_txt')}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );

  const lockerWizardSteps: WizardChoiceStep[] = (() => {
    const actionStep: WizardChoiceStep = {
      id: 'action',
      stepLabel: wizardUi.lockerStepActionLabel,
      title: wizardUi.lockerStepActionTitle,
      selectedValue: activeMode,
      onSelect: (v) => {
        const next = v as 'encrypt' | 'decrypt';
        setActiveMode(next);
        setDecryptError(null);
        clearDecryptedArtifacts();
        if (next === 'decrypt' && result) {
          setWizDecSource('last');
          setDecryptPayload(result.encryptedPayload);
          setDecryptEncKey(result.encapsulatedKey);
          setDecryptSecretKey(result.unlockKey);
        }
      },
      options: [
        { id: 'encrypt', text: wizardUi.lockerActionEncrypt, recommended: true },
        { id: 'decrypt', text: wizardUi.lockerActionDecrypt },
      ],
    };

    if (activeMode === 'decrypt') {
      return [
        actionStep,
        {
          id: 'source',
          stepLabel: wizardUi.lockerStepSourceLabel,
          title: wizardUi.lockerStepSourceTitle,
          selectedValue: wizDecSource === 'last' && !result ? 'file' : wizDecSource,
          onSelect: (v) => {
            const src = v as LockerDecryptSource;
            setWizDecSource(src);
            if (src === 'last' && result) {
              handleLoadLastEncrypted();
            }
          },
          options: [
            { id: 'last', text: wizardUi.lockerSourceLast, disabled: !result, recommended: Boolean(result) },
            { id: 'file', text: wizardUi.lockerSourceFile, recommended: !result },
            { id: 'paste', text: wizardUi.lockerSourcePaste },
          ],
          renderBody: () => decryptSourceFieldNode,
          canProceed: decryptPayload.trim().length > 0,
        },
        {
          id: 'dec-keys',
          stepLabel: wizardUi.lockerStepHexKeysLabel,
          title: wizardUi.lockerStepHexKeysTitle,
          selectedValue: 'keys',
          onSelect: () => {},
          options: [],
          hideOptions: true,
          renderBody: () => decryptKeysStepNode,
          canProceed: decryptEncKey.trim().length > 0 && decryptSecretKey.trim().length > 0,
        },
        {
          id: 'dec-pw',
          stepLabel: wizardUi.lockerStepDecPwLabel,
          title: wizardUi.lockerStepDecPwTitle,
          selectedValue: wizDecPw,
          onSelect: (v) => setWizDecPw(v as LockerDecryptPwChoice),
          options: [
            { id: 'yes', text: wizardUi.lockerDecPwYes },
            { id: 'no', text: wizardUi.lockerDecPwNo },
            { id: 'unsure', text: wizardUi.lockerDecPwUnsure, recommended: true },
          ],
          renderBody: () =>
            wizDecPw === 'yes' || wizDecPw === 'unsure' || payloadRequiresPassword
              ? decryptPasswordFieldNode
              : null,
        },
      ];
    }

    return [
      actionStep,
      {
        id: 'content',
        stepLabel: wizardUi.lockerStepContentLabel,
        title: wizardUi.lockerStepContentTitle,
        selectedValue: wizContent,
        onSelect: (v) => setWizContent(v as LockerContentChoice),
        options: [
          { id: 'text', text: wizardUi.lockerContentText },
          { id: 'file', text: wizardUi.lockerContentFile },
          { id: 'both', text: wizardUi.lockerContentBoth },
        ],
        canProceed:
          wizContent === 'text'
            ? inputText.trim().length > 0
            : wizContent === 'file'
            ? Boolean(selectedFile)
            : inputText.trim().length > 0 || Boolean(selectedFile),
        renderBody: () => (
          <div className="space-y-4">
            {(wizContent === 'text' || wizContent === 'both') && encryptTextFieldNode}
            {(wizContent === 'file' || wizContent === 'both') && encryptFileFieldNode}
          </div>
        ),
      },
      {
        id: 'scheme',
        stepLabel: wizardUi.lockerStepSchemeLabel,
        title: wizardUi.lockerStepSchemeTitle,
        selectedValue: cryptoMode,
        onSelect: (v) => setCryptoMode(v as PqcCryptoMode),
        options: [
          { id: 'hybrid_x25519_mlkem768', text: wizardUi.lockerSchemeHybrid, recommended: true },
          { id: 'pqc_only', text: wizardUi.lockerSchemePqcOnly },
        ],
      },
      {
        id: 'enc-pw',
        stepLabel: wizardUi.lockerStepPasswordLabel,
        title: wizardUi.lockerStepPasswordTitle,
        selectedValue: wizEncPw,
        onSelect: (v) => {
          const choice = v as LockerPwChoice;
          setWizEncPw(choice);
          if (choice === 'no') setEncryptPassword('');
        },
        options: [
          { id: 'yes', text: wizardUi.lockerPwYes, recommended: true },
          { id: 'no', text: wizardUi.lockerPwNo },
        ],
        renderBody: () => (wizEncPw === 'yes' ? encryptPasswordFieldNode : null),
      },
    ];
  })();

  const lockerSummaryRows: WizardSummaryRow[] = (() => {
    if (activeMode === 'decrypt') {
      const effectiveSource = wizDecSource === 'last' && !result ? 'file' : wizDecSource;
      return [
        { label: wizardUi.lockerStepActionLabel, value: wizardUi.lockerActionDecrypt.title },
        {
          label: wizardUi.lockerStepSourceLabel,
          value:
            effectiveSource === 'last'
              ? wizardUi.lockerSourceLast.title
              : effectiveSource === 'file'
              ? wizardUi.lockerSourceFile.title
              : wizardUi.lockerSourcePaste.title,
        },
        {
          label: wizardUi.lockerStepDecPwLabel,
          value: payloadRequiresPassword
            ? kdfUi.lockerDecryptPasswordRequired
            : wizDecPw === 'yes'
            ? wizardUi.lockerDecPwYes.title
            : wizDecPw === 'no'
            ? wizardUi.lockerDecPwNo.title
            : wizardUi.lockerDecPwUnsure.title,
        },
      ];
    }

    return [
      { label: wizardUi.lockerStepActionLabel, value: wizardUi.lockerActionEncrypt.title },
      {
        label: wizardUi.lockerStepContentLabel,
        value:
          wizContent === 'text'
            ? wizardUi.lockerContentText.title
            : wizContent === 'file'
            ? wizardUi.lockerContentFile.title
            : wizardUi.lockerContentBoth.title,
      },
      {
        label: wizardUi.lockerStepSchemeLabel,
        value: resolvePqcSchemeLabel(cryptoMode),
      },
      {
        label: wizardUi.lockerStepPasswordLabel,
        value:
          wizEncPw === 'yes'
            ? `${wizardUi.lockerPwYes.title}${encryptPassword ? ' ✓' : ''}`
            : wizardUi.lockerPwNo.title,
      },
    ];
  })();

  const handleResetLockerWizard = () => {
    setActiveMode('encrypt');
    setWizContent('text');
    setCryptoMode('hybrid_x25519_mlkem768');
    setWizEncPw('yes');
    setWizDecSource(result ? 'last' : 'file');
    setWizDecPw('unsure');
    setWizAppliedMsg(null);
    setWizStepIndex(0);
    setDecryptError(null);
    clearDecryptedArtifacts();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 py-4 sm:py-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* Top Header & Mode Switcher */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-quantum-primary/10 border border-quantum-primary/30 flex items-center justify-center relative overflow-hidden shadow-[0_0_25px_rgba(0,242,255,0.15)]">
            <div className="absolute inset-0 bg-quantum-primary/10 animate-pulse" />
            <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-quantum-primary relative" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white uppercase tracking-tight leading-none flex items-center gap-3">
              PQC <span className="text-quantum-primary drop-shadow-[0_0_12px_rgba(0,242,255,0.5)]">LOCKER</span>
            </h2>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <p className="text-[10px] sm:text-xs text-gray-400 font-mono uppercase tracking-widest font-bold">
                {resolvePqcSchemeLabel(cryptoMode)} + {encryptPassword ? 'PBKDF2-SHA512 + ' : ''}AES-256-GCM · QFV1
              </p>
            </div>
            <p className="text-[11px] text-cyan-200/80 font-sans mt-1">
              Confidential Computing in RAM locale · Ideale per ricifratura archivi storici, Data Lake e backup a lunga conservazione.
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-2 p-1.5 bg-black/60 rounded-2xl border border-white/10 shadow-xl backdrop-blur-md w-full sm:w-auto">
          <button
            id="pqc-encrypt-mode-btn"
            onClick={() => handleModeSwitch('encrypt')}
            className={`flex-1 sm:flex-none px-5 sm:px-7 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeMode === 'encrypt'
                ? 'bg-quantum-primary text-black shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-100 font-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            {t('locker_encrypt_tab') || 'ENCRYPT VAULT'}
          </button>
          <button
            id="pqc-decrypt-mode-btn"
            onClick={() => handleModeSwitch('decrypt')}
            className={`flex-1 sm:flex-none px-5 sm:px-7 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeMode === 'decrypt'
                ? 'bg-quantum-primary text-black shadow-[0_0_20px_rgba(0,242,255,0.4)] scale-100 font-black'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Unlock className="w-3.5 h-3.5" />
            {t('locker_decrypt_tab') || 'DECRYPT GATE'}
          </button>
          <div className="hidden sm:block w-[1px] h-7 bg-white/10 mx-1" />
          <button
            id="pqc-reset-btn"
            onClick={clearAll}
            className="p-3 text-gray-400 hover:text-amber-400 transition-colors bg-white/5 rounded-xl border border-white/10 hover:border-amber-400/40 cursor-pointer"
            title={t('locker_reset_all') || 'Reset All'}
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <DataHandlingNotice noticeKey="locker" compact />

      {/* Guided Wizard containing ALL Encrypt & Decrypt inputs and results inside the steps */}
      <PqcGuidedWizard
        id="locker-guided-wizard"
        storageKey="qe_pqc_wizard_locker"
        title={wizardUi.lockerTitle}
        subtitle={wizardUi.lockerSubtitle}
        steps={lockerWizardSteps}
        summaryStepLabel={wizardUi.lockerStepSummaryLabel}
        summaryRows={lockerSummaryRows}
        summaryCustomBody={
          activeMode === 'decrypt' ? decryptActionAndResultsNode : encryptActionAndResultsNode
        }
        hideApplyButton
        applyButtonLabel={
          activeMode === 'decrypt' ? wizardUi.lockerApplyDecryptBtn : wizardUi.lockerApplyEncryptBtn
        }
        appliedMessage={wizAppliedMsg}
        ui={wizardUi}
        controlledIndex={wizStepIndex}
        onIndexChange={setWizStepIndex}
        onApply={() => {}}
        onReset={handleResetLockerWizard}
      />
    </div>
  );
}

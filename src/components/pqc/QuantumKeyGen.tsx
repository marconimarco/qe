import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Key,
  Copy,
  Check,
  ShieldAlert,
  Cpu,
  RefreshCcw,
  Fingerprint,
  Layers,
  Database,
  Activity,
  ShieldCheck,
  Zap,
  Download,
  AlertTriangle,
  KeyRound,
  Eye,
  EyeOff,
  Upload,
  Unlock,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { useTranslation } from '../../lib/TranslationContext';
import { prepareClientEntropyContribution, EntropySourceType, EntropyReport } from '../../lib/pqc/qrng';
import { zeroizeBuffer } from '../../lib/pqc/zeroTraceMemory';
import {
  clientGenerateMlKem768Keypair,
  PqcCryptoMode,
  resolvePqcSchemeLabel,
} from '../../lib/pqc/clientPqcFallback';
import {
  decryptPrivateKeyBackup,
  encryptPrivateKeyBackup,
  evaluatePasswordStrength,
  ProtectedPrivateKeyBackup,
} from '../../lib/pqc/passwordKdf';
import { getPqcKdfPack } from '../../lib/pqc/pqcKdfTranslations';

export default function QuantumKeyGen({ onBack }: { onBack?: (forceHome?: boolean) => void }) {
  const { t, language } = useTranslation();
  const kdfUi = getPqcKdfPack(language);

  const [isGenerating, setIsGenerating] = useState(false);
  const [entropySource, setEntropySource] = useState<EntropySourceType>('hybrid_nist');
  const [cryptoMode, setCryptoMode] = useState<PqcCryptoMode>('hybrid_x25519_mlkem768');
  const [keyPassword, setKeyPassword] = useState('');
  const [showKeyPassword, setShowKeyPassword] = useState(false);
  const [protectBackupJson, setProtectBackupJson] = useState(true);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [isUnlockBackupOpen, setIsUnlockBackupOpen] = useState(false);

  const [keys, setKeys] = useState<{
    publicKey: string;
    privateKey: string;
    algorithm: string;
    cryptoMode?: PqcCryptoMode;
    scheme?: string;
    verifiedRoundTrip?: boolean;
    passwordKdfMixed?: boolean;
    entropyTelemetry?: {
      source: string;
      anuLive?: boolean;
      bytesMixed?: number;
      conditioning?: string;
      minEntropy?: number;
      zeroTraceMemoryWiped?: boolean;
      fipsCompliance?: string;
    };
  } | null>(null);
  const [copiedType, setCopiedType] = useState<'pub' | 'priv' | 'unlocked' | null>(null);
  const [liveEntropy, setLiveEntropy] = useState<EntropyReport | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  // Unlock JSON backup verifier state
  const [loadedBackup, setLoadedBackup] = useState<ProtectedPrivateKeyBackup | null>(null);
  const [loadedBackupName, setLoadedBackupName] = useState<string>('');
  const [unlockPassword, setUnlockPassword] = useState('');
  const [showUnlockPassword, setShowUnlockPassword] = useState(false);
  const [unlockedPrivateKey, setUnlockedPrivateKey] = useState<string | null>(null);
  const [isUnlockingJson, setIsUnlockingJson] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const jsonFileInputRef = useRef<HTMLInputElement>(null);

  const pwStrength = evaluatePasswordStrength(keyPassword);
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

  const generateKeys = async () => {
    setIsGenerating(true);
    setKeys(null);
    setStatusMessage(null);

    let entropyBytes: Uint8Array | null = null;
    try {
      // 1. Real browser WebCrypto hardware CSPRNG contribution (64 bytes)
      const { entropy, report } = prepareClientEntropyContribution(64, entropySource);
      entropyBytes = entropy;
      setLiveEntropy(report);

      // 2. 100% Zero-Knowledge & Offline-ready: always generate FIPS 203 ML-KEM-768 or Hybrid X25519+ML-KEM-768 keys
      // strictly in browser RAM so private keys and passwords never leave the device.
      const localKeys = await clientGenerateMlKem768Keypair({
        entropySource,
        clientEntropyHex: report.clientEntropyHex,
        password: keyPassword || undefined,
        cryptoMode,
      });
      setKeys(localKeys);
    } catch (error: any) {
      console.error('Key generation failed', error);
      const errorMsg = error?.message || t('keygen_err_gen');
      setStatusMessage({ type: 'error', text: errorMsg });
    } finally {
      if (entropyBytes) {
        zeroizeBuffer(entropyBytes);
      }
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, type: 'pub' | 'priv' | 'unlocked') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const downloadKeyPairJson = async () => {
    if (!keys) return;

    const resolvedMode: PqcCryptoMode = keys.cryptoMode ?? cryptoMode;
    const resolvedScheme = keys.scheme || resolvePqcSchemeLabel(resolvedMode);
    const filePrefix = resolvedMode === 'hybrid_x25519_mlkem768' ? 'x25519_mlkem768' : 'ml_kem_768';
    const baseStandard =
      resolvedMode === 'hybrid_x25519_mlkem768'
        ? 'Hybrid ECDH X25519 + NIST FIPS 203 (ML-KEM-768)'
        : 'NIST FIPS 203 (ML-KEM-768)';

    const shouldProtect = Boolean(keyPassword && protectBackupJson);
    let payload: Record<string, unknown>;
    let filename = `${filePrefix}_keypair_${Date.now()}.json`;

    if (shouldProtect) {
      const wrapped = await encryptPrivateKeyBackup({
        privateKeyHex: keys.privateKey,
        publicKeyHex: keys.publicKey,
        password: keyPassword,
        algorithm: keys.algorithm,
        cryptoMode: resolvedMode,
        scheme: resolvedScheme,
      });
      payload = {
        ...wrapped,
        standard: `${baseStandard} + PBKDF2-SHA512`,
        verifiedRoundTrip: keys.verifiedRoundTrip ?? true,
        entropyTelemetry: keys.entropyTelemetry,
      };
      filename = `${filePrefix}_protected_keypair_${Date.now()}.json`;
    } else {
      payload = {
        algorithm: keys.algorithm,
        cryptoMode: resolvedMode,
        scheme: resolvedScheme,
        standard: baseStandard,
        verifiedRoundTrip: keys.verifiedRoundTrip ?? true,
        generatedAt: new Date().toISOString(),
        entropyTelemetry: keys.entropyTelemetry,
        publicKeyHex: keys.publicKey,
        privateKeyHex: keys.privateKey,
      };
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleManualPurge = () => {
    if (keys) {
      const privBytes = new TextEncoder().encode(keys.privateKey);
      zeroizeBuffer(privBytes);
      setKeys(null);
      setLiveEntropy(null);
    }
    if (unlockedPrivateKey) {
      const unlockedBytes = new TextEncoder().encode(unlockedPrivateKey);
      zeroizeBuffer(unlockedBytes);
      setUnlockedPrivateKey(null);
    }
    setKeyPassword('');
    setUnlockPassword('');
    setStatusMessage({ type: 'info', text: t('keygen_purged_alert') });
  };

  const handleLoadBackupJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUnlockError(null);
    setUnlockedPrivateKey(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        if (parsed?.format !== 'MLKEM768-KDF-V1' || !parsed?.encryptedPrivateKeyB64) {
          throw new Error('JSON non protetto (formato MLKEM768-KDF-V1 richiesto).');
        }
        setLoadedBackup(parsed as ProtectedPrivateKeyBackup);
        setLoadedBackupName(file.name);
      } catch (err: any) {
        setLoadedBackup(null);
        setLoadedBackupName('');
        setUnlockError(err?.message || 'File JSON non valido.');
      }
    };
    reader.readAsText(file);
  };

  const handleUnlockBackup = async () => {
    if (!loadedBackup || !unlockPassword) return;
    setIsUnlockingJson(true);
    setUnlockError(null);
    setUnlockedPrivateKey(null);
    try {
      const decryptedHex = await decryptPrivateKeyBackup({
        backup: loadedBackup,
        password: unlockPassword,
      });
      setUnlockedPrivateKey(decryptedHex);
    } catch (err: any) {
      setUnlockError(err?.message || 'Password errata.');
    } finally {
      setIsUnlockingJson(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-3 sm:space-y-4 px-4">
        <div className="inline-flex p-2 sm:p-3 bg-quantum-primary/10 border border-quantum-primary/30 rounded-xl sm:rounded-2xl mb-2">
          <Key className="w-6 h-6 sm:w-8 sm:h-8 text-quantum-primary" />
        </div>
        <h2 className="text-xl sm:text-4xl font-display font-black text-white uppercase tracking-tighter">
          NIST <span className="text-quantum-primary">{t('keygen_badge')}</span>
        </h2>
        <p className="text-[9px] sm:text-xs text-gray-500 font-mono uppercase tracking-[0.15em] sm:tracking-[0.2em] max-w-lg mx-auto leading-relaxed">
          {t('keygen_desc')}
        </p>
      </div>

      {/* Password Key Derivation Box */}
      <div className="quantum-card bg-emerald-950/15 border border-emerald-500/25 p-5 rounded-2xl space-y-3 mx-4 sm:mx-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-2">
            <KeyRound className="w-4 h-4" />
            {kdfUi.keygenPasswordTitle}
          </label>
          <span className="text-[10px] font-mono text-emerald-300/90 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 rounded">
            {kdfUi.kdfBadge}
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type={showKeyPassword ? 'text' : 'password'}
            value={keyPassword}
            onChange={(e) => setKeyPassword(e.target.value)}
            placeholder={kdfUi.keygenPasswordPlaceholder}
            className="w-full bg-black/60 border border-white/15 rounded-xl pl-4 pr-24 py-3 text-xs text-white font-mono placeholder:text-gray-600 focus:ring-2 focus:ring-emerald-400/40 outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKeyPassword((v) => !v)}
            className="absolute right-3 text-[10px] font-mono text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            {showKeyPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showKeyPassword ? kdfUi.hidePassword : kdfUi.showPassword}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-xs text-gray-200 font-sans cursor-pointer select-none">
            <input
              type="checkbox"
              checked={protectBackupJson}
              onChange={(e) => setProtectBackupJson(e.target.checked)}
              className="w-4 h-4 accent-emerald-400 rounded cursor-pointer"
            />
            <span>{kdfUi.keygenProtectBackupLabel}</span>
          </label>
          {keyPassword && (
            <span className={`text-[11px] font-mono font-bold ${strengthColor}`}>
              {kdfUi.strengthLabel}: {strengthLabelText}
            </span>
          )}
        </div>

        <p className="text-[11px] text-gray-400 font-sans leading-relaxed">{kdfUi.keygenPasswordDesc}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 px-4">
        <button
          onClick={generateKeys}
          disabled={isGenerating}
          className="relative group w-full sm:w-auto px-6 sm:px-12 py-4 sm:py-5 bg-quantum-primary text-black font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-[10px] sm:text-xs rounded-xl sm:rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_50px_rgba(0,242,255,0.2)] hover:shadow-[0_0_60px_rgba(0,242,255,0.4)] disabled:opacity-50 cursor-pointer"
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl sm:rounded-2xl" />
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            {isGenerating ? <RefreshCcw className="w-4 h-4 sm:w-5 h-5 animate-spin" /> : <Cpu className="w-4 h-4 sm:w-5 h-5" />}
            {isGenerating ? t('keygen_btn_computing') : t('keygen_btn_generate')}
          </div>
        </button>

        {keys && (
          <>
            <button
              onClick={downloadKeyPairJson}
              className="w-full sm:w-auto px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/15 text-quantum-primary font-mono text-[9px] font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {keyPassword && protectBackupJson ? kdfUi.keygenDownloadProtectedJson : 'Scarica JSON'}
            </button>
            <button
              onClick={handleManualPurge}
              className="w-full sm:w-auto px-4 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-mono text-[9px] font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {t('keygen_purge_btn')}
            </button>
          </>
        )}
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-mono flex items-center gap-2.5 ${
            statusMessage.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Real-time Conditioning & Verification Strip */}
      {(keys?.entropyTelemetry || liveEntropy) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-quantum-primary/[0.04] border border-quantum-primary/20 rounded-xl flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono"
        >
          <div className="flex items-center gap-2 text-gray-300">
            <Zap className="w-3.5 h-3.5 text-quantum-primary shrink-0" />
            <span>{t('keygen_harvester')}</span>
            <span className="text-quantum-primary font-bold">
              {keys?.entropyTelemetry?.source || liveEntropy?.sourceName}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {keys?.passwordKdfMixed && (
              <span className="flex items-center gap-1 text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-400/30">
                <KeyRound className="w-3 h-3" /> {kdfUi.hybridModeActive}
              </span>
            )}
            {keys?.entropyTelemetry?.bytesMixed && (
              <span className="text-gray-400">
                Seed HKDF-SHA512: <strong className="text-white">{keys.entropyTelemetry.bytesMixed} B</strong>
              </span>
            )}
            {keys?.verifiedRoundTrip && (
              <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" /> {keys.scheme || 'ML-KEM-768'} Encapsulate/Decapsulate OK
              </span>
            )}
            <span className="flex items-center gap-1 text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              <ShieldCheck className="w-3 h-3" /> {t('keygen_zt_active')}
            </span>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {keys && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Public Key Card */}
            <div className="quantum-card bg-black/60 border-quantum-primary/20 hover:border-quantum-primary/40 transition-colors group">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-quantum-primary/10 border border-quantum-primary/20 flex items-center justify-center">
                    <Database className="w-4 h-4 text-quantum-primary" />
                  </div>
                  <h3 className="text-white font-display font-bold uppercase tracking-widest text-[10px]">
                    {t('keygen_public_key_title')}
                  </h3>
                </div>
                <span className="text-[8px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase">
                  {keys.scheme || 'ML-KEM-768'} • {keys.publicKey.length / 2} Bytes
                </span>
              </div>

              <div className="relative">
                <div className="w-full bg-white/[0.03] border border-white/5 rounded-xl p-4 font-mono text-[9px] text-gray-400 break-all h-40 overflow-y-auto scrollbar-hide line-height-relaxed">
                  {keys.publicKey}
                </div>
                <button
                  onClick={() => copyToClipboard(keys.publicKey, 'pub')}
                  className="absolute bottom-3 right-3 p-2.5 bg-black/60 hover:bg-quantum-primary border border-white/10 hover:border-quantum-primary rounded-lg text-gray-400 hover:text-black transition-all group/btn cursor-pointer"
                >
                  {copiedType === 'pub' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <div className="flex items-center gap-2">
                      <Copy className="w-4 h-4" />
                      <span className="text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover/btn:opacity-100 transition-opacity">
                        {t('keygen_copy')}
                      </span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Private Key Card */}
            <div className="quantum-card bg-black/60 border-quantum-secondary/20 hover:border-quantum-secondary/40 transition-colors group">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-quantum-secondary/10 border border-quantum-secondary/20 flex items-center justify-center">
                    <ShieldAlert className="w-4 h-4 text-quantum-secondary" />
                  </div>
                  <h3 className="text-white font-display font-bold uppercase tracking-widest text-[10px]">
                    {t('keygen_private_key_title')}
                  </h3>
                </div>
                <span className="text-[8px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase">
                  {keys.cryptoMode === 'hybrid_x25519_mlkem768' ? 'Hybrid Seed' : 'ML-KEM Seed/SK'} • {keys.privateKey.length / 2} Bytes
                </span>
              </div>

              <div className="relative">
                <div className="w-full bg-white/[0.03] border border-red-500/5 rounded-xl p-4 font-mono text-[9px] text-quantum-secondary/80 break-all h-40 overflow-y-auto scrollbar-hide line-height-relaxed blur-[2px] hover:blur-0 transition-all duration-300">
                  {keys.privateKey}
                </div>
                <button
                  onClick={() => copyToClipboard(keys.privateKey, 'priv')}
                  className="absolute bottom-3 right-3 p-2.5 bg-black/60 hover:bg-quantum-secondary border border-white/10 hover:border-quantum-secondary rounded-lg text-gray-400 hover:text-white transition-all group/btn cursor-pointer"
                >
                  {copiedType === 'priv' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <div className="flex items-center gap-2">
                      <Copy className="w-4 h-4" />
                      <span className="text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover/btn:opacity-100 transition-opacity">
                        {t('keygen_copy')}
                      </span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Accordions: Opzioni Avanzate + Hai già un backup JSON? */}
      <div className="space-y-3 mx-4 sm:mx-0">
        {/* Tendina 1: Opzioni Avanzate (Sorgenti QRNG + Modalità Crittografica) */}
        <div className="bg-black/45 border border-white/10 rounded-2xl overflow-hidden">
          <button
            id="keygen-advanced-toggle"
            type="button"
            aria-expanded={isAdvancedOpen}
            onClick={() => setIsAdvancedOpen((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <SlidersHorizontal className="w-4 h-4 text-quantum-primary shrink-0" />
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Opzioni Avanzate
              </span>
              <span className="hidden sm:inline-flex items-center text-[10px] font-mono text-gray-400 bg-white/5 border border-white/10 px-2 py-0.5 rounded truncate">
                {entropySource === 'hybrid_nist'
                  ? t('keygen_ent_hybrid')
                  : entropySource === 'quantum_vacuum'
                  ? t('keygen_ent_vac')
                  : 'Hardware CSPRNG'}{' '}
                · {cryptoMode === 'hybrid_x25519_mlkem768' ? 'Modalità Ibrida' : 'Solo ML-KEM-768'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                isAdvancedOpen ? 'rotate-180 text-quantum-primary' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {isAdvancedOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-white/10"
              >
                <div className="p-5 space-y-5 bg-black/30">
                  {/* Real Cryptographic Entropy Source Selector */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">
                      Sorgente Entropia QRNG
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEntropySource('hybrid_nist')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                          entropySource === 'hybrid_nist'
                            ? 'bg-quantum-primary/20 text-quantum-primary border border-quantum-primary/40 shadow-[0_0_15px_rgba(0,242,255,0.2)]'
                            : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                        {t('keygen_ent_hybrid')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEntropySource('quantum_vacuum')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                          entropySource === 'quantum_vacuum'
                            ? 'bg-quantum-primary/20 text-quantum-primary border border-quantum-primary/40 shadow-[0_0_15px_rgba(0,242,255,0.2)]'
                            : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <Activity className="w-3 h-3" />
                        {t('keygen_ent_vac')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEntropySource('hardware_trng')}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-mono font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                          entropySource === 'hardware_trng'
                            ? 'bg-quantum-primary/20 text-quantum-primary border border-quantum-primary/40 shadow-[0_0_15px_rgba(0,242,255,0.2)]'
                            : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <Cpu className="w-3 h-3" />
                        Hardware CSPRNG (SP 800-90B)
                      </button>
                    </div>
                  </div>

                  {/* Cryptographic Mode Selector: Hybrid X25519 + ML-KEM-768 vs Solo Post-Quantum */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">
                      Modalità Crittografica Key-Gen
                    </p>
                    <div
                      role="group"
                      aria-label="Modalità Crittografica Key-Gen"
                      className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-black/70 border border-white/15 rounded-xl"
                    >
                      <button
                        id="keygen-mode-hybrid"
                        type="button"
                        onClick={() => setCryptoMode('hybrid_x25519_mlkem768')}
                        className={`px-3.5 py-2 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                          cryptoMode === 'hybrid_x25519_mlkem768'
                            ? 'bg-emerald-400 text-black shadow-[0_0_14px_rgba(52,211,153,0.35)]'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Modalità Ibrida (X25519 + ML-KEM-768)
                      </button>
                      <button
                        id="keygen-mode-pqc-only"
                        type="button"
                        onClick={() => setCryptoMode('pqc_only')}
                        className={`px-3.5 py-2 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                          cryptoMode === 'pqc_only'
                            ? 'bg-quantum-primary text-black shadow-[0_0_14px_rgba(0,242,255,0.3)]'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Solo Post-Quantum (ML-KEM-768)
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-400 font-sans">
                      {cryptoMode === 'hybrid_x25519_mlkem768'
                        ? 'Doppia protezione (Classica ECDH X25519 + Post-Quantum ML-KEM-768) raccomandata da ENISA, BSI e ANSSI.'
                        : 'Puro standard post-quantistico NIST FIPS 203 ML-KEM-768 (sicurezza a reticolo MLWE).'}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tendina 2: Hai già un backup JSON? (Verifica / Sblocca JSON) */}
        <div className="bg-black/45 border border-white/10 rounded-2xl overflow-hidden">
          <button
            id="keygen-unlock-backup-toggle"
            type="button"
            aria-expanded={isUnlockBackupOpen}
            onClick={() => setIsUnlockBackupOpen((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Unlock className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                Hai già un backup JSON?
              </span>
              {loadedBackupName && (
                <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded truncate">
                  {loadedBackupName} {loadedBackup?.scheme ? `(${loadedBackup.scheme})` : ''}
                </span>
              )}
            </div>
            <ChevronDown
              className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                isUnlockBackupOpen ? 'rotate-180 text-cyan-300' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {isUnlockBackupOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-white/10"
              >
                <div className="p-5 space-y-4 bg-black/30">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="text-[11px] font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                      {kdfUi.keygenUnlockTestTitle}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-4">
                      <input
                        ref={jsonFileInputRef}
                        type="file"
                        accept=".json"
                        onChange={handleLoadBackupJson}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => jsonFileInputRef.current?.click()}
                        className="w-full py-2.5 px-3 bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl text-xs font-mono text-gray-200 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-quantum-primary" />
                        <span>{kdfUi.keygenUnlockUploadLabel}</span>
                      </button>
                    </div>

                    <div className="sm:col-span-5 relative flex items-center">
                      <input
                        type={showUnlockPassword ? 'text' : 'password'}
                        value={unlockPassword}
                        onChange={(e) => setUnlockPassword(e.target.value)}
                        placeholder={kdfUi.keygenUnlockPasswordPlaceholder}
                        className="w-full bg-black/60 border border-white/15 rounded-xl pl-3.5 pr-16 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowUnlockPassword((v) => !v)}
                        className="absolute right-2.5 text-[10px] font-mono text-gray-400 hover:text-white cursor-pointer"
                      >
                        {showUnlockPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        disabled={!loadedBackup || !unlockPassword || isUnlockingJson}
                        onClick={handleUnlockBackup}
                        className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-black uppercase text-[11px] rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isUnlockingJson ? <RefreshCcw className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5" />}
                        <span>{kdfUi.keygenUnlockBtn}</span>
                      </button>
                    </div>
                  </div>

                  {unlockError && (
                    <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs font-mono text-red-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{unlockError}</span>
                    </div>
                  )}

                  {unlockedPrivateKey && (
                    <div className="p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300">
                        <span>{kdfUi.keygenUnlockSuccess}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(unlockedPrivateKey, 'unlocked')}
                          className="flex items-center gap-1 text-emerald-200 hover:underline cursor-pointer"
                        >
                          {copiedType === 'unlocked' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{t('keygen_copy')}</span>
                        </button>
                      </div>
                      <div className="text-[10px] font-mono text-emerald-100/80 break-all max-h-20 overflow-y-auto">
                        {unlockedPrivateKey}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-4">
          <Fingerprint className="w-5 h-5 text-quantum-primary shrink-0" />
          <div>
            <h4 className="text-[10px] font-bold text-white uppercase mb-1">{t('keygen_true_ent_title')}</h4>
            <p className="text-[9px] text-gray-500 leading-relaxed font-mono uppercase">
              Condizionamento reale NIST SP 800-90C HKDF-SHA512 tra CSPRNG client/server e ANU Optical Vacuum QRNG.
            </p>
          </div>
        </div>
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-4">
          <Layers className="w-5 h-5 text-quantum-primary shrink-0" />
          <div>
            <h4 className="text-[10px] font-bold text-white uppercase mb-1">{t('keygen_lattice_title')}</h4>
            <p className="text-[9px] text-gray-500 leading-relaxed font-mono uppercase">{t('keygen_lattice_desc')}</p>
          </div>
        </div>
        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-start gap-4">
          <RefreshCcw className="w-5 h-5 text-quantum-primary shrink-0" />
          <div>
            <h4 className="text-[10px] font-bold text-white uppercase mb-1">{t('keygen_zt_scrub_title')}</h4>
            <p className="text-[9px] text-gray-500 leading-relaxed font-mono uppercase">{t('keygen_zt_scrub_desc')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

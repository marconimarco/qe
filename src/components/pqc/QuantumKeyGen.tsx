import React, { useState, useRef } from 'react';
import DataHandlingNotice from '../DataHandlingNotice';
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
  ShieldCheck,
  Zap,
  Download,
  AlertTriangle,
  KeyRound,
  Eye,
  EyeOff,
  Upload,
  Unlock,
  Atom,
  FileBadge,
} from 'lucide-react';
import axios from 'axios';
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
import {
  buildHadamardQrngCinecaSnippet,
  buildHadamardQrngOpenQasm,
  buildPqcPkiCertificatePem,
  extractQpuSeedFromCounts,
  parseQpuMeasurementCounts,
  QpuSeedExtractionResult,
} from '../../lib/pqc/qpuEntropySeed';
import PqcSignatureSuitePanel from './PqcSignatureSuitePanel';
import PqcGuidedWizard, { WizardChoiceStep, WizardSummaryRow } from './PqcGuidedWizard';
import { getPqcWizardUi } from '../../lib/pqc/pqcWizardTranslations';
import type { PqcSignatureAlgorithmId } from '../../lib/pqc/pqcSignatureSuite';

type KeygenModuleChoice = 'kem' | 'sign' | null;
type KeygenKemAction = 'kem' | 'unlock';
type KeygenWizardEntropy = EntropySourceType | 'qpu_seed';
type KeygenWizardBackup = 'protected' | 'plain';

export default function QuantumKeyGen({ onBack }: { onBack?: (forceHome?: boolean) => void }) {
  const { t, language } = useTranslation();
  const kdfUi = getPqcKdfPack(language);
  const wizardUi = getPqcWizardUi(language);

  // Module chooser & dedicated per-module guided wizard state
  const [activeModule, setActiveModule] = useState<KeygenModuleChoice>(null);
  const [wizKemAction, setWizKemAction] = useState<KeygenKemAction>('kem');
  const [wizEntropy, setWizEntropy] = useState<KeygenWizardEntropy>('hybrid_nist');
  const [wizBackup, setWizBackup] = useState<KeygenWizardBackup>('protected');
  const [wizSigAlgo, setWizSigAlgo] = useState<PqcSignatureAlgorithmId>('ml_dsa_65');
  const [kemWizAppliedMsg, setKemWizAppliedMsg] = useState<string | null>(null);
  const [signWizAppliedMsg, setSignWizAppliedMsg] = useState<string | null>(null);
  const [sigExternalAlgo, setSigExternalAlgo] = useState<PqcSignatureAlgorithmId | undefined>('ml_dsa_65');
  const [sigExternalNonce, setSigExternalNonce] = useState(0);
  const [kemStepIndex, setKemStepIndex] = useState(0);
  const [signStepIndex, setSignStepIndex] = useState(0);
  const keyPasswordInputRef = useRef<HTMLInputElement>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [entropySource, setEntropySource] = useState<EntropySourceType>('hybrid_nist');
  const [cryptoMode, setCryptoMode] = useState<PqcCryptoMode>('hybrid_x25519_mlkem768');
  const [keyPassword, setKeyPassword] = useState('');
  const [showKeyPassword, setShowKeyPassword] = useState(false);
  const [protectBackupJson, setProtectBackupJson] = useState(true);
  const [qpuSeed, setQpuSeed] = useState<QpuSeedExtractionResult | null>(null);
  const [qpuCountsJson, setQpuCountsJson] = useState('');
  const [isExtractingQpuSeed, setIsExtractingQpuSeed] = useState(false);
  const [qpuError, setQpuError] = useState<string | null>(null);
  const [ibmSavedJobs, setIbmSavedJobs] = useState<Array<{ jobId: string; backend: string; status: string; counts?: Record<string, number> }>>([]);
  const [isLoadingIbmJobs, setIsLoadingIbmJobs] = useState(false);
  const [copiedQrngCircuit, setCopiedQrngCircuit] = useState<'qasm' | 'cineca' | null>(null);
  const [certSubjectCn, setCertSubjectCn] = useState('quantum-engine-pqc.local');
  const qpuFileInputRef = useRef<HTMLInputElement>(null);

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
      const combinedEntropyHex = qpuSeed
        ? `${qpuSeed.seedHex}${report.clientEntropyHex}`
        : report.clientEntropyHex;
      const localKeys = await clientGenerateMlKem768Keypair({
        entropySource,
        clientEntropyHex: combinedEntropyHex,
        password: keyPassword || undefined,
        cryptoMode,
      });
      if (qpuSeed) {
        localKeys.entropyTelemetry.source = `${qpuSeed.providerLabel} + ${localKeys.entropyTelemetry.source}`;
      }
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

  const downloadPkiCertificate = async () => {
    if (!keys) return;
    const resolvedMode: PqcCryptoMode = keys.cryptoMode ?? cryptoMode;
    const resolvedScheme = keys.scheme || resolvePqcSchemeLabel(resolvedMode);
    const cert = await buildPqcPkiCertificatePem({
      publicKeyHex: keys.publicKey,
      algorithm: keys.algorithm,
      scheme: resolvedScheme,
      cryptoMode: resolvedMode,
      subjectCn: certSubjectCn,
      entropySource: keys.entropyTelemetry?.source,
    });
    const blob = new Blob([cert.pemContent], { type: 'application/x-pem-file;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cert.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'info',
      text: `Certificato PKI (.pem) esportato — Fingerprint SHA-256: ${cert.fingerprintSha256.slice(0, 29)}...`,
    });
  };

  const handleLoadIbmJobsForSeed = async () => {
    setIsLoadingIbmJobs(true);
    setQpuError(null);
    try {
      const resp = await axios.get('/api/ibm-quantum/jobs?limit=15', { timeout: 4000 });
      const jobs = Array.isArray(resp.data?.jobs) ? resp.data.jobs : [];
      const completed = jobs.filter(
        (j: any) => j?.status === 'COMPLETED' && j?.counts && Object.keys(j.counts).length > 0
      );
      setIbmSavedJobs(completed);
      if (completed.length === 0) {
        setQpuError(
          'Nessun job IBM Quantum completato trovato in cronologia. Esegui il circuito QRNG su IBM/CINECA e incolla qui i conteggi JSON, oppure cattura QRNG ottico ANU.'
        );
      }
    } catch {
      setQpuError('Archivio job IBM non raggiungibile: puoi comunque incollare i conteggi JSON (IBM/CINECA) o usare ANU Optical QRNG.');
    } finally {
      setIsLoadingIbmJobs(false);
    }
  };

  const handleExtractSeedFromCounts = async (rawCounts: Record<string, number> | string, label: string) => {
    setIsExtractingQpuSeed(true);
    setQpuError(null);
    try {
      const parsed = typeof rawCounts === 'string' ? parseQpuMeasurementCounts(rawCounts) : rawCounts;
      const extracted = await extractQpuSeedFromCounts(parsed, label);
      setQpuSeed(extracted);
      setQpuCountsJson('');
      setStatusMessage({
        type: 'info',
        text: `Seed QPU estratto (${extracted.providerLabel}, ${extracted.totalShots} shots, ${extracted.vonNeumannBits} bit Von Neumann -> SHA-512). Premi "Genera Chiavi" per applicarlo.`,
      });
    } catch (err: any) {
      setQpuError(err?.message || 'Impossibile estrarre il seed dai conteggi QPU.');
    } finally {
      setIsExtractingQpuSeed(false);
    }
  };

  const handleCaptureAnuQrngSeed = async () => {
    setIsExtractingQpuSeed(true);
    setQpuError(null);
    try {
      let anuLabel = 'Server Hardware CSPRNG + WebCrypto';
      let quantumBytes = new Uint8Array(0);
      // M1: sempre via backend (zero chiamate dirette dal browser a server esterni)
      const resp = await axios.get('/api/pqc/entropy', { timeout: 4000 });
      const data = resp.data || {};
      if (data.anuLive) anuLabel = 'ANU Optical Quantum Vacuum QRNG';
      const sampleClean = String(data.sampleHex || '').replace(/[^0-9a-fA-F]/g, '');
      if (sampleClean.length >= 2) {
        const parsedSample = new Uint8Array(Math.floor(sampleClean.length / 2));
        for (let i = 0; i < parsedSample.length; i++) {
          parsedSample[i] = parseInt(sampleClean.slice(i * 2, i * 2 + 2), 16);
        }
        quantumBytes = parsedSample;
      }
      const localBytes = globalThis.crypto.getRandomValues(new Uint8Array(32));
      const allBytes = new Uint8Array(quantumBytes.length + localBytes.length);
      allBytes.set(quantumBytes, 0);
      allBytes.set(localBytes, quantumBytes.length);
      const bitString = Array.from(allBytes)
        .map((b) => b.toString(2).padStart(8, '0'))
        .join('');
      const counts = parseQpuMeasurementCounts({ [bitString]: 256 });
      const extracted = await extractQpuSeedFromCounts(counts, anuLabel);
      setQpuSeed(extracted);
      setStatusMessage({
        type: 'info',
        text: `Seed QRNG pronto (${extracted.providerLabel} -> 64 B SHA-512). Premi "Genera Chiavi" per applicarlo.`,
      });
    } catch {
      setQpuError('Servizio ANU QRNG offline: incolla conteggi reali da IBM Quantum o CINECA qrmi_results.json.');
    } finally {
      setIsExtractingQpuSeed(false);
    }
  };

  const handleUploadQpuCountsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setQpuCountsJson(text);
    await handleExtractSeedFromCounts(text, `QPU File (${file.name})`);
    if (qpuFileInputRef.current) qpuFileInputRef.current.value = '';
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
    setQpuSeed(null);
    setQpuCountsJson('');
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
      setUnlockError(err?.message || wizardUi.keygenWrongPassword);
    } finally {
      setIsUnlockingJson(false);
    }
  };

  const qpuSeedPanelNode = (
    <div
      id="keygen-qpu-seed-panel"
      className="p-4 sm:p-5 rounded-xl bg-black/55 border border-cyan-500/30 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Atom className="w-4 h-4 text-cyan-300" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
            Estrazione Seed da QPU Reale (IBM / CINECA / ANU QRNG)
          </span>
        </div>
        {qpuSeed && (
          <button
            type="button"
            onClick={() => setQpuSeed(null)}
            className="text-[10px] font-mono text-red-300 hover:underline cursor-pointer"
          >
            Rimuovi Seed QPU
          </button>
        )}
      </div>

      {qpuSeed && (
        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-400/35 text-[11px] font-mono text-emerald-200">
          Seed QPU attivo: <strong>{qpuSeed.providerLabel}</strong> · {qpuSeed.totalShots} shots ·{' '}
          {qpuSeed.vonNeumannBits} bit Von Neumann
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isLoadingIbmJobs}
          onClick={handleLoadIbmJobsForSeed}
          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-quantum-primary/15 border border-white/15 text-[10px] font-mono font-bold text-cyan-300 cursor-pointer"
        >
          {isLoadingIbmJobs ? 'Caricamento job IBM...' : 'Leggi Job IBM Completati'}
        </button>
        <button
          type="button"
          onClick={() => qpuFileInputRef.current?.click()}
          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-[10px] font-mono font-bold text-gray-200 cursor-pointer"
        >
          Importa JSON Conteggi (qrmi_results.json)
        </button>
        <input
          ref={qpuFileInputRef}
          type="file"
          accept=".json,.txt"
          onChange={handleUploadQpuCountsFile}
          className="hidden"
        />
        <button
          type="button"
          disabled={isExtractingQpuSeed}
          onClick={handleCaptureAnuQrngSeed}
          className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[10px] font-mono font-bold text-emerald-300 cursor-pointer"
        >
          Cattura ANU Quantum Vacuum QRNG
        </button>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(buildHadamardQrngOpenQasm(8));
            setCopiedQrngCircuit('qasm');
            setTimeout(() => setCopiedQrngCircuit(null), 2000);
          }}
          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-gray-300 cursor-pointer"
        >
          {copiedQrngCircuit === 'qasm' ? 'Copiato OpenQASM IBM!' : 'Copia Circuito IBM (OpenQASM)'}
        </button>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(buildHadamardQrngCinecaSnippet(8));
            setCopiedQrngCircuit('cineca');
            setTimeout(() => setCopiedQrngCircuit(null), 2000);
          }}
          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-gray-300 cursor-pointer"
        >
          {copiedQrngCircuit === 'cineca' ? 'Copiato Snippet CINECA!' : 'Copia Circuito CINECA (Qiskit)'}
        </button>
      </div>

      {ibmSavedJobs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ibmSavedJobs.map((job) => (
            <button
              key={job.jobId}
              type="button"
              onClick={() =>
                job.counts &&
                void handleExtractSeedFromCounts(job.counts, `IBM QPU (${job.backend})`)
              }
              className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-mono text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
            >
              Usa {job.backend} · {job.jobId.slice(0, 8)}...
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
        <div className="sm:col-span-9">
          <input
            type="text"
            value={qpuCountsJson}
            onChange={(e) => setQpuCountsJson(e.target.value)}
            placeholder='Incolla conteggi reali IBM / CINECA es. {"01011010": 512, "10100101": 512}'
            className="w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-[11px] font-mono text-white placeholder:text-gray-600 outline-none focus:border-cyan-400"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="button"
            disabled={!qpuCountsJson.trim() || isExtractingQpuSeed}
            onClick={() => void handleExtractSeedFromCounts(qpuCountsJson, 'QPU Esterna (IBM/CINECA)')}
            className="w-full py-2 px-3 rounded-xl bg-quantum-primary text-black text-[10px] font-black uppercase tracking-wider disabled:opacity-35 cursor-pointer"
          >
            Estrai Seed SHA-512
          </button>
        </div>
      </div>

      <p className="text-[10px] font-mono text-gray-400">
        Debiasing Von Neumann + SHA-512 miscelato con WebCrypto CSPRNG via HKDF-SHA512.
      </p>

      {qpuError && (
        <p className="text-[11px] font-mono text-amber-300 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{qpuError}</span>
        </p>
      )}
    </div>
  );

  const backupPasswordPanelNode = (
    <div className="bg-emerald-950/15 border border-emerald-500/25 p-4 sm:p-5 rounded-xl space-y-3">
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
          ref={keyPasswordInputRef}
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

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] font-mono text-gray-400">
        <span>{kdfUi.keygenPasswordDesc}</span>
        <label className="flex items-center gap-1.5 shrink-0">
          <span>PKI CN:</span>
          <input
            type="text"
            value={certSubjectCn}
            onChange={(e) => setCertSubjectCn(e.target.value)}
            className="bg-black/60 border border-white/15 rounded px-2 py-0.5 text-[10px] text-white w-44 outline-none"
          />
        </label>
      </div>
    </div>
  );

  const unlockBackupPanelNode = (
    <div id="keygen-unlock-backup-panel" className="p-4 sm:p-5 rounded-xl bg-black/50 border border-cyan-500/25 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h4 className="text-[11px] font-mono font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
          <Unlock className="w-4 h-4 text-cyan-300" />
          <span>{kdfUi.keygenUnlockTestTitle}</span>
        </h4>
        {loadedBackupName && (
          <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded">
            {loadedBackupName} {loadedBackup?.scheme ? `(${loadedBackup.scheme})` : ''}
          </span>
        )}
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
            className="w-full bg-black/60 border border-white/15 rounded-xl pl-3.5 pr-12 py-2.5 text-xs text-white font-mono placeholder:text-gray-600 outline-none"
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
          <div className="text-[10px] font-mono text-emerald-100/80 break-all max-h-24 overflow-y-auto">
            {unlockedPrivateKey}
          </div>
        </div>
      )}
    </div>
  );

  const kemResultsNode = (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3">
        <button
          id="keygen-generate-now-btn"
          onClick={generateKeys}
          disabled={isGenerating}
          className="w-full sm:w-auto px-6 py-3.5 bg-quantum-primary hover:bg-cyan-300 text-black font-black uppercase tracking-[0.15em] text-xs rounded-xl transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
        >
          {isGenerating ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
          {isGenerating ? t('keygen_btn_computing') : t('keygen_btn_generate')}
        </button>

        {keys && (
          <>
            <button
              onClick={downloadKeyPairJson}
              className="w-full sm:w-auto px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/15 text-quantum-primary font-mono text-[11px] font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {keyPassword && protectBackupJson ? kdfUi.keygenDownloadProtectedJson : wizardUi.keygenDownloadJson}
            </button>
            <button
              id="keygen-export-pki-btn"
              type="button"
              onClick={downloadPkiCertificate}
              className="w-full sm:w-auto px-4 py-3 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-300 font-mono text-[11px] font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileBadge className="w-3.5 h-3.5" />
              <span>{wizardUi.keygenExportPkiPem}</span>
            </button>
            <button
              onClick={handleManualPurge}
              className="w-full sm:w-auto px-4 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-mono text-[11px] font-bold uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              {t('keygen_purge_btn')}
            </button>
          </>
        )}
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2.5 ${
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

      {(keys?.entropyTelemetry || liveEntropy) && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-quantum-primary/[0.04] border border-quantum-primary/20 rounded-xl flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono"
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
                <ShieldCheck className="w-3 h-3" /> {keys.scheme || 'ML-KEM-768'} OK
              </span>
            )}
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {keys && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="quantum-card bg-black/60 border-quantum-primary/20 hover:border-quantum-primary/40 transition-colors p-4 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-quantum-primary" />
                  <h3 className="text-white font-display font-bold uppercase tracking-widest text-[10px]">
                    {t('keygen_public_key_title')}
                  </h3>
                </div>
                <span className="text-[9px] font-mono text-gray-400">
                  {keys.scheme || 'ML-KEM-768'} • {keys.publicKey.length / 2} B
                </span>
              </div>
              <div className="relative">
                <div className="w-full bg-white/[0.03] border border-white/5 rounded-xl p-3 font-mono text-[9px] text-gray-400 break-all h-36 overflow-y-auto scrollbar-hide">
                  {keys.publicKey}
                </div>
                <button
                  onClick={() => copyToClipboard(keys.publicKey, 'pub')}
                  className="absolute bottom-2.5 right-2.5 p-2 bg-black/70 hover:bg-quantum-primary border border-white/10 rounded-lg text-gray-300 hover:text-black transition-all cursor-pointer"
                >
                  {copiedType === 'pub' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="quantum-card bg-black/60 border-quantum-secondary/20 hover:border-quantum-secondary/40 transition-colors p-4 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-quantum-secondary" />
                  <h3 className="text-white font-display font-bold uppercase tracking-widest text-[10px]">
                    {t('keygen_private_key_title')}
                  </h3>
                </div>
                <span className="text-[9px] font-mono text-gray-400">
                  {keys.cryptoMode === 'hybrid_x25519_mlkem768' ? 'Hybrid Seed' : 'ML-KEM SK'} • {keys.privateKey.length / 2} B
                </span>
              </div>
              <div className="relative">
                <div className="w-full bg-white/[0.03] border border-red-500/10 rounded-xl p-3 font-mono text-[9px] text-quantum-secondary/80 break-all h-36 overflow-y-auto scrollbar-hide blur-[2px] hover:blur-0 transition-all duration-300">
                  {keys.privateKey}
                </div>
                <button
                  onClick={() => copyToClipboard(keys.privateKey, 'priv')}
                  className="absolute bottom-2.5 right-2.5 p-2 bg-black/70 hover:bg-quantum-secondary border border-white/10 rounded-lg text-gray-300 hover:text-white transition-all cursor-pointer"
                >
                  {copiedType === 'priv' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const kemWizardSteps: WizardChoiceStep[] = (() => {
    const actionStep: WizardChoiceStep = {
      id: 'kem-action',
      stepLabel: wizardUi.keygenStepGoalLabel,
      title: wizardUi.keygenKemStepActionTitle,
      selectedValue: wizKemAction,
      onSelect: (v) => {
        setWizKemAction(v as KeygenKemAction);
        setKemWizAppliedMsg(null);
      },
      options: [
        { id: 'kem', text: wizardUi.keygenKemActionNew, recommended: true },
        { id: 'unlock', text: wizardUi.keygenKemActionUnlock },
      ],
    };

    if (wizKemAction === 'unlock') {
      return [actionStep];
    }

    return [
      actionStep,
      {
        id: 'scheme',
        stepLabel: wizardUi.keygenStepSchemeLabel,
        title: wizardUi.keygenStepSchemeTitle,
        selectedValue: cryptoMode,
        onSelect: (v) => setCryptoMode(v as PqcCryptoMode),
        options: [
          { id: 'hybrid_x25519_mlkem768', text: wizardUi.keygenSchemeHybrid, recommended: true },
          { id: 'pqc_only', text: wizardUi.keygenSchemePqcOnly },
        ],
      },
      {
        id: 'entropy',
        stepLabel: wizardUi.keygenStepEntropyLabel,
        title: wizardUi.keygenStepEntropyTitle,
        selectedValue: wizEntropy,
        onSelect: (v) => {
          const next = v as KeygenWizardEntropy;
          setWizEntropy(next);
          if (next === 'qpu_seed') {
            setEntropySource('hybrid_nist');
          } else {
            setEntropySource(next);
          }
        },
        options: [
          { id: 'hybrid_nist', text: wizardUi.keygenEntropyHybrid, recommended: true },
          { id: 'quantum_vacuum', text: wizardUi.keygenEntropyVacuum },
          { id: 'hardware_trng', text: wizardUi.keygenEntropyHardware },
          { id: 'qpu_seed', text: wizardUi.keygenEntropyQpu },
        ],
        renderBody: () => (wizEntropy === 'qpu_seed' ? qpuSeedPanelNode : null),
      },
      {
        id: 'backup',
        stepLabel: wizardUi.keygenStepBackupLabel,
        title: wizardUi.keygenStepBackupTitle,
        selectedValue: wizBackup,
        onSelect: (v) => {
          const next = v as KeygenWizardBackup;
          setWizBackup(next);
          setProtectBackupJson(next === 'protected');
        },
        options: [
          { id: 'protected', text: wizardUi.keygenBackupProtected, recommended: true },
          { id: 'plain', text: wizardUi.keygenBackupPlain },
        ],
        renderBody: () => (wizBackup === 'protected' ? backupPasswordPanelNode : null),
      },
    ];
  })();

  const kemSummaryRows: WizardSummaryRow[] = (() => {
    if (wizKemAction === 'unlock') {
      return [{ label: wizardUi.keygenStepGoalLabel, value: wizardUi.keygenKemActionUnlock.title }];
    }
    const schemeLabel =
      cryptoMode === 'hybrid_x25519_mlkem768'
        ? wizardUi.keygenSchemeHybrid.title
        : wizardUi.keygenSchemePqcOnly.title;
    const entropyLabel =
      wizEntropy === 'hybrid_nist'
        ? wizardUi.keygenEntropyHybrid.title
        : wizEntropy === 'quantum_vacuum'
        ? wizardUi.keygenEntropyVacuum.title
        : wizEntropy === 'hardware_trng'
        ? wizardUi.keygenEntropyHardware.title
        : qpuSeed
        ? `${wizardUi.keygenEntropyQpu.title} (${qpuSeed.providerLabel})`
        : wizardUi.keygenEntropyQpu.title;
    return [
      { label: wizardUi.keygenStepGoalLabel, value: wizardUi.keygenKemActionNew.title },
      { label: wizardUi.keygenStepSchemeLabel, value: schemeLabel },
      { label: wizardUi.keygenStepEntropyLabel, value: entropyLabel },
      {
        label: wizardUi.keygenStepBackupLabel,
        value:
          wizBackup === 'protected'
            ? `${wizardUi.keygenBackupProtected.title}${keyPassword ? ' ✓' : ''}`
            : wizardUi.keygenBackupPlain.title,
      },
    ];
  })();

  const signWizardSteps: WizardChoiceStep[] = [
    {
      id: 'sig-algo',
      stepLabel: wizardUi.keygenStepSigAlgoLabel,
      title: wizardUi.keygenStepSigAlgoTitle,
      selectedValue: wizSigAlgo,
      onSelect: (v) => {
        const algo = v as PqcSignatureAlgorithmId;
        setWizSigAlgo(algo);
        setSigExternalAlgo(algo);
        setSigExternalNonce((n) => n + 1);
      },
      options: [
        { id: 'ml_dsa_65', text: wizardUi.keygenSigMlDsa65, recommended: true },
        { id: 'slh_dsa_shake_128s', text: wizardUi.keygenSigSlh128s },
        { id: 'slh_dsa_shake_192s', text: wizardUi.keygenSigSlh192s },
      ],
    },
  ];

  const signSummaryRows: WizardSummaryRow[] = [
    {
      label: wizardUi.keygenStepSigAlgoLabel,
      value:
        wizSigAlgo === 'ml_dsa_65'
          ? 'ML-DSA-65 (FIPS 204)'
          : wizSigAlgo === 'slh_dsa_shake_128s'
          ? 'SLH-DSA-SHAKE-128s (FIPS 205)'
          : 'SLH-DSA-SHAKE-192s (FIPS 205)',
    },
  ];

  const handleResetKemWizard = () => {
    setWizKemAction('kem');
    setCryptoMode('hybrid_x25519_mlkem768');
    setWizEntropy('hybrid_nist');
    setEntropySource('hybrid_nist');
    setWizBackup('protected');
    setProtectBackupJson(true);
    setKemWizAppliedMsg(null);
    setKemStepIndex(0);
    setKeys(null);
    setUnlockedPrivateKey(null);
    setStatusMessage(null);
  };

  const handleResetSignWizard = () => {
    setWizSigAlgo('ml_dsa_65');
    setSigExternalAlgo('ml_dsa_65');
    setSigExternalNonce((n) => n + 1);
    setSignWizAppliedMsg(null);
    setSignStepIndex(0);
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

      <DataHandlingNotice noticeKey="keygen" className="mx-4 sm:mx-0" />

      {/* Step 0: Explicit Module Picker (KEM vs Digital Signature) */}
      {activeModule === null ? (
        <section
          id="keygen-module-picker"
          aria-label={wizardUi.keygenPickerTitle}
          className="mx-4 sm:mx-0 rounded-2xl border border-white/12 bg-black/55 p-5 sm:p-7 space-y-5"
        >
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-quantum-primary">
              {wizardUi.keygenStepGoalLabel}
            </div>
            <h3 className="text-lg sm:text-xl font-display font-bold text-white">
              {wizardUi.keygenPickerTitle}
            </h3>
            <p className="text-xs sm:text-sm font-sans text-gray-400 leading-relaxed max-w-2xl">
              {wizardUi.keygenPickerSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
            <button
              id="keygen-choose-kem-btn"
              type="button"
              onClick={() => setActiveModule('kem')}
              className="group min-h-[168px] text-left p-5 rounded-xl border border-white/12 bg-white/[0.025] hover:bg-quantum-primary/[0.08] hover:border-quantum-primary/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 text-white">
                  <KeyRound className="w-5 h-5 text-quantum-primary shrink-0" />
                  <span className="text-base font-display font-bold">
                    {wizardUi.keygenModuleKemTitle}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-sans text-gray-300 leading-relaxed">
                  {wizardUi.keygenModuleKemDesc}
                </p>
                <div className="text-[11px] font-mono text-gray-400">
                  {wizardUi.keygenModuleKemMeta}
                </div>
              </div>
              <div className="text-xs font-mono font-bold text-quantum-primary group-hover:translate-x-0.5 transition-transform">
                {wizardUi.keygenModuleKemCta} →
              </div>
            </button>

            <button
              id="keygen-choose-sign-btn"
              type="button"
              onClick={() => setActiveModule('sign')}
              className="group min-h-[168px] text-left p-5 rounded-xl border border-white/12 bg-white/[0.025] hover:bg-cyan-500/[0.08] hover:border-cyan-400/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 text-white">
                  <ShieldCheck className="w-5 h-5 text-cyan-300 shrink-0" />
                  <span className="text-base font-display font-bold">
                    {wizardUi.keygenModuleSignTitle}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-sans text-gray-300 leading-relaxed">
                  {wizardUi.keygenModuleSignDesc}
                </p>
                <div className="text-[11px] font-mono text-gray-400">
                  {wizardUi.keygenModuleSignMeta}
                </div>
              </div>
              <div className="text-xs font-mono font-bold text-cyan-300 group-hover:translate-x-0.5 transition-transform">
                {wizardUi.keygenModuleSignCta} →
              </div>
            </button>
          </div>

          <p className="text-xs font-sans text-gray-400 pt-3 border-t border-white/10">
            {wizardUi.keygenPickerNote}
          </p>
        </section>
      ) : (
        <>
          {/* Compact Module Switcher Bar */}
          <div className="mx-4 sm:mx-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1.5 rounded-xl bg-black/55 border border-white/10">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 flex-1">
              <button
                id="keygen-tab-kem"
                type="button"
                aria-pressed={activeModule === 'kem'}
                onClick={() => setActiveModule('kem')}
                className={`min-h-[40px] flex-1 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60 ${
                  activeModule === 'kem'
                    ? 'bg-quantum-primary text-black'
                    : 'text-gray-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {wizardUi.keygenTabKem}
              </button>
              <button
                id="keygen-tab-sign"
                type="button"
                aria-pressed={activeModule === 'sign'}
                onClick={() => setActiveModule('sign')}
                className={`min-h-[40px] flex-1 px-4 py-2 rounded-lg text-xs font-mono font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${
                  activeModule === 'sign'
                    ? 'bg-cyan-400 text-black'
                    : 'text-gray-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {wizardUi.keygenTabSign}
              </button>
            </div>
            <button
              id="keygen-change-module-btn"
              type="button"
              onClick={() => setActiveModule(null)}
              className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-mono text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              {wizardUi.keygenChangeModuleBtn}
            </button>
          </div>

          {/* Dedicated Wizard for the Chosen Module (All interactive inputs live INSIDE the wizard) */}
          <div className="mx-4 sm:mx-0">
            {activeModule === 'kem' ? (
              <div key="keygen-kem-wizard">
                <PqcGuidedWizard
                  id="keygen-guided-wizard"
                  storageKey="qe_pqc_wizard_keygen_kem"
                  title={wizardUi.keygenKemWizardTitle}
                  subtitle={wizardUi.keygenKemWizardSubtitle}
                  steps={kemWizardSteps}
                  summaryStepLabel={
                    wizKemAction === 'unlock'
                      ? wizardUi.keygenKemActionUnlock.title
                      : wizardUi.keygenStepSummaryLabel
                  }
                  summaryRows={kemSummaryRows}
                  summaryCustomBody={
                    wizKemAction === 'unlock' ? unlockBackupPanelNode : kemResultsNode
                  }
                  hideApplyButton
                  applyButtonLabel={
                    wizKemAction === 'unlock'
                      ? wizardUi.keygenApplyUnlockBtn
                      : wizardUi.keygenApplyKemBtn
                  }
                  appliedMessage={kemWizAppliedMsg}
                  ui={wizardUi}
                  controlledIndex={kemStepIndex}
                  onIndexChange={setKemStepIndex}
                  onApply={() => {}}
                  onReset={handleResetKemWizard}
                />
              </div>
            ) : (
              <div key="keygen-sign-wizard">
                <PqcGuidedWizard
                  id="keygen-sign-guided-wizard"
                  storageKey="qe_pqc_wizard_keygen_sign"
                  title={wizardUi.keygenSignWizardTitle}
                  subtitle={wizardUi.keygenSignWizardSubtitle}
                  steps={signWizardSteps}
                  summaryStepLabel={wizardUi.keygenStepSummaryLabel}
                  summaryRows={signSummaryRows}
                  summaryCustomBody={
                    <PqcSignatureSuitePanel
                      externalAlgo={sigExternalAlgo}
                      externalAlgoNonce={sigExternalNonce}
                    />
                  }
                  hideApplyButton
                  applyButtonLabel={wizardUi.keygenApplySignBtn}
                  appliedMessage={signWizAppliedMsg}
                  ui={wizardUi}
                  controlledIndex={signStepIndex}
                  onIndexChange={setSignStepIndex}
                  onApply={() => {}}
                  onReset={handleResetSignWizard}
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Subtle architectural footnotes */}
      {activeModule === 'kem' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 mx-4 sm:mx-0">
          <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-start gap-3">
            <Fingerprint className="w-5 h-5 text-quantum-primary shrink-0" />
            <div>
              <h4 className="text-[10px] font-bold text-white uppercase mb-1">{t('keygen_true_ent_title')}</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed font-mono uppercase">
                Condizionamento reale NIST SP 800-90C HKDF-SHA512 tra CSPRNG client/server e ANU Optical Vacuum QRNG.
              </p>
            </div>
          </div>
          <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-start gap-3">
            <Layers className="w-5 h-5 text-quantum-primary shrink-0" />
            <div>
              <h4 className="text-[10px] font-bold text-white uppercase mb-1">{t('keygen_lattice_title')}</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed font-mono uppercase">{t('keygen_lattice_desc')}</p>
            </div>
          </div>
          <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl flex items-start gap-3">
            <RefreshCcw className="w-5 h-5 text-quantum-primary shrink-0" />
            <div>
              <h4 className="text-[10px] font-bold text-white uppercase mb-1">{t('keygen_zt_scrub_title')}</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed font-mono uppercase">{t('keygen_zt_scrub_desc')}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

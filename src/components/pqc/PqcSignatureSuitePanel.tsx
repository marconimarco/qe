import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSignature,
  KeyRound,
  RefreshCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useTranslation } from '../../lib/TranslationContext';
import {
  PQC_SIGNATURE_ALGORITHMS,
  PqcSignatureAlgorithmId,
  PqcSignatureKeypairResult,
  PqcSignatureOutput,
  PqcVerifyOutput,
  generatePqcSignatureKeypair,
  signWithPqcAlgorithm,
  verifyWithPqcAlgorithm,
} from '../../lib/pqc/pqcSignatureSuite';
import { getPqcSignatureUi } from '../../lib/pqc/pqcSignatureTranslations';
import { zeroizeBuffer } from '../../lib/pqc/zeroTraceMemory';

const ALGO_ORDER: PqcSignatureAlgorithmId[] = [
  'ml_dsa_65',
  'slh_dsa_shake_128s',
  'slh_dsa_shake_192s',
];

export interface PqcSignatureSuitePanelProps {
  externalAlgo?: PqcSignatureAlgorithmId;
  externalAlgoNonce?: number;
}

export default function PqcSignatureSuitePanel({
  externalAlgo,
  externalAlgoNonce,
}: PqcSignatureSuitePanelProps = {}) {
  const { language } = useTranslation();
  const ui = getPqcSignatureUi(language);

  const [selectedAlgo, setSelectedAlgo] = useState<PqcSignatureAlgorithmId>('slh_dsa_shake_128s');
  const [keypair, setKeypair] = useState<PqcSignatureKeypairResult | null>(null);
  const [message, setMessage] = useState('release: quantum-engine-firmware-v2026.12\nsha256: e3b0c44298fc1c149afbf4c8996fb924');
  const [signature, setSignature] = useState<PqcSignatureOutput | null>(null);
  const [verifyResult, setVerifyResult] = useState<PqcVerifyOutput | null>(null);
  const [busyAction, setBusyAction] = useState<'keygen' | 'sign' | 'verify' | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'pk' | 'sk' | 'sig' | null>(null);

  const activeMeta = PQC_SIGNATURE_ALGORITHMS[selectedAlgo];
  const isSlowVariant = selectedAlgo !== 'ml_dsa_65';

  const handleSelectAlgo = (algo: PqcSignatureAlgorithmId) => {
    setSelectedAlgo(algo);
    setKeypair(null);
    setSignature(null);
    setVerifyResult(null);
    setErrorText(null);
  };

  useEffect(() => {
    if (externalAlgo && externalAlgoNonce) {
      handleSelectAlgo(externalAlgo);
    }
  }, [externalAlgo, externalAlgoNonce]);

  const handleGenerateKeys = async () => {
    setBusyAction('keygen');
    setErrorText(null);
    setVerifyResult(null);
    setSignature(null);
    // Allow spinner paint before synchronous noble hash/lattice work
    await new Promise((resolve) => setTimeout(resolve, 30));
    try {
      const generated = generatePqcSignatureKeypair(selectedAlgo);
      setKeypair(generated);
    } catch (err: any) {
      setErrorText(err?.message || 'Key generation error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSign = async () => {
    if (!keypair) {
      setErrorText(ui.errNoKeys);
      return;
    }
    setBusyAction('sign');
    setErrorText(null);
    setVerifyResult(null);
    await new Promise((resolve) => setTimeout(resolve, 30));
    try {
      const sig = await signWithPqcAlgorithm({
        algorithmId: keypair.algorithmId,
        message,
        secretKeyHex: keypair.secretKeyHex,
      });
      setSignature(sig);
    } catch (err: any) {
      setErrorText(err?.message || 'Signing error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerify = async () => {
    if (!keypair || !signature) {
      setErrorText(ui.errNoSig);
      return;
    }
    setBusyAction('verify');
    setErrorText(null);
    await new Promise((resolve) => setTimeout(resolve, 20));
    try {
      const res = await verifyWithPqcAlgorithm({
        algorithmId: signature.algorithmId,
        message,
        signatureHex: signature.signatureHex,
        publicKeyHex: keypair.publicKeyHex,
      });
      setVerifyResult(res);
    } catch (err: any) {
      setErrorText(err?.message || 'Verification error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCopy = (text: string, field: 'pk' | 'sk' | 'sig') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const handleDownloadBundle = () => {
    if (!keypair) return;
    const bundle = {
      algorithm: keypair.algorithm,
      standard: keypair.standard,
      publicKeyBytes: keypair.publicKeyBytes,
      secretKeyBytes: keypair.secretKeyBytes,
      publicKeyHex: keypair.publicKeyHex,
      generatedAt: keypair.generatedAt,
      ...(signature
        ? {
            signedMessagePreview: message.slice(0, 200),
            messageDigestSha256Hex: signature.messageDigestSha256Hex,
            signatureBytes: signature.signatureBytes,
            signatureHex: signature.signatureHex,
            signedAt: signature.signedAt,
            verified: verifyResult?.valid ?? null,
          }
        : {}),
      note: 'Secret key intentionally omitted from exported signature bundle.',
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${keypair.algorithm.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_signature_bundle.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePurge = () => {
    if (keypair) {
      zeroizeBuffer(new TextEncoder().encode(keypair.secretKeyHex));
    }
    setKeypair(null);
    setSignature(null);
    setVerifyResult(null);
    setErrorText(null);
  };

  return (
    <section
      id="pqc-signature-suite-panel"
      className="mx-3 sm:mx-0 rounded-2xl border border-cyan-500/25 bg-black/55 p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-white/10">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-display font-bold text-white flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-cyan-300 shrink-0" />
            <span>{ui.sectionTitle}</span>
          </h3>
          <p className="text-xs text-gray-300 leading-relaxed">{ui.sectionSubtitle}</p>
        </div>
        <span className="text-[11px] font-mono text-emerald-300 whitespace-nowrap shrink-0">
          {ui.zeroKnowledgeBadge}
        </span>
      </div>

      {/* Algorithm Selector */}
      <div className="space-y-2">
        <label className="block text-xs font-mono text-gray-400">{ui.algorithmLabel}</label>
        <div
          role="radiogroup"
          aria-label={ui.algorithmLabel}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
        >
          {ALGO_ORDER.map((algoId) => {
            const meta = PQC_SIGNATURE_ALGORITHMS[algoId];
            const active = selectedAlgo === algoId;
            return (
              <button
                key={algoId}
                id={`pqc-sig-algo-${algoId}`}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={busyAction !== null}
                onClick={() => handleSelectAlgo(algoId)}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-cyan-500/15 border-cyan-400 text-white'
                    : 'bg-white/[0.03] border-white/10 text-gray-300 hover:border-white/25'
                }`}
              >
                <div className="font-mono font-bold text-xs sm:text-sm">{meta.displayName}</div>
                <div className="text-[11px] font-mono text-gray-400 mt-0.5 tabular-nums">
                  {meta.standard} · L{meta.nistQuantumSecurityLevel} · PK {meta.publicKeyBytes}B
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Table & Timing Note */}
      <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-4 space-y-3">
        <div className="text-xs font-mono font-bold text-amber-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{ui.comparisonNoteTitle}</span>
        </div>
        <p className="text-xs text-gray-300 leading-relaxed">{ui.comparisonNoteBody}</p>
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-left text-[11px] sm:text-xs font-mono tabular-nums min-w-[460px]">
            <thead>
              <tr className="text-gray-400 border-b border-white/10">
                <th className="py-1.5 pr-3">{ui.sizeHeaderAlgo}</th>
                <th className="py-1.5 pr-3">{ui.sizeHeaderPk}</th>
                <th className="py-1.5 pr-3">{ui.sizeHeaderSk}</th>
                <th className="py-1.5 pr-3">{ui.sizeHeaderSig}</th>
                <th className="py-1.5">{ui.sizeHeaderSpeed}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-200">
              {ALGO_ORDER.map((id) => {
                const m = PQC_SIGNATURE_ALGORITHMS[id];
                const speedText =
                  m.relativeSpeedNote === 'fast'
                    ? ui.speedFast
                    : m.relativeSpeedNote === 'slow'
                    ? ui.speedSlow
                    : ui.speedVerySlow;
                return (
                  <tr key={id} className={selectedAlgo === id ? 'text-cyan-300 font-semibold' : ''}>
                    <td className="py-1.5 pr-3">{m.displayName}</td>
                    <td className="py-1.5 pr-3">{m.publicKeyBytes} B</td>
                    <td className="py-1.5 pr-3">{m.secretKeyBytes} B</td>
                    <td className="py-1.5 pr-3">{m.signatureBytes.toLocaleString()} B</td>
                    <td className="py-1.5">{speedText}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isSlowVariant && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-200 font-mono">
          {ui.slowWarningBanner}
        </div>
      )}

      <div
        id="pqc-sig-lib-disclaimer"
        className="rounded-xl bg-white/[0.03] border border-white/15 px-3.5 py-2.5 text-[11px] text-gray-300 leading-relaxed space-y-0.5"
      >
        <div className="font-mono font-bold text-gray-200">{ui.libDisclaimerTitle}</div>
        <p>{ui.libDisclaimerBody}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
        <button
          id="pqc-sig-keygen-btn"
          type="button"
          disabled={busyAction !== null}
          onClick={() => void handleGenerateKeys()}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {busyAction === 'keygen' ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          <span>{busyAction === 'keygen' ? ui.generatingKeysBtn : `${ui.genKeysBtn} (${activeMeta.displayName})`}</span>
        </button>

        {keypair && (
          <>
            <button
              id="pqc-sig-download-btn"
              type="button"
              onClick={handleDownloadBundle}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{ui.downloadBundleBtn}</span>
            </button>
            <button
              type="button"
              onClick={handlePurge}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 font-mono font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{ui.purgeBtn}</span>
            </button>
          </>
        )}
      </div>

      {errorText && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs font-mono text-red-300">
          {errorText}
        </div>
      )}

      {/* Keypair Output */}
      {keypair && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="rounded-xl bg-black/70 border border-white/10 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-mono">
              <span className="text-cyan-300 font-bold">
                {ui.publicKeyLabel} · {keypair.publicKeyBytes} B
              </span>
              <button
                type="button"
                onClick={() => handleCopy(keypair.publicKeyHex, 'pk')}
                className="min-h-[32px] px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedField === 'pk' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedField === 'pk' ? ui.copiedLabel : ui.copyLabel}</span>
              </button>
            </div>
            <div className="font-mono text-[10px] text-gray-300 break-all max-h-24 overflow-y-auto bg-white/[0.03] rounded-lg p-2.5">
              {keypair.publicKeyHex}
            </div>
            <div className="text-[11px] font-mono text-gray-400 tabular-nums">
              {ui.timingLabel}: {keypair.durationMs} ms · {keypair.standard}
            </div>
          </div>

          <div className="rounded-xl bg-black/70 border border-white/10 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-mono">
              <span className="text-amber-300 font-bold">
                {ui.secretKeyLabel} · {keypair.secretKeyBytes} B
              </span>
              <button
                type="button"
                onClick={() => handleCopy(keypair.secretKeyHex, 'sk')}
                className="min-h-[32px] px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedField === 'sk' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedField === 'sk' ? ui.copiedLabel : ui.copyLabel}</span>
              </button>
            </div>
            <div className="font-mono text-[10px] text-amber-200/80 break-all max-h-24 overflow-y-auto bg-white/[0.03] rounded-lg p-2.5 blur-[2px] hover:blur-0 transition-all">
              {keypair.secretKeyHex}
            </div>
          </div>
        </div>
      )}

      {/* Message & Sign / Verify */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <label htmlFor="pqc-sig-message" className="block text-xs font-mono text-gray-400">
          {ui.messageLabel}
        </label>
        <textarea
          id="pqc-sig-message"
          rows={3}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (verifyResult) setVerifyResult(null);
          }}
          placeholder={ui.messagePlaceholder}
          className="w-full rounded-xl bg-black/70 border border-white/15 focus:border-cyan-400 p-3 text-xs font-mono text-white placeholder:text-gray-600 outline-none resize-y"
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            id="pqc-sig-sign-btn"
            type="button"
            disabled={!keypair || !message.trim() || busyAction !== null}
            onClick={() => void handleSign()}
            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            {busyAction === 'sign' ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <FileSignature className="w-4 h-4" />}
            <span>{busyAction === 'sign' ? ui.signingBtn : ui.signBtn}</span>
          </button>

          <button
            id="pqc-sig-verify-btn"
            type="button"
            disabled={!signature || !keypair || busyAction !== null}
            onClick={() => void handleVerify()}
            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            {busyAction === 'verify' ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>{busyAction === 'verify' ? ui.verifyingBtn : ui.verifyBtn}</span>
          </button>
        </div>
      </div>

      {/* Signature & Verification Output */}
      {signature && (
        <div className="rounded-xl bg-black/70 border border-white/10 p-3.5 sm:p-4 space-y-2.5 text-xs font-mono">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-emerald-300 font-bold tabular-nums">
              {ui.signatureLabel} ({signature.algorithm}) · {signature.signatureBytes.toLocaleString()} B · {signature.durationMs} ms
            </span>
            <button
              type="button"
              onClick={() => handleCopy(signature.signatureHex, 'sig')}
              className="min-h-[32px] px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedField === 'sig' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedField === 'sig' ? ui.copiedLabel : ui.copyLabel}</span>
            </button>
          </div>
          <div className="text-[11px] text-gray-400 break-all">
            {ui.digestLabel}: <span className="text-gray-200">{signature.messageDigestSha256Hex}</span>
          </div>
          <div className="text-[10px] text-cyan-200 break-all max-h-24 overflow-y-auto bg-white/[0.03] rounded-lg p-2.5">
            {signature.signatureHex}
          </div>
          {verifyResult && (
            <div
              id="pqc-sig-verify-status"
              className={`rounded-lg px-3 py-2 flex items-center gap-2 font-bold ${
                verifyResult.valid
                  ? 'bg-emerald-500/15 border border-emerald-400/40 text-emerald-300'
                  : 'bg-red-500/15 border border-red-400/40 text-red-300'
              }`}
            >
              {verifyResult.valid ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>
                {verifyResult.valid ? ui.verifyValid : ui.verifyInvalid} ({verifyResult.durationMs} ms)
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

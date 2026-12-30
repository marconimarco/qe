import React, { useState } from 'react';
import DataHandlingNotice from './DataHandlingNotice';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from '../lib/TranslationContext';
import {
  Wand2,
  ShieldAlert,
  Zap,
  Terminal,
  FileCode,
  BarChart3,
  Cpu,
  CheckCircle2,
  Sparkles,
  Download,
  Copy,
  Check,
  AlertCircle,
  SlidersHorizontal,
  ShieldCheck,
  Shuffle,
  Info,
} from 'lucide-react';

import {
  optimizeQuantumCode,
  mitigateQuantumCounts,
  NoiseOptimizationResponse,
  NoiseMitigationResponse
} from '../services/geminiQuantumService';
import {
  ExecutionSourceType,
  NoiseVerificationResult,
  SymmetryCheckMode,
  verifyQuantumMeasurementCounts,
} from '../lib/noiseVerification';
import { getNoiseVerifyUi } from '../lib/noiseVerificationTranslations';
import { PauliTwirlingReport, runPauliTwirlingSimulation } from '../lib/pauliTwirling';

type Tab = 'optimize' | 'denoise' | 'verify';
type MitigationMethod = 'readout' | 'zne';

function parseCountsInput(rawText: string): Record<string, number> {
  const original: Record<string, number> = {};
  const cleanedInput = (rawText || '').replace(/^\uFEFF/, '').trim();
  if (!cleanedInput) {
    throw new Error('Inserisci i conteggi di misura prima di applicare la mitigazione.');
  }

  try {
    const parsed = JSON.parse(cleanedInput);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      for (const [k, v] of Object.entries(parsed)) {
        const num = Number(v);
        if (k.trim() && Number.isFinite(num) && num >= 0) {
          original[k.trim()] = Math.round(num);
        }
      }
      if (Object.keys(original).length > 0) return original;
    }
  } catch {
    // Fall back to line/comma parsing
  }

  const tokens = cleanedInput.includes('\n') && !cleanedInput.includes(':')
    ? cleanedInput.split(/\r?\n/).map((p) => p.trim()).filter(Boolean)
    : cleanedInput.split(/[\n,]+/).map((p) => p.trim()).filter(Boolean);

  tokens.forEach((pair) => {
    const match = pair.match(/^\|?([01]+|[^:;\t,]+?)\⟩?\s*[:;\t,]\s*(-?\d+(?:[.,]\d+)?)$/);
    if (match) {
      const key = match[1].trim();
      const num = parseFloat(match[2].replace(',', '.'));
      if (key && Number.isFinite(num) && num >= 0) {
        original[key] = (original[key] || 0) + Math.round(num);
      }
    }
  });

  if (Object.keys(original).length === 0) {
    throw new Error('Formato conteggi non riconosciuto. Usa es: "00: 450, 01: 52, 10: 48, 11: 474" o JSON.');
  }
  return original;
}

export default function OptimizeDenoise() {
  const { t, language } = useTranslation();
  const [activeTab, setActiveTab] = useState<Tab>('optimize');
  const [code, setCode] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<NoiseOptimizationResponse | null>(null);

  const [dirtyData, setDirtyData] = useState('00: 450, 01: 52, 10: 48, 11: 474');
  const [mitigationMethod, setMitigationMethod] = useState<MitigationMethod>('readout');
  const [error01Pct, setError01Pct] = useState<number>(2.5);
  const [error10Pct, setError10Pct] = useState<number>(4.0);
  const [zneScale2Data, setZneScale2Data] = useState('00: 390, 01: 112, 10: 108, 11: 414');
  const [zneScale1Factor, setZneScale1Factor] = useState<number>(1);
  const [zneScale2Factor, setZneScale2Factor] = useState<number>(3);
  const [mitigatedData, setMitigatedData] = useState<NoiseMitigationResponse | null>(null);

  // Provenance & verification state (NISQ reliable results)
  const verifyUi = getNoiseVerifyUi(language);
  const [sourceType, setSourceType] = useState<ExecutionSourceType>('simulation');
  const [backendName, setBackendName] = useState<string>('qiskit_aer_simulator');
  const [declaredShots, setDeclaredShots] = useState<string>('');
  const [symmetryCheck, setSymmetryCheck] = useState<SymmetryCheckMode>('even_parity');
  const [targetHammingWeight, setTargetHammingWeight] = useState<number>(1);
  const [maxDiscardRatePct, setMaxDiscardRatePct] = useState<number>(25);
  const [verificationResult, setVerificationResult] = useState<NoiseVerificationResult | null>(null);

  // Pauli twirling state (client-side circuit randomization, combinable with readout)
  const [twirlingEnabled, setTwirlingEnabled] = useState<boolean>(false);
  const [twirlingInstances, setTwirlingInstances] = useState<number>(8);
  const [twirlingSeed, setTwirlingSeed] = useState<number>(20261222);
  const [twirlingCombineReadout, setTwirlingCombineReadout] = useState<boolean>(true);
  const [twirlingCircuitText, setTwirlingCircuitText] = useState<string>('');
  const [twirlingReport, setTwirlingReport] = useState<PauliTwirlingReport | null>(null);

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (results?.optimizedCode) {
      navigator.clipboard.writeText(results.optimizedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadOptimized = () => {
    if (!results?.optimizedCode) return;
    const isPy = results.metrics?.detectedFormat === 'PYTHON_QISKIT' || results.optimizedCode.includes('QuantumCircuit');
    const ext = isPy ? 'py' : 'qasm';
    const blob = new Blob([results.optimizedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `circuito_pulito_anti_rumore.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadSampleCode = (kind: 'qasm' | 'python') => {
    setErrorMsg(null);
    if (kind === 'qasm') {
      setCode(`OPENQASM 3.0;
include "stdgates.inc";

qubit[3] q;
bit[3] c;

h q[0];
h q[0]; // gate auto-inverso ridondante
rz(0.785398) q[0];
rz(0.785398) q[0]; // due rotazioni da fondere
x q[1];
id q[1];
x q[1]; // doppia X superflua
ry(0) q[2]; // angolo nullo
h q[0];
cx q[0], q[1];
cx q[1], q[2];
cx q[1], q[2]; // doppio CX ridondante

measure q -> c;`);
    } else {
      setCode(`from qiskit import QuantumCircuit

qc = QuantumCircuit(3, 3)
qc.h(0)
qc.h(0)
qc.rz(0.5, 0)
qc.rz(0.5, 0)
qc.x(1)
qc.x(1)
qc.h(0)
qc.cx(0, 1)
qc.cx(1, 2)
qc.cx(1, 2)
qc.measure([0, 1, 2], [0, 1, 2])`);
    }
  };

  const handleOptimize = async () => {
    if (!code.trim()) return;
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const result = await optimizeQuantumCode(code, language, true);
      setResults(result);
    } catch (error: any) {
      setErrorMsg(error?.message || t('opt_error_generic'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDenoise = async () => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const baseCounts = parseCountsInput(dirtyData);

      let activeTwirlReport: PauliTwirlingReport | null = null;
      let countsForMitigation = baseCounts;
      if (twirlingEnabled) {
        activeTwirlReport = runPauliTwirlingSimulation({
          counts: baseCounts,
          circuitText: twirlingCircuitText,
          instances: twirlingInstances,
          seed: twirlingSeed,
          combineReadout: mitigationMethod === 'readout' && twirlingCombineReadout,
          error01Pct,
          error10Pct,
        });
        if (mitigationMethod === 'readout' && twirlingCombineReadout) {
          countsForMitigation = activeTwirlReport.averagedCounts;
        }
      }
      setTwirlingReport(activeTwirlReport);

      let response: NoiseMitigationResponse;
      if (mitigationMethod === 'zne') {
        const scaledCounts = parseCountsInput(zneScale2Data);
        response = await mitigateQuantumCounts({
          method: 'zne',
          zneRuns: [
            { scale: zneScale1Factor, counts: baseCounts },
            { scale: zneScale2Factor, counts: scaledCounts },
          ],
          language,
          useGemini: true,
        });
      } else {
        response = await mitigateQuantumCounts({
          method: 'readout',
          counts: countsForMitigation,
          error01: Math.max(0, Math.min(0.45, error01Pct / 100)),
          error10: Math.max(0, Math.min(0.45, error10Pct / 100)),
          language,
          useGemini: true,
        });
      }

      setMitigatedData(response);
      // Automatically compute baseline verification with provenance
      const baseMethodLabel =
        mitigationMethod === 'zne'
          ? `ZNE Richardson (${zneScale1Factor}x / ${zneScale2Factor}x)`
          : `Readout Matrix Inversion (e01=${error01Pct}%, e10=${error10Pct}%)`;
      const methodLabel = activeTwirlReport
        ? `Pauli Twirling (instances=${activeTwirlReport.instances}, seed=${activeTwirlReport.seed}) + ${baseMethodLabel}`
        : baseMethodLabel;
      const parsedShots = Number(declaredShots);
      setVerificationResult(
        verifyQuantumMeasurementCounts({
          counts: activeTwirlReport && mitigationMethod === 'readout' && twirlingCombineReadout
            ? activeTwirlReport.averagedCounts
            : baseCounts,
          sourceType,
          backendName,
          declaredShots: Number.isFinite(parsedShots) && parsedShots > 0 ? parsedShots : undefined,
          mitigationApplied: methodLabel,
          symmetryCheck,
          targetHammingWeight,
          maxDiscardRatePct,
        })
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Errore durante la mitigazione matematica dei conteggi.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunVerification = () => {
    setErrorMsg(null);
    try {
      const parsedCounts = parseCountsInput(dirtyData);
      const parsedShots = Number(declaredShots);
      const baseLabel =
        mitigatedData?.method === 'ZNE_RICHARDSON'
          ? `ZNE Richardson (${zneScale1Factor}x / ${zneScale2Factor}x)`
          : mitigatedData
          ? `Readout Matrix Inversion (e01=${error01Pct}%, e10=${error10Pct}%)`
          : 'none';
      const methodLabel = twirlingReport
        ? `Pauli Twirling (instances=${twirlingReport.instances}, seed=${twirlingReport.seed}) + ${baseLabel}`
        : baseLabel;
      const res = verifyQuantumMeasurementCounts({
        counts: parsedCounts,
        sourceType,
        backendName,
        declaredShots: Number.isFinite(parsedShots) && parsedShots > 0 ? parsedShots : undefined,
        mitigationApplied: methodLabel,
        symmetryCheck,
        targetHammingWeight,
        maxDiscardRatePct,
      });
      setVerificationResult(res);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Errore durante la verifica dei conteggi.');
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:min-h-0 gap-3 lg:overflow-hidden">
      {errorMsg && (
        <div className="shrink-0 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="shrink-0 p-3.5 sm:p-4 bg-quantum-primary/5 border border-quantum-primary/20 rounded-2xl flex flex-col sm:flex-row items-center sm:items-start lg:items-center gap-3 sm:gap-5 text-center sm:text-left">
        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-quantum-primary/20 flex items-center justify-center shrink-0">
          <Wand2 className="w-5 h-5 sm:w-6 sm:h-6 text-quantum-primary" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-white uppercase tracking-tight">{t('geminiExpert')}</h2>
          <p className="text-xs text-gray-400 mt-0.5 max-w-2xl leading-snug">
            {t('geminiExpertDesc')}
          </p>
        </div>
      </div>

      <DataHandlingNotice noticeKey="nisq" compact className="shrink-0" />

      <div className="shrink-0 grid grid-cols-1 min-[440px]:grid-cols-3 sm:flex sm:flex-wrap bg-white/5 border border-white/10 rounded-xl p-1 w-full sm:w-fit gap-1">
        <button
          onClick={() => {
            setErrorMsg(null);
            setActiveTab('optimize');
          }}
          className={`min-h-[42px] sm:min-h-[40px] px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-mono uppercase transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${activeTab === 'optimize' ? 'bg-quantum-primary text-black shadow-[0_0_20px_rgba(0,242,255,0.3)] font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          <FileCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> <span className="truncate">{t('seniorProtocol')}</span>
        </button>
        <button
          onClick={() => {
            setErrorMsg(null);
            setActiveTab('denoise');
          }}
          className={`min-h-[42px] sm:min-h-[40px] px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-mono uppercase transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${activeTab === 'denoise' ? 'bg-quantum-primary text-black shadow-[0_0_20px_rgba(0,242,255,0.3)] font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> <span className="truncate">{t('denoisePostJob')}</span>
        </button>
        <button
          id="noise-tab-verify"
          onClick={() => {
            setErrorMsg(null);
            setActiveTab('verify');
          }}
          className={`min-h-[42px] sm:min-h-[40px] px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-mono uppercase transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${activeTab === 'verify' ? 'bg-emerald-400 text-black shadow-[0_0_20px_rgba(52,211,153,0.3)] font-bold' : 'text-gray-400 hover:text-white'}`}
        >
          <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" /> <span className="truncate">{verifyUi.tabVerify}</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'optimize' ? (
          <motion.div
            key="optimize"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch lg:overflow-hidden"
          >
            {/* Input Side */}
            <div className="flex flex-col lg:h-full lg:min-h-0">
              <div className="quantum-card flex-1 min-h-0 bg-black/60 border-white/10 flex flex-col p-4">
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-quantum-primary" /> {t('dirtyCode')}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => loadSampleCode('qasm')}
                      className="px-2 py-1 text-[9px] font-mono rounded bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 cursor-pointer"
                    >
                      Test OpenQASM
                    </button>
                    <button
                      type="button"
                      onClick={() => loadSampleCode('python')}
                      className="px-2 py-1 text-[9px] font-mono rounded bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 cursor-pointer"
                    >
                      Test Python
                    </button>
                  </div>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={t('pythonCodePlaceholder')}
                  className="flex-1 min-h-[180px] lg:min-h-0 w-full bg-white/5 border border-white/5 rounded-lg p-3.5 font-mono text-xs text-blue-200 placeholder:text-gray-700 focus:border-quantum-primary transition-colors resize-y lg:resize-none outline-none scrollbar-hide"
                />
                <button
                  onClick={handleOptimize}
                  disabled={isProcessing || !code.trim()}
                  className="shrink-0 mt-3 w-full py-3 bg-quantum-primary text-black font-bold uppercase tracking-widest text-xs rounded-xl hover:shadow-[0_0_30px_rgba(0,242,255,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? <Sparkles className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  {isProcessing ? t('processingProtocol') : t('regenerateCode')}
                </button>
              </div>
            </div>

            {/* Results Side */}
            <div className="flex flex-col h-full min-h-0 overflow-y-auto scrollbar-hide gap-3">
              {results ? (
                <>
                  {results.metrics && (
                    <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                      <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                        <span className="text-gray-500 block uppercase text-[8px]">{t('opt_gates_before_after')}</span>
                        <span className="text-quantum-primary font-bold text-xs">
                          {results.metrics.originalGateCount} → {results.metrics.optimizedGateCount}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                        <span className="text-gray-500 block uppercase text-[8px]">{t('opt_gates_removed')}</span>
                        <span className="text-emerald-400 font-bold text-xs">
                          -{results.metrics.gatesRemoved} ({results.metrics.rotationsMerged} {t('opt_merged_suffix')})
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-black/50 border border-white/10">
                        <span className="text-gray-500 block uppercase text-[8px]">{t('opt_engine_used')}</span>
                        <span className={`font-bold text-[10px] ${results.aiUsed ? 'text-purple-300' : 'text-cyan-300'}`}>
                          {results.aiUsed ? 'Gemini AI + AST' : t('opt_engine_det')}
                        </span>
                      </div>
                    </div>
                  )}

                  {results.aiNote && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[10px] text-amber-200 font-mono">
                      {results.aiNote}
                    </div>
                  )}

                  <div className="quantum-card border-quantum-primary/30 bg-quantum-primary/5 p-3.5">
                    <h3 className="text-quantum-primary font-bold text-[10px] uppercase mb-1.5 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4" /> {t('expertReport')}
                    </h3>
                    <p className="text-xs text-gray-300 leading-relaxed">{results.analysis}</p>
                  </div>

                  <div className="quantum-card border-white/10 bg-black/80 flex flex-col p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono text-gray-400 uppercase flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-quantum-primary" /> {t('regeneratedCode')}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleDownloadOptimized}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[9px] font-mono text-gray-300 hover:text-quantum-primary cursor-pointer"
                          title={t('opt_download_clean_title')}
                        >
                          <Download className="w-3 h-3" /> {t('opt_download_short')}
                        </button>
                        <button
                          onClick={handleCopy}
                          className="flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 transition-colors group cursor-pointer"
                        >
                          <span className={`text-[9px] font-mono uppercase ${copied ? 'text-green-400' : 'text-gray-400 group-hover:text-white'}`}>
                            {copied ? t('copied') : t('copy')}
                          </span>
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-green-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-gray-400 group-hover:text-white" />
                          )}
                        </button>
                      </div>
                    </div>
                    <pre className="text-[11px] font-mono text-green-400 overflow-auto max-h-[260px] scrollbar-hide py-1">
                      {results.optimizedCode}
                    </pre>
                  </div>

                  <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl">
                    <h4 className="text-[10px] font-bold text-white uppercase mb-1.5">{t('executionGuide')}</h4>
                    <pre className="text-[11px] text-gray-300 font-sans whitespace-pre-wrap leading-relaxed">{results.guide}</pre>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
                  <Cpu className="w-12 h-12 text-gray-800 mb-4" />
                  <p className="text-sm text-gray-500 italic max-w-xs">{t('emptyOptimizePrompt')}</p>
                </div>
              )}
            </div>
          </motion.div>
        ) : activeTab === 'denoise' ? (
          <motion.div
            key="denoise"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch lg:overflow-hidden"
          >
            {/* Input Side (Dirty Data + Calibration Parameters) */}
            <div className="quantum-card bg-black/60 border-white/10 flex flex-col lg:h-full lg:min-h-0 lg:overflow-y-auto scrollbar-hide p-4 gap-3">
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-mono text-gray-400 uppercase">{t('rawInputData')}</h3>
                <div className="flex items-center gap-2">
                  <select
                    value={mitigationMethod}
                    onChange={(e) => setMitigationMethod(e.target.value as MitigationMethod)}
                    className="bg-black/80 border border-white/15 rounded-lg px-2 py-1 text-[10px] font-mono text-quantum-primary focus:outline-none"
                  >
                    <option value="readout">{t('opt_method_readout')}</option>
                    <option value="zne">{t('opt_method_zne')}</option>
                  </select>
                  <label className="flex items-center gap-1.5 px-2 py-1 bg-white/5 border border-white/10 rounded cursor-pointer hover:bg-white/10 transition-colors">
                    <Download className="w-3.5 h-3.5 text-quantum-primary" />
                    <span className="text-[9px] font-mono text-gray-400 uppercase">{t('load_file_btn')}</span>
                    <input
                      type="file"
                      accept=".json,.txt,.csv"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (rev) => {
                          const content = ((rev.target?.result as string) || '').replace(/^\uFEFF/, '');
                          setDirtyData(content);
                        };
                        reader.readAsText(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {mitigationMethod === 'readout' ? (
                <div className="shrink-0 grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 font-mono text-[10px]">
                  <div>
                    <label className="text-gray-400 block text-[9px] mb-1 flex items-center gap-1">
                      <SlidersHorizontal className="w-3 h-3 text-quantum-primary" /> {t('opt_err_01')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={44}
                      step={0.1}
                      value={error01Pct}
                      onChange={(e) => setError01Pct(Number(e.target.value))}
                      className="w-full bg-black/70 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-quantum-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block text-[9px] mb-1">{t('opt_err_10')}</label>
                    <input
                      type="number"
                      min={0}
                      max={44}
                      step={0.1}
                      value={error10Pct}
                      onChange={(e) => setError10Pct(Number(e.target.value))}
                      className="w-full bg-black/70 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-quantum-primary focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="shrink-0 grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10 font-mono text-[10px]">
                  <div>
                    <label className="text-gray-400 block text-[9px] mb-1">{t('opt_zne_scale1')}</label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={zneScale1Factor}
                      onChange={(e) => setZneScale1Factor(Number(e.target.value))}
                      className="w-full bg-black/70 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-quantum-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block text-[9px] mb-1">{t('opt_zne_scale2')}</label>
                    <input
                      type="number"
                      min={1}
                      step={0.5}
                      value={zneScale2Factor}
                      onChange={(e) => setZneScale2Factor(Number(e.target.value))}
                      className="w-full bg-black/70 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-quantum-primary focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex-1 min-h-0 flex flex-col gap-2">
                <div className="flex-1 min-h-0 bg-white/5 rounded-lg p-3 font-mono text-xs text-red-300 flex flex-col">
                  <textarea
                    value={dirtyData}
                    onChange={(e) => setDirtyData(e.target.value)}
                    placeholder='00: 450, 01: 52, 10: 48, 11: 474'
                    className="w-full flex-1 min-h-[140px] lg:min-h-0 bg-transparent outline-none resize-y lg:resize-none scrollbar-hide"
                  />
                </div>

                {mitigationMethod === 'zne' && (
                  <div className="flex-1 min-h-0 bg-white/5 rounded-lg p-3 font-mono text-xs text-amber-200 flex flex-col">
                    <span className="text-[9px] text-gray-400 uppercase mb-1">{t('opt_zne_counts_at')} {zneScale2Factor}x</span>
                    <textarea
                      value={zneScale2Data}
                      onChange={(e) => setZneScale2Data(e.target.value)}
                      className="w-full flex-1 min-h-[120px] lg:min-h-0 bg-transparent outline-none resize-y lg:resize-none scrollbar-hide"
                    />
                  </div>
                )}
              </div>

              {/* Pauli Twirling Control Card */}
              <div
                id="nisq-pauli-twirling-controls"
                className="shrink-0 p-3 rounded-xl bg-purple-500/5 border border-purple-400/25 space-y-2.5 text-[11px] font-mono"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-purple-200 font-bold cursor-pointer">
                    <input
                      id="pauli-twirling-toggle"
                      type="checkbox"
                      checked={twirlingEnabled}
                      onChange={(e) => setTwirlingEnabled(e.target.checked)}
                      className="accent-purple-400 w-3.5 h-3.5"
                    />
                    <Shuffle className="w-3.5 h-3.5 text-purple-300" />
                    <span>{verifyUi.twirlCardTitle}</span>
                  </label>
                  {twirlingEnabled && mitigationMethod === 'readout' && (
                    <label className="flex items-center gap-1.5 text-[10px] text-cyan-200 cursor-pointer">
                      <input
                        id="pauli-twirling-combine-readout"
                        type="checkbox"
                        checked={twirlingCombineReadout}
                        onChange={(e) => setTwirlingCombineReadout(e.target.checked)}
                        className="accent-cyan-400 w-3 h-3"
                      />
                      <span>{verifyUi.twirlCombineReadoutLabel}</span>
                    </label>
                  )}
                </div>

                {twirlingEnabled && (
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-gray-400 block text-[9px] mb-1">
                          {verifyUi.twirlInstancesLabel}
                        </label>
                        <input
                          id="pauli-twirling-instances"
                          type="number"
                          min={2}
                          max={64}
                          value={twirlingInstances}
                          onChange={(e) => setTwirlingInstances(Number(e.target.value))}
                          className="w-full bg-black/70 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-purple-200 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-gray-400 block text-[9px] mb-1">
                          {verifyUi.twirlSeedLabel}
                        </label>
                        <input
                          id="pauli-twirling-seed"
                          type="number"
                          min={0}
                          value={twirlingSeed}
                          onChange={(e) => setTwirlingSeed(Number(e.target.value))}
                          className="w-full bg-black/70 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-purple-200 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 block text-[9px] mb-1">
                        {verifyUi.twirlCircuitLabel}
                      </label>
                      <textarea
                        id="pauli-twirling-circuit"
                        rows={2}
                        value={twirlingCircuitText}
                        onChange={(e) => setTwirlingCircuitText(e.target.value)}
                        placeholder={verifyUi.twirlCircuitPlaceholder}
                        className="w-full bg-black/70 border border-white/10 rounded-lg p-2 text-[11px] text-purple-100 placeholder:text-gray-600 outline-none resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleDenoise}
                disabled={isProcessing}
                className="shrink-0 w-full py-3 bg-quantum-primary text-black font-bold uppercase tracking-widest text-xs rounded-xl hover:shadow-[0_0_30px_rgba(0,242,255,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? <Sparkles className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
                {isProcessing ? t('calculatingCorrection') : t('applyMitigation')}
              </button>
            </div>

            {/* Mitigated Side */}
            <div className="flex flex-col h-full min-h-0 overflow-y-auto scrollbar-hide gap-3">
              {mitigatedData ? (
                <>
                  {mitigatedData.aiNote && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[10px] text-amber-200 font-mono">
                      {mitigatedData.aiNote}
                    </div>
                  )}

                  <div className="quantum-card border-green-500/30 bg-green-500/5 p-4">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                      <h3 className="text-[10px] font-bold text-green-400 uppercase flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        {mitigatedData.method === 'ZNE_RICHARDSON'
                          ? t('opt_zne_real')
                          : `${t('opt_inv_matrix')} (M⁻¹)^⊗${mitigatedData.numQubits}`}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-white/10 text-gray-200 text-[9px] font-mono rounded">
                          Shift L1: {mitigatedData.l1ShiftPct}%
                        </span>
                        <span className="px-2 py-0.5 bg-green-500 text-black text-[9px] font-bold rounded">
                          {t('opt_fidelity_badge')} {mitigatedData.fidelityDeltaPct >= 0 ? '+' : ''}{mitigatedData.fidelityDeltaPct}%
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {Object.entries(mitigatedData.mitigated).map(([state, val]) => {
                        const value = val as number;
                        const originalValue = (mitigatedData.original[state] || 0) as number;
                        const percentage = (value / mitigatedData.totalShots) * 100;
                        const originalPercentage = (originalValue / mitigatedData.totalShots) * 100;

                        return (
                          <div key={state} className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono">
                              <span className="text-white">|{state}⟩ ({value} shots)</span>
                              <span className="text-green-400">
                                {percentage.toFixed(1)}%{' '}
                                <span className="text-gray-500 text-[9px] italic">
                                  ({t('opt_was')} {originalPercentage.toFixed(1)}% · {originalValue})
                                </span>
                              </span>
                            </div>
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden flex">
                              <div
                                className="h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                                style={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-black/60 border border-cyan-500/25 font-mono text-[10px] sm:text-[11px] flex flex-wrap items-center justify-between gap-2 text-gray-200">
                    <span>
                      <strong className="text-cyan-300">{verifyUi.sourceLabel}:</strong>{' '}
                      {sourceType === 'physical_processor' ? verifyUi.sourcePhysical : verifyUi.sourceSimulation}
                    </span>
                    <span className="tabular-nums">
                      <strong className="text-cyan-300">Backend:</strong> {backendName || 'unspecified'} ·{' '}
                      <strong className="text-cyan-300">Shots:</strong> {mitigatedData.totalShots} ·{' '}
                      <strong className="text-cyan-300">{verifyUi.methodAppliedLabel}:</strong>{' '}
                      {mitigatedData.method === 'ZNE_RICHARDSON' ? 'ZNE Richardson' : 'Readout Matrix Inversion'}
                    </span>
                  </div>

                  <div className="p-4 bg-quantum-primary/5 border border-quantum-primary/20 rounded-2xl">
                    <h4 className="text-[10px] font-bold text-quantum-primary uppercase mb-2 flex items-center justify-between">
                      <span>{t('noiseExplanation')}</span>
                      <span className="text-[9px] text-gray-400">
                        {mitigatedData.aiUsed ? `${t('opt_diag_prefix')} ${mitigatedData.aiModel}` : t('opt_real_math')}
                      </span>
                    </h4>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {mitigatedData.explanation}
                    </p>
                  </div>

                  {twirlingReport && (
                    <div
                      id="nisq-pauli-twirling-report"
                      className="rounded-2xl bg-purple-500/5 border border-purple-400/30 p-4 space-y-2.5 text-xs font-mono"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-[11px] font-bold text-purple-300 uppercase flex items-center gap-2">
                          <Shuffle className="w-3.5 h-3.5" />
                          {verifyUi.twirlReportTitle}
                        </h4>
                        <span className="text-[10px] text-purple-200 tabular-nums">
                          {verifyUi.twirlMethodLabel}:{' '}
                          {twirlingReport.combineReadout ? verifyUi.twirlMethodPlusReadout : verifyUi.twirlMethodOnly}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] tabular-nums">
                        <div className="p-2 rounded-lg bg-black/55 border border-white/10">
                          <span className="text-gray-400 block">{verifyUi.twirlInstancesLabel}</span>
                          <span className="text-purple-200 font-bold text-xs">{twirlingReport.instances}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-black/55 border border-white/10">
                          <span className="text-gray-400 block">{verifyUi.twirlSeedLabel}</span>
                          <span className="text-purple-200 font-bold text-xs">{twirlingReport.seed}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-black/55 border border-white/10">
                          <span className="text-gray-400 block">{verifyUi.twirlShotsExpandedLabel}</span>
                          <span className="text-amber-300 font-bold text-xs">{twirlingReport.totalShotsExpanded}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-black/55 border border-white/10">
                          <span className="text-gray-400 block">{verifyUi.twirlCxCountLabel}</span>
                          <span className="text-cyan-300 font-bold text-xs">
                            {twirlingReport.cxGatesDetected} · ±{twirlingReport.coherenceSpreadPct}%
                          </span>
                        </div>
                      </div>

                      {twirlingReport.twirledInstances[0] && (
                        <div className="space-y-1">
                          <div className="text-[10px] text-gray-400">
                            {verifyUi.twirlSamplePreviewLabel}
                          </div>
                          <pre className="p-2.5 rounded-lg bg-black/70 border border-white/10 text-[10px] text-purple-200 overflow-x-auto max-h-28">
                            {twirlingReport.twirledInstances[0].compiledPreview}
                          </pre>
                          {twirlingReport.usedCanonicalBellTemplate && (
                            <p className="font-sans text-[10px] text-gray-400">
                              {verifyUi.twirlTemplateUsedNote}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 font-sans text-[11px] text-amber-200 leading-relaxed">
                        {verifyUi.twirlWarningText}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-12 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
                  <BarChart3 className="w-12 h-12 text-gray-800 mb-4" />
                  <p className="text-sm text-gray-500 italic max-w-xs">{t('emptyDenoisePrompt')}</p>
                </div>
              )}

              <div
                id="nisq-iqm-twirling-note"
                className="shrink-0 p-3 rounded-xl bg-purple-500/[0.04] border border-purple-400/20 text-[11px] font-mono text-gray-300 space-y-1"
              >
                <div className="font-bold text-purple-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{verifyUi.twirlIqmRefTitle}</span>
                </div>
                <p className="font-sans text-gray-300 leading-relaxed">{verifyUi.twirlIqmRefBody}</p>
              </div>

              <div
                id="nisq-qiskit-mitigation-note"
                className="shrink-0 p-3 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] font-mono text-gray-300 space-y-1"
              >
                <div className="font-bold text-cyan-300">{verifyUi.qiskitMitigationNoteTitle}</div>
                <p className="font-sans text-gray-400 leading-relaxed">{verifyUi.qiskitMitigationNoteBody}</p>
              </div>
            </div>
          </motion.div>
        ) : null}
        {activeTab === 'verify' && (
          <motion.div
            key="verify"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch lg:overflow-hidden"
          >
            {/* Left: Provenance & Verification Rules */}
            <div className="quantum-card bg-black/60 border-white/10 flex flex-col lg:h-full lg:min-h-0 p-4 gap-3 lg:overflow-y-auto scrollbar-hide">
              <h3 className="text-xs font-mono text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                {verifyUi.provenanceTitle}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 block">{verifyUi.sourceLabel}</label>
                  <select
                    id="verify-source-select"
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as ExecutionSourceType)}
                    className="w-full min-h-[40px] bg-black/80 border border-white/15 rounded-lg px-2.5 py-2 text-xs text-white outline-none focus:border-emerald-400"
                  >
                    <option value="simulation">{verifyUi.sourceSimulation}</option>
                    <option value="physical_processor">{verifyUi.sourcePhysical}</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 block">{verifyUi.backendLabel}</label>
                  <input
                    id="verify-backend-input"
                    type="text"
                    value={backendName}
                    onChange={(e) => setBackendName(e.target.value)}
                    placeholder={verifyUi.backendPlaceholder}
                    className="w-full min-h-[40px] bg-black/80 border border-white/15 rounded-lg px-2.5 py-2 text-xs text-white placeholder:text-gray-600 outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 block">{verifyUi.symmetryLabel}</label>
                  <select
                    id="verify-symmetry-select"
                    value={symmetryCheck}
                    onChange={(e) => setSymmetryCheck(e.target.value as SymmetryCheckMode)}
                    className="w-full min-h-[40px] bg-black/80 border border-white/15 rounded-lg px-2.5 py-2 text-xs text-cyan-200 outline-none focus:border-emerald-400"
                  >
                    <option value="none">{verifyUi.symNone}</option>
                    <option value="even_parity">{verifyUi.symEven}</option>
                    <option value="odd_parity">{verifyUi.symOdd}</option>
                    <option value="hamming_weight">{verifyUi.symHamming}</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block">{verifyUi.shotsLabel}</label>
                    <input
                      type="number"
                      min={1}
                      value={declaredShots}
                      onChange={(e) => setDeclaredShots(e.target.value)}
                      placeholder="auto"
                      className="w-full min-h-[40px] bg-black/80 border border-white/15 rounded-lg px-2 py-2 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 block">{verifyUi.maxDiscardLabel}</label>
                    <input
                      type="number"
                      min={1}
                      max={95}
                      value={maxDiscardRatePct}
                      onChange={(e) => setMaxDiscardRatePct(Number(e.target.value))}
                      className="w-full min-h-[40px] bg-black/80 border border-white/15 rounded-lg px-2 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              {symmetryCheck === 'hamming_weight' && (
                <div className="space-y-1 text-xs font-mono">
                  <label className="text-[10px] text-gray-400 block">{verifyUi.targetWeightLabel}</label>
                  <input
                    type="number"
                    min={0}
                    max={32}
                    value={targetHammingWeight}
                    onChange={(e) => setTargetHammingWeight(Number(e.target.value))}
                    className="w-32 min-h-[40px] bg-black/80 border border-white/15 rounded-lg px-2.5 py-2 text-xs text-white outline-none"
                  />
                </div>
              )}

              <textarea
                value={dirtyData}
                onChange={(e) => setDirtyData(e.target.value)}
                rows={4}
                placeholder='00: 450, 01: 52, 10: 48, 11: 474'
                className="w-full flex-1 min-h-[90px] bg-white/5 border border-white/10 rounded-lg p-3 font-mono text-xs text-red-200 outline-none resize-none"
              />

              <button
                id="run-noise-verify-btn"
                type="button"
                onClick={handleRunVerification}
                className="shrink-0 min-h-[44px] w-full py-3 bg-emerald-400 hover:bg-emerald-300 text-black font-bold uppercase tracking-wider text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                {verifyUi.runVerifyBtn}
              </button>
            </div>

            {/* Right: Verification Report */}
            <div className="flex flex-col h-full min-h-0 overflow-y-auto scrollbar-hide gap-3">
              {verificationResult ? (
                <>
                  {/* Mandatory Provenance Strip */}
                  <div className="rounded-xl bg-black/70 border border-cyan-500/30 p-3.5 text-xs font-mono space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-cyan-300 font-bold">
                        {verificationResult.provenance.sourceType === 'physical_processor'
                          ? verifyUi.sourcePhysical
                          : verifyUi.sourceSimulation}
                      </span>
                      <span className="text-gray-300 tabular-nums">
                        {verificationResult.provenance.backendName} · {verificationResult.provenance.totalShots} shots
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {verifyUi.methodAppliedLabel}: {verificationResult.provenance.mitigationApplied} / {verificationResult.provenance.verificationMethod}
                    </div>
                  </div>

                  {/* Post-Selection KPI Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums">
                    <div className="p-3 rounded-xl bg-black/55 border border-white/10">
                      <span className="text-[10px] text-gray-400 block">{verifyUi.keptShotsLabel}</span>
                      <span className="text-base font-bold text-emerald-400">{verificationResult.keptShots}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-black/55 border border-white/10">
                      <span className="text-[10px] text-gray-400 block">{verifyUi.discardedPctLabel}</span>
                      <span className="text-base font-bold text-amber-300">{verificationResult.discardedPercent}%</span>
                    </div>
                    <div className="p-3 rounded-xl bg-black/55 border border-white/10">
                      <span className="text-[10px] text-gray-400 block">{verifyUi.statErrorLabel}</span>
                      <span className="text-base font-bold text-cyan-300">±{verificationResult.statErrorBoundPct}%</span>
                    </div>
                    <div className="p-3 rounded-xl bg-black/55 border border-white/10">
                      <span className="text-[10px] text-gray-400 block">{verifyUi.reliabilityLabel}</span>
                      <span
                        id="verify-reliability-indicator"
                        className={`text-base font-bold ${
                          verificationResult.reliability === 'high'
                            ? 'text-emerald-400'
                            : verificationResult.reliability === 'medium'
                            ? 'text-amber-300'
                            : 'text-red-400'
                        }`}
                      >
                        {verificationResult.reliability === 'high'
                          ? verifyUi.relHigh
                          : verificationResult.reliability === 'medium'
                          ? verifyUi.relMedium
                          : verifyUi.relLow}
                      </span>
                    </div>
                  </div>

                  {/* Consistency Checks */}
                  <div className="rounded-xl bg-black/55 border border-white/10 p-3.5 space-y-2">
                    <h4 className="text-[11px] font-mono font-bold uppercase text-white">
                      {verifyUi.consistencyTitle}
                    </h4>
                    <div className="space-y-1.5 text-xs font-mono">
                      {verificationResult.consistencyChecks.map((chk) => {
                        const label =
                          chk.labelKey === 'chk_non_empty'
                            ? verifyUi.chkNonEmpty
                            : chk.labelKey === 'chk_bitstring_width'
                            ? verifyUi.chkWidth
                            : chk.labelKey === 'chk_non_negative_ints'
                            ? verifyUi.chkInts
                            : chk.labelKey === 'chk_shots_match'
                            ? verifyUi.chkShots
                            : verifyUi.chkSymmetry;
                        return (
                          <div key={chk.id} className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-gray-200">{label}</span>
                            <span className={`font-bold shrink-0 tabular-nums ${chk.passed ? 'text-emerald-400' : 'text-amber-300'}`}>
                              {chk.passed ? verifyUi.passLabel : verifyUi.failLabel} · {chk.detail}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Post-Selected Distribution */}
                  <div className="rounded-xl bg-black/55 border border-emerald-500/25 p-3.5 space-y-2.5">
                    <h4 className="text-[11px] font-mono font-bold uppercase text-emerald-300">
                      {verifyUi.postSelectedTitle} ({verificationResult.keptShots} / {verificationResult.provenance.totalShots})
                    </h4>
                    {(Object.entries(verificationResult.postSelectedProbabilities) as Array<[string, number]>).map(([state, pct]) => (
                      <div key={state} className="space-y-1 font-mono text-[11px] tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-white">|{state}⟩ ({verificationResult.keptCounts[state]} shots)</span>
                          <span className="text-emerald-400">{pct.toFixed(2)}%</span>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-400" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Validity Conditions */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1.5">
                    <h4 className="text-[11px] font-mono font-bold uppercase text-cyan-300">
                      {verifyUi.validityTitle}
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-gray-300 font-sans">
                      {verificationResult.validityConditions.map((cond) => (
                        <li key={cond}>{cond}</li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-10 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
                  <ShieldCheck className="w-12 h-12 text-gray-700 mb-3" />
                  <p className="text-sm text-gray-400 italic max-w-xs">{verifyUi.emptyPrompt}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

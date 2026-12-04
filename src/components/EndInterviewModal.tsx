import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Activity, Cpu, Play, CheckCircle2, Server, FileText, Download, Copy, Check, Lightbulb, ListChecks } from 'lucide-react';
import { CodeBlockWithCopy, IstogrammaQuantisticoUniversale, IbmQuantumComposerMockup } from './TestPage';
import { useTranslation } from '../lib/TranslationContext';
import { getAgentUi } from '../lib/agentAiTranslations';
import { ClassicalExecutionResult } from '../engines/classicalExecutionEngine';

export interface EndInterviewResultsProps {
  qasmCode: string;
  pythonCode: string;
  jsonCode: string;
  interviewText?: string;
  onDownloadInterview?: () => void;
  theta: number;
  phi: number;
  targetAlgoritmo: string;
  sector: string;
  scenarioType?: 'quantum' | 'classical';
  fonteDati?: 'utente' | 'demo';
  classicalResult?: ClassicalExecutionResult | null;
  onSendToIBM: () => void;
  onClose?: () => void;
  isInline?: boolean;
}

interface EndInterviewModalProps extends Omit<EndInterviewResultsProps, 'isInline'> {
  isOpen: boolean;
  onClose: () => void;
}

function BlochSphere({ theta, phi, targetAlgoritmo }: { theta: number; phi: number; targetAlgoritmo: string }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let currentTheta = 0;
    let currentPhi = 0;
    let time = 0;

    const targetThetaDeg = Math.max(0, Math.min(180, theta));
    const targetPhiDeg = ((phi % 360) + 360) % 360;

    const render = () => {
      currentTheta += (targetThetaDeg - currentTheta) * 0.05;
      currentPhi += (targetPhiDeg - currentPhi) * 0.05;
      time += 0.02;

      const isQuantum = targetAlgoritmo.startsWith('Qiskit_');
      const size = 280;
      const center = size / 2;
      const radius = 100;
      const radTheta = (currentTheta * Math.PI) / 180;
      const radPhi = (currentPhi * Math.PI) / 180;

      ctx.clearRect(0, 0, size, size);

      const gradient = ctx.createRadialGradient(center, center, radius * 0.2, center, center, radius * 1.5);
      gradient.addColorStop(0, targetAlgoritmo === 'IDLE' ? 'rgba(30, 41, 59, 0.2)' : (isQuantum ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)'));
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);

      ctx.beginPath();
      ctx.arc(center, center, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(center, center, radius, radius * 0.3, 0, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(center, center, radius * 0.3, radius, 0, 0, 2 * Math.PI);
      ctx.stroke();

      const innerGrad = ctx.createRadialGradient(center - radius * 0.3, center - radius * 0.3, radius * 0.1, center, center, radius);
      innerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
      innerGrad.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, 2 * Math.PI);
      ctx.fill();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(time * 0.2);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.3, 0, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(-time * 0.15);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.3, Math.PI / 2, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.2)';
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(center, center - radius - 15); ctx.lineTo(center, center + radius + 15);
      ctx.moveTo(center - radius - 15, center); ctx.lineTo(center + radius + 15, center);
      ctx.strokeStyle = 'rgba(99, 115, 139, 0.3)';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#06b6d4'; ctx.font = 'bold 10px monospace'; ctx.fillText('|0⟩', center - 18, center - radius - 5);
      ctx.fillStyle = '#ec4899'; ctx.fillText('|1⟩', center - 18, center + radius + 12);

      const x3d = radius * Math.sin(radTheta) * Math.cos(radPhi + time);
      const y3d = radius * Math.sin(radTheta) * Math.sin(radPhi + time) * 0.3;
      const z3d = radius * Math.cos(radTheta);

      const x = center + x3d;
      const y = center - z3d + y3d;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(x, y);
      const vecColor = targetAlgoritmo === 'IDLE' ? '#94a3b8' : (isQuantum ? '#f59e0b' : '#10b981');
      ctx.strokeStyle = vecColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = vecColor;
      ctx.fill();
      ctx.shadowBlur = 10;
      ctx.shadowColor = vecColor;
      ctx.stroke();
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [theta, phi, targetAlgoritmo]);

  return <canvas ref={canvasRef} width={280} height={280} className="w-full max-w-[280px] mx-auto" />;
}

export function EndInterviewResultsView({
  onClose, qasmCode, pythonCode, jsonCode, interviewText = '', onDownloadInterview, theta, phi, targetAlgoritmo, sector, scenarioType = 'quantum', fonteDati = 'utente', classicalResult = null, onSendToIBM, isInline = false
}: EndInterviewResultsProps) {
  const { language } = useTranslation();
  const ui = getAgentUi(language);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const isQuantumScenario = scenarioType === 'quantum' && targetAlgoritmo.startsWith('Qiskit_');

  const handleCopyTranscript = () => {
    if (!interviewText) return;
    navigator.clipboard?.writeText(interviewText)?.catch(() => {});
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2200);
  };

  let parsedThetaRad: number | null = null;
  try {
    const parsed = JSON.parse(jsonCode || '{}');
    if (typeof parsed?.theta_radianti === 'number' && !isNaN(parsed.theta_radianti)) {
      parsedThetaRad = parsed.theta_radianti;
    }
  } catch {
    // ignore invalid json
  }
  const thetaDeg = parsedThetaRad !== null ? (parsedThetaRad * 180) / Math.PI : theta;
  const thetaRad = parsedThetaRad !== null ? parsedThetaRad : (theta * Math.PI) / 180;
  const phiDeg = phi;
  const phiRad = (phi * Math.PI) / 180;
  const quantumOutcome = ui.modalOutcomeQuantumHtml(thetaRad.toFixed(4));

  return (
    <div className={isInline ? 'flex-1 min-h-0 flex flex-col overflow-hidden bg-slate-950/90' : 'flex-1 min-h-0 flex flex-col overflow-hidden'}>
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between p-4 border-b border-white/10 bg-slate-900/50">
        <div className="flex items-center gap-2">
          <Activity className={`w-5 h-5 ${isQuantumScenario ? 'text-amber-400' : 'text-emerald-400'}`} />
          <h2 className="font-mono text-base sm:text-lg font-bold text-white flex items-center gap-2 flex-wrap">
            {ui.modalTitle}
            <span className={`text-xs px-2 py-0.5 rounded border ${
              isQuantumScenario
                ? 'bg-purple-950/70 text-purple-300 border-purple-500/40'
                : 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40'
            }`}>
              {isQuantumScenario ? ui.modalPipelineQuantum : ui.modalPipelineClassical}
            </span>
            {fonteDati === 'utente' && (
              <span
                className="text-xs px-2.5 py-0.5 rounded-full border font-semibold flex items-center gap-1.5 bg-emerald-950/80 text-emerald-300 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                title={ui.modalSourceUserDesc}
              >
                {ui.modalSourceUserShort}
              </span>
            )}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isInline && onDownloadInterview && (
            <button
              type="button"
              onClick={onDownloadInterview}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/40 text-xs font-mono font-semibold transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              <span>{ui.interviewDownloadBtn}</span>
            </button>
          )}
          {!isInline && onClose && (
            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer">
              <X className="w-5 h-5 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 flex flex-col gap-6 scrollbar-thin scrollbar-thumb-slate-700">

              {/* Banner Informativo Fonte Dati (mostrato solo per file caricati dall'utente) */}
              {fonteDati === 'utente' && (
                <div className="p-3 rounded-xl border flex items-center justify-between gap-3 text-xs font-mono shadow-sm bg-emerald-950/40 border-emerald-500/40 text-emerald-200">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">📂</span>
                    <div>
                      <div className="font-bold">
                        {ui.modalSourceUserBanner}
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5">
                        {ui.modalSourceUserTitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded font-bold uppercase tracking-wider shrink-0 border bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                    {ui.modalBadgeUser}
                  </span>
                </div>
              )}

              {/* Messaggio di completamento / esecuzione posizionato in alto sopra i moduli di codice */}
              {isQuantumScenario ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 bg-slate-900/80 border border-amber-500/35 rounded-xl text-center sm:text-left shadow-lg">
                  <div className="flex flex-col sm:flex-row items-center gap-3.5">
                    <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 shrink-0">
                      <Cpu className="w-6 h-6 text-amber-400" />
                    </div>
                    <div className="flex flex-col gap-1 max-w-2xl">
                      <h3 className="font-bold text-base text-white font-mono">{ui.modalHwExecTitle}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ui.modalHwExecDesc}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onSendToIBM}
                    className="flex items-center gap-2.5 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold font-mono text-xs sm:text-sm rounded-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.3)] cursor-pointer shrink-0"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{ui.sendToIbmBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                  <div className="flex flex-col gap-1 max-w-xl mx-auto">
                    <h3 className="font-bold text-base text-white font-mono">{ui.modalClassicalDoneTitle}</h3>
                    <p className="text-xs text-slate-300">
                      {ui.modalClassicalDoneDesc}
                    </p>
                  </div>
                </div>
              )}

              {/* Codici Generati */}
              <div className="flex flex-col gap-4">
                <h3 className="font-mono text-sm font-bold text-cyan-300 border-b border-white/10 pb-2">
                  {isQuantumScenario ? ui.modalSectionQuantum : ui.modalSectionClassical}
                </h3>
                <div className={`grid grid-cols-1 ${isQuantumScenario ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-4 items-start`}>
                  <div className="flex flex-col gap-2 min-w-0">
                    <CodeBlockWithCopy
                      code={jsonCode || "{\n  \"status\": \"idle\"\n}"}
                      language="json"
                      title={ui.modalManifestTitle}
                    />
                  </div>
                  <div className="flex flex-col gap-2 min-w-0">
                    <CodeBlockWithCopy
                      code={pythonCode || "# Python"}
                      language="python"
                      title={isQuantumScenario ? ui.modalPythonQuantumTitle : ui.modalPythonClassicalTitle}
                    />
                  </div>
                  {isQuantumScenario && (
                    <div className="flex flex-col gap-2 min-w-0">
                      <CodeBlockWithCopy
                        code={qasmCode || "// OpenQASM 3.0"}
                        language="qasm"
                        title={ui.modalQasmTitle}
                      />
                    </div>
                  )}
                </div>

                {/* Trascrizione completa dell'intervista (solo nel modale, omessa nella vista inline) */}
                {!isInline && interviewText && (
                  <div className="rounded-xl overflow-hidden border border-cyan-500/30 bg-slate-950 shadow-xl flex flex-col mt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-900/90 border-b border-white/10 text-[11px] font-mono">
                      <div className="flex items-center gap-2 flex-wrap">
                        <FileText className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="text-cyan-300 font-semibold tracking-wide">
                          {ui.interviewModalTitle}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-500/40">
                          {ui.interviewAutoBadge}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyTranscript}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-cyan-500/20 hover:text-cyan-300 hover:border-cyan-500/40 border border-white/15 text-white text-[11px] font-semibold transition-all cursor-pointer"
                        >
                          {copiedTranscript ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400 font-bold">{ui.copiedCodeBtn}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-slate-300" />
                              <span>{ui.copyCodeBtn}</span>
                            </>
                          )}
                        </button>
                        {onDownloadInterview && (
                          <button
                            type="button"
                            onClick={onDownloadInterview}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-500/40 text-[11px] font-semibold transition-all cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-cyan-300" />
                            <span>{ui.interviewDownloadBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <pre className="p-3.5 text-[11px] font-mono text-slate-200 overflow-auto max-h-[220px] leading-relaxed bg-slate-950/90 whitespace-pre-wrap break-words">
                      <code>{interviewText}</code>
                    </pre>
                  </div>
                )}
              </div>

              {/* Grafici: Bloch, Istogramma & IBM Quantum Composer */}
              {isQuantumScenario ? (
                <div className="flex flex-col gap-6 border-t border-white/10 pt-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-3 items-stretch">
                    <h3 className="lg:col-start-1 lg:row-start-1 font-mono text-sm font-bold text-amber-300 flex items-center gap-2 self-end">
                      <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
                      <span>{ui.modalBlochTitle}</span>
                    </h3>

                    <div className="lg:col-start-1 lg:row-start-2 p-5 bg-slate-900/60 border border-amber-500/20 rounded-xl shadow-inner w-full flex flex-col items-center justify-between h-full">
                      <div className="flex-1 flex items-center justify-center w-full">
                        <BlochSphere theta={thetaDeg} phi={phiDeg} targetAlgoritmo={targetAlgoritmo} />
                      </div>
                      <div className="mt-3 text-center font-mono text-[11px] text-slate-300 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-white/5 w-full">
                        <span>{ui.modalCoordsLabel} </span>
                        <span className="text-amber-400 font-bold">Theta = {thetaRad.toFixed(4)} rad ({thetaDeg.toFixed(1)}°)</span>
                        <span className="text-slate-400 mx-2">|</span>
                        <span className="text-cyan-400 font-bold">Phi = {phiRad.toFixed(4)} rad ({phiDeg.toFixed(1)}°)</span>
                      </div>
                    </div>

                    <h3 className="lg:col-start-2 lg:row-start-1 font-mono text-sm font-bold text-slate-200 flex items-center gap-2 self-end mt-4 lg:mt-0">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0"></span>
                      <span>{ui.modalProbTitle}</span>
                    </h3>

                    <div className="lg:col-start-2 lg:row-start-2 flex flex-col h-full">
                      <IstogrammaQuantisticoUniversale theta_radianti={thetaRad} settore={sector} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-sm font-bold text-cyan-300 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                        {ui.modalComposerTitle}
                      </h3>
                      <button
                        onClick={() => window.open('https://quantum.ibm.com/composer', '_blank')}
                        className="flex items-center gap-1.5 text-[11px] font-mono bg-cyan-950/70 hover:bg-cyan-900 text-cyan-300 px-2.5 py-1 rounded border border-cyan-500/40 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{ui.modalOpenComposer}</span>
                      </button>
                    </div>

                    <div className="mt-1">
                      <IbmQuantumComposerMockup
                        targetAlgoritmo={targetAlgoritmo}
                        getActionDescription={() => ui.composerActionDesc}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4 border-t border-white/10 pt-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-slate-900/60 border border-emerald-500/20 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-mono uppercase block">{ui.modalHpcStatusLabel}</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono flex items-center gap-1.5 mt-0.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        {ui.modalHpcStatusVal}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">SciPy SLSQP · Markowitz</span>
                    </div>

                    <div className="p-3 bg-slate-900/60 border border-white/10 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-mono uppercase block">{ui.modalHpcTargetLabel}</span>
                      <span className="text-sm font-bold text-white font-mono mt-0.5 block">{ui.modalHpcTargetVal}</span>
                      <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">{ui.modalHpcTargetSub}</span>
                    </div>

                    <div className="p-3 bg-slate-900/60 border border-white/10 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-mono uppercase block">{ui.modalHpcMathLabel}</span>
                      <span className="text-sm font-bold text-cyan-400 font-mono mt-0.5 block">NumPy / SciPy / ML</span>
                      <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">{ui.modalHpcMathSub}</span>
                    </div>

                    <div className="p-3 bg-slate-900/60 border border-white/10 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-mono uppercase block">{ui.modalHpcNoiseLabel}</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono mt-0.5 block">{ui.modalHpcNoiseVal}</span>
                      <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">{ui.modalHpcNoiseSub}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-start gap-3">
                    <Server className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-1">
                      <h4 className="font-mono text-xs font-bold text-emerald-400">{ui.modalHpcSummaryTitle}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ui.modalHpcSummaryBody}
                      </p>
                    </div>
                  </div>

                  {classicalResult && (
                    <div className="p-4 bg-slate-900/80 border border-emerald-500/35 rounded-xl flex flex-col gap-3 shadow-lg">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <h4 className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-wider">
                            {ui.modalClassicalComputedTitle}
                          </h4>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {classicalResult.engineName}
                        </span>
                      </div>

                      <p className="text-sm text-slate-100 leading-relaxed font-sans bg-emerald-950/25 border border-emerald-500/20 rounded-lg p-3">
                        {classicalResult.plainExplanation}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {classicalResult.kpis.map((kpi, idx) => (
                          <div key={idx} className="p-2.5 bg-slate-950/80 border border-white/10 rounded-lg">
                            <span className="text-[10px] font-mono text-slate-400 uppercase block">{kpi.label}</span>
                            <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5 block">{kpi.value}</span>
                          </div>
                        ))}
                      </div>

                      <div className="max-h-[220px] overflow-y-auto rounded-lg border border-white/10 bg-slate-950/90">
                        <table className="w-full text-left font-mono text-xs">
                          <thead className="bg-slate-900 text-[10px] text-slate-400 uppercase sticky top-0">
                            <tr>
                              <th className="px-3 py-2">{ui.modalTableItem}</th>
                              <th className="px-3 py-2">{ui.modalTableMetric}</th>
                              <th className="px-3 py-2">{ui.modalTableValue}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {classicalResult.rows.map((row, rIdx) => (
                              <tr key={`${row.id}-${rIdx}`} className="hover:bg-white/5">
                                <td className="px-3 py-2 text-slate-200 font-semibold">{row.label}</td>
                                <td className="px-3 py-2 text-slate-400">{row.metricLabel}</td>
                                <td className={`px-3 py-2 font-bold ${
                                  row.status === 'optimal'
                                    ? 'text-emerald-300'
                                    : row.status === 'attention'
                                      ? 'text-amber-300'
                                      : 'text-slate-300'
                                }`}>
                                  {row.metricValue}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Descrizione Semplice */}
              <div className="flex flex-col gap-2 p-4 bg-slate-900/60 border border-white/10 rounded-xl">
                <h4 className="font-mono text-xs font-bold text-cyan-400">{ui.modalOutcomeTitle}</h4>
                <div className="text-sm font-sans text-slate-300 leading-relaxed">
                  {isQuantumScenario ? (
                    <p>
                      {quantumOutcome.part1}
                      <strong className="text-amber-300">{quantumOutcome.bold1}</strong> /
                      <strong className="text-amber-300">{quantumOutcome.bold2}</strong>
                      {quantumOutcome.part2}
                      <strong className="text-cyan-300">{quantumOutcome.bold3}</strong>
                      {quantumOutcome.part3}
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2 list-disc list-inside text-xs text-slate-300 font-mono">
                      {ui.modalOutcomeClassicalItems.map((item, idx) => (
                        <li key={idx}>
                          <strong className="text-white">{item.bold}</strong> {item.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Guida Umana Quotidiana & Azioni Pratiche (Solo Calcolo Classico) */}
              {!isQuantumScenario && classicalResult?.humanGuide && (
                <div className="p-5 bg-gradient-to-br from-emerald-950/35 via-slate-900/90 to-cyan-950/25 border border-emerald-400/35 rounded-xl flex flex-col gap-4 shadow-lg">
                  <div className="flex items-start gap-3 border-b border-white/10 pb-3">
                    <div className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0 mt-0.5">
                      <Lightbulb className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h4 className="font-sans text-sm sm:text-base font-bold text-emerald-300">
                        {classicalResult.humanGuide.sectionTitle}
                      </h4>
                      <p className="font-sans text-xs text-slate-300">
                        {classicalResult.humanGuide.sectionSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="p-3.5 rounded-lg bg-slate-950/75 border border-white/10 flex flex-col gap-1.5">
                      <span className="font-sans text-xs font-bold text-cyan-300 uppercase tracking-wide">
                        {classicalResult.humanGuide.whatAnalyzedLabel}
                      </span>
                      <p className="font-sans text-sm text-slate-100 leading-relaxed">
                        {classicalResult.humanGuide.whatWasAnalyzed}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-slate-950/75 border border-white/10 flex flex-col gap-1.5">
                      <span className="font-sans text-xs font-bold text-amber-300 uppercase tracking-wide">
                        {classicalResult.humanGuide.meaningLabel}
                      </span>
                      <p className="font-sans text-sm text-slate-100 leading-relaxed">
                        {classicalResult.humanGuide.whatItMeans}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-500/25 flex flex-col gap-2.5">
                    <div className="flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-emerald-300 shrink-0" />
                      <span className="font-sans text-xs font-bold text-emerald-300 uppercase tracking-wide">
                        {classicalResult.humanGuide.actionsLabel}
                      </span>
                    </div>
                    <ol className="flex flex-col gap-2">
                      {classicalResult.humanGuide.suggestedActions.map((act, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 font-sans text-sm text-slate-100 leading-relaxed">
                          <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {!isInline && onClose && (
                <div className="flex justify-center mt-2">
                  <button
                    onClick={onClose}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs rounded-lg transition-all cursor-pointer"
                  >
                    {ui.modalCloseBtn}
                  </button>
                </div>
              )}

      </div>
    </div>
  );
}

export default function EndInterviewModal({
  isOpen, onClose, ...rest
}: EndInterviewModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-5xl bg-slate-950 border border-white/20 rounded-xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          >
            <EndInterviewResultsView onClose={onClose} {...rest} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
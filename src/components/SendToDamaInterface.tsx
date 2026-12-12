import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Brain,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Cpu,
  Download,
  FileCode2,
  Network,
  RotateCcw,
  Terminal,
  AlertTriangle,
} from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import {
  DEFAULT_CUSTOM_QASM,
  GeneratedCodeResult,
  NoxCircuitType,
  NoxWizardParams,
  PulseWaveformType,
  QUANTUM_SCENARIOS,
  QuantumScenario,
  ScenarioId,
  SolMaterialsParams,
  SolMaterialsSystemType,
  SolOptimizationParams,
  SolOptimizationProblemType,
  generateNoxCode,
  generateSolMaterialsCode,
  generateSolOptimizationCode,
  parseEdgeList,
} from '../lib/cinecaQuantumGenerator';

interface Props {
  onBack: () => void;
}

const SCENARIO_ICON_MAP: Record<QuantumScenario['iconKey'], React.ElementType> = {
  circuit: Cpu,
  network: Network,
  atom: Atom,
  brain: Brain,
  compass: Compass,
};

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export default function SendToDamaInterface({ onBack }: Props) {
  const { t } = useTranslation();
  const wizardSectionRef = useRef<HTMLElement | null>(null);

  // Selected scenario & 3-step wizard position
  const [selectedScenarioId, setSelectedScenarioId] = useState<ScenarioId | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);

  // Clipboard & SLURM preview UI states
  const [copiedTarget, setCopiedTarget] = useState<'python' | 'slurm' | null>(null);
  const [showSlurmPreview, setShowSlurmPreview] = useState<boolean>(false);

  // NOX wizard state (Scenarios 1, 4, 5)
  const [noxParams, setNoxParams] = useState<NoxWizardParams>({
    circuitType: 'bell_state',
    customQasm: DEFAULT_CUSTOM_QASM,
    shots: 1024,
    numQubits: 3,
    backendName: '',
  });

  // SOL Optimization wizard state (Scenario 2)
  const [solOptParams, setSolOptParams] = useState<SolOptimizationParams>({
    problemType: 'mis',
    misNodes: 5,
    misEdges: '0-1, 1-2, 2-3, 3-4, 0-4',
    coloringNodes: 4,
    coloringColors: 3,
    coloringEdges: '0-1, 1-2, 2-3, 3-0, 0-2',
    evVehicles: 4,
    evTimeSlots: 6,
    evConstraints: '',
    shots: 1000,
  });

  // SOL Materials/Chemistry wizard state (Scenario 3)
  const [solMatParams, setSolMatParams] = useState<SolMaterialsParams>({
    systemType: 'spin_chain_1d',
    numAtoms: 4,
    interactionStrength: 1.0,
    evolutionTime: 1.0,
    waveform: 'Blackman',
    shots: 1024,
  });

  const selectedScenario = useMemo(
    () => QUANTUM_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? null,
    [selectedScenarioId]
  );

  // Live code generation updated whenever any parameter changes
  const generatedResult: GeneratedCodeResult | null = useMemo(() => {
    if (!selectedScenario) return null;
    if (selectedScenario.wizardType === 'nox_circuit') {
      return generateNoxCode(noxParams);
    }
    if (selectedScenario.wizardType === 'sol_optimization') {
      return generateSolOptimizationCode(solOptParams);
    }
    return generateSolMaterialsCode(solMatParams);
  }, [selectedScenario, noxParams, solOptParams, solMatParams]);

  const handleSelectScenario = (scenario: QuantumScenario) => {
    setSelectedScenarioId(scenario.id);
    setWizardStep(1);
    setShowSlurmPreview(false);
    setCopiedTarget(null);

    // Sensible circuit default when entering NOX variants
    if (scenario.id === 'explore_guided') {
      setNoxParams((prev) => ({
        ...prev,
        circuitType: 'bell_state',
        numQubits: 2,
      }));
    } else if (scenario.id === 'gate_circuit' || scenario.id === 'quantum_ml') {
      setNoxParams((prev) => ({
        ...prev,
        numQubits: prev.numQubits < 2 ? 3 : prev.numQubits,
      }));
    }

    window.requestAnimationFrame(() => {
      wizardSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleResetScenario = () => {
    setSelectedScenarioId(null);
    setWizardStep(1);
    setShowSlurmPreview(false);
    setCopiedTarget(null);
  };

  const handleStepBack = () => {
    if (wizardStep > 1) {
      setWizardStep((prev) => (prev - 1) as 1 | 2 | 3);
    } else {
      handleResetScenario();
    }
  };

  const handleStepNext = () => {
    if (wizardStep < 3) {
      setWizardStep((prev) => (prev + 1) as 1 | 2 | 3);
    }
  };

  const handleCopyCode = async (text: string, target: 'python' | 'slurm') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((curr) => (curr === target ? null : curr));
      }, 2200);
    } catch {
      // Clipboard fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.className = 'sr-only';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((curr) => (curr === target ? null : curr));
      }, 2200);
    }
  };

  const isSol = selectedScenario?.machine === 'SOL';

  const parsedMisEdgesCount = useMemo(
    () => parseEdgeList(solOptParams.misEdges, Math.max(1, solOptParams.misNodes - 1)).length,
    [solOptParams.misEdges, solOptParams.misNodes]
  );

  const parsedColoringEdgesCount = useMemo(
    () => parseEdgeList(solOptParams.coloringEdges, Math.max(1, solOptParams.coloringNodes - 1)).length,
    [solOptParams.coloringEdges, solOptParams.coloringNodes]
  );

  const stepLabels: [string, string, string] = useMemo(() => {
    if (!selectedScenario) return ['Tipo', 'Parametri', 'Codice'];
    if (selectedScenario.wizardType === 'nox_circuit') {
      return ['Tipo di circuito', 'Parametri di esecuzione', 'Riepilogo e codice generato'];
    }
    if (selectedScenario.wizardType === 'sol_optimization') {
      return ['Tipo di problema', 'Parametri del problema', 'Riepilogo e codice generato'];
    }
    return ['Tipo di sistema', 'Parametri fisici', 'Riepilogo e codice generato'];
  }, [selectedScenario]);

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-24 relative text-slate-100 overflow-y-auto scrollbar-hide">
      {/* Top navigation row */}
      <nav className="shrink-0 flex items-center justify-between gap-4 border-b border-slate-800/90 pb-3 mb-6">
        <button
          id="dama-back-home-btn"
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors py-1.5 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>{t('dash_back_home')}</span>
        </button>

        <div className="text-xs font-mono text-slate-400 whitespace-nowrap shrink-0">
          CINECA Quantum · NOX / SOL
        </div>
      </nav>

      {/* 1. HEADER */}
      <header className="mb-8">
        <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white mb-2.5 max-w-3xl">
          CINECA Quantum — Cosa vuoi calcolare?
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          Scegli lo scenario: il sistema selezionerà automaticamente la macchina più adatta (NOX o SOL) e genererà il codice pronto per l&apos;uso.
        </p>
      </header>

      {/* 2. SEZIONE "SCEGLI LO SCENARIO" */}
      <section aria-labelledby="scenario-heading" className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 id="scenario-heading" className="text-lg sm:text-xl font-display font-semibold text-white">
            Scegli lo scenario
          </h2>
          {selectedScenario && (
            <button
              type="button"
              onClick={handleResetScenario}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900/70 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Azzera scelta</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {QUANTUM_SCENARIOS.map((scenario) => {
            const Icon = SCENARIO_ICON_MAP[scenario.iconKey];
            const isSelected = selectedScenarioId === scenario.id;
            const targetsSol = scenario.machine === 'SOL';

            return (
              <button
                key={scenario.id}
                id={`scenario-card-${scenario.id}`}
                type="button"
                onClick={() => handleSelectScenario(scenario)}
                aria-pressed={isSelected}
                className={`group text-left flex flex-col justify-between p-5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? targetsSol
                      ? 'bg-[#121620] border-amber-400 ring-1 ring-amber-400/50 focus-visible:ring-amber-400'
                      : 'bg-[#101822] border-cyan-400 ring-1 ring-cyan-400/50 focus-visible:ring-cyan-400'
                    : 'bg-[#0C1018] border-slate-800 hover:border-slate-600 hover:bg-[#101521] focus-visible:ring-cyan-400'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        targetsSol
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {isSelected && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-mono font-medium ${
                          targetsSol ? 'text-amber-300' : 'text-cyan-300'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Selezionato</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-display font-semibold text-white mb-2 leading-snug">
                    {scenario.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                    {scenario.description}
                  </p>
                </div>

                {/* Destination machine badge (non-selectable informative label) */}
                <div
                  className={`mt-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono leading-snug ${
                    targetsSol
                      ? 'bg-amber-950/35 border-amber-500/35 text-amber-200'
                      : 'bg-cyan-950/35 border-cyan-500/35 text-cyan-200'
                  }`}
                >
                  <span className="font-bold shrink-0">{scenario.machine}</span>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span>{scenario.badgeText}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* CONFIRMATION BANNER + 3. CONDITIONAL WIZARD (hidden until a scenario is chosen) */}
      {selectedScenario && generatedResult && (
        <section
          ref={wizardSectionRef}
          aria-live="polite"
          className="space-y-6 mb-8"
        >
          {/* Confirmation Box */}
          <div
            id="scenario-confirmation-box"
            className={`p-4 sm:p-5 rounded-xl border ${
              isSol
                ? 'bg-amber-950/20 border-amber-500/40'
                : 'bg-cyan-950/20 border-cyan-500/40'
            }`}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className={`w-5 h-5 mt-0.5 shrink-0 ${
                  isSol ? 'text-amber-300' : 'text-cyan-300'
                }`}
              />
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                In base alla tua scelta, utilizzerai{' '}
                <strong className={isSol ? 'text-amber-300 font-semibold' : 'text-cyan-300 font-semibold'}>
                  {selectedScenario.machine}
                </strong>
                . Motivo: {selectedScenario.confirmationReason}
              </p>
            </div>
          </div>

          {/* 3-Step Conditional Wizard */}
          <div className="bg-[#0B0F17] border border-slate-800 rounded-xl p-5 sm:p-7">
            {/* Wizard Top Bar + Progress Indicator */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800">
              <div>
                <div className="text-xs font-mono text-slate-400 mb-1 tabular-nums">
                  {selectedScenario.title} · Step {wizardStep}/3
                </div>
                <h3 className="text-lg sm:text-xl font-display font-semibold text-white">
                  {stepLabels[wizardStep - 1]}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0" role="tablist" aria-label="Avanzamento wizard">
                {([1, 2, 3] as const).map((stepNum) => {
                  const isActive = wizardStep === stepNum;
                  const isDone = wizardStep > stepNum;
                  return (
                    <button
                      key={stepNum}
                      type="button"
                      onClick={() => setWizardStep(stepNum)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? isSol
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                            : 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold'
                          : isDone
                          ? 'bg-slate-800/80 border-slate-600 text-slate-200 hover:border-slate-500'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Step {stepNum}/3
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-6">
              <div
                className={`h-full transition-all duration-200 ${
                  isSol ? 'bg-amber-400' : 'bg-cyan-400'
                }`}
                style={{ width: `${(wizardStep / 3) * 100}%` }}
              />
            </div>

            {/* ==================== WIZARD NOX (CARDS 1, 4, 5) ==================== */}
            {selectedScenario.wizardType === 'nox_circuit' && (
              <div>
                {wizardStep === 1 && (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="nox-circuit-type"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Tipo di circuito
                      </label>
                      <select
                        id="nox-circuit-type"
                        value={noxParams.circuitType}
                        onChange={(e) =>
                          setNoxParams((prev) => ({
                            ...prev,
                            circuitType: e.target.value as NoxCircuitType,
                          }))
                        }
                        className="w-full max-w-md bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option value="bell_state">Bell State</option>
                        <option value="qft_3qubit">QFT 3 qubit</option>
                        <option value="custom_qasm">Circuito personalizzato (incolla QASM)</option>
                      </select>
                    </div>

                    {noxParams.circuitType === 'custom_qasm' && (
                      <div>
                        <label
                          htmlFor="nox-custom-qasm"
                          className="block text-sm font-medium text-slate-200 mb-2"
                        >
                          Codice OpenQASM personalizzato
                        </label>
                        <textarea
                          id="nox-custom-qasm"
                          rows={9}
                          value={noxParams.customQasm}
                          onChange={(e) =>
                            setNoxParams((prev) => ({ ...prev, customQasm: e.target.value }))
                          }
                          placeholder="Incolla qui il tuo codice OPENQASM 2.0..."
                          className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-xs sm:text-sm font-mono text-cyan-100 focus:outline-none focus:border-cyan-400 leading-relaxed"
                        />
                        <p className="mt-1.5 text-xs text-slate-400">
                          Il blocco QASM verrà importato automaticamente tramite <code className="font-mono text-slate-300">QuantumCircuit.from_qasm_str</code>.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div>
                      <label
                        htmlFor="nox-shots"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Numero di shots
                      </label>
                      <input
                        id="nox-shots"
                        type="number"
                        min={1}
                        max={100000}
                        value={noxParams.shots}
                        onChange={(e) =>
                          setNoxParams((prev) => ({
                            ...prev,
                            shots: Number(e.target.value) || 1024,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-cyan-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Default consigliato: 1024</p>
                    </div>

                    <div>
                      <label
                        htmlFor="nox-qubits"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Numero di qubit
                      </label>
                      <input
                        id="nox-qubits"
                        type="number"
                        min={2}
                        max={54}
                        value={noxParams.numQubits}
                        onChange={(e) =>
                          setNoxParams((prev) => ({
                            ...prev,
                            numQubits: Number(e.target.value) || 3,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-cyan-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Capacità NOX: fino a 54 qubit</p>
                    </div>

                    <div>
                      <label
                        htmlFor="nox-backend"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Nome del backend (opzionale)
                      </label>
                      <input
                        id="nox-backend"
                        type="text"
                        value={noxParams.backendName}
                        onChange={(e) =>
                          setNoxParams((prev) => ({ ...prev, backendName: e.target.value }))
                        }
                        placeholder="es. iqm_apollo oppure vuoto per emulatore"
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Se vuoto usa qiskit_aer_simulator</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== WIZARD SOL — OTTIMIZZAZIONE (CARD 2) ==================== */}
            {selectedScenario.wizardType === 'sol_optimization' && (
              <div>
                {wizardStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="sol-opt-problem-type"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Tipo di problema
                      </label>
                      <select
                        id="sol-opt-problem-type"
                        value={solOptParams.problemType}
                        onChange={(e) =>
                          setSolOptParams((prev) => ({
                            ...prev,
                            problemType: e.target.value as SolOptimizationProblemType,
                          }))
                        }
                        className="w-full max-w-lg bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="mis">Maximum Independent Set</option>
                        <option value="graph_coloring">Colorazione di grafi</option>
                        <option value="ev_charging">
                          Pianificazione della ricarica di veicoli elettrici
                        </option>
                      </select>
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="space-y-5">
                    {solOptParams.problemType === 'mis' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div>
                          <label
                            htmlFor="mis-nodes"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Numero di nodi
                          </label>
                          <input
                            id="mis-nodes"
                            type="number"
                            min={2}
                            max={40}
                            value={solOptParams.misNodes}
                            onChange={(e) =>
                              setSolOptParams((prev) => ({
                                ...prev,
                                misNodes: Number(e.target.value) || 5,
                              }))
                            }
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor="mis-edges"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Lista di archi (es. &quot;0-1, 1-2, 2-3&quot;)
                          </label>
                          <input
                            id="mis-edges"
                            type="text"
                            value={solOptParams.misEdges}
                            onChange={(e) =>
                              setSolOptParams((prev) => ({ ...prev, misEdges: e.target.value }))
                            }
                            placeholder="0-1, 1-2, 2-3"
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                          <p className="mt-1 text-xs text-slate-400 tabular-nums">
                            Archi validi rilevati (indici 0..{Math.max(1, solOptParams.misNodes - 1)}): {parsedMisEdgesCount}
                          </p>
                        </div>
                      </div>
                    )}

                    {solOptParams.problemType === 'graph_coloring' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div>
                          <label
                            htmlFor="coloring-nodes"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Numero di nodi
                          </label>
                          <input
                            id="coloring-nodes"
                            type="number"
                            min={2}
                            max={30}
                            value={solOptParams.coloringNodes}
                            onChange={(e) =>
                              setSolOptParams((prev) => ({
                                ...prev,
                                coloringNodes: Number(e.target.value) || 4,
                              }))
                            }
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="coloring-colors"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Numero di colori
                          </label>
                          <input
                            id="coloring-colors"
                            type="number"
                            min={2}
                            max={6}
                            value={solOptParams.coloringColors}
                            onChange={(e) =>
                              setSolOptParams((prev) => ({
                                ...prev,
                                coloringColors: Number(e.target.value) || 3,
                              }))
                            }
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="coloring-edges"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Lista di archi
                          </label>
                          <input
                            id="coloring-edges"
                            type="text"
                            value={solOptParams.coloringEdges}
                            onChange={(e) =>
                              setSolOptParams((prev) => ({
                                ...prev,
                                coloringEdges: e.target.value,
                              }))
                            }
                            placeholder="0-1, 1-2, 2-3, 3-0"
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                          <p className="mt-1 text-xs text-slate-400 tabular-nums">
                            Archi validi rilevati: {parsedColoringEdgesCount}
                          </p>
                        </div>
                      </div>
                    )}

                    {solOptParams.problemType === 'ev_charging' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <label
                              htmlFor="ev-vehicles"
                              className="block text-sm font-medium text-slate-200 mb-2"
                            >
                              Numero di veicoli
                            </label>
                            <input
                              id="ev-vehicles"
                              type="number"
                              min={1}
                              max={20}
                              value={solOptParams.evVehicles}
                              onChange={(e) =>
                                setSolOptParams((prev) => ({
                                  ...prev,
                                  evVehicles: Number(e.target.value) || 4,
                                }))
                              }
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="ev-slots"
                              className="block text-sm font-medium text-slate-200 mb-2"
                            >
                              Numero di slot temporali
                            </label>
                            <input
                              id="ev-slots"
                              type="number"
                              min={2}
                              max={24}
                              value={solOptParams.evTimeSlots}
                              onChange={(e) =>
                                setSolOptParams((prev) => ({
                                  ...prev,
                                  evTimeSlots: Number(e.target.value) || 6,
                                }))
                              }
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="ev-constraints"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Vincoli aggiuntivi (opzionale)
                          </label>
                          <textarea
                            id="ev-constraints"
                            rows={3}
                            value={solOptParams.evConstraints}
                            onChange={(e) =>
                              setSolOptParams((prev) => ({
                                ...prev,
                                evConstraints: e.target.value,
                              }))
                            }
                            placeholder="es. Massimo 2 veicoli in ricarica contemporanea nello slot 3; priorità flotta 1."
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>
                    )}

                    <div className="max-w-xs">
                      <label
                        htmlFor="sol-opt-shots"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Numero di campioni (shots)
                      </label>
                      <input
                        id="sol-opt-shots"
                        type="number"
                        min={50}
                        max={20000}
                        value={solOptParams.shots}
                        onChange={(e) =>
                          setSolOptParams((prev) => ({
                            ...prev,
                            shots: Number(e.target.value) || 1000,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== WIZARD SOL — MATERIALI / CHIMICA (CARD 3) ==================== */}
            {selectedScenario.wizardType === 'sol_materials' && (
              <div>
                {wizardStep === 1 && (
                  <div>
                    <label
                      htmlFor="sol-mat-system-type"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      Tipo di sistema
                    </label>
                    <select
                      id="sol-mat-system-type"
                      value={solMatParams.systemType}
                      onChange={(e) =>
                        setSolMatParams((prev) => ({
                          ...prev,
                          systemType: e.target.value as SolMaterialsSystemType,
                        }))
                      }
                      className="w-full max-w-lg bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="spin_chain_1d">Catena di spin 1D</option>
                      <option value="lattice_2d">Reticolo 2D</option>
                      <option value="small_molecule_ising">Piccola molecola (modello di Ising)</option>
                    </select>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div>
                      <label
                        htmlFor="mat-atoms"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Numero di atomi
                      </label>
                      <input
                        id="mat-atoms"
                        type="number"
                        min={2}
                        max={140}
                        value={solMatParams.numAtoms}
                        onChange={(e) =>
                          setSolMatParams((prev) => ({
                            ...prev,
                            numAtoms: Number(e.target.value) || 4,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Default: 4 (SOL hardware fino a 140)</p>
                    </div>

                    <div>
                      <label
                        htmlFor="mat-interaction"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Forza di interazione
                      </label>
                      <input
                        id="mat-interaction"
                        type="number"
                        step={0.1}
                        min={0.1}
                        max={10}
                        value={solMatParams.interactionStrength}
                        onChange={(e) =>
                          setSolMatParams((prev) => ({
                            ...prev,
                            interactionStrength: Number(e.target.value) || 1.0,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Default: 1.0 (scala spaziatura atomica)</p>
                    </div>

                    <div>
                      <label
                        htmlFor="mat-evolution-time"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Tempo di evoluzione (µs)
                      </label>
                      <input
                        id="mat-evolution-time"
                        type="number"
                        step={0.1}
                        min={0.1}
                        max={10}
                        value={solMatParams.evolutionTime}
                        onChange={(e) =>
                          setSolMatParams((prev) => ({
                            ...prev,
                            evolutionTime: Number(e.target.value) || 1.0,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Default: 1.0 µs (1000 ns)</p>
                    </div>

                    <div>
                      <label
                        htmlFor="mat-waveform"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Forma d&apos;onda dell&apos;impulso
                      </label>
                      <select
                        id="mat-waveform"
                        value={solMatParams.waveform}
                        onChange={(e) =>
                          setSolMatParams((prev) => ({
                            ...prev,
                            waveform: e.target.value as PulseWaveformType,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Blackman">Blackman</option>
                        <option value="Gaussian">Gaussian</option>
                        <option value="custom">custom</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="mat-shots"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        Numero di shots
                      </label>
                      <input
                        id="mat-shots"
                        type="number"
                        min={50}
                        max={20000}
                        value={solMatParams.shots}
                        onChange={(e) =>
                          setSolMatParams((prev) => ({
                            ...prev,
                            shots: Number(e.target.value) || 1024,
                          }))
                        }
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">Campionamenti finali</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== STEP 3: RIEPILOGO E CODICE GENERATO ==================== */}
            {wizardStep === 3 && (
              <div className="space-y-5">
                {/* Prominent Machine Target Label */}
                <div
                  id="generated-machine-banner"
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border ${
                    isSol
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                      : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Terminal className="w-5 h-5 shrink-0" />
                    <span className="font-mono text-sm sm:text-base font-bold tracking-wide">
                      {generatedResult.machineBanner}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-300">
                    {isSol ? 'Framework: Pulser' : 'Framework: Qiskit'}
                  </span>
                </div>

                {/* Action buttons bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      id="copy-generated-code-btn"
                      type="button"
                      onClick={() => handleCopyCode(generatedResult.pythonCode, 'python')}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isSol
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                      }`}
                    >
                      {copiedTarget === 'python' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Codice copiato</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copia codice</span>
                        </>
                      )}
                    </button>

                    <button
                      id="download-slurm-btn"
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          `${generatedResult.filenamePrefix}.slurm`,
                          generatedResult.slurmScript
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      <span>Scarica script SLURM</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSlurmPreview((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600 bg-slate-900/60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>
                      {showSlurmPreview ? 'Nascondi anteprima SLURM' : 'Anteprima script SLURM'}
                    </span>
                  </button>
                </div>

                {/* Generated Python Code <pre> */}
                <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-400">
                    <span>{generatedResult.filenamePrefix}.py</span>
                    <span>Aggiornamento in tempo reale attivo</span>
                  </div>
                  <pre
                    id="generated-python-code"
                    className="p-4 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto max-h-[460px] overflow-y-auto leading-relaxed"
                  >
                    <code>{generatedResult.pythonCode}</code>
                  </pre>
                </div>

                {/* Optional SLURM Preview */}
                {showSlurmPreview && (
                  <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-400">
                      <span>{generatedResult.filenamePrefix}.slurm</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(generatedResult.slurmScript, 'slurm')}
                        className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        {copiedTarget === 'slurm' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Copiato</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copia SLURM</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                      <code>{generatedResult.slurmScript}</code>
                    </pre>
                  </div>
                )}

                {/* Template Warning Notice */}
                <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/35 bg-amber-950/20 text-amber-100">
                  <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {generatedResult.warningMessage}
                  </p>
                </div>
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="mt-7 pt-5 border-t border-slate-800 flex items-center justify-between gap-4">
              <button
                id="wizard-back-btn"
                type="button"
                onClick={handleStepBack}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Indietro</span>
              </button>

              {wizardStep < 3 ? (
                <button
                  id="wizard-next-btn"
                  type="button"
                  onClick={handleStepNext}
                  className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSol
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                  }`}
                >
                  <span>Avanti</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetScenario}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Cambia scenario</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. FOOTER */}
      <footer className="mt-auto pt-5 border-t border-slate-800/80 text-xs sm:text-sm text-slate-400 leading-relaxed">
        La generazione del codice avviene nel browser. Il codice generato è chiaramente etichettato per NOX o SOL. L&apos;uso successivo nel proprio ambiente CINECA è a discrezione dell&apos;utente.
      </footer>
    </div>
  );
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  HelpCircle,
  History,
  RotateCcw,
  Server,
  SlidersHorizontal,
  Stethoscope,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import {
  CATEGORIES,
  CategoryName,
  DEFAULT_CUSTOM_QASM,
  DEFAULT_NOX_QISKIT_INPUT,
  DEFAULT_SOL_GRAPH_INPUT,
  DEFAULT_SOL_MOLECULE_INPUT,
  ErrorDiagnosisResult,
  ExecutionMode,
  GeneratedCodeBundle,
  InputSchemaType,
  NoxCircuitType,
  NoxQiskitInputState,
  NoxWizardParams,
  QUANTUM_SCENARIOS,
  QuantumScenario,
  SolGraphInputState,
  SolMoleculeInputState,
  SolWaveformType,
  SolWizardParams,
  ValidatedSolGraphData,
  ValidatedSolMoleculeData,
  ValidatedStep1Data,
  ValidationResult,
  diagnoseCinecaError,
  generateNoxBundle,
  generateSolBundle,
  validateNoxQiskitInput,
  validateSolGraphInput,
  validateSolMoleculeInput,
} from '../lib/cinecaQuantumGenerator';

interface Props {
  onBack: () => void;
}

const WIZARD_STORAGE_KEY = 'cineca-quantum-wizard-state-v1';
const PULSER_DOC_URL = 'https://pulser.readthedocs.io/';
const QISKIT_DOC_URL = 'https://docs.quantum.ibm.com/';
const CINECA_HPC_URL = 'https://www.hpc.cineca.it/';
const CINECA_COMMERCIAL_URL = 'https://www.cineca.it/';
const ICSC_URL = 'https://www.supercomputing-icsc.it/';

const SOL_CHECKLIST_ITEMS: readonly string[] = [
  'Ho verificato che il numero di atomi/nodi sia ≤ 256.',
  "Ho controllato i parametri fisici (durata, ampiezza, detuning, forma d'onda) sull'emulatore.",
  'Ho verificato che il raggio di blocco Rydberg sia coerente con le coordinate inserite.',
  "Ho capito che l'invio effettivo richiede credenziali CINECA e passa dallo scheduler Slurm di Leonardo.",
];

const NOX_CHECKLIST_ITEMS: readonly string[] = [
  'Ho verificato che il numero di qubit sia ≤ 54.',
  "Ho controllato il circuito sull'emulatore AerSimulator prima dell'invio.",
  'Ho verificato che optimization_level sia adeguato al mio caso.',
  "Ho capito che l'invio effettivo richiede credenziali CINECA e passa dallo scheduler Slurm di Leonardo.",
];

interface BestPracticeItem {
  title: string;
  detail: string;
}

const SOL_BEST_PRACTICES: readonly BestPracticeItem[] = [
  {
    title: "Forma d'onda Blackman vs Ramp",
    detail:
      'Blackman riduce le oscillazioni indesiderate ed è consigliata per impulsi adiabatici lunghi. Ramp è una salita lineare, più semplice ma meno robusta.',
  },
  {
    title: 'Detuning finale positivo',
    detail:
      'Un detuning finale positivo favorisce configurazioni con atomi indipendenti (es. Maximum Independent Set). Valori negativi favoriscono stati entangled.',
  },
  {
    title: 'Raggio di blocco Rydberg',
    detail:
      "Deve essere coerente con le distanze tra atomi. Se troppo piccolo, gli archi non vengono 'visti'; se troppo grande, tutti gli atomi interagiscono tra loro.",
  },
  {
    title: 'Shots',
    detail:
      'Per problemi di ottimizzazione, 1000–4000 shots sono tipici. Per simulazioni fisiche, aumenta se vuoi statistiche più accurate.',
  },
];

const NOX_BEST_PRACTICES: readonly BestPracticeItem[] = [
  {
    title: 'optimization_level',
    detail:
      'Livello 0: nessuna ottimizzazione. Livello 1: ottimizzazione leggera. Livello 2: default consigliato. Livello 3: massima ottimizzazione, riduce la profondità del circuito ma richiede più tempo di transpilazione.',
  },
  {
    title: 'Shots',
    detail:
      '1024 è un buon default. Per stime statistiche più precise, aumenta a 4096 o 8192.',
  },
  {
    title: 'Numero di qubit',
    detail:
      'Resta entro 54. Se il problema richiede più qubit, considera la modalità emulatore HPC.',
  },
  {
    title: 'Profondità del circuito',
    detail:
      'Circuiti troppo profondi possono essere disqualificati per tempo di coerenza. Usa optimization_level alto e semplifica le operazioni.',
  },
];

interface SavedWizardState {
  selectedCategory: 'ALL' | CategoryName;
  selectedScenarioId: string | null;
  wizardStep: 1 | 2 | 3;
  executionMode?: ExecutionMode;
  solGraphInput: SolGraphInputState;
  solMoleculeInput: SolMoleculeInputState;
  noxQiskitInput: NoxQiskitInputState;
  solParams: SolWizardParams;
  noxParams: NoxWizardParams;
  checklistSol: [boolean, boolean, boolean, boolean];
  checklistNox: [boolean, boolean, boolean, boolean];
  savedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isBoolQuad(value: unknown): value is [boolean, boolean, boolean, boolean] {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every((item) => typeof item === 'boolean')
  );
}

function parseSavedWizardState(rawJson: string): SavedWizardState | null {
  const parsed: unknown = JSON.parse(rawJson);
  if (!isRecord(parsed)) return null;

  const step = parsed.wizardStep;
  if (step !== 1 && step !== 2 && step !== 3) return null;

  const cat = parsed.selectedCategory;
  const validCat =
    cat === 'ALL' ||
    (typeof cat === 'string' && CATEGORIES.some((c) => c.name === cat));
  if (!validCat) return null;

  const rawScenarioId = parsed.selectedScenarioId;
  if (rawScenarioId !== null && typeof rawScenarioId !== 'string') return null;
  const scenarioId: string | null = typeof rawScenarioId === 'string' ? rawScenarioId : null;

  if (
    !isRecord(parsed.solGraphInput) ||
    !isRecord(parsed.solMoleculeInput) ||
    !isRecord(parsed.noxQiskitInput) ||
    !isRecord(parsed.solParams) ||
    !isRecord(parsed.noxParams)
  ) {
    return null;
  }

  const sg = parsed.solGraphInput;
  const sm = parsed.solMoleculeInput;
  const nq = parsed.noxQiskitInput;
  const sp = parsed.solParams;
  const np = parsed.noxParams;

  if (
    typeof sg.numNodes !== 'number' ||
    typeof sg.edgesText !== 'string' ||
    typeof sg.weightsText !== 'string' ||
    typeof sg.coordsText !== 'string' ||
    typeof sg.rydbergRadiusUm !== 'number'
  ) {
    return null;
  }

  if (
    typeof sm.numAtoms !== 'number' ||
    typeof sm.coordsText !== 'string' ||
    typeof sm.atomicNumbersText !== 'string' ||
    typeof sm.energyCoeffsText !== 'string'
  ) {
    return null;
  }

  if (
    typeof nq.numQubits !== 'number' ||
    typeof nq.featuresText !== 'string' ||
    typeof nq.targetsText !== 'string'
  ) {
    return null;
  }

  if (
    typeof sp.pulseDurationNs !== 'number' ||
    typeof sp.rabiAmplitude !== 'number' ||
    typeof sp.detuningStart !== 'number' ||
    typeof sp.detuningEnd !== 'number' ||
    (sp.waveform !== 'Blackman' && sp.waveform !== 'Ramp') ||
    typeof sp.shots !== 'number' ||
    typeof sp.maxIter !== 'number'
  ) {
    return null;
  }

  if (
    (np.circuitType !== 'parametric_ansatz' &&
      np.circuitType !== 'bell_state' &&
      np.circuitType !== 'qft' &&
      np.circuitType !== 'custom_qasm') ||
    typeof np.customQasm !== 'string' ||
    typeof np.shots !== 'number' ||
    (np.optimizationLevel !== 0 &&
      np.optimizationLevel !== 1 &&
      np.optimizationLevel !== 2 &&
      np.optimizationLevel !== 3) ||
    typeof np.backendName !== 'string' ||
    typeof np.maxIter !== 'number'
  ) {
    return null;
  }

  return {
    selectedCategory: cat as 'ALL' | CategoryName,
    selectedScenarioId: scenarioId,
    wizardStep: step,
    executionMode: parsed.executionMode === 'emulator' ? 'emulator' : 'qpu',
    solGraphInput: {
      numNodes: sg.numNodes,
      edgesText: sg.edgesText,
      weightsText: sg.weightsText,
      coordsText: sg.coordsText,
      rydbergRadiusUm: sg.rydbergRadiusUm,
    },
    solMoleculeInput: {
      numAtoms: sm.numAtoms,
      coordsText: sm.coordsText,
      atomicNumbersText: sm.atomicNumbersText,
      energyCoeffsText: sm.energyCoeffsText,
    },
    noxQiskitInput: {
      numQubits: nq.numQubits,
      featuresText: nq.featuresText,
      targetsText: nq.targetsText,
    },
    solParams: {
      pulseDurationNs: sp.pulseDurationNs,
      rabiAmplitude: sp.rabiAmplitude,
      detuningStart: sp.detuningStart,
      detuningEnd: sp.detuningEnd,
      waveform: sp.waveform,
      shots: sp.shots,
      maxIter: sp.maxIter,
    },
    noxParams: {
      circuitType: np.circuitType,
      customQasm: np.customQasm,
      shots: np.shots,
      optimizationLevel: np.optimizationLevel,
      backendName: np.backendName,
      maxIter: np.maxIter,
    },
    checklistSol: isBoolQuad(parsed.checklistSol)
      ? parsed.checklistSol
      : [false, false, false, false],
    checklistNox: isBoolQuad(parsed.checklistNox)
      ? parsed.checklistNox
      : [false, false, false, false],
    savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : new Date().toISOString(),
  };
}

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

const DEFAULT_SOL_PARAMS: SolWizardParams = {
  pulseDurationNs: 4000,
  rabiAmplitude: 12.57,
  detuningStart: -18.85,
  detuningEnd: 12.57,
  waveform: 'Blackman',
  shots: 1024,
  maxIter: 30,
};

const DEFAULT_NOX_PARAMS: NoxWizardParams = {
  circuitType: 'parametric_ansatz',
  customQasm: DEFAULT_CUSTOM_QASM,
  shots: 1024,
  optimizationLevel: 2,
  backendName: '',
  maxIter: 30,
};

const DEFAULT_CHECKLIST: [boolean, boolean, boolean, boolean] = [false, false, false, false];

export default function SendToDamaInterface({ onBack }: Props) {
  const { t } = useTranslation();
  const feedbackSectionRef = useRef<HTMLElement | null>(null);
  const footerOpportunitiesRef = useRef<HTMLDivElement | null>(null);

  // Livello 1 & 2: Categorie e filtro scenari quantistici / simulabili su HPC (attivi di default)
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | CategoryName>('ALL');
  const [showQuantumOnly, setShowQuantumOnly] = useState<boolean>(true);
  const [showHpcSimulable, setShowHpcSimulable] = useState<boolean>(true);

  // Scenario selezionato, posizione nel Wizard a 3 step e modalità di esecuzione (QPU reale vs Emulatore HPC)
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('qpu');

  // Step 1: Stati di input guidato per i 3 schemi
  const [solGraphInput, setSolGraphInput] = useState<SolGraphInputState>(DEFAULT_SOL_GRAPH_INPUT);
  const [solMoleculeInput, setSolMoleculeInput] = useState<SolMoleculeInputState>(
    DEFAULT_SOL_MOLECULE_INPUT
  );
  const [noxQiskitInput, setNoxQiskitInput] = useState<NoxQiskitInputState>(DEFAULT_NOX_QISKIT_INPUT);

  // Step 2: Parametri quantistici e max_iter + Accordion Best Practice (chiuso di default)
  const [solParams, setSolParams] = useState<SolWizardParams>(DEFAULT_SOL_PARAMS);
  const [noxParams, setNoxParams] = useState<NoxWizardParams>(DEFAULT_NOX_PARAMS);
  const [isBestPracticesOpen, setIsBestPracticesOpen] = useState<boolean>(false);

  // Step 3: Checklist autocontrollo non bloccante + stato copia/salvataggio
  const [checklistSol, setChecklistSol] =
    useState<[boolean, boolean, boolean, boolean]>(DEFAULT_CHECKLIST);
  const [checklistNox, setChecklistNox] =
    useState<[boolean, boolean, boolean, boolean]>(DEFAULT_CHECKLIST);
  const [copiedTarget, setCopiedTarget] = useState<'python' | 'slurm' | null>(null);
  const [manualSaveMessage, setManualSaveMessage] = useState<string | null>(null);

  // Aggiunta 2: Ripristino sessione salvata & gestione errori localStorage
  const [pendingSavedState, setPendingSavedState] = useState<SavedWizardState | null>(null);
  const [hasCheckedStorage, setHasCheckedStorage] = useState<boolean>(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [footerClearNotice, setFooterClearNotice] = useState<string | null>(null);

  // Aggiunta 4: Accordion "Errori comuni e come risolverli" (chiuso di default)
  const [isCommonErrorsOpen, setIsCommonErrorsOpen] = useState<boolean>(false);

  // Aggiunta 8: Diagnostica errori CINECA Quantum
  const [diagnosticInput, setDiagnosticInput] = useState<string>('');
  const [diagnosisResult, setDiagnosisResult] = useState<ErrorDiagnosisResult | null>(null);
  const [copiedDiagnosis, setCopiedDiagnosis] = useState<boolean>(false);

  // Aggiunta 11: Modal "Come ottenere l'accesso?"
  const [isAccessModalOpen, setIsAccessModalOpen] = useState<boolean>(false);

  // Caricamento iniziale stato salvato da localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WIZARD_STORAGE_KEY);
      if (raw) {
        const parsed = parseSavedWizardState(raw);
        if (parsed) {
          setPendingSavedState(parsed);
        } else {
          window.localStorage.removeItem(WIZARD_STORAGE_KEY);
          setStorageWarning(
            'Dati di sessione precedenti danneggiati o non più compatibili: ripristinata una sessione pulita.'
          );
        }
      }
    } catch {
      setStorageWarning(
        'Impossibile leggere lo stato salvato in localStorage (archiviazione non disponibile o JSON corrotto).'
      );
    } finally {
      setHasCheckedStorage(true);
    }
  }, []);

  const persistWizardState = (showFeedback = false) => {
    const payload: SavedWizardState = {
      selectedCategory,
      selectedScenarioId,
      wizardStep,
      executionMode,
      solGraphInput,
      solMoleculeInput,
      noxQiskitInput,
      solParams,
      noxParams,
      checklistSol,
      checklistNox,
      savedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify(payload));
      setStorageWarning(null);
      if (showFeedback) {
        setManualSaveMessage('Sessione salvata');
        window.setTimeout(() => setManualSaveMessage(null), 2400);
      }
    } catch {
      setStorageWarning(
        'Impossibile salvare lo stato in localStorage (quota superata o archiviazione bloccata dal browser).'
      );
    }
  };

  // Salvataggio automatico quando lo stato cambia (dopo risoluzione dell'eventuale banner Riprendi/Inizia da zero)
  useEffect(() => {
    if (!hasCheckedStorage || pendingSavedState !== null) return;
    if (!selectedScenarioId && selectedCategory === 'ALL') return;
    persistWizardState(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hasCheckedStorage,
    pendingSavedState,
    selectedCategory,
    selectedScenarioId,
    wizardStep,
    executionMode,
    solGraphInput,
    solMoleculeInput,
    noxQiskitInput,
    solParams,
    noxParams,
    checklistSol,
    checklistNox,
  ]);

  const handleResumeSavedSession = () => {
    if (!pendingSavedState) return;
    setSelectedCategory(pendingSavedState.selectedCategory);
    setSelectedScenarioId(pendingSavedState.selectedScenarioId);
    setWizardStep(pendingSavedState.wizardStep);
    setExecutionMode(pendingSavedState.executionMode ?? 'qpu');
    setSolGraphInput(pendingSavedState.solGraphInput);
    setSolMoleculeInput(pendingSavedState.solMoleculeInput);
    setNoxQiskitInput(pendingSavedState.noxQiskitInput);
    setSolParams(pendingSavedState.solParams);
    setNoxParams(pendingSavedState.noxParams);
    setChecklistSol(pendingSavedState.checklistSol);
    setChecklistNox(pendingSavedState.checklistNox);
    setPendingSavedState(null);
  };

  const handleDiscardSavedSession = (fromFooter = false) => {
    try {
      window.localStorage.removeItem(WIZARD_STORAGE_KEY);
      setStorageWarning(null);
      if (fromFooter) {
        setFooterClearNotice('Sessione salvata cancellata');
        window.setTimeout(() => setFooterClearNotice(null), 2400);
      }
    } catch {
      setStorageWarning('Impossibile accedere a localStorage per cancellare la sessione salvata.');
    }
    setPendingSavedState(null);
  };

  const selectedScenario = useMemo(
    () => QUANTUM_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? null,
    [selectedScenarioId]
  );

  const visibleScenariosByCategory = useMemo(() => {
    const activeCategories =
      selectedCategory === 'ALL'
        ? CATEGORIES
        : CATEGORIES.filter((c) => c.name === selectedCategory);

    return activeCategories.map((cat) => {
      const allInCat = QUANTUM_SCENARIOS.filter((s) => s.category === cat.name);
      const visible = showQuantumOnly
        ? allInCat.filter((s) => s.route !== 'classical')
        : allInCat;
      return {
        category: cat,
        scenarios: visible,
        totalCount: allInCat.length,
        quantumCount: allInCat.filter((s) => s.route !== 'classical').length,
      };
    });
  }, [selectedCategory, showQuantumOnly]);

  const totalVisibleCount = useMemo(
    () => visibleScenariosByCategory.reduce((acc, g) => acc + g.scenarios.length, 0),
    [visibleScenariosByCategory]
  );

  const totalQuantumCount = useMemo(
    () => QUANTUM_SCENARIOS.filter((s) => s.route !== 'classical').length,
    []
  );

  const isClassicalSelected = selectedScenario?.route === 'classical';
  const isSol = selectedScenario?.route === 'SOL';
  const activeSchema: InputSchemaType = selectedScenario?.inputSchema ?? 'SOL-GRAFO';

  // Validazione live Step 1 in base allo schema dello scenario selezionato
  const step1Validation: ValidationResult<ValidatedStep1Data> = useMemo(() => {
    if (activeSchema === 'SOL-MOLECOLA') {
      return validateSolMoleculeInput(solMoleculeInput);
    }
    if (activeSchema === 'NOX-QISKIT') {
      return validateNoxQiskitInput(noxQiskitInput);
    }
    return validateSolGraphInput(solGraphInput);
  }, [activeSchema, solGraphInput, solMoleculeInput, noxQiskitInput]);

  // Generazione live di codice Python + Slurm dai dati dello Step 1, parametri Step 2 e modalità (QPU reale / Emulatore HPC)
  const generatedBundle: GeneratedCodeBundle | null = useMemo(() => {
    if (!selectedScenario || selectedScenario.route === 'classical' || !step1Validation.ok) {
      return null;
    }
    if (
      selectedScenario.route === 'NOX' &&
      step1Validation.data.schema === 'NOX-QISKIT'
    ) {
      return generateNoxBundle(
        selectedScenario,
        noxParams,
        step1Validation.data,
        executionMode
      );
    }
    if (
      selectedScenario.route === 'SOL' &&
      step1Validation.data.schema !== 'NOX-QISKIT'
    ) {
      return generateSolBundle(
        selectedScenario,
        solParams,
        step1Validation.data,
        executionMode
      );
    }
    return null;
  }, [selectedScenario, step1Validation, solParams, noxParams, executionMode]);

  const handleToggleQuantumOnly = () => {
    setShowQuantumOnly((prev) => {
      const next = !prev;
      if (next && selectedScenario?.route === 'classical') {
        setSelectedScenarioId(null);
      }
      return next;
    });
  };

  const handleResetStep1Defaults = () => {
    setSolGraphInput(DEFAULT_SOL_GRAPH_INPUT);
    setSolMoleculeInput(DEFAULT_SOL_MOLECULE_INPUT);
    setNoxQiskitInput(DEFAULT_NOX_QISKIT_INPUT);
  };

  const handleSelectScenario = (scenario: QuantumScenario) => {
    setPendingSavedState(null);
    setSelectedScenarioId(scenario.id);
    setWizardStep(1);
    setExecutionMode('qpu');
    setIsBestPracticesOpen(false);
    setCopiedTarget(null);
    handleResetStep1Defaults();
    setSolParams(DEFAULT_SOL_PARAMS);
    setNoxParams(DEFAULT_NOX_PARAMS);
    setChecklistSol(DEFAULT_CHECKLIST);
    setChecklistNox(DEFAULT_CHECKLIST);

    window.requestAnimationFrame(() => {
      feedbackSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleResetScenario = () => {
    setSelectedScenarioId(null);
    setWizardStep(1);
    setExecutionMode('qpu');
    setIsBestPracticesOpen(false);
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
    if (wizardStep === 1) {
      if (!step1Validation.ok) return;
      setWizardStep(2);
      return;
    }
    if (wizardStep === 2) {
      setWizardStep(3);
    }
  };

  const copyTextWithFallback = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.className = 'sr-only';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  const handleCopyCode = async (text: string, target: 'python' | 'slurm') => {
    await copyTextWithFallback(text);
    setCopiedTarget(target);
    window.setTimeout(() => {
      setCopiedTarget((curr) => (curr === target ? null : curr));
    }, 2200);
  };

  const handleAnalyzeError = () => {
    const contextMachine =
      selectedScenario && selectedScenario.route !== 'classical'
        ? selectedScenario.route
        : undefined;
    setDiagnosisResult(diagnoseCinecaError(diagnosticInput, contextMachine));
    setCopiedDiagnosis(false);
  };

  const handleCopyDiagnosis = async () => {
    if (!diagnosisResult) return;
    const summary = `${diagnosisResult.title}\n${diagnosisResult.explanation}`;
    await copyTextWithFallback(summary);
    setCopiedDiagnosis(true);
    window.setTimeout(() => setCopiedDiagnosis(false), 2200);
  };

  const handleScrollToOpportunities = () => {
    setIsAccessModalOpen(false);
    window.requestAnimationFrame(() => {
      footerOpportunitiesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const activeChecklistItems = isSol ? SOL_CHECKLIST_ITEMS : NOX_CHECKLIST_ITEMS;
  const activeChecklistValues = isSol ? checklistSol : checklistNox;
  const isChecklistComplete = activeChecklistValues.every(Boolean);

  const handleToggleChecklistItem = (idx: number) => {
    if (isSol) {
      setChecklistSol((prev) => {
        const next: [boolean, boolean, boolean, boolean] = [...prev] as [
          boolean,
          boolean,
          boolean,
          boolean,
        ];
        next[idx] = !next[idx];
        return next;
      });
    } else {
      setChecklistNox((prev) => {
        const next: [boolean, boolean, boolean, boolean] = [...prev] as [
          boolean,
          boolean,
          boolean,
          boolean,
        ];
        next[idx] = !next[idx];
        return next;
      });
    }
  };

  const handleCheckAllChecklist = () => {
    if (isSol) {
      setChecklistSol([true, true, true, true]);
    } else {
      setChecklistNox([true, true, true, true]);
    }
  };

  const stepLabels: [string, string, string] = useMemo(() => {
    if (!selectedScenario || selectedScenario.route === 'classical') {
      return ['Dati', 'Parametri', 'Codice'];
    }
    return [
      `Inserimento dati guidato (${activeSchema})`,
      isSol
        ? 'Parametri fisici SOL (Pulser) e ciclo ibrido'
        : 'Parametri circuito NOX (Qiskit) e ciclo ibrido',
      'Codice Python e script Slurm generati',
    ];
  }, [selectedScenario, activeSchema, isSol]);

  const canEnterStep2And3 = step1Validation.ok;

  const schemaTitleLabel =
    activeSchema === 'SOL-GRAFO'
      ? 'Schema SOL-GRAFO (nodi, archi, pesi e raggio di blocco Rydberg)'
      : activeSchema === 'SOL-MOLECOLA'
      ? 'Schema SOL-MOLECOLA (atomi, coordinate 3D in Ångström e numeri atomici)'
      : 'Schema NOX-QISKIT (qubit, feature numeriche e target/pesi)';

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-24 relative text-slate-100 overflow-y-auto scrollbar-hide">
      {/* Barra di navigazione superiore */}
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

        <div className="flex items-center gap-4 shrink-0">
          <a
            href="#error-diagnostics-section"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            <Stethoscope className="w-3.5 h-3.5 shrink-0" />
            <span>Diagnostica</span>
          </a>
          <div className="text-xs font-mono text-slate-400 whitespace-nowrap shrink-0">
            CINECA Quantum · NOX / SOL
          </div>
        </div>
      </nav>

      {/* BANNER RIPRISTINO SESSIONE SALVATA (AGGIUNTA 2) */}
      {pendingSavedState && (
        <div
          id="resume-session-banner"
          className="mb-5 p-4 rounded-xl border border-cyan-500/45 bg-cyan-950/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3">
            <History className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-sm text-slate-100">
              Hai una sessione precedente salvata. Vuoi riprenderla?
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="resume-session-btn"
              type="button"
              onClick={handleResumeSavedSession}
              className="px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Riprendi
            </button>
            <button
              id="start-fresh-session-btn"
              type="button"
              onClick={() => handleDiscardSavedSession(false)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              Inizia da zero
            </button>
          </div>
        </div>
      )}

      {/* AVVISO NON INVASIVO ERRORI localStorage */}
      {storageWarning && (
        <div
          id="localstorage-warning-banner"
          className="mb-5 p-3.5 rounded-xl border border-amber-500/40 bg-amber-950/20 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-100"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{storageWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => setStorageWarning(null)}
            className="text-xs font-mono text-amber-200 hover:text-white underline cursor-pointer shrink-0"
          >
            Chiudi
          </button>
        </div>
      )}

      {/* HEADER */}
      <header className="mb-7">
        <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white mb-2.5 max-w-3xl">
          CINECA Quantum — Cosa vuoi calcolare?
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          Scegli lo scenario: il sistema selezionerà automaticamente la macchina più adatta (NOX o SOL) e genererà il codice Python e lo script Slurm pronti per essere eseguiti nel tuo ambiente CINECA.
        </p>
      </header>

      {/* BANNER CLASSICO OPPURE WIZARD QUANTISTICO A 3 STEP */}
      {selectedScenario && (
        <section
          ref={feedbackSectionRef}
          aria-live="polite"
          className="space-y-6 mb-8"
        >
          {isClassicalSelected ? (
            <div
              id="classical-route-notice"
              className="p-5 sm:p-6 rounded-xl border border-slate-600/70 bg-slate-900/90"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg border border-slate-600 bg-slate-800 flex items-center justify-center shrink-0 text-slate-300">
                    <Server className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-slate-800 border border-slate-600 text-slate-200">
                        💻 CLASSICO (HPC)
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {selectedScenario.title}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                      Questo scenario è ottimale per il calcolo classico HPC su Leonardo e non richiede una QPU. Non è disponibile nel wizard quantistico.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetScenario}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Chiudi avviso</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Conferma automatica macchina target */}
              <div
                id="scenario-confirmation-box"
                className={`p-4 sm:p-5 rounded-xl border ${
                  isSol
                    ? 'bg-amber-950/20 border-amber-500/40'
                    : 'bg-cyan-950/20 border-cyan-500/40'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className={`w-5 h-5 mt-0.5 shrink-0 ${
                        isSol ? 'text-amber-300' : 'text-cyan-300'
                      }`}
                    />
                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                      Scenario: <strong className="text-white">{selectedScenario.title}</strong>. In base alla tua scelta, utilizzerai{' '}
                      <strong className={isSol ? 'text-amber-300 font-semibold' : 'text-cyan-300 font-semibold'}>
                        {selectedScenario.route}
                      </strong>
                      . Motivo: {selectedScenario.confirmationReason}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetScenario}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900/70 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Cambia scenario</span>
                  </button>
                </div>
              </div>

              {/* LIVELLO 3 — Wizard a 3 Step */}
              <div className="bg-[#0B0F17] border border-slate-800 rounded-xl p-5 sm:p-7">
                {/* Intestazione Wizard + Tab Step */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800">
                  <div>
                    <div className="text-xs font-mono text-slate-400 mb-1 tabular-nums">
                      {selectedScenario.title} · {isSol ? 'SOL (Pasqal Pulser)' : 'NOX (IQM Qiskit)'} · Step {wizardStep}/3
                    </div>
                    <h3 className="text-lg sm:text-xl font-display font-semibold text-white">
                      {stepLabels[wizardStep - 1]}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0" role="tablist" aria-label="Avanzamento wizard">
                    {([1, 2, 3] as const).map((stepNum) => {
                      const isActive = wizardStep === stepNum;
                      const isDone = wizardStep > stepNum;
                      const isDisabled = stepNum > 1 && !canEnterStep2And3;
                      return (
                        <button
                          key={stepNum}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => {
                            if (!isDisabled) setWizardStep(stepNum);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
                            isDisabled
                              ? 'bg-slate-950/60 border-slate-800/70 text-slate-600 cursor-not-allowed'
                              : isActive
                              ? isSol
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold cursor-pointer'
                                : 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold cursor-pointer'
                              : isDone
                              ? 'bg-slate-800/80 border-slate-600 text-slate-200 hover:border-slate-500 cursor-pointer'
                              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer'
                          }`}
                        >
                          Step {stepNum}/3
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Barra di avanzamento */}
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-6">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isSol ? 'bg-amber-400' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${(wizardStep / 3) * 100}%` }}
                  />
                </div>

                {/* ==================== STEP 1: INSERIMENTO DATI GUIDATO ==================== */}
                {wizardStep === 1 && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#080B12]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-medium text-white">
                          <SlidersHorizontal
                            className={`w-4 h-4 ${isSol ? 'text-amber-300' : 'text-cyan-300'}`}
                          />
                          <span>{schemaTitleLabel}</span>
                        </div>
                        <p className="text-xs text-slate-400">
                          Compila i campi guidati qui sotto: i dati verranno integrati direttamente negli array NumPy dello script Python.
                        </p>
                      </div>

                      <button
                        id="reset-step1-defaults-btn"
                        type="button"
                        onClick={handleResetStep1Defaults}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Ripristina esempi</span>
                      </button>
                    </div>

                    {/* SCHEMA SOL-GRAFO */}
                    {activeSchema === 'SOL-GRAFO' && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <NumericInputField
                            id="sol-graph-num-nodes"
                            label="Numero di nodi *"
                            value={solGraphInput.numNodes}
                            min={2}
                            max={1024}
                            fallback={5}
                            accent="amber"
                            helper="Default: 5 · Limite hardware: max 256 atomi/nodi per SOL"
                            onCommit={(val) =>
                              setSolGraphInput((prev) => ({ ...prev, numNodes: Math.round(val) }))
                            }
                          />

                          <NumericInputField
                            id="sol-graph-rydberg-radius"
                            label="Raggio di blocco Rydberg (µm) *"
                            value={solGraphInput.rydbergRadiusUm}
                            min={1.0}
                            max={30.0}
                            step={0.1}
                            fallback={6.5}
                            accent="amber"
                            helper="Default: 6.5 µm (usato anche per la disposizione circolare automatica)"
                            help={{
                              tooltip:
                                "Distanza entro cui due atomi interagiscono tramite blocco di Rydberg, in micrometri. Determina quali archi del grafo sono 'attivi'.",
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolGraphInput((prev) => ({ ...prev, rydbergRadiusUm: val }))
                            }
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="sol-graph-edges"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Lista archi *
                          </label>
                          <textarea
                            id="sol-graph-edges"
                            rows={2}
                            value={solGraphInput.edgesText}
                            onChange={(e) =>
                              setSolGraphInput((prev) => ({ ...prev, edgesText: e.target.value }))
                            }
                            placeholder="0-1, 1-2, 2-3, 3-4, 0-4"
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                          <p className="mt-1 text-xs text-slate-400">
                            Formato &quot;i-j&quot; separati da virgola o nuova riga, con indici da 0 a{' '}
                            {Math.max(1, solGraphInput.numNodes - 1)}.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                          <div>
                            <label
                              htmlFor="sol-graph-weights"
                              className="block text-sm font-medium text-slate-200 mb-2"
                            >
                              Pesi archi (opzionale)
                            </label>
                            <textarea
                              id="sol-graph-weights"
                              rows={3}
                              value={solGraphInput.weightsText}
                              onChange={(e) =>
                                setSolGraphInput((prev) => ({
                                  ...prev,
                                  weightsText: e.target.value,
                                }))
                              }
                              placeholder="1.0, 2.5, 1.8..."
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                            />
                            <p className="mt-1 text-xs text-slate-400">
                              Se vuoto, assegna automaticamente 1.0 a ogni arco.
                            </p>
                          </div>

                          <div>
                            <label
                              htmlFor="sol-graph-coords"
                              className="block text-sm font-medium text-slate-200 mb-2"
                            >
                              Coordinate atomi µm (opzionale)
                            </label>
                            <textarea
                              id="sol-graph-coords"
                              rows={3}
                              value={solGraphInput.coordsText}
                              onChange={(e) =>
                                setSolGraphInput((prev) => ({
                                  ...prev,
                                  coordsText: e.target.value,
                                }))
                              }
                              placeholder="0: 6.5, 0; 1: 0, 6.5; ..."
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                            />
                            <p className="mt-1 text-xs text-slate-400">
                              Se vuoto, genera automaticamente coordinate circolari con raggio{' '}
                              {solGraphInput.rydbergRadiusUm} µm.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SCHEMA SOL-MOLECOLA */}
                    {activeSchema === 'SOL-MOLECOLA' && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <NumericInputField
                            id="sol-mol-num-atoms"
                            label="Numero di atomi *"
                            value={solMoleculeInput.numAtoms}
                            min={2}
                            max={1024}
                            fallback={4}
                            accent="amber"
                            helper="Default: 4 · Limite hardware: max 256 atomi/nodi per SOL"
                            onCommit={(val) =>
                              setSolMoleculeInput((prev) => ({
                                ...prev,
                                numAtoms: Math.round(val),
                              }))
                            }
                          />

                          <div>
                            <label
                              htmlFor="sol-mol-atomic-numbers"
                              className="block text-sm font-medium text-slate-200 mb-2"
                            >
                              Numeri atomici *
                            </label>
                            <input
                              id="sol-mol-atomic-numbers"
                              type="text"
                              value={solMoleculeInput.atomicNumbersText}
                              onChange={(e) =>
                                setSolMoleculeInput((prev) => ({
                                  ...prev,
                                  atomicNumbersText: e.target.value,
                                }))
                              }
                              placeholder="1, 6, 8, 1"
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                            />
                            <p className="mt-1 text-xs text-slate-400">
                              Un intero positivo per atomo separato da virgola (es. 1, 6, 8, 1).
                            </p>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="sol-mol-coords"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Coordinate atomiche (Å) *
                          </label>
                          <textarea
                            id="sol-mol-coords"
                            rows={4}
                            value={solMoleculeInput.coordsText}
                            onChange={(e) =>
                              setSolMoleculeInput((prev) => ({
                                ...prev,
                                coordsText: e.target.value,
                              }))
                            }
                            placeholder="0: 0.0, 0.0, 0.0; 1: 1.2, 0.0, 0.0; ..."
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 leading-relaxed"
                          />
                          <p className="mt-1 text-xs text-slate-400">
                            Una riga (o blocco separato da <code className="font-mono text-slate-300">;</code>) per atomo con tre numeri X, Y, Z separati da virgola.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="sol-mol-energy-coeffs"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Coefficienti energetici (opzionale)
                          </label>
                          <textarea
                            id="sol-mol-energy-coeffs"
                            rows={2}
                            value={solMoleculeInput.energyCoeffsText}
                            onChange={(e) =>
                              setSolMoleculeInput((prev) => ({
                                ...prev,
                                energyCoeffsText: e.target.value,
                              }))
                            }
                            placeholder="0.5, 1.2, ..."
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                          />
                          <p className="mt-1 text-xs text-slate-400">
                            Se vuoto, imposta automaticamente 0.0 per ogni atomo.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* SCHEMA NOX-QISKIT */}
                    {activeSchema === 'NOX-QISKIT' && (
                      <div className="space-y-5">
                        <div className="max-w-xs">
                          <NumericInputField
                            id="nox-input-qubits"
                            label="Numero di qubit *"
                            value={noxQiskitInput.numQubits}
                            min={2}
                            max={128}
                            fallback={3}
                            accent="cyan"
                            helper="Default: 3 · Limite hardware NOX: max 54 qubit"
                            onCommit={(val) =>
                              setNoxQiskitInput((prev) => ({
                                ...prev,
                                numQubits: Math.round(val),
                              }))
                            }
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="nox-input-features"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Feature numeriche *
                          </label>
                          <textarea
                            id="nox-input-features"
                            rows={4}
                            value={noxQiskitInput.featuresText}
                            onChange={(e) =>
                              setNoxQiskitInput((prev) => ({
                                ...prev,
                                featuresText: e.target.value,
                              }))
                            }
                            placeholder="0.1, 0.2, 0.3, 0.4; 0.5, 0.6, 0.7, 0.8; ..."
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 leading-relaxed"
                          />
                          <p className="mt-1 text-xs text-slate-400">
                            Un campione per riga (o separato da <code className="font-mono text-slate-300">;</code>), con lo stesso numero di valori separati da virgola per ogni riga.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="nox-input-targets"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            Target / pesi (opzionale)
                          </label>
                          <textarea
                            id="nox-input-targets"
                            rows={2}
                            value={noxQiskitInput.targetsText}
                            onChange={(e) =>
                              setNoxQiskitInput((prev) => ({
                                ...prev,
                                targetsText: e.target.value,
                              }))
                            }
                            placeholder="0.5, 0.8, ..."
                            className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                          />
                          <p className="mt-1 text-xs text-slate-400">
                            Se vuoto, imposta automaticamente 0.0 per ogni campione.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* RIEPILOGO LIVE O ERRORE DI VALIDAZIONE */}
                    {step1Validation.ok === false ? (
                      <div
                        id="step1-validation-error"
                        className="flex items-start gap-3 p-4 rounded-xl border border-rose-500/40 bg-rose-950/25 text-rose-100"
                      >
                        <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5 text-xs sm:text-sm">
                          <p className="font-semibold text-rose-200">
                            Completa correttamente i campi per proseguire allo Step 2
                          </p>
                          <p>{step1Validation.error}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div
                          id="step1-live-summary"
                          className="flex items-center gap-2.5 p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-950/20 text-xs sm:text-sm font-mono text-emerald-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Riepilogo live: {step1Validation.data.summaryText}</span>
                        </div>

                        {step1Validation.data.hardwareLimitWarning && (
                          <div
                            id="hardware-limit-warning"
                            className="flex items-start gap-2.5 p-3.5 rounded-xl border border-amber-500/45 bg-amber-950/25 text-xs sm:text-sm text-amber-100"
                          >
                            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                            <span>{step1Validation.data.hardwareLimitWarning}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* AGGIUNTA 7: ANTEPRIMA VISIVA OPZIONALE (SOL-GRAFO E SOL-MOLECOLA) */}
                    {(activeSchema === 'SOL-GRAFO' || activeSchema === 'SOL-MOLECOLA') && (
                      <div
                        id="sol-visual-preview-box"
                        className="rounded-xl border border-slate-800 bg-[#070A10] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200">
                            <Eye className="w-4 h-4 text-amber-300 shrink-0" />
                            <span>
                              {activeSchema === 'SOL-GRAFO'
                                ? 'Anteprima visiva 2D del registro (nodi e archi)'
                                : 'Proiezione 2D delle coordinate atomiche (etichette con numero atomico Z)'}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
                            Solo supporto visivo (non bloccante)
                          </span>
                        </div>

                        {step1Validation.ok &&
                        step1Validation.data.schema !== 'NOX-QISKIT' ? (
                          <SolVisualPreview data={step1Validation.data} />
                        ) : (
                          <div className="py-6 px-4 rounded-lg border border-dashed border-slate-800 bg-[#05070C] text-center text-xs sm:text-sm text-slate-400">
                            Anteprima non disponibile: completa i campi obbligatori
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== STEP 2: MODALITÀ DI ESECUZIONE, PARAMETRI E BEST PRACTICE ==================== */}
                {wizardStep === 2 && (
                  <div className="space-y-6">
                    {/* AGGIUNTA 9: Selettore Modalità di esecuzione (QPU reale vs Emulatore HPC) */}
                    <div
                      id="execution-mode-selector"
                      className="rounded-xl border border-slate-800 bg-[#080B12] p-4 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-medium text-white">
                            <Cpu className="w-4 h-4 text-cyan-300 shrink-0" />
                            <span>Modalità di esecuzione — Simulazione su HPC (senza QPU)</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Scegli se inviare il calcolo alla QPU fisica oppure testare su emulatore HPC su Leonardo senza allocare la QPU.
                          </p>
                        </div>

                        <div
                          role="radiogroup"
                          aria-label="Modalità di esecuzione"
                          className="inline-flex items-center gap-1.5 p-1 rounded-lg border border-slate-800 bg-[#05070C] shrink-0 self-start sm:self-auto"
                        >
                          <button
                            id="execution-mode-qpu"
                            type="button"
                            role="radio"
                            aria-checked={executionMode === 'qpu'}
                            onClick={() => setExecutionMode('qpu')}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              executionMode === 'qpu'
                                ? isSol
                                  ? 'bg-amber-400 text-slate-950 font-semibold'
                                  : 'bg-cyan-400 text-slate-950 font-semibold'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            QPU reale (CINECA)
                          </button>
                          <button
                            id="execution-mode-emulator"
                            type="button"
                            role="radio"
                            aria-checked={executionMode === 'emulator'}
                            onClick={() => setExecutionMode('emulator')}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              executionMode === 'emulator'
                                ? 'bg-emerald-400 text-slate-950 font-semibold'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            Emulatore HPC (Leonardo)
                          </button>
                        </div>
                      </div>

                      {executionMode === 'emulator' && (
                        <p className="text-xs text-emerald-200/90 bg-emerald-950/25 border border-emerald-500/30 rounded-lg px-3 py-2">
                          Modalità Emulatore HPC attiva: verrà generato codice per{' '}
                          <span className="font-mono font-semibold">
                            {isSol ? 'QutipEmulator (Pulser)' : 'AerSimulator (Qiskit)'}
                          </span>{' '}
                          senza richiedere l&apos;allocazione della QPU (utile per debug o dimensioni superiori ai limiti QPU).
                        </p>
                      )}
                    </div>

                    {isSol ? (
                      <div className="space-y-5">
                        {step1Validation.ok && step1Validation.data.hardwareLimitWarning && (
                          <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-amber-500/45 bg-amber-950/25 text-xs sm:text-sm text-amber-100">
                            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                            <span>{step1Validation.data.hardwareLimitWarning}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          <NumericInputField
                            id="sol-pulse-duration"
                            label="Durata impulso (ns)"
                            value={solParams.pulseDurationNs}
                            min={100}
                            max={20000}
                            step={100}
                            fallback={4000}
                            accent="amber"
                            helper="Default: 4000 ns (4 µs)"
                            help={{
                              tooltip:
                                "Tempo totale dell'impulso laser, in nanosecondi. Valori più lunghi consentono evoluzioni più accurate ma richiedono più tempo di calcolo.",
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolParams((prev) => ({
                                ...prev,
                                pulseDurationNs: Math.round(val),
                              }))
                            }
                          />

                          <NumericInputField
                            id="sol-rabi-amp"
                            label="Ampiezza massima (rad/µs)"
                            value={solParams.rabiAmplitude}
                            min={0.1}
                            max={40}
                            step={0.1}
                            fallback={12.57}
                            accent="amber"
                            helper="Default: 12.57 rad/µs (2 MHz)"
                            help={{
                              tooltip:
                                "Intensità massima dell'impulso Rabi, in rad/µs. Controlla la forza dell'accoppiamento tra stato fondamentale e stato di Rydberg.",
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolParams((prev) => ({ ...prev, rabiAmplitude: val }))
                            }
                          />

                          <NumericInputField
                            id="sol-detuning-start"
                            label="Detuning iniziale (rad/µs)"
                            value={solParams.detuningStart}
                            min={-50}
                            max={50}
                            step={0.1}
                            fallback={-18.85}
                            accent="amber"
                            helper="Default: -18.85 rad/µs"
                            help={{
                              tooltip:
                                'Differenza di frequenza tra laser e transizione atomica, in rad/µs. Il detuning iniziale negativo prepara lo stato fondamentale iniziale.',
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolParams((prev) => ({ ...prev, detuningStart: val }))
                            }
                          />

                          <NumericInputField
                            id="sol-detuning-end"
                            label="Detuning finale (rad/µs)"
                            value={solParams.detuningEnd}
                            min={-50}
                            max={50}
                            step={0.1}
                            fallback={12.57}
                            accent="amber"
                            helper="Default: 12.57 rad/µs"
                            help={{
                              tooltip:
                                'Differenza di frequenza tra laser e transizione atomica, in rad/µs. Il detuning finale positivo favorisce configurazioni con atomi indipendenti (es. MIS).',
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolParams((prev) => ({ ...prev, detuningEnd: val }))
                            }
                          />

                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <label
                                htmlFor="sol-waveform"
                                className="text-sm font-medium text-slate-200"
                              >
                                Forma onda ampiezza
                              </label>
                              <ParamHelpBadge
                                paramLabel="Forma onda ampiezza"
                                tooltip="Profilo temporale dell'impulso. Blackman riduce le oscillazioni indesiderate; Ramp è una salita lineare."
                                docUrl={PULSER_DOC_URL}
                                accent="amber"
                              />
                            </div>
                            <select
                              id="sol-waveform"
                              value={solParams.waveform}
                              onChange={(e) =>
                                setSolParams((prev) => ({
                                  ...prev,
                                  waveform: e.target.value as SolWaveformType,
                                }))
                              }
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                            >
                              <option value="Blackman">Blackman</option>
                              <option value="Ramp">Ramp</option>
                            </select>
                          </div>

                          <NumericInputField
                            id="sol-shots"
                            label="Shots"
                            value={solParams.shots}
                            min={50}
                            max={50000}
                            fallback={1024}
                            accent="amber"
                            helper="Default: 1024"
                            help={{
                              tooltip:
                                'Numero di esecuzioni della sequenza. Più shots danno stime statistiche più accurate.',
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolParams((prev) => ({ ...prev, shots: Math.round(val) }))
                            }
                          />

                          <NumericInputField
                            id="sol-max-iter"
                            label="Iterazioni massime ciclo ibrido (max_iter)"
                            value={solParams.maxIter}
                            min={1}
                            max={500}
                            fallback={30}
                            accent="amber"
                            helper={
                              <>
                                Passato allo script Slurm come{' '}
                                <code className="font-mono text-slate-300">HYBRID_MAX_ITER</code>
                              </>
                            }
                            help={{
                              tooltip:
                                'Numero massimo di cicli di ottimizzazione tra Leonardo e la QPU. Valori più alti possono migliorare la soluzione ma aumentano il tempo di calcolo.',
                              docUrl: PULSER_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setSolParams((prev) => ({ ...prev, maxIter: Math.round(val) }))
                            }
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {step1Validation.ok && step1Validation.data.hardwareLimitWarning && (
                          <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-amber-500/45 bg-amber-950/25 text-xs sm:text-sm text-amber-100">
                            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                            <span>{step1Validation.data.hardwareLimitWarning}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <label
                                htmlFor="nox-circuit-type"
                                className="text-sm font-medium text-slate-200"
                              >
                                Tipo di circuito
                              </label>
                              <ParamHelpBadge
                                paramLabel="Tipo di circuito"
                                tooltip="Schema di circuito quantistico Qiskit costruito a partire dai dati inseriti nello Step 1."
                                docUrl={QISKIT_DOC_URL}
                                accent="cyan"
                              />
                            </div>
                            <select
                              id="nox-circuit-type"
                              value={noxParams.circuitType}
                              onChange={(e) =>
                                setNoxParams((prev) => ({
                                  ...prev,
                                  circuitType: e.target.value as NoxCircuitType,
                                }))
                              }
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                            >
                              <option value="parametric_ansatz">Ansatz parametrico (dati Step 1)</option>
                              <option value="bell_state">Bell State</option>
                              <option value="qft">QFT / Trasformata di fase</option>
                              <option value="custom_qasm">Circuito personalizzato (OpenQASM)</option>
                            </select>
                          </div>

                          <NumericInputField
                            id="nox-shots"
                            label="Shots"
                            value={noxParams.shots}
                            min={1}
                            max={100000}
                            fallback={1024}
                            accent="cyan"
                            helper="Default consigliato: 1024"
                            help={{
                              tooltip:
                                'Numero di esecuzioni del circuito. Più shots danno stime statistiche più accurate.',
                              docUrl: QISKIT_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setNoxParams((prev) => ({ ...prev, shots: Math.round(val) }))
                            }
                          />

                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <label
                                htmlFor="nox-opt-level"
                                className="text-sm font-medium text-slate-200"
                              >
                                optimization_level
                              </label>
                              <ParamHelpBadge
                                paramLabel="optimization_level"
                                tooltip="Livello di ottimizzazione della transpilazione Qiskit (0–3). Livelli più alti riducono la profondità del circuito ma richiedono più tempo."
                                docUrl={QISKIT_DOC_URL}
                                accent="cyan"
                              />
                            </div>
                            <select
                              id="nox-opt-level"
                              value={noxParams.optimizationLevel}
                              onChange={(e) =>
                                setNoxParams((prev) => ({
                                  ...prev,
                                  optimizationLevel: Number(e.target.value) as 0 | 1 | 2 | 3,
                                }))
                              }
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
                            >
                              <option value={0}>0 (nessuna ottimizzazione)</option>
                              <option value={1}>1 (leggera)</option>
                              <option value={2}>2 (bilanciata - consigliata)</option>
                              <option value={3}>3 (massima)</option>
                            </select>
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
                            <p className="mt-1 text-xs text-slate-400">
                              Se vuoto usa qiskit_aer_simulator
                            </p>
                          </div>

                          <NumericInputField
                            id="nox-max-iter"
                            label="Iterazioni massime ciclo ibrido (max_iter)"
                            value={noxParams.maxIter}
                            min={1}
                            max={500}
                            fallback={30}
                            accent="cyan"
                            helper={
                              <>
                                Passato allo script Slurm come{' '}
                                <code className="font-mono text-slate-300">HYBRID_MAX_ITER</code>
                              </>
                            }
                            help={{
                              tooltip:
                                'Numero massimo di cicli di ottimizzazione tra Leonardo e la QPU. Valori più alti possono migliorare la soluzione ma aumentano il tempo di calcolo.',
                              docUrl: QISKIT_DOC_URL,
                            }}
                            onCommit={(val) =>
                              setNoxParams((prev) => ({ ...prev, maxIter: Math.round(val) }))
                            }
                          />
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
                              rows={8}
                              value={noxParams.customQasm}
                              onChange={(e) =>
                                setNoxParams((prev) => ({ ...prev, customQasm: e.target.value }))
                              }
                              placeholder="Incolla qui il tuo codice OPENQASM 2.0..."
                              className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-xs sm:text-sm font-mono text-cyan-100 focus:outline-none focus:border-cyan-400 leading-relaxed"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* AGGIUNTA 10: ACCORDION "BEST PRACTICE PER QUESTO SCENARIO" (CHIUSO DI DEFAULT) */}
                    <div
                      id="best-practices-accordion"
                      className="rounded-xl border border-slate-800 bg-[#080B12] overflow-hidden"
                    >
                      <button
                        id="best-practices-toggle-btn"
                        type="button"
                        aria-expanded={isBestPracticesOpen}
                        onClick={() => setIsBestPracticesOpen((prev) => !prev)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-display font-semibold text-slate-100 hover:bg-slate-900/60 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <BookOpen
                            className={`w-4 h-4 shrink-0 ${
                              isSol ? 'text-amber-300' : 'text-cyan-300'
                            }`}
                          />
                          <span>Best practice per questo scenario</span>
                        </span>
                        {isBestPracticesOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </button>

                      {isBestPracticesOpen && (
                        <div className="px-4 pb-4 pt-3 border-t border-slate-800 space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                          <ul className="space-y-2.5">
                            {(isSol ? SOL_BEST_PRACTICES : NOX_BEST_PRACTICES).map((item) => (
                              <li key={item.title}>
                                <strong className="text-slate-100">{item.title}:</strong>{' '}
                                <span>{item.detail}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="pt-2 border-t border-slate-800/80">
                            <a
                              id="best-practices-doc-link"
                              href={isSol ? PULSER_DOC_URL : QISKIT_DOC_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 text-xs font-mono underline underline-offset-2 transition-colors ${
                                isSol
                                  ? 'text-amber-300 hover:text-amber-200'
                                  : 'text-cyan-300 hover:text-cyan-200'
                              }`}
                            >
                              <span>Leggi la documentazione completa</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ==================== STEP 3: CHECKLIST, CODICE PYTHON E SCRIPT SLURM ==================== */}
                {wizardStep === 3 && generatedBundle && (
                  <div className="space-y-5">
                    <div
                      id="generated-machine-banner"
                      className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border ${
                        executionMode === 'emulator'
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                          : isSol
                          ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                          : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Terminal className="w-5 h-5 shrink-0" />
                        <span className="font-mono text-sm sm:text-base font-bold tracking-wide">
                          {generatedBundle.machineBanner}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-slate-300">
                        {executionMode === 'emulator'
                          ? isSol
                            ? 'Emulatore HPC · QutipEmulator'
                            : 'Emulatore HPC · AerSimulator'
                          : isSol
                          ? 'Framework: Pulser · QRMI'
                          : 'Framework: Qiskit'}
                      </span>
                    </div>

                    {/* AGGIUNTA 1: CHECKLIST DI AUTOCONTROLLO NON BLOCCANTE (PRIMA DEI PULSANTI DI DOWNLOAD) */}
                    <div
                      id="pre-submit-checklist"
                      className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h4 className="text-sm sm:text-base font-display font-semibold text-white">
                            Checklist prima dell&apos;invio
                          </h4>
                          {isChecklistComplete && (
                            <span
                              id="checklist-completed-badge"
                              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-emerald-500/40 bg-emerald-950/35 text-emerald-300 text-xs font-mono font-semibold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Checklist completata</span>
                            </span>
                          )}
                        </div>

                        <button
                          id="mark-all-checklist-btn"
                          type="button"
                          onClick={handleCheckAllChecklist}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Segna tutte come verificate</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {activeChecklistItems.map((label, idx) => (
                          <label
                            key={label}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 cursor-pointer select-none py-1"
                          >
                            <input
                              type="checkbox"
                              checked={activeChecklistValues[idx]}
                              onChange={() => handleToggleChecklistItem(idx)}
                              className={`mt-0.5 w-4 h-4 rounded border-slate-600 bg-[#05070C] cursor-pointer ${
                                isSol ? 'accent-amber-400' : 'accent-cyan-400'
                              }`}
                            />
                            <span
                              className={
                                activeChecklistValues[idx] ? 'text-slate-100' : 'text-slate-300'
                              }
                            >
                              {label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pulsanti di azione Step 3 (incluso "Salva sessione") */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        id="copy-generated-code-btn"
                        type="button"
                        onClick={() => handleCopyCode(generatedBundle.pythonCode, 'python')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isSol
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                        }`}
                      >
                        {copiedTarget === 'python' ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Codice Python copiato</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copia codice Python</span>
                          </>
                        )}
                      </button>

                      <button
                        id="download-python-btn"
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            generatedBundle.pythonFilename,
                            generatedBundle.pythonCode
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        <span>Scarica script Python (.py)</span>
                      </button>

                      <button
                        id="download-slurm-btn"
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            generatedBundle.slurmFilename,
                            generatedBundle.slurmScript
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        <span>Scarica script Slurm (.sh)</span>
                      </button>

                      <button
                        id="save-session-btn"
                        type="button"
                        onClick={() => persistWizardState(true)}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {manualSaveMessage ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-300">{manualSaveMessage}</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-4 h-4" />
                            <span>Salva sessione</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* File 1: Script Python */}
                    <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                        <span className="flex items-center gap-2">
                          <FileCode2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{generatedBundle.pythonFilename}</span>
                        </span>
                        <span className="text-slate-400">Aggiornamento in tempo reale attivo</span>
                      </div>
                      <pre
                        id="generated-python-code"
                        className="p-4 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto max-h-[420px] overflow-y-auto leading-relaxed"
                      >
                        <code>{generatedBundle.pythonCode}</code>
                      </pre>
                    </div>

                    {/* File 2: Script Slurm */}
                    <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                        <span className="flex items-center gap-2">
                          <Terminal className="w-3.5 h-3.5 text-slate-400" />
                          <span>{generatedBundle.slurmFilename}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(generatedBundle.slurmScript, 'slurm')}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          {copiedTarget === 'slurm' ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copiato</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copia Slurm</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre
                        id="generated-slurm-code"
                        className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed"
                      >
                        <code>{generatedBundle.slurmScript}</code>
                      </pre>
                    </div>

                    {/* Avviso CINECA */}
                    <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/35 bg-amber-950/20 text-amber-100">
                      <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm leading-relaxed">
                        {generatedBundle.warningMessage}
                      </p>
                    </div>
                  </div>
                )}

                {/* Navigazione Wizard */}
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
                      disabled={wizardStep === 1 && !canEnterStep2And3}
                      onClick={handleStepNext}
                      className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                        wizardStep === 1 && !canEnterStep2And3
                          ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                          : isSol
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                          : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 cursor-pointer'
                      }`}
                    >
                      <span>Avanti</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      id="choose-another-scenario-btn"
                      type="button"
                      onClick={handleResetScenario}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Scegli un altro scenario</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* LIVELLO 1 & 2 — Categorie, Filtro e Scenari */}
      <section aria-labelledby="scenario-heading" className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <h2 id="scenario-heading" className="text-lg sm:text-xl font-display font-semibold text-white">
              Scegli lo scenario
            </h2>
            <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
              {totalVisibleCount} scenari visualizzati · {totalQuantumCount} quantistici ({QUANTUM_SCENARIOS.length} totali)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <label
              htmlFor="toggle-quantum-only"
              className="inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border border-slate-800 bg-[#0C1018] hover:border-slate-700 transition-colors cursor-pointer select-none shrink-0"
            >
              <input
                id="toggle-quantum-only"
                type="checkbox"
                checked={showQuantumOnly}
                onChange={handleToggleQuantumOnly}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  showQuantumOnly ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-200 whitespace-nowrap">
                Mostra solo scenari quantistici
              </span>
            </label>

            <label
              htmlFor="toggle-hpc-simulable"
              className="inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border border-slate-800 bg-[#0C1018] hover:border-slate-700 transition-colors cursor-pointer select-none shrink-0"
            >
              <input
                id="toggle-hpc-simulable"
                type="checkbox"
                checked={showHpcSimulable}
                onChange={() => setShowHpcSimulable((prev) => !prev)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  showHpcSimulable ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-200 whitespace-nowrap">
                Mostra anche scenari simulabili su HPC
              </span>
            </label>
          </div>
        </div>

        {/* 7 Categorie */}
        <div
          role="tablist"
          aria-label="Categorie applicative"
          className="flex flex-wrap items-center gap-2 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'ALL'}
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === 'ALL'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-[#0C1018] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            Tutte le 7 categorie
          </button>

          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.name;
            const countInCat = QUANTUM_SCENARIOS.filter(
              (s) => s.category === cat.name && (!showQuantumOnly || s.route !== 'classical')
            ).length;

            return (
              <button
                key={cat.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat.name)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                    : 'bg-[#0C1018] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                <span aria-hidden="true">{cat.icon}</span>
                <span>{cat.name}</span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  ({countInCat})
                </span>
              </button>
            );
          })}
        </div>

        {/* Card Scenari per Categoria */}
        <div className="space-y-8">
          {visibleScenariosByCategory.map(({ category, scenarios, quantumCount, totalCount }) => (
            <div key={category.name} className="space-y-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-800/80">
                <h3 className="text-base sm:text-lg font-display font-semibold text-white flex items-center gap-2">
                  <span aria-hidden="true">{category.icon}</span>
                  <span>{category.name}</span>
                </h3>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {showQuantumOnly
                    ? `${quantumCount} quantistici mostrati · ${totalCount - quantumCount} classici nascosti`
                    : `${totalCount} scenari`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                {scenarios.map((scenario) => {
                  const isSelected = selectedScenarioId === scenario.id;
                  const route = scenario.route;

                  let cardBorderClass =
                    'bg-[#0C1018] border-slate-800 hover:border-slate-600 hover:bg-[#101521]';
                  if (route === 'classical') {
                    cardBorderClass = isSelected
                      ? 'bg-slate-900/90 border-slate-400 ring-1 ring-slate-400/50'
                      : 'bg-[#0A0D13] border-slate-800/90 hover:border-slate-600 hover:bg-slate-900/60 opacity-90';
                  } else if (isSelected) {
                    cardBorderClass =
                      route === 'SOL'
                        ? 'bg-[#121620] border-amber-400 ring-1 ring-amber-400/50'
                        : 'bg-[#101822] border-cyan-400 ring-1 ring-cyan-400/50';
                  }

                  return (
                    <div
                      key={scenario.id}
                      className={`group flex flex-col justify-between rounded-xl border transition-all duration-150 ${cardBorderClass}`}
                    >
                      <button
                        id={`scenario-card-${scenario.id}`}
                        type="button"
                        onClick={() => handleSelectScenario(scenario)}
                        aria-pressed={isSelected}
                        className="text-left flex-1 flex flex-col justify-start p-4 sm:p-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-3 w-full">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {route === 'SOL' && (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-950/35 text-amber-200 text-xs font-mono font-semibold whitespace-nowrap">
                                ⚛️ QUANTUM (SOL)
                              </span>
                            )}
                            {route === 'NOX' && (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-xs font-mono font-semibold whitespace-nowrap">
                                ⚛️ QUANTUM (NOX)
                              </span>
                            )}
                            {route === 'classical' && (
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-slate-600/60 bg-slate-800/70 text-slate-300 text-xs font-mono font-semibold whitespace-nowrap">
                                💻 CLASSICO (HPC)
                              </span>
                            )}

                            {showHpcSimulable && route !== 'classical' && (
                              <span className="inline-flex items-center px-2 py-1 rounded-md border border-emerald-500/35 bg-emerald-950/30 text-emerald-200 text-[11px] font-mono font-medium whitespace-nowrap">
                                🧪 SIMULABILE SU HPC
                              </span>
                            )}
                          </div>

                          {isSelected && (
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                route === 'SOL'
                                  ? 'text-amber-300'
                                  : route === 'NOX'
                                  ? 'text-cyan-300'
                                  : 'text-slate-300'
                              }`}
                            />
                          )}
                        </div>

                        <h4
                          className={`text-sm sm:text-base font-display font-semibold mb-1.5 leading-snug ${
                            route === 'classical' ? 'text-slate-200' : 'text-white'
                          }`}
                        >
                          {scenario.title}
                        </h4>

                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            route === 'classical' ? 'text-slate-400' : 'text-slate-300'
                          }`}
                        >
                          {scenario.description}
                        </p>
                      </button>

                      {route !== 'classical' && (
                        <div className="px-4 sm:px-5 pb-3 pt-2 border-t border-slate-800/60 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => setIsAccessModalOpen(true)}
                            className="text-[11px] font-mono text-cyan-300/90 hover:text-cyan-200 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                          >
                            Come ottenere l&apos;accesso?
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER + DIAGNOSTICA ERRORI (AGGIUNTA 8) + ERRORI COMUNI (AGGIUNTA 4) + OPPORTUNITÀ (AGGIUNTA 11) */}
      <footer className="mt-auto pt-6 border-t border-slate-800/80 space-y-6">
        {/* AGGIUNTA 8: DIAGNOSTICA ERRORI CINECA QUANTUM */}
        <section
          id="error-diagnostics-section"
          aria-labelledby="diagnostics-heading"
          className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3
                id="diagnostics-heading"
                className="text-sm sm:text-base font-display font-semibold text-white flex items-center gap-2"
              >
                <Stethoscope className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>Diagnostica errori CINECA Quantum</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Incolla un messaggio di errore ricevuto da Slurm, Pulser, Qiskit, IQM o Pasqal per ottenere una spiegazione e un suggerimento operativo.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label htmlFor="diagnostics-error-input" className="sr-only">
              Messaggio di errore da analizzare
            </label>
            <textarea
              id="diagnostics-error-input"
              rows={3}
              value={diagnosticInput}
              onChange={(e) => setDiagnosticInput(e.target.value)}
              placeholder="Es. CircuitJob.data.errors, validate_sequence failed, IQM_TOKENS_FILE not found, sbatch error, ModuleNotFoundError..."
              className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs sm:text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                id="analyze-error-btn"
                type="button"
                onClick={handleAnalyzeError}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Stethoscope className="w-4 h-4 shrink-0" />
                <span>Analizza errore</span>
              </button>

              {diagnosisResult && (
                <button
                  id="copy-diagnosis-btn"
                  type="button"
                  onClick={handleCopyDiagnosis}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedDiagnosis ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">Diagnosi copiata</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copia diagnosi</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {diagnosisResult && (
            <div
              id="diagnostics-result-box"
              className={`rounded-lg border p-4 space-y-2.5 text-xs sm:text-sm ${
                diagnosisResult.matched
                  ? 'border-cyan-500/40 bg-cyan-950/20 text-slate-100'
                  : 'border-amber-500/40 bg-amber-950/20 text-amber-100'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display font-semibold text-white">
                  {diagnosisResult.title}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Pattern: {diagnosisResult.matchedPatternLabel}
                </span>
              </div>

              <p className="leading-relaxed text-slate-200">
                {diagnosisResult.explanation}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {(diagnosisResult.category === 'SOL' ||
                  diagnosisResult.category === 'COMMON' ||
                  diagnosisResult.category === 'UNKNOWN') && (
                  <a
                    href={PULSER_DOC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    <span>Documentazione Pulser</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}

                {(diagnosisResult.category === 'NOX' ||
                  diagnosisResult.category === 'COMMON' ||
                  diagnosisResult.category === 'UNKNOWN') && (
                  <a
                    href={QISKIT_DOC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
                  >
                    <span>Documentazione Qiskit</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Accordion statico chiuso di default */}
        <div
          id="common-errors-accordion"
          className="rounded-xl border border-slate-800 bg-[#0B0F17] overflow-hidden"
        >
          <button
            id="common-errors-toggle-btn"
            type="button"
            aria-expanded={isCommonErrorsOpen}
            onClick={() => setIsCommonErrorsOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-display font-semibold text-slate-100 hover:bg-slate-900/60 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Errori comuni e come risolverli</span>
            </span>
            {isCommonErrorsOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            )}
          </button>

          {isCommonErrorsOpen && (
            <div className="px-4 pb-4 pt-2 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 leading-relaxed">
              <div className="space-y-2">
                <h4 className="font-mono font-semibold text-amber-300">Per SOL (Pasqal):</h4>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>
                    <strong className="text-slate-100">La sequenza non supera la validazione:</strong>{' '}
                    verifica che le coordinate degli atomi siano entro i limiti del dispositivo e che il raggio di blocco sia coerente. Usa la validazione Pulser sull&apos;emulatore prima dell&apos;invio.
                  </li>
                  <li>
                    <strong className="text-slate-100">Job rifiutato per tempo di esecuzione:</strong>{' '}
                    riduci la durata dell&apos;impulso o il numero di shots.
                  </li>
                  <li>
                    <strong className="text-slate-100">Risultati con rumore elevato:</strong>{' '}
                    aumenta gli shots o verifica la calibrazione del dispositivo.
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono font-semibold text-cyan-300">Per NOX (IQM):</h4>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>
                    <strong className="text-slate-100">Circuito disqualificato per tempo di coerenza:</strong>{' '}
                    riduci la profondità del circuito (aumenta optimization_level) o semplifica le operazioni.
                  </li>
                  <li>
                    <strong className="text-slate-100">Errore di autenticazione:</strong>{' '}
                    verifica che le credenziali IQM siano configurate correttamente nell&apos;ambiente CINECA.
                  </li>
                  <li>
                    <strong className="text-slate-100">Risultati inattesi:</strong>{' '}
                    controlla la fase di transpilazione e verifica il circuito sull&apos;emulatore prima dell&apos;invio.
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono font-semibold text-slate-200">Per entrambi:</h4>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>
                    <strong className="text-slate-100">Il job resta in coda:</strong>{' '}
                    è normale, la QPU è una risorsa condivisa. Controlla lo stato con i comandi Slurm appropriati.
                  </li>
                  <li>
                    <strong className="text-slate-100">Il codice generato non gira nel mio ambiente:</strong>{' '}
                    verifica di aver caricato i moduli corretti (pulser per SOL, qiskit per NOX) e di aver configurato le credenziali CINECA.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* AGGIUNTA 11: OPPORTUNITÀ DI ACCESSO ALLE RISORSE CINECA */}
        <div
          id="cineca-access-opportunities"
          ref={footerOpportunitiesRef}
          className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:p-5 space-y-3"
        >
          <h3 className="text-sm sm:text-base font-display font-semibold text-white">
            Opportunità di accesso alle risorse CINECA
          </h3>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
            <li>
              <a
                href={CINECA_HPC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
              >
                <span>Bandi ISCRA-C per accesso accademico a NOX e SOL</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href={CINECA_COMMERCIAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
              >
                <span>Accesso commerciale per aziende</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href={ICSC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
              >
                <span>Centro Nazionale ICSC</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href={CINECA_HPC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
              >
                <span>Documentazione Quantum Computing CINECA</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
          </ul>

          <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-slate-800/80">
            Questa pagina genera codice di partenza. Per ottenere l&apos;accesso effettivo alle QPU e allocare ore di calcolo, è necessario presentare domanda tramite i bandi CINECA o contattare il supporto commerciale.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            La generazione del codice avviene nel browser. I dati inseriti servono a popolare il codice Python (Pulser per SOL, Qiskit per NOX). Il codice è chiaramente etichettato per NOX o SOL. L&apos;uso successivo nel proprio ambiente CINECA è a discrezione dell&apos;utente.
          </p>

          <div className="flex items-center gap-3 shrink-0">
            {footerClearNotice && (
              <span className="text-xs font-mono text-emerald-300 whitespace-nowrap">
                {footerClearNotice}
              </span>
            )}
            <button
              id="clear-saved-session-btn"
              type="button"
              onClick={() => handleDiscardSavedSession(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-rose-500/60 bg-slate-900 hover:bg-rose-950/30 text-xs font-medium text-slate-300 hover:text-rose-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Cancella sessione salvata</span>
            </button>
          </div>
        </div>
      </footer>

      {/* MODAL "COME OTTENERE L'ACCESSO?" (AGGIUNTA 11) */}
      {isAccessModalOpen && (
        <div
          id="access-info-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="access-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#0B0F17] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="access-modal-title"
                className="text-base sm:text-lg font-display font-semibold text-white"
              >
                Come ottenere l&apos;accesso alle QPU CINECA (NOX e SOL)?
              </h3>
              <button
                type="button"
                aria-label="Chiudi finestra accesso"
                onClick={() => setIsAccessModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <p>
                Per eseguire i job sulle QPU reali di Leonardo sono disponibili due percorsi principali:
              </p>
              <ul className="space-y-2 list-disc pl-4">
                <li>
                  <strong className="text-white">Ricerca accademica e pubblica (ISCRA-C):</strong>{' '}
                  presenta una proposta sui bandi ISCRA-C di CINECA per richiedere ore di calcolo su NOX, SOL o sugli emulatori HPC.
                </li>
                <li>
                  <strong className="text-white">Aziende e progetti industriali (Accordo commerciale):</strong>{' '}
                  contatta il supporto commerciale CINECA per attivare un contratto di accesso dedicato alle risorse quantistiche.
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAccessModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors cursor-pointer"
              >
                Chiudi
              </button>
              <button
                id="access-modal-goto-footer-btn"
                type="button"
                onClick={handleScrollToOpportunities}
                className="px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Vai ai link nel footer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ParamHelpBadgeProps {
  paramLabel: string;
  tooltip: string;
  docUrl: string;
  accent: 'amber' | 'cyan';
}

function ParamHelpBadge({ paramLabel, tooltip, docUrl, accent }: ParamHelpBadgeProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <span className="inline-flex items-center gap-2 relative">
      <span
        className="relative inline-flex items-center"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          onBlur={() => setIsOpen(false)}
          aria-label={`Aiuto su ${paramLabel}`}
          aria-expanded={isOpen}
          className={`inline-flex items-center justify-center w-5 h-5 rounded-full border text-[11px] font-mono font-bold transition-colors cursor-pointer ${
            accent === 'amber'
              ? 'border-amber-500/50 bg-amber-950/40 text-amber-200 hover:border-amber-400'
              : 'border-cyan-500/50 bg-cyan-950/40 text-cyan-200 hover:border-cyan-400'
          }`}
        >
          ?
        </button>
        {isOpen && (
          <span
            role="tooltip"
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 sm:w-72 p-2.5 rounded-lg border border-slate-700 bg-[#05080F] text-xs text-slate-100 shadow-xl z-40 leading-relaxed pointer-events-none"
          >
            {tooltip}
          </span>
        )}
      </span>

      <a
        href={docUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 text-[11px] font-mono underline underline-offset-2 transition-colors whitespace-nowrap ${
          accent === 'amber'
            ? 'text-amber-300/90 hover:text-amber-200'
            : 'text-cyan-300/90 hover:text-cyan-200'
        }`}
      >
        <span>Documentazione</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>
    </span>
  );
}

interface NumericInputFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  fallback: number;
  accent: 'amber' | 'cyan';
  helper?: React.ReactNode;
  help?: {
    tooltip: string;
    docUrl: string;
  };
  onCommit: (value: number) => void;
}

function NumericInputField({
  id,
  label,
  value,
  min,
  max,
  step,
  fallback,
  accent,
  helper,
  help,
  onCommit,
}: NumericInputFieldProps) {
  const [draft, setDraft] = useState<string>(String(value));
  const [isFocused, setIsFocused] = useState<boolean>(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(String(value));
    }
  }, [value, isFocused]);

  const focusClass =
    accent === 'amber' ? 'focus:border-amber-400' : 'focus:border-cyan-400';

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-200">
          {label}
        </label>
        {help && (
          <ParamHelpBadge
            paramLabel={label}
            tooltip={help.tooltip}
            docUrl={help.docUrl}
            accent={accent}
          />
        )}
      </div>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={isFocused ? draft : String(value)}
        onFocus={() => {
          setIsFocused(true);
          setDraft(String(value));
        }}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          if (next.trim() !== '' && next.trim() !== '-') {
            const parsed = Number(next);
            if (Number.isFinite(parsed)) {
              onCommit(parsed);
            }
          }
        }}
        onBlur={() => {
          setIsFocused(false);
          const parsed = Number(draft);
          if (draft.trim() === '' || !Number.isFinite(parsed)) {
            setDraft(String(fallback));
            onCommit(fallback);
          } else {
            const clamped = Math.max(min, Math.min(max, parsed));
            setDraft(String(clamped));
            onCommit(clamped);
          }
        }}
        className={`w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none ${focusClass}`}
      />
      {helper && <p className="mt-1 text-xs text-slate-400">{helper}</p>}
    </div>
  );
}

interface SolVisualPreviewProps {
  data: ValidatedSolGraphData | ValidatedSolMoleculeData;
}

function SolVisualPreview({ data }: SolVisualPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 460;
    const height = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#05070C';
    ctx.fillRect(0, 0, width, height);

    const points: Array<[number, number]> =
      data.schema === 'SOL-GRAFO'
        ? data.coordsUm
        : data.coordsAngstrom.map(([x, y]) => [x, y]);

    if (points.length === 0) return;

    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const spanX = Math.max(maxX - minX, 1);
    const spanY = Math.max(maxY - minY, 1);
    const pad = 34;
    const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const mapPoint = (pt: [number, number]): [number, number] => [
      width / 2 + (pt[0] - centerX) * scale,
      height / 2 - (pt[1] - centerY) * scale,
    ];

    const mapped = points.map(mapPoint);

    // Disegna archi se schema SOL-GRAFO
    if (data.schema === 'SOL-GRAFO') {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.48)';
      ctx.lineWidth = 1.6;
      for (const [u, v] of data.edges) {
        if (mapped[u] && mapped[v]) {
          ctx.beginPath();
          ctx.moveTo(mapped[u][0], mapped[u][1]);
          ctx.lineTo(mapped[v][0], mapped[v][1]);
          ctx.stroke();
        }
      }
    } else {
      // Legami visivi di prossimità tra atomi consecutivi nella proiezione molecolare
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.25;
      for (let i = 0; i < mapped.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(mapped[i][0], mapped[i][1]);
        ctx.lineTo(mapped[i + 1][0], mapped[i + 1][1]);
        ctx.stroke();
      }
    }

    // Disegna nodi / atomi (massimo 64 etichette leggibili per non affollare)
    const drawLimit = Math.min(mapped.length, 256);
    const radius = drawLimit > 40 ? 4 : 8;
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < drawLimit; i++) {
      const [px, py] = mapped[i];
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = data.schema === 'SOL-GRAFO' ? '#fbbf24' : '#38bdf8';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      if (drawLimit <= 32) {
        const label =
          data.schema === 'SOL-GRAFO'
            ? String(i)
            : `Z=${data.atomicNumbers[i] ?? '?'}`;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(label, px, py - (radius + 9));
      }
    }
  }, [data]);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <canvas
        ref={canvasRef}
        id="sol-visual-preview-canvas"
        aria-label={
          data.schema === 'SOL-GRAFO'
            ? 'Anteprima 2D nodi e archi del registro'
            : 'Proiezione 2D coordinate atomiche'
        }
        className="w-full max-w-[460px] h-[220px] rounded-lg border border-slate-800 bg-[#05070C]"
      />
      <div className="text-xs font-mono text-slate-400 space-y-1">
        {data.schema === 'SOL-GRAFO' ? (
          <>
            <p className="text-slate-200 font-semibold">Disposizione 2D (µm)</p>
            <p>Nodi visualizzati: {data.numNodes}</p>
            <p>Archi disegnati: {data.edges.length}</p>
            <p>Raggio Rydberg: {data.rydbergRadiusUm} µm</p>
          </>
        ) : (
          <>
            <p className="text-slate-200 font-semibold">Proiezione piano XY (Å)</p>
            <p>Atomi visualizzati: {data.numAtoms}</p>
            <p>Numeri atomici (Z): {data.atomicNumbers.slice(0, 8).join(', ')}{data.atomicNumbers.length > 8 ? '…' : ''}</p>
          </>
        )}
      </div>
    </div>
  );
}

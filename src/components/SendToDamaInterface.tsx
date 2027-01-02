import React, { useEffect, useMemo, useRef, useState } from 'react';
import DataHandlingNotice from './DataHandlingNotice';
import { QuantumAnimatedBackdrop } from './QuantumParticleCanvas';
import { UPLOAD_LIMIT_HINT_I18N } from '../lib/dataHandlingStrings';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  HelpCircle,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Terminal,
  X,
} from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import {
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
  generateDiscoveryBundleQmlKernel,
  generateDiscoveryBundleQuboGeneric,
  generateDiscoveryBundleFunnelGeneric,
  generateDiscoveryBundleSimulazioneGeneric,
  generateDiscoveryBundleMlGeneric,
  generateDiscoveryBundleMilpGeneric,
  generateDiscoveryBundleVqeGeneric,
  generateDiscoveryBundleDftGeneric,
  generateDiscoveryBundleMdGeneric,
  generateDiscoveryBundleDpGeneric,
  generateNoxBundle,
  generateSolBundle,
  generateSolBundleQuboBusiness,
  generateSolBundleQuboClustering,
  generateSolBundleQuboColoring,
  generateSolBundleQuboCoverage,
  generateSolBundleQuboEnergy,
  generateSolBundleQuboMis,
  generateSolBundleQuboMontecarlo,
  generateSolBundleQuboPacking,
  generateSolBundleQuboPortfolio,
  generateSolBundleQuboQaoa,
  generateSolBundleQuboRouting,
  generateSolBundleQuboScheduling,
  generateSolBundleQuboVqe,
  generateSolBundleNoxVqe,
  validateNoxQiskitInput,
  validateSolGraphInput,
  validateSolMoleculeInput,
} from '../lib/cinecaQuantumGenerator';
import {
  CATEGORY_CARDS,
  ClassicalCodeBundle,
  ClassicalWizardParams,
  DEFAULT_CLASSICAL_PARAMS,
  NumericParamGuideSpec,
  PARAM_GUIDE_SPECS,
  WIZARD_PRESETS,
  WizardPresetId,
  buildGuideTipsForScenario,
  buildPresetForScenario,
  buildScenarioExplanation,
  generateClassicalBundle,
} from '../lib/cinecaWizardConfig';
import { DISCOVERY_ALL, getDiscoveryByCategory } from '../lib/discoveryCatalog';
import type { DiscoveryScenario } from '../lib/discoveryCatalog/types';
import {
  parseCsv,
  validateCsvAgainstSchema,
  csvToNumberMatrix,
  csvToNumberVector,
  previewRows,
} from '../lib/discoverySolvers/csvParser';
import {
  QML_FEATURES_TARGET_TEMPLATE_CSV,
  QML_FEATURES_TARGET_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/qmlFeaturesTargetTemplate';
import {
  QUBO_EDGES_TEMPLATE_CSV,
  QUBO_EDGES_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/quboEdgesTemplate';
import {
  FUNNEL_CANDIDATES_TEMPLATE_CSV,
  FUNNEL_CANDIDATES_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/funnelCandidatesTemplate';
import {
  SIMULAZIONE_SERIES_TEMPLATE_CSV,
  SIMULAZIONE_SERIES_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/simulazioneSeriesTemplate';
import {
  ML_FEATURES_TARGET_TEMPLATE_CSV,
  ML_FEATURES_TARGET_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/mlFeaturesTargetTemplate';
import {
  MILP_LP_TEMPLATE_TEXT,
  MILP_LP_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/milpLpTemplate';
import {
  VQE_GEOMETRY_TEMPLATE_TEXT,
  VQE_GEOMETRY_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/vqeGeometryTemplate';
import {
  DFT_GEOMETRY_TEMPLATE_TEXT,
  DFT_GEOMETRY_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/dftGeometryTemplate';
import {
  MD_STRUCTURE_TEMPLATE_TEXT,
  MD_STRUCTURE_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/mdStructureTemplate';
import {
  DP_STATES_TEMPLATE_CSV,
  DP_STATES_TEMPLATE_FILENAME,
} from '../lib/discoveryCatalog/sampleFiles/dpStatesTemplate';
import { getCinecaUi } from '../lib/cinecaTranslations';
import { pick10 } from '../lib/cyberHubSubpageI18n';
import { CINECA_EXTRA } from '../lib/cinecaExtraStrings';
import {
  localizeCinecaBanner,
  localizeCinecaScriptComments,
  localizeCinecaWarning,
} from '../lib/cinecaScriptI18n';
import {
  CW_BP_NOX,
  CW_BP_SOL,
  CW_CHECKLIST_NOX,
  CW_CHECKLIST_SOL,
  CW_I18N,
  CW_PARAM_LABELS,
  DAMA_HUB_I18N,
} from '../lib/cinecaWizardFullI18n';
import {
  getCombosForArchetype,
  getDefaultComboId,
  getComboById,
} from '../lib/discoverySolvers/codeCombos';

interface Props {
  onBack: () => void;
}

export type ScenarioModeOption = 'classical' | 'qpu-sol' | 'qpu-nox' | 'emulator';

const SOLO_QPU_SCENARIO_IDS = new Set<string>([
  'chem-vqe-iqm',
  'sec-colorazione-grafi',
  'ene-ricarica-mis',
]);

const SOLO_HPC_SCENARIO_IDS = new Set<string>([
  'san-scrna',
  'fin-var-cvar',
  'chem-magneti',
]);

export const SCENARIO_MODES: Record<string, ScenarioModeOption[]> = Object.fromEntries(
  QUANTUM_SCENARIOS.map((scenario) => {
    if (scenario.route === 'classical') {
      return [scenario.id, ['classical']];
    }
    if (SOLO_QPU_SCENARIO_IDS.has(scenario.id)) {
      return [scenario.id, [scenario.route === 'SOL' ? 'qpu-sol' : 'qpu-nox']];
    }
    if (SOLO_HPC_SCENARIO_IDS.has(scenario.id)) {
      return [scenario.id, ['emulator']];
    }
    return [
      scenario.id,
      [scenario.route === 'SOL' ? 'qpu-sol' : 'qpu-nox', 'emulator'],
    ];
  })
);

function getScenarioModes(scenario: QuantumScenario): ScenarioModeOption[] {
  const mapped = SCENARIO_MODES[scenario.id];
  if (mapped && mapped.length > 0) return mapped;
  if (scenario.route === 'classical') return ['classical'];
  return [scenario.route === 'SOL' ? 'qpu-sol' : 'qpu-nox', 'emulator'];
}

const WIZARD_STORAGE_KEY = 'cineca-wizard-state';
const PULSER_DOC_URL = 'https://pulser.readthedocs.io/';
const QISKIT_DOC_URL = 'https://docs.quantum.ibm.com/';
const CINECA_HPC_URL = 'https://www.hpc.cineca.it/';
const CINECA_COMMERCIAL_URL = 'https://www.cineca.it/';
const ICSC_URL = 'https://www.supercomputing-icsc.it/';

const SOL_CHECKLIST_ITEMS: readonly string[] = [
  'Numero di atomi/nodi (≤ 256) e coordinate validati automaticamente durante la configurazione.',
  "Parametri fisici Pulser (durata impulso, ampiezza Rabi, detuning, forma d'onda, shots) verificati entro i limiti operativi.",
  'Raggio di blocco Rydberg e struttura del registro pronti e coerenti con lo script generato.',
  "Promemoria operativo: l'invio effettivo su QPU reale SOL (calcolo quantistico su hardware) richiede credenziali CINECA e passa dallo scheduler Slurm di Leonardo.",
];

const NOX_CHECKLIST_ITEMS: readonly string[] = [
  'Numero di qubit (≤ 54) e dati di ingresso validati automaticamente durante la configurazione.',
  'Parametri Qiskit (shots, optimization_level, tipo di circuito) verificati per la transpilazione.',
  'Codice pronto per test su emulatore HPC AerSimulator (CPU di Leonardo, senza QPU) o invio su QPU reale NOX.',
  "Promemoria operativo: l'invio effettivo su QPU reale NOX (calcolo quantistico su hardware) richiede credenziali CINECA e passa dallo scheduler Slurm di Leonardo.",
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
      'Resta entro 54 per la QPU reale NOX (calcolo quantistico su hardware). Se il problema richiede più qubit, valuta la modalità emulatore HPC (emulazione su CPU di Leonardo, senza QPU).',
  },
  {
    title: 'Profondità del circuito',
    detail:
      'Circuiti troppo profondi possono essere disqualificati per tempo di coerenza. Usa optimization_level alto e semplifica le operazioni.',
  },
];

interface SavedWizardState {
  selectedCategory: CategoryName | null;
  selectedScenarioId: string | null;
  wizardStep: 1 | 2 | 3 | 4;
  executionMode: ExecutionMode;
  selectedPreset: WizardPresetId | null;
  solGraphInput: SolGraphInputState;
  solMoleculeInput: SolMoleculeInputState;
  noxQiskitInput: NoxQiskitInputState;
  solParams: SolWizardParams;
  noxParams: NoxWizardParams;
  classicalParams: ClassicalWizardParams;
  checklistSol: [boolean, boolean, boolean, boolean];
  checklistNox: [boolean, boolean, boolean, boolean];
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
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isRecord(parsed)) return null;

    const step = parsed.wizardStep;
    if (step !== 1 && step !== 2 && step !== 3 && step !== 4) return null;

    const rawCat = parsed.selectedCategory;
    const validCat =
      rawCat === null ||
      (typeof rawCat === 'string' && CATEGORY_CARDS.some((c) => c.name === rawCat));
    if (!validCat) return null;

    const rawScenarioId = parsed.selectedScenarioId;
    if (rawScenarioId !== null && typeof rawScenarioId !== 'string') return null;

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
    const cp = isRecord(parsed.classicalParams) ? parsed.classicalParams : null;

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

    const rawPreset = parsed.selectedPreset;
    const selectedPreset: WizardPresetId | null =
      rawPreset === 'debug-veloce' ||
      rawPreset === 'test-realistico' ||
      rawPreset === 'produzione'
        ? rawPreset
        : null;

    const classicalParams: ClassicalWizardParams =
      cp &&
      typeof cp.problemSize === 'number' &&
      typeof cp.cpuCores === 'number' &&
      typeof cp.maxIter === 'number'
        ? {
            problemSize: cp.problemSize,
            cpuCores: cp.cpuCores,
            maxIter: cp.maxIter,
          }
        : DEFAULT_CLASSICAL_PARAMS;

    return {
      selectedCategory: (rawCat as CategoryName | null) ?? null,
      selectedScenarioId: typeof rawScenarioId === 'string' ? rawScenarioId : null,
      wizardStep: step,
      executionMode: parsed.executionMode === 'emulator' ? 'emulator' : 'qpu',
      selectedPreset,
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
      classicalParams,
      checklistSol: isBoolQuad(parsed.checklistSol)
        ? parsed.checklistSol
        : [false, false, false, false],
      checklistNox: isBoolQuad(parsed.checklistNox)
        ? parsed.checklistNox
        : [false, false, false, false],
    };
  } catch {
    return null;
  }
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

const WIZARD_STEP_TITLES: readonly [string, string, string, string] = [
  '1. Categoria applicativa',
  '2. Scelta dello scenario',
  '3. Parametri, modalità e guida',
  '4. Riepilogo e codice pronto',
];

export default function SendToDamaInterface({ onBack }: Props) {
  const { t, language } = useTranslation();
  const cUi = getCinecaUi(language);
  const wizardTopRef = useRef<HTMLDivElement | null>(null);
  const footerOpportunitiesRef = useRef<HTMLDivElement | null>(null);
  const diagnosticsSectionRef = useRef<HTMLElement | null>(null);
  const categoryBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scenarioBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Sezione principale di accesso CINECA DAMA: hub con 2 pulsanti -> Prototipazione Operativa | Esplorazione & Ricerca
  const [damaSection, setDamaSection] = useState<'hub' | 'prototyping' | 'research'>('hub');

  // Wizard a 4 step: stato principale
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedCategory, setSelectedCategory] = useState<CategoryName | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [scenarioSearchQuery, setScenarioSearchQuery] = useState<string>('');
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('qpu');
  const [selectedPreset, setSelectedPreset] = useState<WizardPresetId | null>(null);
  const [syncSeq, setSyncSeq] = useState<number>(0);

  // Dati & parametri Step 3
  const [solGraphInput, setSolGraphInput] = useState<SolGraphInputState>(DEFAULT_SOL_GRAPH_INPUT);
  const [solMoleculeInput, setSolMoleculeInput] = useState<SolMoleculeInputState>(
    DEFAULT_SOL_MOLECULE_INPUT
  );
  const [noxQiskitInput, setNoxQiskitInput] = useState<NoxQiskitInputState>(DEFAULT_NOX_QISKIT_INPUT);
  const [solParams, setSolParams] = useState<SolWizardParams>(DEFAULT_SOL_PARAMS);
  const [noxParams, setNoxParams] = useState<NoxWizardParams>(DEFAULT_NOX_PARAMS);
  const [classicalParams, setClassicalParams] =
    useState<ClassicalWizardParams>(DEFAULT_CLASSICAL_PARAMS);
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});

  // Guide & Accordion Step 3
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isScenarioExplanationOpen, setIsScenarioExplanationOpen] = useState<boolean>(false);
  const [isBestPracticesOpen, setIsBestPracticesOpen] = useState<boolean>(false);
  const [openHelpParamKey, setOpenHelpParamKey] = useState<string | null>(null);

  // Step 4: Riepilogo + Generazione codice on-demand
  const [isCodeGenerated, setIsCodeGenerated] = useState<boolean>(false);
  const [checklistSol, setChecklistSol] =
    useState<[boolean, boolean, boolean, boolean]>(DEFAULT_CHECKLIST);
  const [checklistNox, setChecklistNox] =
    useState<[boolean, boolean, boolean, boolean]>(DEFAULT_CHECKLIST);
  const [copiedTarget, setCopiedTarget] = useState<'python' | 'slurm' | null>(null);

  // Persistenza silenziosa su localStorage
  const [hasCheckedStorage, setHasCheckedStorage] = useState<boolean>(false);

  // Sezioni contestuali: Errori comuni (fine Step 4), Diagnostica (fine Step 4 o da nav), Opportunità (Step 1 o da modal)
  const [isCommonErrorsOpen, setIsCommonErrorsOpen] = useState<boolean>(false);
  const [diagnosticInput, setDiagnosticInput] = useState<string>('');
  const [diagnosisResult, setDiagnosisResult] = useState<ErrorDiagnosisResult | null>(null);
  const [copiedDiagnosis, setCopiedDiagnosis] = useState<boolean>(false);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState<boolean>(false);
  const [forceShowOpportunities, setForceShowOpportunities] = useState<boolean>(false);
  const [isDiagnosticsOpenFromNav, setIsDiagnosticsOpenFromNav] = useState<boolean>(false);

        // Research wizard state (catalogo di scoperta)
  const [researchWizardStep, setResearchWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [researchCategory, setResearchCategory] = useState<CategoryName | null>(null);
  const [researchScenario, setResearchScenario] = useState<DiscoveryScenario | null>(null);
  const [researchSearchQuery, setResearchSearchQuery] = useState<string>('');
  const [researchGeneratedCode, setResearchGeneratedCode] = useState<GeneratedCodeBundle | null>(null);
  const [researchQmlFeatureDimension, setResearchQmlFeatureDimension] = useState<number>(4);
  const [researchQmlReps, setResearchQmlReps] = useState<number>(2);
  const [researchQmlEntanglement, setResearchQmlEntanglement] = useState<'linear' | 'full' | 'circular'>('linear');
  const [researchQmlShots, setResearchQmlShots] = useState<number>(1024);
  const [researchQmlCsvText, setResearchQmlCsvText] = useState<string>('');
  const [researchQmlTargetCol, setResearchQmlTargetCol] = useState<string>('target');
  const [researchQmlCsvValidation, setResearchQmlCsvValidation] = useState<{
    valid: boolean;
    reason: string | null;
    rowCount: number;
    colCount: number;
    headers: string[];
    preview: string[][];
  } | null>(null);
  const [researchQuboCsvText, setResearchQuboCsvText] = useState<string>('');
  const [researchQuboCsvValidation, setResearchQuboCsvValidation] = useState<{
    valid: boolean;
    reason: string | null;
    rowCount: number;
    colCount: number;
    headers: string[];
    preview: string[][];
  } | null>(null);
  const [researchFunnelCsvText, setResearchFunnelCsvText] = useState<string>('');
  const [researchFunnelCsvValidation, setResearchFunnelCsvValidation] = useState<{
    valid: boolean;
    reason: string | null;
    rowCount: number;
    colCount: number;
    headers: string[];
    preview: string[][];
  } | null>(null);
  const [researchSimCsvText, setResearchSimCsvText] = useState<string>('');
  const [researchSimCsvValidation, setResearchSimCsvValidation] = useState<{
    valid: boolean;
    reason: string | null;
    rowCount: number;
    colCount: number;
    headers: string[];
    preview: string[][];
  } | null>(null);
  const [researchMlCsvText, setResearchMlCsvText] = useState<string>('');
  const [researchMlCsvValidation, setResearchMlCsvValidation] = useState<{ valid: boolean; reason: string | null; rowCount: number; colCount: number; headers: string[]; preview: string[][] } | null>(null);
  const [researchMilpText, setResearchMilpText] = useState<string>('');
  const [researchMilpValidation, setResearchMilpValidation] = useState<{ valid: boolean; reason: string | null } | null>(null);
  const [researchVqeText, setResearchVqeText] = useState<string>('');
  const [researchVqeValidation, setResearchVqeValidation] = useState<{ valid: boolean; reason: string | null; numAtoms: number } | null>(null);
  const [researchDftText, setResearchDftText] = useState<string>('');
  const [researchDftValidation, setResearchDftValidation] = useState<{ valid: boolean; reason: string | null } | null>(null);
  const [researchMdText, setResearchMdText] = useState<string>('');
  const [researchMdValidation, setResearchMdValidation] = useState<{ valid: boolean; reason: string | null; numAtoms: number } | null>(null);
  const [researchDpCsvText, setResearchDpCsvText] = useState<string>('');
  const [researchDpCsvValidation, setResearchDpCsvValidation] = useState<{ valid: boolean; reason: string | null; rowCount: number; colCount: number; headers: string[]; preview: string[][] } | null>(null);
  const [researchQuboNumNodes, setResearchQuboNumNodes] = useState<number>(5);
  const [researchQuboCardinality, setResearchQuboCardinality] = useState<number>(3);
  const [researchQuboEdgesText, setResearchQuboEdgesText] = useState<string>('0-1, 1-2, 2-3, 3-4, 0-4');
  const [researchQuboWeightsText, setResearchQuboWeightsText] = useState<string>('');
  const [researchFunnelNumCandidates, setResearchFunnelNumCandidates] = useState<number>(5);
  const [researchFunnelStages, setResearchFunnelStages] = useState<number>(3);
  const [researchFunnelTopK, setResearchFunnelTopK] = useState<number>(3);
  const [researchFunnelThreshold, setResearchFunnelThreshold] = useState<number>(0.5);
  const [researchSimProblemSize, setResearchSimProblemSize] = useState<number>(10000);
  const [researchSimCpuCores, setResearchSimCpuCores] = useState<number>(8);
  const [researchSimMaxIter, setResearchSimMaxIter] = useState<number>(100);
  const [researchMlProblemSize, setResearchMlProblemSize] = useState<number>(1000);
  const [researchMlModelType, setResearchMlModelType] = useState<'gradient_boosting' | 'random_forest' | 'logistic_regression'>('gradient_boosting');
  const [researchMlTrainSplit, setResearchMlTrainSplit] = useState<number>(0.8);
  const [researchMlMaxIter, setResearchMlMaxIter] = useState<number>(100);
  const [researchMlNEstimators, setResearchMlNEstimators] = useState<number>(100);
  const [researchMilpNumVariables, setResearchMilpNumVariables] = useState<number>(100);
  const [researchMilpConstraintsText, setResearchMilpConstraintsText] = useState<string>('sum(x) <= 50');
  const [researchMilpObjectiveText, setResearchMilpObjectiveText] = useState<string>('maximize sum(x)');
  const [researchMilpTimeLimit, setResearchMilpTimeLimit] = useState<number>(60);
  const [researchVqeNumAtoms, setResearchVqeNumAtoms] = useState<number>(2);
  const [researchVqeCoordsText, setResearchVqeCoordsText] = useState<string>('0: 0.0, 0.0, 0.0; 1: 0.0, 0.0, 0.735');
  const [researchVqeAtomicNumbersText, setResearchVqeAtomicNumbersText] = useState<string>('1, 1');
  const [researchVqeEnergyCoeffsText, setResearchVqeEnergyCoeffsText] = useState<string>('');
  const [researchVqeAnsatz, setResearchVqeAnsatz] = useState<string>('EfficientSU2');
  const [researchVqeOptimizer, setResearchVqeOptimizer] = useState<string>('SLSQP');
  const [researchVqeShots, setResearchVqeShots] = useState<number>(1024);
  const [researchDftFunctional, setResearchDftFunctional] = useState<string>('B3LYP');
  const [researchDftBasisSet, setResearchDftBasisSet] = useState<string>('6-31g');
  const [researchDftGeometryText, setResearchDftGeometryText] = useState<string>('H 0 0 0; H 0 0 0.735');
  const [researchDftCharge, setResearchDftCharge] = useState<number>(0);
  const [researchDftSpin, setResearchDftSpin] = useState<number>(0);
  const [researchMdNumAtoms, setResearchMdNumAtoms] = useState<number>(100);
  const [researchMdTemperatureK, setResearchMdTemperatureK] = useState<number>(300);
  const [researchMdTimestepFs, setResearchMdTimestepFs] = useState<number>(1);
  const [researchMdSteps, setResearchMdSteps] = useState<number>(1000);
  const [researchDpHorizonSteps, setResearchDpHorizonSteps] = useState<number>(100);
  const [researchDpStateSpaceSize, setResearchDpStateSpaceSize] = useState<number>(1000);
  const [researchDpDiscountFactor, setResearchDpDiscountFactor] = useState<number>(0.95);
  const [researchComboId, setResearchComboId] = useState<string | null>(null);
  const [isComboModalOpen, setIsComboModalOpen] = useState<boolean>(false);
  const [comboModalCode, setComboModalCode] = useState<GeneratedCodeBundle | null>(null);

  const generateResearchBundle = (comboId: string | null): GeneratedCodeBundle | null => {
    if (!researchScenario) return null;
    const isResSol = researchScenario.destination === 'CINECA SOL';
    const isResNox = researchScenario.destination === 'CINECA NOX';
    const isResIbm = researchScenario.destination === 'IBM Quantum';
    const researchModeLabel = isResSol
      ? 'QPU REAL'
      : isResNox
      ? 'QPU REAL NOX'
      : isResIbm
      ? 'IBM QUANTUM'
      : 'HPC EMULATOR';
    const scenarioObj = {
      id: researchScenario.id,
      title: researchScenario.title,
      category: researchScenario.category,
      destination: researchScenario.destination,
    };
    const resolvedCombo = comboId ?? researchComboId ?? undefined;

    switch (researchScenario.archetype) {
      case 'QML': {
        let featuresMatrix: number[][] | undefined;
        let targetWeights: number[] | undefined;
        if (researchQmlCsvValidation?.valid && researchQmlCsvText.trim()) {
          const parsed = parseCsv(researchQmlCsvText);
          const tIdx = parsed.headers.indexOf(researchQmlTargetCol);
          if (tIdx >= 0 && parsed.rows.length > 0) {
            const feats: number[][] = [];
            const tgts: number[] = [];
            parsed.rows.forEach((row) => {
              const tVal = Number(row[tIdx]);
              if (!Number.isFinite(tVal)) return;
              const fRow = row
                .filter((_, i) => i !== tIdx)
                .map((c) => Number(c))
                .filter((n) => Number.isFinite(n));
              if (fRow.length > 0) {
                feats.push(fRow);
                tgts.push(tVal);
              }
            });
            if (feats.length > 0) {
              featuresMatrix = feats;
              targetWeights = tgts;
            }
          }
        }
        return generateDiscoveryBundleQmlKernel(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            featuresMatrix,
            targetWeights,
            featureDimension: researchQmlFeatureDimension,
            reps: researchQmlReps,
            entanglement: researchQmlEntanglement,
            shots: researchQmlShots,
          },
          researchModeLabel,
          resolvedCombo
        );
      }
      case 'QUBO': {
        let edges: [number, number][] = [];
        let weights: number[] = [];
        if (researchQuboCsvValidation?.valid && researchQuboCsvText.trim()) {
          const parsed = parseCsv(researchQuboCsvText);
          const uIdx = parsed.headers.indexOf('u');
          const vIdx = parsed.headers.indexOf('v');
          const wIdx = parsed.headers.indexOf('w');
          parsed.rows.forEach((row) => {
            const u = Number(row[uIdx]);
            const v = Number(row[vIdx]);
            const w = wIdx >= 0 ? Number(row[wIdx]) : 1;
            if (Number.isInteger(u) && Number.isInteger(v)) {
              edges.push([u, v]);
              weights.push(Number.isFinite(w) ? w : 1);
            }
          });
        } else if (researchQuboEdgesText.trim()) {
          const parsedEdges = researchQuboEdgesText
            .split(',')
            .map((tok) => tok.trim().split('-').map((n) => Number(n.trim())))
            .filter((pair) => pair.length === 2 && Number.isInteger(pair[0]) && Number.isInteger(pair[1]));
          edges = parsedEdges.map((pair) => [pair[0], pair[1]]);
          if (researchQuboWeightsText.trim()) {
            weights = researchQuboWeightsText
              .split(',')
              .map((w) => Number(w.trim()))
              .filter((w) => Number.isFinite(w));
          }
        }
        return generateDiscoveryBundleQuboGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            numNodes: researchQuboNumNodes,
            cardinality: researchQuboCardinality,
            edges: edges.length > 0 ? edges : undefined,
            weights: weights.length > 0 ? weights : undefined,
          },
          researchModeLabel
        );
      }
      case 'funnel': {
        let candidates: Array<{ id: string; score: number }> | undefined;
        if (researchFunnelCsvValidation?.valid && researchFunnelCsvText.trim()) {
          const parsed = parseCsv(researchFunnelCsvText);
          const idIdx = parsed.headers.findIndex((h) => /id|name|cand/i.test(h));
          const scoreIdx = parsed.headers.findIndex((h) => /score|val|weight/i.test(h));
          if (parsed.rows.length > 0 && scoreIdx >= 0) {
            const list = parsed.rows
              .map((row, i) => ({
                id: idIdx >= 0 ? String(row[idIdx] || `cand_${i + 1}`) : `cand_${i + 1}`,
                score: Number(row[scoreIdx]),
              }))
              .filter((c) => Number.isFinite(c.score));
            if (list.length > 0) candidates = list;
          }
        }
        return generateDiscoveryBundleFunnelGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            candidates,
            stages: researchFunnelStages,
            topK: researchFunnelTopK,
            threshold: researchFunnelThreshold,
          },
          researchModeLabel
        );
      }
      case 'simulazione':
        return generateDiscoveryBundleSimulazioneGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            problemSize: researchSimProblemSize,
            cpuCores: researchSimCpuCores,
            maxIter: researchSimMaxIter,
          },
          researchModeLabel
        );
      case 'ML': {
        let featuresMatrix: number[][] | undefined;
        let targetWeights: number[] | undefined;
        if (researchMlCsvValidation?.valid && researchMlCsvText.trim()) {
          const parsed = parseCsv(researchMlCsvText);
          if (parsed.headers.length >= 2 && parsed.rows.length > 0) {
            const lastIdx = parsed.headers.length - 1;
            const feats: number[][] = [];
            const tgts: number[] = [];
            parsed.rows.forEach((row) => {
              const tVal = Number(row[lastIdx]);
              if (!Number.isFinite(tVal)) return;
              const fRow = row.slice(0, lastIdx).map((c) => Number(c)).filter((n) => Number.isFinite(n));
              if (fRow.length > 0) {
                feats.push(fRow);
                tgts.push(tVal);
              }
            });
            if (feats.length > 0) {
              featuresMatrix = feats;
              targetWeights = tgts;
            }
          }
        }
        return generateDiscoveryBundleMlGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            featuresMatrix,
            targetWeights,
            modelType: researchMlModelType,
            trainSplit: researchMlTrainSplit,
            maxIter: researchMlMaxIter,
            nEstimators: researchMlNEstimators,
          },
          researchModeLabel
        );
      }
      case 'MILP':
        return generateDiscoveryBundleMilpGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            numVariables: researchMilpNumVariables,
            constraintsText: researchMilpConstraintsText,
            objectiveText: researchMilpObjectiveText,
            timeLimit: researchMilpTimeLimit,
          },
          researchModeLabel
        );
      case 'VQE':
        return generateDiscoveryBundleVqeGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            numAtoms: researchVqeNumAtoms,
            coordsText: researchVqeCoordsText,
            atomicNumbersText: researchVqeAtomicNumbersText,
            energyCoeffsText: researchVqeEnergyCoeffsText,
            ansatz: researchVqeAnsatz,
            optimizer: researchVqeOptimizer,
            shots: researchVqeShots,
          },
          researchModeLabel
        );
      case 'DFT':
        return generateDiscoveryBundleDftGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            functional: researchDftFunctional,
            basisSet: researchDftBasisSet,
            geometryText: researchDftGeometryText,
            charge: researchDftCharge,
            spin: researchDftSpin,
          },
          researchModeLabel
        );
      case 'MD':
        return generateDiscoveryBundleMdGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            numAtoms: researchMdNumAtoms,
            temperatureK: researchMdTemperatureK,
            timestepFs: researchMdTimestepFs,
            steps: researchMdSteps,
            coordsText: researchVqeCoordsText,
            atomicNumbersText: researchVqeAtomicNumbersText,
          },
          researchModeLabel
        );
      case 'DP': {
        let transitions: Array<{ state: number; action: number; reward: number; nextState: number }> | undefined;
        if (researchDpCsvValidation?.valid && researchDpCsvText.trim()) {
          const parsed = parseCsv(researchDpCsvText);
          if (parsed.headers.length >= 4 && parsed.rows.length > 0) {
            const list = parsed.rows
              .map((row) => ({
                state: Number(row[0]),
                action: Number(row[1]),
                reward: Number(row[2]),
                nextState: Number(row[3]),
              }))
              .filter(
                (t) =>
                  Number.isFinite(t.state) &&
                  Number.isFinite(t.action) &&
                  Number.isFinite(t.reward) &&
                  Number.isFinite(t.nextState)
              );
            if (list.length > 0) transitions = list;
          }
        }
        return generateDiscoveryBundleDpGeneric(
          scenarioObj,
          DEFAULT_SOL_PARAMS,
          {
            horizonSteps: researchDpHorizonSteps,
            stateSpaceSize: researchDpStateSpaceSize,
            discountFactor: researchDpDiscountFactor,
            transitions,
          },
          researchModeLabel
        );
      }
      default:
        return null;
    }
  };

  // Ripristino silenzioso parametri da localStorage, ma il wizard riparte sempre da Step 1 (Seleziona categoria)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(WIZARD_STORAGE_KEY);
      if (raw) {
        const parsed = parseSavedWizardState(raw);
        if (parsed) {
          setSelectedPreset(parsed.selectedPreset);
          setSolGraphInput(parsed.solGraphInput);
          setSolMoleculeInput(parsed.solMoleculeInput);
          setNoxQiskitInput(parsed.noxQiskitInput);
          setSolParams(parsed.solParams);
          setNoxParams(parsed.noxParams);
          setClassicalParams(parsed.classicalParams);
          setChecklistSol(parsed.checklistSol);
          setChecklistNox(parsed.checklistNox);
          setSelectedCategory(null);
          setSelectedScenarioId(null);
          setWizardStep(1);
          setSyncSeq((s) => s + 1);
        } else {
          window.localStorage.removeItem(WIZARD_STORAGE_KEY);
        }
      } else {
        setSelectedCategory(null);
        setSelectedScenarioId(null);
        setWizardStep(1);
      }
    } catch {
      // Ignora errori di accesso localStorage
    } finally {
      setHasCheckedStorage(true);
    }
  }, []);

  // Salvataggio automatico silenzioso in localStorage
  useEffect(() => {
    if (!hasCheckedStorage) return;
    if (!selectedCategory && !selectedScenarioId && wizardStep === 1) return;
    const payload: SavedWizardState = {
      selectedCategory,
      selectedScenarioId,
      wizardStep,
      executionMode,
      selectedPreset,
      solGraphInput,
      solMoleculeInput,
      noxQiskitInput,
      solParams,
      noxParams,
      classicalParams,
      checklistSol,
      checklistNox,
    };
    try {
      window.localStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignora quota o storage bloccato
    }
  }, [
    hasCheckedStorage,
    selectedCategory,
    selectedScenarioId,
    wizardStep,
    executionMode,
    selectedPreset,
    solGraphInput,
    solMoleculeInput,
    noxQiskitInput,
    solParams,
    noxParams,
    classicalParams,
    checklistSol,
    checklistNox,
  ]);

  const selectedScenario = useMemo(
    () => QUANTUM_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? null,
    [selectedScenarioId]
  );

  const scenariosInSelectedCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return QUANTUM_SCENARIOS.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const filteredOperationalScenarios = useMemo(() => {
    const terms = scenarioSearchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return scenariosInSelectedCategory;
    return scenariosInSelectedCategory.filter((s) => {
      const haystack = [
        s.id,
        s.title,
        s.description,
        s.route,
        s.wizardType ?? '',
        s.inputSchema ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [scenariosInSelectedCategory, scenarioSearchQuery]);

  const researchScenariosInCategory = useMemo(() => {
    if (!researchCategory) return [];
    return getDiscoveryByCategory(researchCategory);
  }, [researchCategory]);

  const filteredResearchScenarios = useMemo(() => {
    const terms = researchSearchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return researchScenariosInCategory;
    return researchScenariosInCategory.filter((s) => {
      const haystack = [
        s.id,
        s.title,
        s.description,
        s.archetype,
        s.secondaryArchetypes.join(' '),
        s.destination,
        s.nota,
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [researchScenariosInCategory, researchSearchQuery]);

  const scenarioModes = useMemo<ScenarioModeOption[]>(
    () => (selectedScenario ? getScenarioModes(selectedScenario) : []),
    [selectedScenario]
  );

  const isClassicalSelected = selectedScenario?.route === 'classical';
  const isSol = selectedScenario?.route === 'SOL';
  const isNox = selectedScenario?.route === 'NOX';
  const isSoloQpu =
    scenarioModes.length === 1 &&
    (scenarioModes[0] === 'qpu-sol' || scenarioModes[0] === 'qpu-nox');
  const isSoloHpc = scenarioModes.length === 1 && scenarioModes[0] === 'emulator';
  const isBimodal =
    scenarioModes.length === 2 && scenarioModes.includes('emulator');

  const effectiveExecutionMode: ExecutionMode = isSoloHpc
    ? 'emulator'
    : isSoloQpu
    ? 'qpu'
    : executionMode;

  const activeSchema: InputSchemaType = selectedScenario?.inputSchema ?? 'SOL-GRAFO';

  // Validazione live schema dati (solo per scenari quantistici)
  const schemaValidation: ValidationResult<ValidatedStep1Data> = useMemo(() => {
    if (activeSchema === 'SOL-MOLECOLA') {
      return validateSolMoleculeInput(solMoleculeInput);
    }
    if (activeSchema === 'NOX-QISKIT') {
      return validateNoxQiskitInput(noxQiskitInput);
    }
    return validateSolGraphInput(solGraphInput);
  }, [activeSchema, solGraphInput, solMoleculeInput, noxQiskitInput]);

  // Verifica eventuali campi numerici fuori intervallo nello Step 3
  const hasInvalidNumericParams = useMemo(() => {
    if (!selectedScenario) return false;
    return Object.values(invalidFields).some(Boolean);
  }, [selectedScenario, invalidFields]);

  const canAdvanceFromStep3 = useMemo(() => {
    if (!selectedScenario) return false;
    if (hasInvalidNumericParams) return false;
    if (!isClassicalSelected && !schemaValidation.ok) return false;
    return true;
  }, [selectedScenario, hasInvalidNumericParams, isClassicalSelected, schemaValidation.ok]);
  // Generazione codice tramite generatori esistenti (SOL/NOX) o template classico Leonardo
    const generatedQuantumBundle: GeneratedCodeBundle | null = useMemo(() => {
    if (!selectedScenario || isClassicalSelected || !schemaValidation.ok) {
      return null;
    }
    if (
      selectedScenario.route === 'NOX' &&
      schemaValidation.data.schema === 'NOX-QISKIT'
    ) {


      // === BLOCCO 14 — VQE NOX reale ===
      if (selectedScenario.id === 'chem-vqe-iqm') {
        return generateSolBundleNoxVqe(
          selectedScenario,
          noxParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine BLOCCO 14 ===
      // === C1 QAOA NOX — BLOCCO 11 ===
      if (
        [
          'fin-pricing-esotici',
          'fin-stress-mc',
          'sec-qkd',
          'sec-ddos-q',
          'sec-qaoa',
          'san-grover',
        ].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboQaoa(
          selectedScenario,
          noxParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine C1 ===
      return generateNoxBundle(
        selectedScenario,
        noxParams,
        schemaValidation.data,
        effectiveExecutionMode
      );
    }
    if (
      selectedScenario.route === 'SOL' &&
      schemaValidation.data.schema !== 'NOX-QISKIT'
    ) {
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        selectedScenario.id === 'ene-ricarica-mis'
      ) {
        return generateSolBundleQuboMis(
          selectedScenario,
          solParams,
          schemaValidation.data
        );
      }
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['log-vrptw', 'log-droni', 'log-gate', 'sec-routing-5g'].includes(
          selectedScenario.id
        )
      ) {
        return generateSolBundleQuboRouting(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['fin-hedging', 'fin-qubo'].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboPortfolio(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === A3 QUBO Packing — BLOCCO 5 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['log-bin-packing', 'man-cutting'].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboPacking(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A3 ===
      // === A4 QUBO Scheduling — BLOCCO 6 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        [
          'log-turni',
          'log-cross-docking',
          'man-linea',
          'man-manutenzione',
          'man-robot',
          'san-sale',
        ].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboScheduling(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A4 ===
      // === A5 QUBO Graph Coloring — BLOCCO 7 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['sec-frequenze', 'sec-slicing', 'sec-colorazione-grafi'].includes(
          selectedScenario.id
        )
      ) {
        return generateSolBundleQuboColoring(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A5 ===
      // === A7 QUBO Energy — BLOCCO 8 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['ene-opf', 'ene-turbine', 'ene-v2g', 'ene-microgrid'].includes(
          selectedScenario.id
        )
      ) {
        return generateSolBundleQuboEnergy(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A7 ===
      // === A8 QUBO Generic Business (G1) — BLOCCO 9 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['fin-aml', 'fin-scoring', 'san-hla'].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboBusiness(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A8 G1 ===
      // === A8 QUBO Coverage — BLOCCO 20 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        [
          'log-scorte',
          'san-triage',
          'san-scaffold',
          'san-folding',
          'san-biomarcatori',
        ].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboCoverage(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A8 Coverage ===

            // === D1 QUBO Monte Carlo — BLOCCO 21 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['fin-var-cvar'].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboMontecarlo(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine D1 ===

            // === A10 QUBO Clustering — BLOCCO 15 ===
      if (
        schemaValidation.data.schema === 'SOL-GRAFO' &&
        ['san-scrna'].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboClustering(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine A10 ===

      // === B1 VQE Molecolare — BLOCCO 10 ===
      if (
        schemaValidation.data.schema === 'SOL-MOLECOLA' &&
        [
          'chem-vqe',
          'chem-azoto',
          'chem-docking',
          'chem-superconduttori',
          'chem-folding',
          'chem-mof',
          'chem-idrogeno',
          'chem-magneti',
        ].includes(selectedScenario.id)
      ) {
        return generateSolBundleQuboVqe(
          selectedScenario,
          solParams,
          schemaValidation.data,
          effectiveExecutionMode
        );
      }
      // === fine B1 ===

      // === Discovery QML — BLOCCO QML-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'QML') {
          return generateDiscoveryBundleQmlKernel(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery QML ===

            // === Discovery QUBO — BLOCCO QUBO-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'QUBO') {
          return generateDiscoveryBundleQuboGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery QUBO ===

            // === Discovery funnel — BLOCCO FUNNEL-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'funnel') {
          return generateDiscoveryBundleFunnelGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery funnel ===

            // === Discovery simulazione — BLOCCO SIM-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'simulazione') {
          return generateDiscoveryBundleSimulazioneGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery simulazione ===

            // === Discovery ML — BLOCCO ML-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'ML') {
          return generateDiscoveryBundleMlGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery ML ===
      
            // === Discovery MILP — BLOCCO MILP-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'MILP') {
          return generateDiscoveryBundleMilpGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery MILP ===

      // === Discovery VQE — BLOCCO VQE-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'VQE') {
          return generateDiscoveryBundleVqeGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery VQE ===

      // === Discovery DFT — BLOCCO DFT-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'DFT') {
          return generateDiscoveryBundleDftGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery DFT ===

      // === Discovery MD — BLOCCO MD-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'MD') {
          return generateDiscoveryBundleMdGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery MD ===

      // === Discovery DP — BLOCCO DP-1 ===
      if (selectedScenario.id.startsWith('discovery-')) {
        const discoveryScenario = DISCOVERY_ALL.find(
          (s) => s.id === selectedScenario.id
        );
        if (discoveryScenario?.archetype === 'DP') {
          return generateDiscoveryBundleDpGeneric(
            selectedScenario,
            solParams,
            schemaValidation.data,
            effectiveExecutionMode
          );
        }
      }
      // === fine Discovery DP ===

      return generateSolBundle(
        selectedScenario,
        solParams,
        schemaValidation.data,
        effectiveExecutionMode
      );
    }
    return null;
  }, [
    selectedScenario,
    isClassicalSelected,
    schemaValidation,
    solParams,
    noxParams,
    effectiveExecutionMode,
  ]);
  
  const generatedClassicalBundle: ClassicalCodeBundle | null = useMemo(() => {
    if (!selectedScenario || !isClassicalSelected) return null;
    return generateClassicalBundle(selectedScenario, classicalParams);
  }, [selectedScenario, isClassicalSelected, classicalParams]);

  const generatedBannerText = useMemo(() => {
    if (!selectedScenario) return '';
    if (isClassicalSelected) return localizeCinecaBanner('CODICE METODO CLASSICO', language);
    if (effectiveExecutionMode === 'emulator') return localizeCinecaBanner('CODICE PER EMULATORE HPC (Leonardo)', language);
    return localizeCinecaBanner(isSol ? 'CODICE PER QPU SOL' : 'CODICE PER QPU NOX', language);
  }, [selectedScenario, isClassicalSelected, effectiveExecutionMode, isSol, language]);

  // Stima euristica indicativa di impatto nello Step 3
  const impactEstimate = useMemo(() => {
    if (!selectedScenario) return null;
    const minWord = (m: number) =>
      pick10(m === 1 ? CW_I18N.estMinOne : CW_I18N.estMinMany, language);
    const estP = pick10(CW_I18N.estPrefix, language);
    if (isClassicalSelected) {
      const workFactor =
        (classicalParams.problemSize / 15000) *
        (classicalParams.maxIter / 100) *
        (8 / Math.max(1, classicalParams.cpuCores));
      const hpcMinutes = Math.max(1, Math.min(45, Math.round(workFactor * 2.5)));
      return {
        primaryText: `${estP} ~${hpcMinutes} ${minWord(hpcMinutes)} ${pick10(CW_I18N.estClassicalCtx, language)}`,
      };
    }
    if (isSol) {
      const unitCount =
        activeSchema === 'SOL-MOLECOLA' ? solMoleculeInput.numAtoms : solGraphInput.numNodes;
      const qpuMins = Math.max(
        1,
        Math.round((solParams.shots / 1000) * (solParams.maxIter / 25) * 1.5)
      );
      const emuMins = Math.max(
        1,
        Math.round((unitCount / 5) * (solParams.pulseDurationNs / 4000) * (solParams.maxIter / 20) * 2)
      );
      if (isSoloQpu) {
        return {
          primaryText: `${estP} ~${qpuMins} ${minWord(qpuMins)} ${pick10(CW_I18N.estSolQpuCtx, language)}`,
        };
      }
      if (isSoloHpc) {
        return {
          primaryText: `${estP} ~${emuMins} ${minWord(emuMins)} ${pick10(CW_I18N.estEmuCtx, language)}`,
        };
      }
      return {
        primaryText: `${estP} ~${qpuMins} ${minWord(qpuMins)} ${pick10(CW_I18N.estSolQpuCtx, language)} / ~${emuMins} ${minWord(emuMins)} ${pick10(CW_I18N.estEmuCtx, language)}`,
      };
    }

    // NOX
    const qpuMins = Math.max(
      1,
      Math.round((noxParams.shots / 1024) * (noxParams.maxIter / 25) * 1.4)
    );
    const emuMins = Math.max(
      1,
      Math.round((noxQiskitInput.numQubits / 4) * (noxParams.shots / 1024) * (noxParams.maxIter / 20) * 1.8)
    );
    if (isSoloQpu) {
      return {
        primaryText: `${estP} ~${qpuMins} ${minWord(qpuMins)} ${pick10(CW_I18N.estNoxQpuCtx, language)}`,
      };
    }
    if (isSoloHpc) {
      return {
        primaryText: `${estP} ~${emuMins} ${minWord(emuMins)} ${pick10(CW_I18N.estEmuCtx, language)}`,
      };
    }
    return {
      primaryText: `${estP} ~${qpuMins} ${minWord(qpuMins)} ${pick10(CW_I18N.estNoxQpuCtx, language)} / ~${emuMins} ${minWord(emuMins)} ${pick10(CW_I18N.estEmuCtx, language)}`,
    };
  }, [
    selectedScenario,
    isClassicalSelected,
    classicalParams,
    isSol,
    activeSchema,
    solMoleculeInput.numAtoms,
    solGraphInput.numNodes,
    solParams,
    noxParams,
    noxQiskitInput.numQubits,
    isSoloQpu,
    isSoloHpc,
    language,
  ]);

  const handleFieldValidityChange = (fieldKey: string, isValid: boolean) => {
    setInvalidFields((prev) => {
      const currentlyInvalid = Boolean(prev[fieldKey]);
      if (currentlyInvalid === !isValid) return prev;
      return { ...prev, [fieldKey]: !isValid };
    });
  };

  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    if (nextStep === 4) {
      setIsCodeGenerated(false);
    }
    setOpenHelpParamKey(null);
    setForceShowOpportunities(false);
    setWizardStep(nextStep);
    window.requestAnimationFrame(() => {
      wizardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const handleSelectCategory = (catName: CategoryName) => {
    if (selectedCategory !== catName) {
      setSelectedCategory(catName);
      setSelectedScenarioId(null);
      setScenarioSearchQuery('');
      setSelectedPreset(null);
      setInvalidFields({});
      setIsCodeGenerated(false);
    }
    goToStep(2);
  };

  const handleSelectScenario = (scenario: QuantumScenario) => {
    const modes = getScenarioModes(scenario);
    setSelectedScenarioId(scenario.id);
    setExecutionMode(
      modes.length === 1 && modes[0] === 'emulator' ? 'emulator' : 'qpu'
    );
    setSelectedPreset(null);
    setInvalidFields({});
    setSolGraphInput(DEFAULT_SOL_GRAPH_INPUT);
    setSolMoleculeInput(DEFAULT_SOL_MOLECULE_INPUT);
    setNoxQiskitInput(DEFAULT_NOX_QISKIT_INPUT);
    setSolParams(DEFAULT_SOL_PARAMS);
    setNoxParams(DEFAULT_NOX_PARAMS);
    setClassicalParams(DEFAULT_CLASSICAL_PARAMS);
    setChecklistSol(DEFAULT_CHECKLIST);
    setChecklistNox(DEFAULT_CHECKLIST);
    setIsBestPracticesOpen(false);
    setIsGuideOpen(false);
    setIsScenarioExplanationOpen(false);
    setOpenHelpParamKey(null);
    setIsCodeGenerated(false);
    setCopiedTarget(null);
    setSyncSeq((s) => s + 1);
    goToStep(3);
  };

  const handleApplyPreset = (presetId: WizardPresetId) => {
    if (!selectedScenario) return;
    const result = buildPresetForScenario(presetId, selectedScenario);
    if (result.solGraphInput) setSolGraphInput(result.solGraphInput);
    if (result.solMoleculeInput) setSolMoleculeInput(result.solMoleculeInput);
    if (result.noxQiskitInput) setNoxQiskitInput(result.noxQiskitInput);
    if (result.solParams) setSolParams(result.solParams);
    if (result.noxParams) setNoxParams(result.noxParams);
    if (result.classicalParams) setClassicalParams(result.classicalParams);
    setSelectedPreset(presetId);
    setInvalidFields({});
    setIsCodeGenerated(false);
    setSyncSeq((s) => s + 1);
  };

  const handleResetStep3Defaults = () => {
    setSolGraphInput(DEFAULT_SOL_GRAPH_INPUT);
    setSolMoleculeInput(DEFAULT_SOL_MOLECULE_INPUT);
    setNoxQiskitInput(DEFAULT_NOX_QISKIT_INPUT);
    setSolParams(DEFAULT_SOL_PARAMS);
    setNoxParams(DEFAULT_NOX_PARAMS);
    setClassicalParams(DEFAULT_CLASSICAL_PARAMS);
    setSelectedPreset(null);
    setInvalidFields({});
    setIsCodeGenerated(false);
    setSyncSeq((s) => s + 1);
  };

  const handleStartOver = () => {
    setWizardStep(1);
    setSelectedCategory(null);
    setSelectedScenarioId(null);
    setScenarioSearchQuery('');
    setExecutionMode('qpu');
    setSelectedPreset(null);
    setInvalidFields({});
    setIsCodeGenerated(false);
    setOpenHelpParamKey(null);
    setForceShowOpportunities(false);
    setIsDiagnosticsOpenFromNav(false);
    setSyncSeq((s) => s + 1);
    try {
      window.localStorage.removeItem(WIZARD_STORAGE_KEY);
    } catch {
      // Ignora errori storage
    }
    window.requestAnimationFrame(() => {
      wizardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleStepBack = () => {
    if (wizardStep > 1) {
      goToStep((wizardStep - 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleStepNext = () => {
    if (wizardStep === 1 && selectedCategory) {
      goToStep(2);
      return;
    }
    if (wizardStep === 2 && selectedScenario) {
      goToStep(3);
      return;
    }
    if (wizardStep === 3 && canAdvanceFromStep3) {
      goToStep(4);
    }
  };

  const isNextDisabled =
    (wizardStep === 1 && !selectedCategory) ||
    (wizardStep === 2 && !selectedScenario) ||
    (wizardStep === 3 && !canAdvanceFromStep3);

  const canNavigateToTab = (stepNum: 1 | 2 | 3 | 4): boolean => {
    if (stepNum === 1) return true;
    if (stepNum === 2) return selectedCategory !== null;
    if (stepNum === 3) return selectedCategory !== null && selectedScenario !== null;
    return (
      selectedCategory !== null &&
      selectedScenario !== null &&
      canAdvanceFromStep3
    );
  };

  const handleCardGridKeyDown = (
    e: React.KeyboardEvent,
    index: number,
    refsArray: React.MutableRefObject<Array<HTMLButtonElement | null>>,
    onActivate: () => void
  ) => {
    const total = refsArray.current.length;
    if (total === 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      refsArray.current[(index + 1) % total]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      refsArray.current[(index - 1 + total) % total]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate();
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
    setForceShowOpportunities(true);
    window.requestAnimationFrame(() => {
      footerOpportunitiesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleOpenDiagnosticsFromNav = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsDiagnosticsOpenFromNav(true);
    window.requestAnimationFrame(() => {
      diagnosticsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

    const validateResearchQmlCsv = (text: string, targetCol: string) => {
    if (!text.trim()) {
      setResearchQmlCsvValidation(null);
      return;
    }
    
    const parsed = parseCsv(text);
    const numericCols = parsed.headers.filter((h) => h !== targetCol);
    const v = validateCsvAgainstSchema(parsed, [targetCol], numericCols);
    setResearchQmlCsvValidation({
      valid: v.valid,
      reason: v.reason,
      rowCount: v.rowCount,
      colCount: v.colCount,
      headers: parsed.headers,
      preview: previewRows(parsed.rows, 5),
    });
  };

    const validateResearchQuboCsv = (text: string) => {
    if (!text.trim()) {
      setResearchQuboCsvValidation(null);
      return;
    }
    const parsed = parseCsv(text);
    const v = validateCsvAgainstSchema(parsed, ['u', 'v', 'w'], ['u', 'v', 'w']);
    setResearchQuboCsvValidation({
      valid: v.valid,
      reason: v.reason,
      rowCount: v.rowCount,
      colCount: v.colCount,
      headers: parsed.headers,
      preview: previewRows(parsed.rows, 5),
    });
  };

  const validateResearchFunnelCsv = (text: string) => {
    if (!text.trim()) {
      setResearchFunnelCsvValidation(null);
      return;
    }
    const parsed = parseCsv(text);
    const v = validateCsvAgainstSchema(parsed, ['id', 'score'], ['score']);
    setResearchFunnelCsvValidation({
      valid: v.valid,
      reason: v.reason,
      rowCount: v.rowCount,
      colCount: v.colCount,
      headers: parsed.headers,
      preview: previewRows(parsed.rows, 5),
    });
  };

  const validateResearchSimCsv = (text: string) => {
    if (!text.trim()) {
      setResearchSimCsvValidation(null);
      return;
    }
    const parsed = parseCsv(text);
    const v = validateCsvAgainstSchema(parsed, ['t', 'value'], ['t', 'value']);
    setResearchSimCsvValidation({
      valid: v.valid,
      reason: v.reason,
      rowCount: v.rowCount,
      colCount: v.colCount,
      headers: parsed.headers,
      preview: previewRows(parsed.rows, 5),
    });
  };

  const validateResearchMlCsv = (text: string) => {
    if (!text.trim()) { setResearchMlCsvValidation(null); return; }
    const parsed = parseCsv(text);
    const v = validateCsvAgainstSchema(parsed, ['target'], parsed.headers.filter((h) => h !== 'target'));
    setResearchMlCsvValidation({ valid: v.valid, reason: v.reason, rowCount: v.rowCount, colCount: v.colCount, headers: parsed.headers, preview: previewRows(parsed.rows, 5) });
  };

  const validateResearchMilpText = (text: string) => {
    if (!text.trim()) { setResearchMilpValidation(null); return; }
    const hasObj = /maximize|minimize/i.test(text);
    const hasSubj = /subject to|s\.t\.|constraints?/i.test(text);
    setResearchMilpValidation({ valid: hasObj && hasSubj, reason: !hasObj ? 'Manca objective (maximize/minimize)' : !hasSubj ? 'Manca subject to' : null });
  };

  const validateResearchVqeText = (text: string) => {
    if (!text.trim()) { setResearchVqeValidation(null); return; }
    const lines = text.trim().split(/\r?\n/).filter((l) => l.trim());
    const first = Number(lines[0]);
    const valid = Number.isInteger(first) && first >= 2 && lines.length === first + 1;
    setResearchVqeValidation({ valid, reason: valid ? null : 'Formato XYZ non valido (prima riga = numero atomi, poi righe "Elemento X Y Z")', numAtoms: Number.isInteger(first) ? first : 0 });
  };

  const validateResearchDftText = (text: string) => {
    if (!text.trim()) { setResearchDftValidation(null); return; }
    const lines = text.trim().split(/\r?\n/).filter((l) => l.trim());
    const valid = lines.length > 0 && lines.every((l) => /^[A-Za-z]{1,2}\s+[-\d.]+\s+[-\d.]+\s+[-\d.]+$/.test(l));
    setResearchDftValidation({ valid, reason: valid ? null : 'Formato non valido: righe "Elemento X Y Z"' });
  };

  const validateResearchMdText = (text: string) => {
    if (!text.trim()) { setResearchMdValidation(null); return; }
    const lines = text.trim().split(/\r?\n/).filter((l) => l.trim());
    const first = Number(lines[0]);
    const valid = Number.isInteger(first) && first >= 2 && lines.length === first + 1;
    setResearchMdValidation({ valid, reason: valid ? null : 'Formato XYZ non valido', numAtoms: Number.isInteger(first) ? first : 0 });
  };

  const validateResearchDpCsv = (text: string) => {
    if (!text.trim()) { setResearchDpCsvValidation(null); return; }
    const parsed = parseCsv(text);
    const v = validateCsvAgainstSchema(parsed, ['state', 'action', 'reward', 'next_state'], ['state', 'action', 'reward', 'next_state']);
    setResearchDpCsvValidation({ valid: v.valid, reason: v.reason, rowCount: v.rowCount, colCount: v.colCount, headers: parsed.headers, preview: previewRows(parsed.rows, 5) });
  };

  const activeChecklistItems = (isSol ? CW_CHECKLIST_SOL : CW_CHECKLIST_NOX).map((item) =>
    pick10(item, language)
  );

  const scenarioExplanation = useMemo(
    () => (selectedScenario ? buildScenarioExplanation(selectedScenario) : null),
    [selectedScenario]
  );

  const scenarioGuideTips = useMemo(
    () => (selectedScenario ? buildGuideTipsForScenario(selectedScenario) : []),
    [selectedScenario]
  );

  const activePresetLabel = selectedPreset
    ? cUi.presets[selectedPreset].label
    : cUi.presetDefaultLabel;

  const modeSummaryLabel = useMemo(() => {
    if (!selectedScenario) return '';
    if (isClassicalSelected) {
      return cUi.legendClassicalDesc;
    }
    if (effectiveExecutionMode === 'emulator') {
      return cUi.badgeEmulator;
    }
    return isSol ? cUi.modeSolReal : cUi.modeNoxReal;
  }, [selectedScenario, isClassicalSelected, effectiveExecutionMode, isSol, cUi]);

  const activeBundleForStep4 = useMemo(() => {
    if (isClassicalSelected) {
      if (!generatedClassicalBundle || language === 'it') return generatedClassicalBundle;
      return {
        ...generatedClassicalBundle,
        pythonCode: localizeCinecaScriptComments(generatedClassicalBundle.pythonCode, language),
        slurmScript: localizeCinecaScriptComments(generatedClassicalBundle.slurmScript, language),
        warningMessage: localizeCinecaWarning(generatedClassicalBundle.warningMessage, language),
      };
    }
    if (!generatedQuantumBundle || language === 'it') return generatedQuantumBundle;
    return {
      ...generatedQuantumBundle,
      machineBanner: localizeCinecaBanner(generatedQuantumBundle.machineBanner, language),
      pythonCode: localizeCinecaScriptComments(generatedQuantumBundle.pythonCode, language),
      slurmScript: localizeCinecaScriptComments(generatedQuantumBundle.slurmScript, language),
      warningMessage: localizeCinecaWarning(generatedQuantumBundle.warningMessage, language),
    };
  }, [isClassicalSelected, generatedClassicalBundle, generatedQuantumBundle, language]);

  const renderAccessOpportunitiesCard = (attachRef: boolean) => (
    <div
      id={attachRef ? 'cineca-access-opportunities' : 'cineca-hub-access-opportunities'}
      ref={attachRef ? footerOpportunitiesRef : undefined}
      className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#0B0F17] p-4 space-y-2.5"
    >
      <h3 className="text-sm font-display font-semibold text-white">
        {cUi.accessTitle}
      </h3>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <li>
          <a
            href={CINECA_HPC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
          >
            <span>{cUi.accessLinkIscra}</span>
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
            <span>{cUi.accessLinkCommercial}</span>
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
            <span>{cUi.accessLinkIcsc}</span>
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
            <span>{cUi.accessLinkDocs}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </li>
      </ul>

      <p className="text-[11px] text-slate-400 leading-snug pt-1.5 border-t border-slate-800/80">
        {cUi.accessDisclaimer}
      </p>
    </div>
  );

  if (damaSection === 'hub') {
    return (
      <div className="flex flex-col flex-1 min-h-0 w-full max-w-[1480px] mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-12 relative text-slate-100 overflow-y-auto scrollbar-hide">
        <QuantumAnimatedBackdrop variant="purple" />
        <div className="relative z-10 flex flex-col flex-1 w-full">
        <nav className="shrink-0 flex items-center justify-between gap-4 border-b border-slate-800/90 pb-3">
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
            {cUi.navSubtitle}
          </div>
        </nav>

        <div className="flex-1 flex flex-col justify-center w-full py-8 sm:py-12">
          {/* HEADER + Accesso alle risorse CINECA sopra i due pulsanti */}
          <header className="mb-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6">
                <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white mb-2 max-w-2xl">
                  {cUi.headerTitle}
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                  {cUi.headerSubtitle}
                </p>
              </div>

              {renderAccessOpportunitiesCard(false)}
            </div>
            <DataHandlingNotice noticeKey="cineca" compact className="mt-4" />
          </header>

          <div className="w-full py-2">
            <div className="mb-5">
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {pick10(DAMA_HUB_I18N.hubSubtitle, language)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button
                id="dama-open-prototyping-btn"
                type="button"
                onClick={() => setDamaSection('prototyping')}
                className="group text-left rounded-2xl border border-slate-800 bg-[#0B0F17] hover:border-cyan-400/70 hover:bg-slate-900/90 p-7 transition-all cursor-pointer flex flex-col justify-between min-h-[240px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-5 group-hover:bg-cyan-500/20 transition-colors">
                    <Cpu className="w-6 h-6 text-cyan-300" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-white mb-3 group-hover:text-cyan-200 transition-colors">
                    {pick10(DAMA_HUB_I18N.protoTitle, language)}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {pick10(DAMA_HUB_I18N.protoDesc, language)}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 group-hover:text-cyan-200">
                  <span>{pick10(DAMA_HUB_I18N.openSection, language)}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>

              <button
                id="dama-open-research-btn"
                type="button"
                onClick={() => setDamaSection('research')}
                className="group text-left rounded-2xl border border-slate-800 bg-[#0B0F17] hover:border-purple-400/70 hover:bg-slate-900/90 p-7 transition-all cursor-pointer flex flex-col justify-between min-h-[240px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center mb-5 group-hover:bg-purple-500/20 transition-colors">
                    <Compass className="w-6 h-6 text-purple-300" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-bold text-white mb-3 group-hover:text-purple-200 transition-colors">
                    {pick10(DAMA_HUB_I18N.researchTitle, language)}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {pick10(DAMA_HUB_I18N.researchDesc, language)}
                  </p>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-purple-300 group-hover:text-purple-200">
                  <span>{pick10(DAMA_HUB_I18N.openSection, language)}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    );
  }

    if (damaSection === 'research') {
    return (
      <div className="flex flex-col flex-1 min-h-0 w-full max-w-[1480px] mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-24 relative text-slate-100 overflow-y-auto scrollbar-hide">
        <QuantumAnimatedBackdrop variant="purple" />
        <div className="relative z-10 flex flex-col flex-1 w-full">
        <nav className="shrink-0 flex items-center justify-between gap-4 border-b border-slate-800/90 pb-3 mb-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              id="dama-research-back-hub-btn"
              type="button"
              onClick={() => setDamaSection('hub')}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors py-1.5 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{pick10(DAMA_HUB_I18N.backToHub, language)}</span>
            </button>
            <span className="text-slate-700">|</span>
            <button
              id="dama-research-back-home-btn"
              type="button"
              onClick={onBack}
              className="text-xs sm:text-sm text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t('dash_back_home')}
            </button>
          </div>

          <div className="text-xs font-mono text-slate-400 whitespace-nowrap shrink-0">
            {cUi.navSubtitle}
          </div>
        </nav>

        <header className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
            {pick10(DAMA_HUB_I18N.researchTitle, language)}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl mt-2">
            Catalogo di {DISCOVERY_ALL.length} scenari di scoperta. Scegli una categoria, poi uno scenario, configura i parametri e genera il codice.
          </p>
          {researchWizardStep === 1 && <DataHandlingNotice noticeKey="cineca" compact className="mt-4" />}
        </header>

        {/* WIZARD A 4 STEP PER IL CATALOGO DI SCOPERTA */}
        <section className="bg-[#0B0F17] border border-slate-800 rounded-xl p-5 sm:p-7 mb-8">
          {/* Tab step */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono text-purple-300/90 mb-1 tabular-nums">
                Step {researchWizardStep}/4
                {researchCategory ? ` · ${researchCategory}` : ''}
                {researchScenario ? ` · ${researchScenario.title}` : ''}
              </div>
              <h2 className="text-lg sm:text-2xl font-display font-semibold text-white">
                {researchWizardStep === 1 && '1. Categoria applicativa'}
                {researchWizardStep === 2 && '2. Scelta dello scenario'}
                {researchWizardStep === 3 && '3. Parametri'}
                {researchWizardStep === 4 && (cUi.stepTitles[3] ?? WIZARD_STEP_TITLES[3])}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {([1, 2, 3, 4] as const).map((stepNum) => {
                const isActive = researchWizardStep === stepNum;
                const unlocked =
                  stepNum === 1 ||
                  (stepNum === 2 && researchCategory !== null) ||
                  (stepNum === 3 && researchCategory !== null && researchScenario !== null) ||
                  (stepNum === 4 && researchCategory !== null && researchScenario !== null);
                return (
                  <button
                    key={stepNum}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && setResearchWizardStep(stepNum)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
                      !unlocked
                        ? 'bg-slate-950/60 border-slate-800/70 text-slate-600 cursor-not-allowed'
                        : isActive
                        ? 'bg-purple-500/20 border-purple-400 text-purple-200 font-semibold cursor-pointer'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer'
                    }`}
                  >
                    Step {stepNum}/4
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="w-full h-1.5 bg-slate-800/90 rounded-full overflow-hidden mb-6"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={4}
            aria-valuenow={researchWizardStep}
            aria-label={cUi.stepProgressAria(researchWizardStep)}
          >
            <div
              className="h-full bg-purple-400 transition-all duration-300"
              style={{ width: `${(researchWizardStep / 4) * 100}%` }}
            />
          </div>

          {/* STEP 1: CATEGORIA */}
          {researchWizardStep === 1 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-300">
                Scegli la categoria applicativa. Ci sono {DISCOVERY_ALL.length} scenari divisi in 7 categorie.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                {CATEGORY_CARDS.map((cat) => {
                  const scenariosInCat = getDiscoveryByCategory(cat.name);
                  const isSelected = researchCategory === cat.name;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => {
                        if (researchCategory !== cat.name) {
                          setResearchSearchQuery('');
                        }
                        setResearchCategory(cat.name);
                        setResearchScenario(null);
                        setResearchGeneratedCode(null);
                        setCopiedTarget(null);
                        setResearchWizardStep(2);
                      }}
                      className={`text-left flex flex-col justify-between p-5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                        isSelected
                          ? 'bg-[#101826] border-purple-400 ring-1 ring-purple-400/50'
                          : 'bg-[#0C1018] border-slate-800 hover:border-slate-600 hover:bg-[#101521]'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-2xl" aria-hidden="true">{cat.icon}</span>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-purple-300 shrink-0" />}
                        </div>
                        <h3 className="text-base sm:text-lg font-display font-semibold text-white leading-snug">
                          {cat.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {cat.microDescription}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                        <span>{scenariosInCat.length} scenari</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: SCENARIO */}
          {researchWizardStep === 2 && researchCategory && (
            <div className="space-y-5">
              {/* Legenda destinazioni, archetipi e stato (specifica per Esplorazione & Ricerca) */}
              <div
                id="discovery-legend"
                className="rounded-xl border border-slate-700/80 bg-[#080B12] p-4 space-y-2.5"
              >
                <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
                  {pick10(CINECA_EXTRA.discoveryLegendTitle, language)}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-200 leading-relaxed">
                  <div>
                    <span className="font-mono font-semibold text-amber-300">CINECA SOL</span> —{' '}
                    {pick10(CINECA_EXTRA.discoveryLegendSolDesc, language)}
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-cyan-300">IBM Quantum</span> —{' '}
                    {pick10(CINECA_EXTRA.discoveryLegendIbmDesc, language)}
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-slate-100">CINECA Leonardo</span> —{' '}
                    {pick10(CINECA_EXTRA.discoveryLegendLeonardoDesc, language)}
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-purple-300">
                      {pick10(CINECA_EXTRA.discoveryLegendArchetypeBadge, language)}
                    </span>{' '}
                    — {pick10(CINECA_EXTRA.discoveryLegendArchetypeDesc, language)}
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-amber-200">
                      {pick10(CINECA_EXTRA.discoveryLegendAmbiguousBadge, language)}
                    </span>{' '}
                    — {pick10(CINECA_EXTRA.discoveryLegendAmbiguousDesc, language)}
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-emerald-300">
                      {pick10(CINECA_EXTRA.discoveryLegendCodeBadge, language)}
                    </span>{' '}
                    — {pick10(CINECA_EXTRA.discoveryLegendCodeDesc, language)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-slate-300">
                  Categoria: <strong className="text-white">{researchCategory}</strong>. Scegli uno scenario.
                  <span className="ml-2 text-xs font-mono text-slate-400 tabular-nums">
                    ({filteredResearchScenarios.length}/{researchScenariosInCategory.length})
                  </span>
                </p>
                <div className="relative w-full sm:w-80 lg:w-96">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="research-scenario-search"
                    type="search"
                    value={researchSearchQuery}
                    onChange={(e) => setResearchSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && researchSearchQuery) {
                        setResearchSearchQuery('');
                      }
                    }}
                    placeholder={pick10(CINECA_EXTRA.searchDiscoveryPlaceholder, language)}
                    aria-label={pick10(CINECA_EXTRA.searchAriaLabel, language)}
                    className="w-full bg-[#070A10] border border-slate-700 hover:border-slate-500 focus:border-purple-400 focus:ring-1 focus:ring-purple-400/40 rounded-lg pl-10 pr-9 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors [&::-webkit-search-cancel-button]:hidden"
                  />
                  {researchSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setResearchSearchQuery('')}
                      aria-label={pick10(CINECA_EXTRA.searchClear, language)}
                      title={pick10(CINECA_EXTRA.searchClear, language)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {filteredResearchScenarios.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-8 text-center space-y-3">
                  <Search className="w-6 h-6 text-slate-500 mx-auto" aria-hidden="true" />
                  <p className="text-sm text-slate-300">
                    {pick10(CINECA_EXTRA.searchNoResults, language)}{' '}
                    <strong className="text-white">&ldquo;{researchSearchQuery.trim()}&rdquo;</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setResearchSearchQuery('')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-purple-500/40 bg-purple-950/30 hover:bg-purple-950/50 text-purple-200 text-xs font-mono transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {pick10(CINECA_EXTRA.searchResetBtn, language)}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {filteredResearchScenarios.map((scenario) => {
                    const isSelected = researchScenario?.id === scenario.id;
                    return (
                      <button
                        key={scenario.id}
                        type="button"
                        onClick={() => {
                          setResearchScenario(scenario);
                          setResearchGeneratedCode(null);
                          setCopiedTarget(null);
                          setResearchWizardStep(3);
                        }}
                        className={`text-left flex flex-col justify-start p-4 sm:p-5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                          isSelected
                            ? 'bg-[#101826] border-purple-400 ring-1 ring-purple-400/50'
                            : 'bg-[#0C1018] border-slate-800 hover:border-slate-600 hover:bg-[#101521]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-purple-500/40 bg-purple-950/35 text-purple-200 text-[11px] font-mono font-semibold">
                            {scenario.archetype}
                          </span>
                          {scenario.secondaryArchetypes.map((sec) => (
                            <span key={sec} className="inline-flex items-center px-2 py-0.5 rounded-md border border-slate-600/60 bg-slate-800/70 text-slate-300 text-[11px] font-mono">
                              +{sec}
                            </span>
                          ))}
                          {scenario.ambiguo && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-amber-500/40 bg-amber-950/35 text-amber-200 text-[11px] font-mono">
                              ⚠
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-display font-semibold text-white mb-1.5 leading-snug">
                          {scenario.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {scenario.description}
                        </p>
                        <div className="mt-3 pt-2 border-t border-slate-800/60 text-[11px] font-mono text-slate-400">
                          Destinazione: {scenario.destination}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        {/* STEP 3: PARAMETRI */}
        {researchWizardStep === 3 && researchScenario && (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-display font-semibold text-white">
                  {researchScenario.title}
                </span>
                <span className="px-2 py-0.5 rounded border border-purple-500/40 bg-purple-950/35 text-purple-200 text-xs font-mono">
                  {researchScenario.archetype}
                </span>
              </div>
              <p className="text-xs text-slate-400">{researchScenario.description}</p>
            </div>
            
            {researchScenario.archetype === 'QML' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">
                      Dati in ingresso (CSV: feature + target)
                    </h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">
                        Carica file CSV
                        <input
                          type="file"
                          accept=".csv,.txt,text/csv"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const text = await file.text();
                            const headers = parseCsv(text).headers;
                            const nextTarget = headers.includes(researchQmlTargetCol)
                              ? researchQmlTargetCol
                              : headers[headers.length - 1] ?? 'target';
                            setResearchQmlCsvText(text);
                            setResearchQmlTargetCol(nextTarget);
                            validateResearchQmlCsv(text, nextTarget);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <span className="text-[11px] font-mono text-amber-300/90">
                        {pick10(UPLOAD_LIMIT_HINT_I18N.cineca_csv, language)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([QML_FEATURES_TARGET_TEMPLATE_CSV], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = QML_FEATURES_TARGET_TEMPLATE_FILENAME;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer"
                      >
                        Scarica esempio CSV
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    Incolla o carica un CSV con header. Scegli la colonna target dal menu qui sotto.
                  </p>
                  <textarea
                    rows={6}
                    value={researchQmlCsvText}
                    onChange={(e) => {
                      const nextText = e.target.value;
                      const headers = parseCsv(nextText).headers;
                      const nextTarget =
                        headers.length > 0 && !headers.includes(researchQmlTargetCol)
                          ? headers[headers.length - 1]
                          : researchQmlTargetCol;
                      setResearchQmlCsvText(nextText);
                      setResearchQmlTargetCol(nextTarget);
                      validateResearchQmlCsv(nextText, nextTarget);
                    }}
                    placeholder="f1,f2,f3,f4,target&#10;0.1,0.2,0.3,0.4,0&#10;0.5,0.6,0.7,0.8,1"
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs text-slate-300">
                      Colonna target:
                      <select
                        value={researchQmlTargetCol}
                        onChange={(e) => {
                          setResearchQmlTargetCol(e.target.value);
                          validateResearchQmlCsv(researchQmlCsvText, e.target.value);
                        }}
                        className="ml-2 bg-[#070A10] border border-slate-700 rounded-lg px-2 py-1 text-xs text-white"
                      >
                        {(researchQmlCsvValidation?.headers?.length
                          ? researchQmlCsvValidation.headers
                          : parseCsv(researchQmlCsvText).headers.length > 0
                          ? parseCsv(researchQmlCsvText).headers
                          : ['target']
                        ).map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {researchQmlCsvValidation && (
                    <div className={`rounded-lg border p-3 text-xs ${researchQmlCsvValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>
                      {researchQmlCsvValidation.valid ? (
                        <span>
                          CSV valido: {researchQmlCsvValidation.rowCount} righe, {researchQmlCsvValidation.colCount} colonne ({researchQmlCsvValidation.headers.join(', ')}).
                        </span>
                      ) : (
                        <span>{researchQmlCsvValidation.reason}</span>
                      )}
                    </div>
                  )}
                  {researchQmlCsvValidation?.valid && researchQmlCsvValidation.preview.length > 0 && (
                    <div className="rounded-lg border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="px-3 py-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                        Anteprima (prime 5 righe)
                      </div>
                      <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto">
{researchQmlCsvValidation.headers.join('\t')}
{researchQmlCsvValidation.preview.map((r) => r.join('\t')).join('\n')}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Dimensione feature (D)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={researchQmlFeatureDimension}
                      onChange={(e) => setResearchQmlFeatureDimension(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Numero di feature per campione (1–20).
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Reps
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={researchQmlReps}
                      onChange={(e) => setResearchQmlReps(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Entanglement
                    </label>
                    <select
                      value={researchQmlEntanglement}
                      onChange={(e) =>
                        setResearchQmlEntanglement(e.target.value as 'linear' | 'full' | 'circular')
                      }
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"
                    >
                      <option value="linear">linear</option>
                      <option value="full">full</option>
                      <option value="circular">circular</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Shots
                    </label>
                    <input
                      type="number"
                      min={100}
                      max={100000}
                      step={100}
                      value={researchQmlShots}
                      onChange={(e) => setResearchQmlShots(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                </div>
              </div>
                        ) : researchScenario.archetype === 'QUBO' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">
                      Dati in ingresso (CSV: edge list u,v,w)
                    </h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">
                        Carica file CSV
                        <input
                          type="file"
                          accept=".csv,.txt,text/csv"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const text = await file.text();
                            setResearchQuboCsvText(text);
                            validateResearchQuboCsv(text);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <span className="text-[11px] font-mono text-amber-300/90">
                        {pick10(UPLOAD_LIMIT_HINT_I18N.cineca_csv, language)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([QUBO_EDGES_TEMPLATE_CSV], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = QUBO_EDGES_TEMPLATE_FILENAME;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer"
                      >
                        Scarica esempio CSV
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    Incolla o carica un CSV con colonne u,v,w (u e v = nodi, w = peso).
                  </p>
                  <textarea
                    rows={6}
                    value={researchQuboCsvText}
                    onChange={(e) => {
                      setResearchQuboCsvText(e.target.value);
                      validateResearchQuboCsv(e.target.value);
                    }}
                    placeholder="u,v,w&#10;0,1,1.0&#10;1,2,1.5&#10;2,3,1.0"
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                  />
                  {researchQuboCsvValidation && (
                    <div className={`rounded-lg border p-3 text-xs ${researchQuboCsvValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>
                      {researchQuboCsvValidation.valid ? (
                        <span>
                          CSV valido: {researchQuboCsvValidation.rowCount} righe, {researchQuboCsvValidation.colCount} colonne ({researchQuboCsvValidation.headers.join(', ')}).
                        </span>
                      ) : (
                        <span>{researchQuboCsvValidation.reason}</span>
                      )}
                    </div>
                  )}
                  {researchQuboCsvValidation?.valid && researchQuboCsvValidation.preview.length > 0 && (
                    <div className="rounded-lg border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="px-3 py-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                        Anteprima (prime 5 righe)
                      </div>
                      <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto">
{researchQuboCsvValidation.headers.join('\t')}
{researchQuboCsvValidation.preview.map((r) => r.join('\t')).join('\n')}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Numero nodi (N)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={256}
                      value={researchQuboNumNodes}
                      onChange={(e) => setResearchQuboNumNodes(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Nodi del grafo (2–256).
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Cardinalità (k)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={researchQuboNumNodes}
                      value={researchQuboCardinality}
                      onChange={(e) => setResearchQuboCardinality(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Numero di nodi da selezionare.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Archi (i-j, separati da virgola)
                    </label>
                    <input
                      type="text"
                      value={researchQuboEdgesText}
                      onChange={(e) => setResearchQuboEdgesText(e.target.value)}
                      placeholder="0-1, 1-2, 2-3, 3-4, 0-4"
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Archi di conflitto tra nodi.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Pesi (separati da virgola, opzionale)
                    </label>
                    <input
                      type="text"
                      value={researchQuboWeightsText}
                      onChange={(e) => setResearchQuboWeightsText(e.target.value)}
                      placeholder="1.0, 2.0, 1.5, ..."
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Peso per nodo (default 1.0).
                    </p>
                  </div>
                </div>
              </div>
                        ) : researchScenario.archetype === 'funnel' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">
                      Dati in ingresso (CSV: candidati id,score)
                    </h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">
                        Carica file CSV
                        <input
                          type="file"
                          accept=".csv,.txt,text/csv"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const text = await file.text();
                            setResearchFunnelCsvText(text);
                            validateResearchFunnelCsv(text);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([FUNNEL_CANDIDATES_TEMPLATE_CSV], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = FUNNEL_CANDIDATES_TEMPLATE_FILENAME;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer"
                      >
                        Scarica esempio CSV
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    Incolla o carica un CSV con colonne id,score.
                  </p>
                  <textarea
                    rows={6}
                    value={researchFunnelCsvText}
                    onChange={(e) => {
                      setResearchFunnelCsvText(e.target.value);
                      validateResearchFunnelCsv(e.target.value);
                    }}
                    placeholder="id,score&#10;cand_1,0.92&#10;cand_2,0.85"
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                  />
                  {researchFunnelCsvValidation && (
                    <div className={`rounded-lg border p-3 text-xs ${researchFunnelCsvValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>
                      {researchFunnelCsvValidation.valid ? (
                        <span>
                          CSV valido: {researchFunnelCsvValidation.rowCount} righe, {researchFunnelCsvValidation.colCount} colonne ({researchFunnelCsvValidation.headers.join(', ')}).
                        </span>
                      ) : (
                        <span>{researchFunnelCsvValidation.reason}</span>
                      )}
                    </div>
                  )}
                  {researchFunnelCsvValidation?.valid && researchFunnelCsvValidation.preview.length > 0 && (
                    <div className="rounded-lg border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="px-3 py-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                        Anteprima (prime 5 righe)
                      </div>
                      <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto">
{researchFunnelCsvValidation.headers.join('\t')}
{researchFunnelCsvValidation.preview.map((r) => r.join('\t')).join('\n')}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Numero candidati
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={researchFunnelNumCandidates}
                      onChange={(e) => setResearchFunnelNumCandidates(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Numero di candidati in ingresso.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Stadi di screening
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={researchFunnelStages}
                      onChange={(e) => setResearchFunnelStages(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Top K (shortlist)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={researchFunnelNumCandidates}
                      value={researchFunnelTopK}
                      onChange={(e) => setResearchFunnelTopK(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Soglia minima (0–1)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={1}
                      step={0.05}
                      value={researchFunnelThreshold}
                      onChange={(e) => setResearchFunnelThreshold(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                </div>
              </div>
            ) : researchScenario.archetype === 'simulazione' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">
                      Dati in ingresso (CSV: serie t,value)
                    </h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">
                        Carica file CSV
                        <input
                          type="file"
                          accept=".csv,.txt,text/csv"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const text = await file.text();
                            setResearchSimCsvText(text);
                            validateResearchSimCsv(text);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([SIMULAZIONE_SERIES_TEMPLATE_CSV], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = SIMULAZIONE_SERIES_TEMPLATE_FILENAME;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer"
                      >
                        Scarica esempio CSV
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    Incolla o carica un CSV con colonne t,value (serie temporale).
                  </p>
                  <textarea
                    rows={6}
                    value={researchSimCsvText}
                    onChange={(e) => {
                      setResearchSimCsvText(e.target.value);
                      validateResearchSimCsv(e.target.value);
                    }}
                    placeholder="t,value&#10;0,0.10&#10;1,0.25&#10;2,0.40"
                    className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                  />
                  {researchSimCsvValidation && (
                    <div className={`rounded-lg border p-3 text-xs ${researchSimCsvValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>
                      {researchSimCsvValidation.valid ? (
                        <span>
                          CSV valido: {researchSimCsvValidation.rowCount} righe, {researchSimCsvValidation.colCount} colonne ({researchSimCsvValidation.headers.join(', ')}).
                        </span>
                      ) : (
                        <span>{researchSimCsvValidation.reason}</span>
                      )}
                    </div>
                  )}
                  {researchSimCsvValidation?.valid && researchSimCsvValidation.preview.length > 0 && (
                    <div className="rounded-lg border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="px-3 py-2 border-b border-slate-800 text-[11px] font-mono text-slate-400">
                        Anteprima (prime 5 righe)
                      </div>
                      <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto">
{researchSimCsvValidation.headers.join('\t')}
{researchSimCsvValidation.preview.map((r) => r.join('\t')).join('\n')}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Dimensione problema (problemSize)
                    </label>
                    <input
                      type="number"
                      min={100}
                      max={10000000}
                      step={100}
                      value={researchSimProblemSize}
                      onChange={(e) => setResearchSimProblemSize(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Numero di elementi simulati (100–10.000.000).
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Core CPU (Leonardo)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={128}
                      value={researchSimCpuCores}
                      onChange={(e) => setResearchSimCpuCores(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Iterazioni massime (maxIter)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={researchSimMaxIter}
                      onChange={(e) => setResearchSimMaxIter(Number(e.target.value))}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                </div>
              </div>
            ) : researchScenario.archetype === 'ML' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">Dati in ingresso (CSV: feature + target)</h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">
                        Carica file CSV
                        <input type="file" accept=".csv,.txt,text/csv" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const text = await file.text(); setResearchMlCsvText(text); validateResearchMlCsv(text); e.target.value = ''; }} />
                      </label>
                      <button type="button" onClick={() => { const blob = new Blob([ML_FEATURES_TARGET_TEMPLATE_CSV], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = ML_FEATURES_TARGET_TEMPLATE_FILENAME; a.click(); URL.revokeObjectURL(url); }} className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">Scarica esempio CSV</button>
                    </div>
                  </div>
                  <textarea rows={6} value={researchMlCsvText} onChange={(e) => { setResearchMlCsvText(e.target.value); validateResearchMlCsv(e.target.value); }} placeholder="f1,f2,f3,f4,target&#10;0.1,0.2,0.3,0.4,0" className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400" />
                  {researchMlCsvValidation && (<div className={`rounded-lg border p-3 text-xs ${researchMlCsvValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>{researchMlCsvValidation.valid ? <span>CSV valido: {researchMlCsvValidation.rowCount} righe, {researchMlCsvValidation.colCount} colonne ({researchMlCsvValidation.headers.join(', ')}).</span> : <span>{researchMlCsvValidation.reason}</span>}</div>)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Dimensione dataset (problemSize)</label><input type="number" min={100} max={1000000} step={100} value={researchMlProblemSize} onChange={(e) => setResearchMlProblemSize(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Modello</label><select value={researchMlModelType} onChange={(e) => setResearchMlModelType(e.target.value as 'gradient_boosting' | 'random_forest' | 'logistic_regression')} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"><option value="gradient_boosting">Gradient Boosting</option><option value="random_forest">Random Forest</option><option value="logistic_regression">Logistic Regression</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Train split</label><input type="number" min={0.5} max={0.95} step={0.05} value={researchMlTrainSplit} onChange={(e) => setResearchMlTrainSplit(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Iterazioni massime (maxIter)</label><input type="number" min={1} max={10000} value={researchMlMaxIter} onChange={(e) => setResearchMlMaxIter(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">N. estimator</label><input type="number" min={1} max={1000} value={researchMlNEstimators} onChange={(e) => setResearchMlNEstimators(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                </div>
              </div>
            ) : researchScenario.archetype === 'MILP' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">Dati in ingresso (testo LP)</h4>
                    <button type="button" onClick={() => { const blob = new Blob([MILP_LP_TEMPLATE_TEXT], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = MILP_LP_TEMPLATE_FILENAME; a.click(); URL.revokeObjectURL(url); }} className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">Scarica esempio LP</button>
                  </div>
                  <textarea rows={6} value={researchMilpText} onChange={(e) => { setResearchMilpText(e.target.value); validateResearchMilpText(e.target.value); }} placeholder="maximize sum(x)&#10;subject to&#10;  sum(x) <= 50" className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400" />
                  {researchMilpValidation && (<div className={`rounded-lg border p-3 text-xs ${researchMilpValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>{researchMilpValidation.valid ? <span>Testo LP valido</span> : <span>{researchMilpValidation.reason}</span>}</div>)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Numero variabili</label><input type="number" min={1} max={10000} value={researchMilpNumVariables} onChange={(e) => setResearchMilpNumVariables(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Time limit (secondi)</label><input type="number" min={1} max={3600} value={researchMilpTimeLimit} onChange={(e) => setResearchMilpTimeLimit(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                </div>
              </div>
            ) : researchScenario.archetype === 'VQE' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">Dati in ingresso (geometria XYZ)</h4>
                    <button type="button" onClick={() => { const blob = new Blob([VQE_GEOMETRY_TEMPLATE_TEXT], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = VQE_GEOMETRY_TEMPLATE_FILENAME; a.click(); URL.revokeObjectURL(url); }} className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">Scarica esempio XYZ</button>
                  </div>
                  <textarea rows={6} value={researchVqeText} onChange={(e) => { setResearchVqeText(e.target.value); validateResearchVqeText(e.target.value); }} placeholder="2&#10;H 0.0 0.0 0.0&#10;H 0.0 0.0 0.735" className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400" />
                  {researchVqeValidation && (<div className={`rounded-lg border p-3 text-xs ${researchVqeValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>{researchVqeValidation.valid ? <span>Geometria valida: {researchVqeValidation.numAtoms} atomi</span> : <span>{researchVqeValidation.reason}</span>}</div>)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Numero atomi</label><input type="number" min={2} max={256} value={researchVqeNumAtoms} onChange={(e) => setResearchVqeNumAtoms(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Ansatz</label><select value={researchVqeAnsatz} onChange={(e) => setResearchVqeAnsatz(e.target.value)} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"><option value="EfficientSU2">EfficientSU2</option><option value="UCCSD">UCCSD</option><option value="RealAmplitudes">RealAmplitudes</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Optimizer</label><select value={researchVqeOptimizer} onChange={(e) => setResearchVqeOptimizer(e.target.value)} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-purple-400"><option value="SLSQP">SLSQP</option><option value="L_BFGS_B">L_BFGS_B</option><option value="COBYLA">COBYLA</option></select></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Shots</label><input type="number" min={100} max={100000} step={100} value={researchVqeShots} onChange={(e) => setResearchVqeShots(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                </div>
              </div>
            ) : researchScenario.archetype === 'DFT' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">Dati in ingresso (geometria)</h4>
                    <button type="button" onClick={() => { const blob = new Blob([DFT_GEOMETRY_TEMPLATE_TEXT], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = DFT_GEOMETRY_TEMPLATE_FILENAME; a.click(); URL.revokeObjectURL(url); }} className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">Scarica esempio XYZ</button>
                  </div>
                  <textarea rows={6} value={researchDftText} onChange={(e) => { setResearchDftText(e.target.value); validateResearchDftText(e.target.value); }} placeholder="H 0 0 0&#10;H 0 0 0.735" className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400" />
                  {researchDftValidation && (<div className={`rounded-lg border p-3 text-xs ${researchDftValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>{researchDftValidation.valid ? <span>Geometria valida</span> : <span>{researchDftValidation.reason}</span>}</div>)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Funzionale</label><input type="text" value={researchDftFunctional} onChange={(e) => setResearchDftFunctional(e.target.value)} placeholder="B3LYP" className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Basis set</label><input type="text" value={researchDftBasisSet} onChange={(e) => setResearchDftBasisSet(e.target.value)} placeholder="6-31g" className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Carica</label><input type="number" min={-10} max={10} value={researchDftCharge} onChange={(e) => setResearchDftCharge(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Spin</label><input type="number" min={0} max={10} value={researchDftSpin} onChange={(e) => setResearchDftSpin(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                </div>
              </div>
            ) : researchScenario.archetype === 'MD' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">Dati in ingresso (struttura XYZ)</h4>
                    <button type="button" onClick={() => { const blob = new Blob([MD_STRUCTURE_TEMPLATE_TEXT], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = MD_STRUCTURE_TEMPLATE_FILENAME; a.click(); URL.revokeObjectURL(url); }} className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">Scarica esempio XYZ</button>
                  </div>
                  <textarea rows={6} value={researchMdText} onChange={(e) => { setResearchMdText(e.target.value); validateResearchMdText(e.target.value); }} placeholder="2&#10;H 0.0 0.0 0.0&#10;H 0.0 0.0 0.735" className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400" />
                  {researchMdValidation && (<div className={`rounded-lg border p-3 text-xs ${researchMdValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>{researchMdValidation.valid ? <span>Struttura valida: {researchMdValidation.numAtoms} atomi</span> : <span>{researchMdValidation.reason}</span>}</div>)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Numero atomi</label><input type="number" min={2} max={100000} value={researchMdNumAtoms} onChange={(e) => setResearchMdNumAtoms(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Temperatura (K)</label><input type="number" min={1} max={10000} value={researchMdTemperatureK} onChange={(e) => setResearchMdTemperatureK(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Timestep (fs)</label><input type="number" min={0.1} max={10} step={0.1} value={researchMdTimestepFs} onChange={(e) => setResearchMdTimestepFs(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Steps</label><input type="number" min={1} max={1000000} value={researchMdSteps} onChange={(e) => setResearchMdSteps(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                </div>
              </div>
            ) : researchScenario.archetype === 'DP' ? (
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-display font-semibold text-white">Dati in ingresso (CSV: state,action,reward,next_state)</h4>
                    <button type="button" onClick={() => { const blob = new Blob([DP_STATES_TEMPLATE_CSV], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = DP_STATES_TEMPLATE_FILENAME; a.click(); URL.revokeObjectURL(url); }} className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer">Scarica esempio CSV</button>
                  </div>
                  <textarea rows={6} value={researchDpCsvText} onChange={(e) => { setResearchDpCsvText(e.target.value); validateResearchDpCsv(e.target.value); }} placeholder="state,action,reward,next_state&#10;0,0,0.10,1&#10;1,1,0.25,2" className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400" />
                  {researchDpCsvValidation && (<div className={`rounded-lg border p-3 text-xs ${researchDpCsvValidation.valid ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200' : 'border-rose-500/40 bg-rose-950/25 text-rose-100'}`}>{researchDpCsvValidation.valid ? <span>CSV valido: {researchDpCsvValidation.rowCount} righe, {researchDpCsvValidation.colCount} colonne ({researchDpCsvValidation.headers.join(', ')}).</span> : <span>{researchDpCsvValidation.reason}</span>}</div>)}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Orizzonte (step)</label><input type="number" min={1} max={10000} value={researchDpHorizonSteps} onChange={(e) => setResearchDpHorizonSteps(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Dimensione spazio stati</label><input type="number" min={1} max={100000} value={researchDpStateSpaceSize} onChange={(e) => setResearchDpStateSpaceSize(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                  <div><label className="block text-sm font-medium text-slate-200 mb-2">Fattore di sconto</label><input type="number" min={0} max={1} step={0.05} value={researchDpDiscountFactor} onChange={(e) => setResearchDpDiscountFactor(Number(e.target.value))} className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-purple-400" /></div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-slate-800 bg-[#080B12] p-4 text-xs text-slate-300">
                Parametri predefiniti attivi per l’archetipo <strong className="text-purple-200">{researchScenario.archetype}</strong>. Puoi procedere al passaggio successivo per il riepilogo e la generazione del codice.
              </div>
            )}
          </div>
        )}

        {/* STEP 4: RIEPILOGO + CODICE */}
        {researchWizardStep === 4 && researchScenario && (() => {
          const isResSol = researchScenario.destination === 'CINECA SOL';
          const isResIbm = researchScenario.destination === 'IBM Quantum';
          const isResNox = researchScenario.destination === 'CINECA NOX';
          const supportedArchetypes = [
            'QML',
            'QUBO',
            'funnel',
            'simulazione',
            'ML',
            'MILP',
            'VQE',
            'DFT',
            'MD',
            'DP',
          ];
          const isSupportedArchetype = supportedArchetypes.includes(researchScenario.archetype);

          const researchModeLabel = isResSol
            ? 'Emulatore HPC SOL — calcolo quantistico (Pasqal / Pulser)'
            : isResNox
            ? 'Emulatore / Runtime CINECA NOX — Qiskit'
            : isResIbm
            ? 'Emulatore / Runtime IBM Quantum — Qiskit'
            : 'HPC classico CINECA Leonardo (CPU/GPU)';

          const researchBadgeLabel = isResSol
            ? cUi.badgeSol
            : isResNox
            ? cUi.badgeNox
            : isResIbm
            ? '⚛️ IBM QUANTUM'
            : cUi.badgeClassical;

          const researchPresetLabel =
            researchScenario.secondaryArchetypes.length > 0
              ? `${researchScenario.archetype} (+${researchScenario.secondaryArchetypes.join(', ')})`
              : `${researchScenario.archetype} · Default`;

          const researchBannerSubtitle = isResSol
            ? pick10(CW_I18N.bannerSubEmuSol, language)
            : isResNox
            ? pick10(CW_I18N.bannerSubEmuNox, language)
            : isResIbm
            ? pick10(CW_I18N.bannerSubEmuNox, language)
            : pick10(CW_I18N.bannerSubClassical, language);

          const getResearchSummaryLines = (): string[] => {
            switch (researchScenario.archetype) {
              case 'QML': {
                const csvInfo = researchQmlCsvValidation?.valid
                  ? `CSV valido (${researchQmlCsvValidation.rowCount} righe, target=${researchQmlTargetCol})`
                  : 'CSV non caricato (verrà usato il template predefinito)';
                return [
                  `${cUi.summaryData}: ${csvInfo}`,
                  `QML: feature_dim=${researchQmlFeatureDimension}, reps=${researchQmlReps}, entanglement=${researchQmlEntanglement}, shots=${researchQmlShots}`,
                ];
              }
              case 'QUBO': {
                const parsedQubo = parseCsv(researchQuboCsvText);
                const csvEdgesCount = parsedQubo.rows.filter((r) => {
                  const u = Number(r[parsedQubo.headers.indexOf('u')]);
                  const v = Number(r[parsedQubo.headers.indexOf('v')]);
                  const w = Number(r[parsedQubo.headers.indexOf('w')]);
                  return Number.isInteger(u) && Number.isInteger(v) && Number.isFinite(w);
                }).length;
                const dataLine = researchQuboCsvValidation?.valid
                  ? `CSV valido (${researchQuboCsvValidation.rowCount} righe, ${csvEdgesCount} archi validi)`
                  : `nodi=${researchQuboNumNodes}, archi="${researchQuboEdgesText || '—'}"`;
                return [
                  `${cUi.summaryData}: ${dataLine}`,
                  `QUBO: nodes=${researchQuboNumNodes}, cardinality=${researchQuboCardinality}, pulser_shots=${DEFAULT_SOL_PARAMS.shots}, max_iter=${DEFAULT_SOL_PARAMS.maxIter}`,
                ];
              }
              case 'funnel':
                return [
                  `${cUi.summaryData}: ${researchFunnelNumCandidates} candidati`,
                  `Funnel: stages=${researchFunnelStages}, topK=${researchFunnelTopK}, threshold=${researchFunnelThreshold}`,
                ];
              case 'simulazione':
                return [
                  `${cUi.summaryParamsClassical}: size=${researchSimProblemSize}, CPU=${researchSimCpuCores}, max_iter=${researchSimMaxIter}`,
                ];
              case 'ML':
                return [
                  `${cUi.summaryParamsClassical}: size=${researchMlProblemSize}, model=${researchMlModelType}, split=${researchMlTrainSplit}, estimators=${researchMlNEstimators}, max_iter=${researchMlMaxIter}`,
                ];
              case 'MILP':
                return [
                  `${cUi.summaryData}: vars=${researchMilpNumVariables}, objective="${researchMilpObjectiveText}"`,
                  `MILP: constraints="${researchMilpConstraintsText}", time_limit=${researchMilpTimeLimit} s`,
                ];
              case 'VQE':
                return [
                  `${cUi.summaryData}: atomi=${researchVqeNumAtoms}, atomic_numbers=[${researchVqeAtomicNumbersText}]`,
                  `VQE: ansatz=${researchVqeAnsatz}, optimizer=${researchVqeOptimizer}, shots=${researchVqeShots}`,
                ];
              case 'DFT':
                return [
                  `${cUi.summaryData}: geometry="${researchDftGeometryText}"`,
                  `DFT: functional=${researchDftFunctional}, basis_set=${researchDftBasisSet}, charge=${researchDftCharge}, spin=${researchDftSpin}`,
                ];
              case 'MD':
                return [
                  `${cUi.summaryParamsClassical}: atomi=${researchMdNumAtoms}, T=${researchMdTemperatureK} K, dt=${researchMdTimestepFs} fs, steps=${researchMdSteps}`,
                ];
              case 'DP':
                return [
                  `${cUi.summaryParamsClassical}: horizon=${researchDpHorizonSteps}, state_space=${researchDpStateSpaceSize}, discount=${researchDpDiscountFactor}`,
                ];
              default:
                return [];
            }
          };

          const handleGenerateResearchCode = () => {
            const bundle = generateResearchBundle(null);
            if (bundle) {
              setResearchGeneratedCode(bundle);
              setCopiedTarget(null);
            }
          };

          const researchSummaryLines = getResearchSummaryLines();
          const researchChecklistItems = [
            `Destinazione configurata: ${researchScenario.destination}`,
            `Archetipo selezionato: ${researchPresetLabel}`,
            ...(researchGeneratedCode
              ? [`File generati pronti: ${researchGeneratedCode.pythonFilename} · ${researchGeneratedCode.slurmFilename}`]
              : []),
            'Verifica eventuale account CINECA/IBM e parametri di coda Slurm prima dell’invio.',
          ];

          return (
            <div data-testid="research-wizard-step4" className="space-y-6">
              {/* Box riepilogo */}
              <div
                id="research-wizard-summary-box"
                className="rounded-xl border border-slate-800 bg-[#080B12] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <h3 className="text-base sm:text-lg font-display font-semibold text-white">
                    {cUi.summaryTitle}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isResSol ? (
                      <span className="px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-950/35 text-amber-200 text-xs font-mono font-semibold">
                        {researchBadgeLabel}
                      </span>
                    ) : isResNox ? (
                      <span className="px-2.5 py-1 rounded-md border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-xs font-mono font-semibold">
                        {researchBadgeLabel}
                      </span>  
                    ) : isResIbm ? (
                      <span className="px-2.5 py-1 rounded-md border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-xs font-mono font-semibold">
                        {researchBadgeLabel}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md border border-slate-600/60 bg-slate-800 text-slate-200 text-xs font-mono font-semibold">
                        {researchBadgeLabel}
                      </span>
                    )}
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-sm">
                  <div>
                    <dt className="text-slate-400">{cUi.summaryCategory}</dt>
                    <dd className="text-white font-medium mt-0.5">{researchScenario.category}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">{cUi.summaryScenario}</dt>
                    <dd className="text-white font-medium mt-0.5">{researchScenario.title}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">{cUi.summaryMode}</dt>
                    <dd className="text-purple-200 font-medium mt-0.5">{researchModeLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">{cUi.summaryPreset}</dt>
                    <dd className="text-white font-medium mt-0.5">{researchPresetLabel}</dd>
                  </div>
                </dl>

                {researchSummaryLines.length > 0 && (
                  <div className="pt-3 border-t border-slate-800/80 text-xs font-mono text-slate-300 space-y-1">
                    {researchSummaryLines.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {isSupportedArchetype ? (
                    <button
                      id="research-generate-code-btn"
                      type="button"
                      onClick={handleGenerateResearchCode}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-purple-400 hover:bg-purple-300 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Terminal className="w-4 h-4 shrink-0" />
                      <span>{cUi.generateCodeBtn}</span>
                    </button>
                  ) : (
                    <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 p-3 text-xs text-amber-200">
                      Per l&apos;archetipo <strong>{researchScenario.archetype}</strong> la generazione automatica del codice non è ancora disponibile.
                    </div>
                  )}

                  {researchScenario.archetype === 'QML' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setResearchWizardStep(3)}
                        className="text-xs font-mono text-slate-300 hover:text-white underline underline-offset-2 cursor-pointer"
                      >
                        Modifica dati CSV / parametri (Step 3)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([QML_FEATURES_TARGET_TEMPLATE_CSV], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = QML_FEATURES_TARGET_TEMPLATE_FILENAME;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-xs font-mono text-purple-300 hover:text-purple-200 underline underline-offset-2 cursor-pointer"
                      >
                        Scarica esempio CSV
                      </button>
                      {researchQmlCsvValidation?.valid && (
                        <span className="text-xs font-mono text-emerald-300">
                          CSV pronto: {researchQmlCsvValidation.rowCount} righe · target: {researchQmlTargetCol}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Output generato dopo click su "Genera codice" */}
              {researchGeneratedCode && (
                <div className="space-y-5">
                  <div
                    id="research-generated-machine-banner"
                    className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border ${
                      isResSol
                        ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                        : isResIbm
                        ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                        : 'bg-slate-800/70 border-slate-500/60 text-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Terminal className="w-5 h-5 shrink-0" />
                      <span className="font-mono text-sm sm:text-base font-bold tracking-wide">
                        {researchGeneratedCode.machineBanner}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-slate-300">
                      {researchBannerSubtitle}
                    </span>
                  </div>

                  {(() => {
  const combo = getComboById(
    researchScenario.archetype,
    researchComboId ?? getDefaultComboId(researchScenario.archetype)
  );
  if (!combo) return null;
  return (
    <div
      id="research-generated-libreria-label"
      className="text-xs font-mono text-slate-400 px-4 py-2 rounded-lg border border-slate-800 bg-[#080B12]"
    >
      <span className="text-slate-500">Libreria:</span>{' '}
      <span className="text-purple-300">{combo.label}</span>
      {' · '}
      <span className="text-slate-500">{combo.requirements}</span>
    </div>
  );
})()}
                  

                  {/* Riepilogo verifiche */}
                  <div
                    id="research-pre-submit-checklist"
                    className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-3"
                  >
                    <h4 className="text-sm sm:text-base font-display font-semibold text-white">
                      {pick10(CW_I18N.step4VerifTitle, language)}
                    </h4>
                    <ul className="space-y-2">
                      {researchChecklistItems.map((label, idx) => (
                        <li
                          key={label}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                        >
                          {idx < researchChecklistItems.length - 1 ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Info className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" />
                          )}
                          <span>{label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Azioni copia / download */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      id="research-copy-generated-code-btn"
                      type="button"
                      onClick={() => handleCopyCode(researchGeneratedCode.pythonCode, 'python')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-400 hover:bg-purple-300 text-slate-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedTarget === 'python' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{pick10(CW_I18N.copiedPyBtn, language)}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{pick10(CW_I18N.copyPyBtn, language)}</span>
                        </>
                      )}
                    </button>

                    <button
                      id="research-download-python-btn"
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          researchGeneratedCode.pythonFilename,
                          researchGeneratedCode.pythonCode
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      <span>{pick10(CW_I18N.dlPyBtn, language)}</span>
                    </button>

                    <button
                      id="research-download-slurm-btn"
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          researchGeneratedCode.slurmFilename,
                          researchGeneratedCode.slurmScript
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-4 h-4" />
                      <span>{pick10(CW_I18N.dlSlurmBtn, language)}</span>
                    </button>
                                        <button
                      id="research-generate-alt-code-btn"
                      type="button"
                      onClick={() => {
                        console.log('=== CLICK GENERA ALTRO CODICE ===');
                        console.log('researchScenario:', researchScenario?.id);
                        console.log('researchComboId:', researchComboId);
                        const defaultId = getDefaultComboId(researchScenario.archetype);
                        console.log('defaultId:', defaultId);
                        setResearchComboId(defaultId);
                        const bundle = generateResearchBundle(defaultId);
                        console.log('bundle:', bundle ? 'OK' : 'NULL');
                        setComboModalCode(bundle);
                        setIsComboModalOpen(true);
                        console.log('setIsComboModalOpen(true) chiamato');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-purple-500/40 hover:border-purple-400 bg-purple-950/30 hover:bg-purple-950/50 text-sm font-medium text-purple-200 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Genera altro codice</span>
                    </button>
                  </div>

                  {/* File 1: Script Python */}
                  <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                      <span className="flex items-center gap-2">
                        <FileCode2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{researchGeneratedCode.pythonFilename}</span>
                      </span>
                      <span className="text-slate-400">{pick10(CW_I18N.templateReady, language)}</span>
                    </div>
                    <pre
                      id="research-generated-python-code"
                      className="p-4 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto max-h-[420px] overflow-y-auto leading-relaxed"
                    >
                      <code>{researchGeneratedCode.pythonCode}</code>
                    </pre>
                  </div>

                  {/* File 2: Script Slurm */}
                  <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                      <span className="flex items-center gap-2">
                        <Terminal className="w-3.5 h-3.5 text-slate-400" />
                        <span>{researchGeneratedCode.slurmFilename}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(researchGeneratedCode.slurmScript, 'slurm')}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                      >
                        {copiedTarget === 'slurm' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>{pick10(CW_I18N.copiedShort, language)}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{pick10(CW_I18N.copySlurmBtn, language)}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre
                      id="research-generated-slurm-code"
                      className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed"
                    >
                      <code>{researchGeneratedCode.slurmScript}</code>
                    </pre>
                  </div>

                  {/* Avviso CINECA */}
                  <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/35 bg-amber-950/20 text-amber-100">
                    <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {researchGeneratedCode.warningMessage}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

                    {/* Navigazione */}

          <div className="mt-7 pt-5 border-t border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={researchWizardStep === 1}
              onClick={() => setResearchWizardStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              Indietro
            </button>
            {researchWizardStep < 4 ? (
              <button
                type="button"
                disabled={
                  (researchWizardStep === 1 && !researchCategory) ||
                  (researchWizardStep === 2 && !researchScenario) ||
                  (researchWizardStep === 3 && !researchScenario)
                }
                onClick={() => setResearchWizardStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-purple-400 hover:bg-purple-300 text-slate-950 text-sm font-semibold transition-colors cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
              >
                Avanti
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setResearchWizardStep(1);
                  setResearchCategory(null);
                  setResearchScenario(null);
                  setResearchGeneratedCode(null);
                  setCopiedTarget(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Scegli un altro scenario
              </button>
            )}
          </div>
        </section>

        {/* MODALE COMBO — Genera codice con un'altra libreria */}
        {isComboModalOpen && researchScenario && (() => {
          const combos = getCombosForArchetype(researchScenario.archetype);
          const currentCombo = getComboById(researchScenario.archetype, researchComboId);

          return (
            <div
              id="research-combo-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="research-combo-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
            >
              <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-700 bg-[#0B0F17] p-5 sm:p-6 shadow-2xl space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <h3
                    id="research-combo-modal-title"
                    className="text-base sm:text-lg font-display font-semibold text-white"
                  >
                    Genera codice con un'altra libreria
                  </h3>
                  <button
                    type="button"
                    aria-label="Chiudi"
                    onClick={() => setIsComboModalOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400" htmlFor="research-combo-select">
                    Libreria / combo
                  </label>
                  <select
                    id="research-combo-select"
                    value={researchComboId ?? ''}
                    onChange={(e) => {
                      const newId = e.target.value;
                      setResearchComboId(newId);
                      const bundle = generateResearchBundle(newId);
                      setComboModalCode(bundle);
                    }}
                    className="w-full bg-[#070A10] border border-slate-700 hover:border-slate-500 focus:border-purple-400 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none cursor-pointer"
                  >
                    {combos.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  {currentCombo && (
                    <div className="text-[11px] font-mono text-slate-500">
                      {currentCombo.requirements}
                    </div>
                  )}
                </div>

                {comboModalCode && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(comboModalCode.pythonCode, 'python')}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-purple-400 hover:bg-purple-300 text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedTarget === 'python' ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{pick10(CW_I18N.copiedPyBtn, language)}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{pick10(CW_I18N.copyPyBtn, language)}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(comboModalCode.pythonFilename, comboModalCode.pythonCode)
                        }
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{pick10(CW_I18N.dlPyBtn, language)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(comboModalCode.slurmFilename, comboModalCode.slurmScript)
                        }
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{pick10(CW_I18N.dlSlurmBtn, language)}</span>
                      </button>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                        <span className="flex items-center gap-2">
                          <FileCode2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{comboModalCode.pythonFilename}</span>
                        </span>
                      </div>
                      <pre
                        id="research-combo-modal-python-code"
                        className="p-4 text-xs font-mono text-slate-100 overflow-x-auto max-h-[400px] overflow-y-auto leading-relaxed"
                      >
                        <code>{comboModalCode.pythonCode}</code>
                      </pre>
                    </div>

                    <div className="flex items-start gap-3 p-3.5 rounded-xl border border-amber-500/35 bg-amber-950/20 text-amber-100">
                      <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <p className="text-xs leading-relaxed">{comboModalCode.warningMessage}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
        </div>
      </div>
    );
  }

    

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full max-w-[1480px] mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-24 relative text-slate-100 overflow-y-auto scrollbar-hide">
      <QuantumAnimatedBackdrop variant="purple" />
      <div className="relative z-10 flex flex-col flex-1 w-full">
      {/* Barra di navigazione superiore */}
      <nav className="shrink-0 flex items-center justify-between gap-4 border-b border-slate-800/90 pb-3 mb-6">
        <div className="flex items-center gap-3 shrink-0">
          <button
            id="dama-back-hub-btn"
            type="button"
            onClick={() => setDamaSection('hub')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-cyan-300 transition-colors py-1.5 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{pick10(DAMA_HUB_I18N.backToHub, language)}</span>
          </button>
          <span className="text-slate-700">|</span>
          <button
            id="dama-back-home-btn"
            type="button"
            onClick={onBack}
            className="text-xs sm:text-sm text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t('dash_back_home')}
          </button>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <a
            id="nav-diagnostics-link"
            href="#error-diagnostics-section"
            onClick={handleOpenDiagnosticsFromNav}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            <Stethoscope className="w-3.5 h-3.5 shrink-0" />
            <span>{cUi.navDiagnostics}</span>
          </a>
          <div className="text-xs font-mono text-slate-400 whitespace-nowrap shrink-0">
            {cUi.navSubtitle}
          </div>
        </div>
      </nav>

      {/* HEADER */}
      <header ref={wizardTopRef} className="mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={wizardStep === 1 || forceShowOpportunities ? 'lg:col-span-6' : 'lg:col-span-12'}>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white mb-2 max-w-2xl">
              {cUi.headerTitle}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              {cUi.headerSubtitle}
            </p>
          </div>

          {/* Opportunità di accesso alle risorse CINECA: a fianco del titolo (Step 1) o su richiesta dal modal accesso */}
          {(wizardStep === 1 || forceShowOpportunities) && renderAccessOpportunitiesCard(true)}
        </div>
        {wizardStep === 1 && <DataHandlingNotice noticeKey="cineca" compact className="mt-4" />}
      </header>

      {/* WIZARD A 4 STEP */}
      <section
        aria-label={cUi.wizardAriaLabel}
        className="bg-[#0B0F17] border border-slate-800 rounded-xl p-5 sm:p-7 mb-8"
      >
        {/* Intestazione Wizard + Tab Step */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-800">
          <div>
            <div className="text-xs font-mono text-cyan-300/90 mb-1 tabular-nums">
              {cUi.stepWord} {wizardStep}/4
              {selectedCategory ? ` · ${cUi.categories[selectedCategory].name}` : ''}
              {selectedScenario ? ` · ${selectedScenario.title}` : ''}
            </div>
            <h2 className="text-lg sm:text-2xl font-display font-semibold text-white">
              {cUi.stepTitles[wizardStep - 1] ?? WIZARD_STEP_TITLES[wizardStep - 1]}
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-2 shrink-0"
            role="tablist"
            aria-label={cUi.wizardAriaLabel}
          >
            {([1, 2, 3, 4] as const).map((stepNum) => {
              const isActive = wizardStep === stepNum;
              const isDone = wizardStep > stepNum;
              const unlocked = canNavigateToTab(stepNum);
              return (
                <button
                  key={stepNum}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  disabled={!unlocked}
                  onClick={() => {
                    if (unlocked) goToStep(stepNum);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
                    !unlocked
                      ? 'bg-slate-950/60 border-slate-800/70 text-slate-600 cursor-not-allowed'
                      : isActive
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold cursor-pointer'
                      : isDone
                      ? 'bg-slate-800/80 border-slate-600 text-slate-200 hover:border-slate-500 cursor-pointer'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer'
                  }`}
                >
                  {cUi.stepWord} {stepNum}/4
                </button>
              );
            })}
          </div>
        </div>

        {/* Barra di avanzamento */}
        <div
          className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-6"
          role="progressbar"
          aria-valuenow={wizardStep}
          aria-valuemin={1}
          aria-valuemax={4}
          aria-label={cUi.stepProgressAria(wizardStep)}
        >
          <div
            className="h-full bg-cyan-400 transition-all duration-200"
            style={{ width: `${(wizardStep / 4) * 100}%` }}
          />
        </div>

        {/* ==================== STEP 1: CATEGORIA ==================== */}
        {wizardStep === 1 && (
          <div data-testid="wizard-step1" className="space-y-5">
            <p className="text-sm text-slate-300">
              {cUi.step1Intro}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {CATEGORY_CARDS.map((cat, idx) => {
                const isSelected = selectedCategory === cat.name;
                const scenariosInCat = QUANTUM_SCENARIOS.filter(
                  (s) => s.category === cat.name
                );
                const qCount = scenariosInCat.filter((s) => s.route !== 'classical').length;
                const cCount = scenariosInCat.length - qCount;

                return (
                  <button
                    key={cat.slug}
                    ref={(el) => {
                      categoryBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    data-testid={`category-card-${cat.slug}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectCategory(cat.name)}
                    onKeyDown={(e) =>
                      handleCardGridKeyDown(e, idx, categoryBtnRefs, () =>
                        handleSelectCategory(cat.name)
                      )
                    }
                    className={`text-left flex flex-col justify-between p-5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isSelected
                        ? 'bg-[#101826] border-cyan-400 ring-1 ring-cyan-400/50'
                        : 'bg-[#0C1018] border-slate-800 hover:border-slate-600 hover:bg-[#101521]'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-2xl" aria-hidden="true">
                          {cat.icon}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-cyan-300 shrink-0" />
                        )}
                      </div>
                      <h3 className="text-base sm:text-lg font-display font-semibold text-white leading-snug">
                        {cUi.categories[cat.name].name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {cUi.categories[cat.name].desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                      <span>{scenariosInCat.length} {cUi.totalScenariosSuffix}</span>
                      <span>
                        {qCount} {cUi.quantumWord} · {cCount} {cUi.classicalWord}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== STEP 2: SCENARIO + LEGENDA ==================== */}
        {wizardStep === 2 && (
          <div data-testid="wizard-step2" className="space-y-5">
            {/* Legenda sempre visibile sopra l'elenco */}
            <div
              id="machine-legend"
              className="rounded-xl border border-slate-700/80 bg-[#080B12] p-4 space-y-2.5"
            >
              <div className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
                {cUi.legendTitle}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-200 leading-relaxed">
                <div>
                  <span className="font-mono font-semibold text-slate-100">{cUi.badgeClassical}</span> — {cUi.legendClassicalDesc}
                </div>
                <div>
                  <span className="font-mono font-semibold text-amber-300">{cUi.badgeSol}</span> — {cUi.legendSolDesc}
                </div>
                <div>
                  <span className="font-mono font-semibold text-cyan-300">{cUi.badgeNox}</span> — {cUi.legendNoxDesc}
                </div>
                <div>
                  <span className="font-mono font-semibold text-emerald-300">
                    {cUi.badgeEmulator}
                  </span>{' '}
                  — {cUi.legendEmulatorDesc}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-slate-300">
                {cUi.selectedCategoryLabel}{' '}
                <strong className="text-white">
                  {selectedCategory ? cUi.categories[selectedCategory].name : ''}
                </strong>{' '}
                <span className="tabular-nums">
                  ({filteredOperationalScenarios.length}
                  {scenarioSearchQuery.trim()
                    ? `/${scenariosInSelectedCategory.length}`
                    : ''}{' '}
                  {cUi.scenariosWord}).
                </span>
              </p>
              <div className="relative w-full sm:w-80 lg:w-96">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="operational-scenario-search"
                  type="search"
                  value={scenarioSearchQuery}
                  onChange={(e) => setScenarioSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && scenarioSearchQuery) {
                      setScenarioSearchQuery('');
                    }
                  }}
                  placeholder={pick10(CINECA_EXTRA.searchScenariosPlaceholder, language)}
                  aria-label={pick10(CINECA_EXTRA.searchAriaLabel, language)}
                  className="w-full bg-[#070A10] border border-slate-700 hover:border-slate-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 rounded-lg pl-10 pr-9 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none transition-colors [&::-webkit-search-cancel-button]:hidden"
                />
                {scenarioSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setScenarioSearchQuery('')}
                    aria-label={pick10(CINECA_EXTRA.searchClear, language)}
                    title={pick10(CINECA_EXTRA.searchClear, language)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {filteredOperationalScenarios.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#080B12] p-8 text-center space-y-3">
                <Search className="w-6 h-6 text-slate-500 mx-auto" aria-hidden="true" />
                <p className="text-sm text-slate-300">
                  {pick10(CINECA_EXTRA.searchNoResults, language)}{' '}
                  <strong className="text-white">&ldquo;{scenarioSearchQuery.trim()}&rdquo;</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setScenarioSearchQuery('')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-950/50 text-cyan-200 text-xs font-mono transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {pick10(CINECA_EXTRA.searchResetBtn, language)}
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {filteredOperationalScenarios.map((scenario, idx) => {
                const isSelected = selectedScenarioId === scenario.id;
                const modes = getScenarioModes(scenario);
                const showClassicalBadge = modes.includes('classical');
                const showSolBadge = modes.includes('qpu-sol');
                const showNoxBadge = modes.includes('qpu-nox');
                const supportsEmulator = modes.includes('emulator');
                const hasQpuMode = showSolBadge || showNoxBadge;
                const isOnlyQpuCard = hasQpuMode && !supportsEmulator;
                const isOnlyHpcCard = !hasQpuMode && supportsEmulator;

                let cardBorderClass =
                  'bg-[#0C1018] border-slate-800 hover:border-slate-600 hover:bg-[#101521]';
                if (showClassicalBadge) {
                  cardBorderClass = isSelected
                    ? 'bg-slate-900/90 border-slate-400 ring-1 ring-slate-400/50'
                    : 'bg-[#0A0D13] border-slate-800/90 hover:border-slate-600 hover:bg-slate-900/60';
                } else if (isSelected) {
                  cardBorderClass = isOnlyHpcCard
                    ? 'bg-[#0B1412] border-emerald-400 ring-1 ring-emerald-400/50'
                    : showSolBadge
                    ? 'bg-[#121620] border-amber-400 ring-1 ring-amber-400/50'
                    : 'bg-[#101822] border-cyan-400 ring-1 ring-cyan-400/50';
                }

                return (
                  <div
                    key={scenario.id}
                    className={`group flex flex-col justify-between rounded-xl border transition-all duration-150 ${cardBorderClass}`}
                  >
                    <button
                      ref={(el) => {
                        scenarioBtnRefs.current[idx] = el;
                      }}
                      id={`scenario-card-${scenario.id}`}
                      type="button"
                      onClick={() => handleSelectScenario(scenario)}
                      onKeyDown={(e) =>
                        handleCardGridKeyDown(e, idx, scenarioBtnRefs, () =>
                          handleSelectScenario(scenario)
                        )
                      }
                      aria-pressed={isSelected}
                      className="text-left flex-1 flex flex-col justify-start p-4 sm:p-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-3 w-full">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {showClassicalBadge && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-slate-600/60 bg-slate-800/70 text-slate-200 text-xs font-mono font-semibold whitespace-nowrap">
                              {cUi.badgeClassical}
                            </span>
                          )}
                          {showSolBadge && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-950/35 text-amber-200 text-xs font-mono font-semibold whitespace-nowrap">
                              {cUi.badgeSol}
                            </span>
                          )}
                          {showNoxBadge && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-xs font-mono font-semibold whitespace-nowrap">
                              {cUi.badgeNox}
                            </span>
                          )}
                          {supportsEmulator && (
                            <span className="inline-flex items-center px-2 py-1 rounded-md border border-emerald-500/35 bg-emerald-950/30 text-emerald-200 text-[11px] font-mono font-medium whitespace-nowrap">
                              {cUi.badgeEmulator}
                            </span>
                          )}
                        </div>

                        {isSelected && (
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              isOnlyHpcCard
                                ? 'text-emerald-300'
                                : showSolBadge
                                ? 'text-amber-300'
                                : showNoxBadge
                                ? 'text-cyan-300'
                                : 'text-slate-300'
                            }`}
                          />
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-display font-semibold text-white mb-1.5 leading-snug">
                        {scenario.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {scenario.description}
                      </p>

                      {isOnlyQpuCard && (
                        <p className="mt-2.5 text-[11px] font-mono text-amber-200/90">
                          {pick10(CW_I18N.soloQpuOnlyPrefix, language)} ({showSolBadge ? 'SOL' : 'NOX'}) {pick10(CW_I18N.soloQpuOnlySuffix, language)}
                        </p>
                      )}
                      {isOnlyHpcCard && (
                        <p className="mt-2.5 text-[11px] font-mono text-emerald-200/90">
                          {pick10(CW_I18N.soloHpcOnlyLine, language)}
                        </p>
                      )}
                    </button>

                    {hasQpuMode && (
                      <div className="px-4 sm:px-5 pb-3 pt-2 border-t border-slate-800/60 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => setIsAccessModalOpen(true)}
                          className="text-[11px] font-mono text-cyan-300/90 hover:text-cyan-200 underline underline-offset-2 cursor-pointer whitespace-nowrap"
                        >
                          {pick10(CW_I18N.howToAccessBtn, language)}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            )}
          </div>
        )}

        {/* ==================== STEP 3: PARAMETRI + MODALITÀ + GUIDA INTEGRATA ==================== */}
        {wizardStep === 3 && selectedScenario && (
          <div data-testid="wizard-step3" className="space-y-6">
            {/* Barra scenario + pulsante "Spiega questo scenario" (Opzione F) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-800 bg-[#080B12]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm sm:text-base font-display font-semibold text-white">
                    {selectedScenario.title}
                  </span>
                  {isClassicalSelected ? (
                    <span className="px-2 py-0.5 rounded border border-slate-600/60 bg-slate-800 text-slate-200 text-xs font-mono">
                      {cUi.badgeClassical}
                    </span>
                  ) : isSoloHpc ? (
                    <span className="px-2 py-0.5 rounded border border-emerald-500/35 bg-emerald-950/30 text-emerald-200 text-xs font-mono">
                      {cUi.badgeEmulator}
                    </span>
                  ) : isSol ? (
                    <span className="px-2 py-0.5 rounded border border-amber-500/40 bg-amber-950/35 text-amber-200 text-xs font-mono">
                      {cUi.badgeSol}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-xs font-mono">
                      {cUi.badgeNox}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{selectedScenario.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-testid="explain-scenario-btn"
                  aria-expanded={isScenarioExplanationOpen}
                  onClick={() => setIsScenarioExplanationOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-950/50 text-xs sm:text-sm font-medium text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Info className="w-4 h-4 shrink-0" />
                  <span>{pick10(CINECA_EXTRA.explainBtn, language)}</span>
                </button>

                <button
                  id="reset-step3-defaults-btn"
                  type="button"
                  onClick={handleResetStep3Defaults}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{pick10(CINECA_EXTRA.resetBtn, language)}</span>
                </button>
              </div>
            </div>

            {/* Pannello "Spiega questo scenario" (Opzione F) */}
            {isScenarioExplanationOpen && scenarioExplanation && (
              <div
                id="scenario-explanation-panel"
                className="rounded-xl border border-cyan-500/40 bg-cyan-950/20 p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-white text-sm sm:text-base">
                    {pick10(CINECA_EXTRA.deepDiveTitle, language)} {selectedScenario.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsScenarioExplanationOpen(false)}
                    className="text-xs font-mono text-cyan-300 hover:text-white underline cursor-pointer"
                  >
                    {pick10(CINECA_EXTRA.closeBtn, language)}
                  </button>
                </div>
                <p>
                  <strong className="text-white">{pick10(CINECA_EXTRA.problemLabel, language)}</strong>{' '}
                  {scenarioExplanation.problem}
                </p>
                <p>
                  <strong className="text-white">{pick10(CINECA_EXTRA.paramsCtxLabel, language)}</strong>{' '}
                  {scenarioExplanation.parametersContext}
                </p>
                <p>
                  <strong className="text-white">{pick10(CINECA_EXTRA.expectedOutLabel, language)}</strong>{' '}
                  {scenarioExplanation.expectedOutput}
                </p>
              </div>
            )}

            {/* Sezione espandibile/collassabile "Come scegliere i valori" (Opzione E) */}
            <div
              data-testid="guide-collapsible"
              className="rounded-xl border border-slate-800 bg-[#080B12] overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isGuideOpen}
                onClick={() => setIsGuideOpen((prev) => !prev)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-display font-semibold text-slate-100 hover:bg-slate-900/60 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>{pick10(CINECA_EXTRA.guideTitle, language)}</span>
                </span>
                {isGuideOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {isGuideOpen && (
                <div className="px-4 pb-4 pt-3 border-t border-slate-800 space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {scenarioGuideTips.map((tip) => (
                    <p key={tip}>{tip}</p>
                  ))}
                </div>
              )}
            </div>

            {/* Scelta modalità condizionale (#execution-mode-selector, assente per scenari CLASSICO) */}
            {!isClassicalSelected && (
              <div
                id="execution-mode-selector"
                className="rounded-xl border border-slate-800 bg-[#080B12] p-4 space-y-2.5"
              >
                {isSoloQpu && (
                  <div className="flex items-start gap-3">
                    <Cpu
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSol ? 'text-amber-300' : 'text-cyan-300'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {isSol ? pick10(CINECA_EXTRA.soloQpuSolT, language) : pick10(CINECA_EXTRA.soloQpuNoxT, language)}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {isSol
                          ? pick10(CINECA_EXTRA.soloQpuSolD, language)
                          : pick10(CINECA_EXTRA.soloQpuNoxD, language)}
                      </p>
                    </div>
                  </div>
                )}

                {isSoloHpc && (
                  <div className="flex items-start gap-3">
                    <Cpu className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {pick10(CINECA_EXTRA.soloHpcT, language)}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {pick10(CINECA_EXTRA.soloHpcD, language)}
                      </p>
                    </div>
                  </div>
                )}

                {isBimodal && (
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-white">
                      <Cpu className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>{pick10(CINECA_EXTRA.bimodalT, language)}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {pick10(CINECA_EXTRA.bimodalD, language)}
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={pick10(CINECA_EXTRA.modeAria, language)}
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 p-1 rounded-lg border border-slate-800 bg-[#05070C] shrink-0"
                  >
                    <button
                      id="execution-mode-qpu"
                      type="button"
                      role="radio"
                      aria-checked={effectiveExecutionMode === 'qpu'}
                      onClick={() => {
                        setExecutionMode('qpu');
                        setIsCodeGenerated(false);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap text-left sm:text-center ${
                        effectiveExecutionMode === 'qpu'
                          ? isSol
                            ? 'bg-amber-400 text-slate-950 font-semibold'
                            : 'bg-cyan-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isSol
                        ? pick10(CINECA_EXTRA.btnQpuSol, language)
                        : pick10(CINECA_EXTRA.btnQpuNox, language)}
                    </button>

                    <button
                      id="execution-mode-emulator"
                      type="button"
                      role="radio"
                      aria-checked={effectiveExecutionMode === 'emulator'}
                      onClick={() => {
                        setExecutionMode('emulator');
                        setIsCodeGenerated(false);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap text-left sm:text-center ${
                        effectiveExecutionMode === 'emulator'
                          ? 'bg-emerald-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {pick10(CINECA_EXTRA.btnEmu, language)}
                    </button>
                  </div>
                </div>
              )}
            </div>
            )}

            {/* 3 Preset rapidi per scenario (Opzione A) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>{cUi.presetsHeading}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {WIZARD_PRESETS.map((preset) => {
                  const isActivePreset = selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`preset-${preset.id}`}
                      aria-pressed={isActivePreset}
                      onClick={() => handleApplyPreset(preset.id)}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isActivePreset
                          ? 'bg-cyan-950/35 border-cyan-400 text-white'
                          : 'bg-[#080B12] border-slate-800 hover:border-slate-600 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{cUi.presets[preset.id].label}</span>
                        {isActivePreset && (
                          <Check className="w-4 h-4 text-cyan-300 shrink-0" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-400 leading-snug">
                        {cUi.presets[preset.id].subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* INPUT DATI & PARAMETRI NUMERICI CON GUIDA INTEGRATA */}
            {isClassicalSelected ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <GuidedNumericField
                  id="classical-problem-size"
                  paramKey="problemSize"
                  value={classicalParams.problemSize}
                  min={100}
                  max={10000000}
                  step={100}
                  isInteger
                  accent="cyan"
                  spec={PARAM_GUIDE_SPECS.problemSize}
                  scenarioTitle={selectedScenario.title}
                  syncSeq={syncSeq}
                  isHelpOpen={openHelpParamKey === 'problemSize'}
                  onToggleHelp={() =>
                    setOpenHelpParamKey((curr) =>
                      curr === 'problemSize' ? null : 'problemSize'
                    )
                  }
                  onValidCommit={(val) =>
                    setClassicalParams((prev) => ({
                      ...prev,
                      problemSize: Math.round(val),
                    }))
                  }
                  onValidityChange={(ok) => handleFieldValidityChange('problemSize', ok)}
                />

                <GuidedNumericField
                  id="classical-cpu-cores"
                  paramKey="cpuCores"
                  value={classicalParams.cpuCores}
                  min={1}
                  max={128}
                  step={1}
                  isInteger
                  accent="cyan"
                  spec={PARAM_GUIDE_SPECS.cpuCores}
                  scenarioTitle={selectedScenario.title}
                  syncSeq={syncSeq}
                  isHelpOpen={openHelpParamKey === 'cpuCores'}
                  onToggleHelp={() =>
                    setOpenHelpParamKey((curr) => (curr === 'cpuCores' ? null : 'cpuCores'))
                  }
                  onValidCommit={(val) =>
                    setClassicalParams((prev) => ({ ...prev, cpuCores: Math.round(val) }))
                  }
                  onValidityChange={(ok) => handleFieldValidityChange('cpuCores', ok)}
                />

                <GuidedNumericField
                  id="classical-max-iter"
                  paramKey="classicalMaxIter"
                  value={classicalParams.maxIter}
                  min={1}
                  max={10000}
                  step={1}
                  isInteger
                  accent="cyan"
                  spec={PARAM_GUIDE_SPECS.classicalMaxIter}
                  scenarioTitle={selectedScenario.title}
                  syncSeq={syncSeq}
                  isHelpOpen={openHelpParamKey === 'classicalMaxIter'}
                  onToggleHelp={() =>
                    setOpenHelpParamKey((curr) =>
                      curr === 'classicalMaxIter' ? null : 'classicalMaxIter'
                    )
                  }
                  onValidCommit={(val) =>
                    setClassicalParams((prev) => ({ ...prev, maxIter: Math.round(val) }))
                  }
                  onValidityChange={(ok) =>
                    handleFieldValidityChange('classicalMaxIter', ok)
                  }
                />
              </div>
            ) : isSol ? (
              <div className="space-y-6">
                {/* Schema Dati SOL-GRAFO o SOL-MOLECOLA */}
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-5">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <SlidersHorizontal className="w-4 h-4 text-amber-300" />
                    <span>
                      {activeSchema === 'SOL-GRAFO'
                        ? pick10(CW_I18N.solGraphHeader, language)
                        : pick10(CW_I18N.solMolHeader, language)}
                    </span>
                  </div>

                  {activeSchema === 'SOL-GRAFO' ? (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <GuidedNumericField
                          id="sol-graph-num-nodes"
                          paramKey="numNodes"
                          value={solGraphInput.numNodes}
                          min={2}
                          max={256}
                          step={1}
                          isInteger
                          accent="amber"
                          spec={PARAM_GUIDE_SPECS.numNodes}
                          scenarioTitle={selectedScenario.title}
                          syncSeq={syncSeq}
                          isHelpOpen={openHelpParamKey === 'numNodes'}
                          onToggleHelp={() =>
                            setOpenHelpParamKey((curr) =>
                              curr === 'numNodes' ? null : 'numNodes'
                            )
                          }
                          onValidCommit={(val) =>
                            setSolGraphInput((prev) => ({
                              ...prev,
                              numNodes: Math.round(val),
                            }))
                          }
                          onValidityChange={(ok) =>
                            handleFieldValidityChange('numNodes', ok)
                          }
                        />

                        <GuidedNumericField
                          id="sol-graph-rydberg-radius"
                          paramKey="rydbergRadiusUm"
                          value={solGraphInput.rydbergRadiusUm}
                          min={1.0}
                          max={30.0}
                          step={0.1}
                          accent="amber"
                          spec={PARAM_GUIDE_SPECS.rydbergRadiusUm}
                          scenarioTitle={selectedScenario.title}
                          syncSeq={syncSeq}
                          isHelpOpen={openHelpParamKey === 'rydbergRadiusUm'}
                          onToggleHelp={() =>
                            setOpenHelpParamKey((curr) =>
                              curr === 'rydbergRadiusUm' ? null : 'rydbergRadiusUm'
                            )
                          }
                          onValidCommit={(val) =>
                            setSolGraphInput((prev) => ({
                              ...prev,
                              rydbergRadiusUm: val,
                            }))
                          }
                          onValidityChange={(ok) =>
                            handleFieldValidityChange('rydbergRadiusUm', ok)
                          }
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sol-graph-edges"
                          className="block text-sm font-medium text-slate-200 mb-2"
                        >
                          {pick10(CW_I18N.edgesLabel, language)}
                        </label>
                        <textarea
                          id="sol-graph-edges"
                          rows={2}
                          value={solGraphInput.edgesText}
                          onChange={(e) =>
                            setSolGraphInput((prev) => ({
                              ...prev,
                              edgesText: e.target.value,
                            }))
                          }
                          placeholder="0-1, 1-2, 2-3, 3-4, 0-4"
                          className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                        <p className="mt-1 text-xs text-slate-400">
                          {pick10(CW_I18N.edgesHint, language)}{' '}
                          {Math.max(1, solGraphInput.numNodes - 1)}.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="sol-graph-weights"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            {pick10(CW_I18N.weightsLabel, language)}
                          </label>
                          <textarea
                            id="sol-graph-weights"
                            rows={2}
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
                            {pick10(CW_I18N.weightsHint, language)}
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="sol-graph-coords"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            {pick10(CW_I18N.coordsUmLabel, language)}
                          </label>
                          <textarea
                            id="sol-graph-coords"
                            rows={2}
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
                            {pick10(CW_I18N.coordsUmHint, language)} {solGraphInput.rydbergRadiusUm} µm.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <GuidedNumericField
                          id="sol-mol-num-atoms"
                          paramKey="numAtoms"
                          value={solMoleculeInput.numAtoms}
                          min={2}
                          max={256}
                          step={1}
                          isInteger
                          accent="amber"
                          spec={PARAM_GUIDE_SPECS.numAtoms}
                          scenarioTitle={selectedScenario.title}
                          syncSeq={syncSeq}
                          isHelpOpen={openHelpParamKey === 'numAtoms'}
                          onToggleHelp={() =>
                            setOpenHelpParamKey((curr) =>
                              curr === 'numAtoms' ? null : 'numAtoms'
                            )
                          }
                          onValidCommit={(val) =>
                            setSolMoleculeInput((prev) => ({
                              ...prev,
                              numAtoms: Math.round(val),
                            }))
                          }
                          onValidityChange={(ok) =>
                            handleFieldValidityChange('numAtoms', ok)
                          }
                        />

                        <div>
                          <label
                            htmlFor="sol-mol-atomic-numbers"
                            className="block text-sm font-medium text-slate-200 mb-2"
                          >
                            {pick10(CW_I18N.atomicNumsLabel, language)}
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
                            {pick10(CW_I18N.atomicNumsHint, language)}
                          </p>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="sol-mol-coords"
                          className="block text-sm font-medium text-slate-200 mb-2"
                        >
                          {pick10(CW_I18N.molCoordsLabel, language)}
                        </label>
                        <textarea
                          id="sol-mol-coords"
                          rows={3}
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
                      </div>

                      <div>
                        <label
                          htmlFor="sol-mol-energy-coeffs"
                          className="block text-sm font-medium text-slate-200 mb-2"
                        >
                          {pick10(CW_I18N.energyCoeffsLabel, language)}
                        </label>
                        <input
                          id="sol-mol-energy-coeffs"
                          type="text"
                          value={solMoleculeInput.energyCoeffsText}
                          onChange={(e) =>
                            setSolMoleculeInput((prev) => ({
                              ...prev,
                              energyCoeffsText: e.target.value,
                            }))
                          }
                          placeholder="0.5, 1.2, ..."
                          className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Validazione live schema SOL + Anteprima 2D */}
                  {'error' in schemaValidation ? (
                    <div
                      id="step1-validation-error"
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-rose-500/40 bg-rose-950/25 text-rose-100 text-xs sm:text-sm"
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{schemaValidation.error}</span>
                    </div>
                  ) : (
                    <div
                      id="step1-live-summary"
                      className="flex items-center gap-2.5 p-3 rounded-xl border border-emerald-500/35 bg-emerald-950/20 text-xs font-mono text-emerald-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{pick10(CW_I18N.validDataPrefix, language)} {schemaValidation.data.summaryText}</span>
                    </div>
                  )}

                  <div
                    id="sol-visual-preview-box"
                    className="rounded-xl border border-slate-800 bg-[#070A10] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200">
                        <Eye className="w-4 h-4 text-amber-300 shrink-0" />
                        <span>
                          {activeSchema === 'SOL-GRAFO'
                            ? pick10(CW_I18N.previewGraphTitle, language)
                            : pick10(CW_I18N.previewMolTitle, language)}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">
                        {pick10(CW_I18N.previewLiveBadge, language)}
                      </span>
                    </div>

                    {schemaValidation.ok &&
                    schemaValidation.data.schema !== 'NOX-QISKIT' ? (
                      <SolVisualPreview data={schemaValidation.data} language={language} />
                    ) : (
                      <div className="py-5 px-4 rounded-lg border border-dashed border-slate-800 bg-[#05070C] text-center text-xs text-slate-400">
                        {pick10(CW_I18N.previewUnavailable, language)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Parametri fisici Pulser (SOL) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <GuidedNumericField
                    id="sol-pulse-duration"
                    paramKey="pulseDurationNs"
                    value={solParams.pulseDurationNs}
                    min={100}
                    max={20000}
                    step={100}
                    isInteger
                    accent="amber"
                    spec={PARAM_GUIDE_SPECS.pulseDurationNs}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'pulseDurationNs'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) =>
                        curr === 'pulseDurationNs' ? null : 'pulseDurationNs'
                      )
                    }
                    onValidCommit={(val) =>
                      setSolParams((prev) => ({
                        ...prev,
                        pulseDurationNs: Math.round(val),
                      }))
                    }
                    onValidityChange={(ok) =>
                      handleFieldValidityChange('pulseDurationNs', ok)
                    }
                  />

                  <GuidedNumericField
                    id="sol-rabi-amp"
                    paramKey="rabiAmplitude"
                    value={solParams.rabiAmplitude}
                    min={0.1}
                    max={40}
                    step={0.1}
                    accent="amber"
                    spec={PARAM_GUIDE_SPECS.rabiAmplitude}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'rabiAmplitude'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) =>
                        curr === 'rabiAmplitude' ? null : 'rabiAmplitude'
                      )
                    }
                    onValidCommit={(val) =>
                      setSolParams((prev) => ({ ...prev, rabiAmplitude: val }))
                    }
                    onValidityChange={(ok) =>
                      handleFieldValidityChange('rabiAmplitude', ok)
                    }
                  />

                  <GuidedNumericField
                    id="sol-detuning-start"
                    paramKey="detuningStart"
                    value={solParams.detuningStart}
                    min={-50}
                    max={50}
                    step={0.1}
                    accent="amber"
                    spec={PARAM_GUIDE_SPECS.detuningStart}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'detuningStart'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) =>
                        curr === 'detuningStart' ? null : 'detuningStart'
                      )
                    }
                    onValidCommit={(val) =>
                      setSolParams((prev) => ({ ...prev, detuningStart: val }))
                    }
                    onValidityChange={(ok) =>
                      handleFieldValidityChange('detuningStart', ok)
                    }
                  />

                  <GuidedNumericField
                    id="sol-detuning-end"
                    paramKey="detuningEnd"
                    value={solParams.detuningEnd}
                    min={-50}
                    max={50}
                    step={0.1}
                    accent="amber"
                    spec={PARAM_GUIDE_SPECS.detuningEnd}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'detuningEnd'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) =>
                        curr === 'detuningEnd' ? null : 'detuningEnd'
                      )
                    }
                    onValidCommit={(val) =>
                      setSolParams((prev) => ({ ...prev, detuningEnd: val }))
                    }
                    onValidityChange={(ok) =>
                      handleFieldValidityChange('detuningEnd', ok)
                    }
                  />

                  <div>
                    <label
                      htmlFor="sol-waveform"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      {pick10(CW_I18N.waveformLabel, language)}
                    </label>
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
                    <p className="mt-1 text-xs text-slate-400">
                      {pick10(CW_I18N.waveformHint, language)}
                    </p>
                  </div>

                  <GuidedNumericField
                    id="sol-shots"
                    paramKey="shots"
                    value={solParams.shots}
                    min={50}
                    max={50000}
                    step={50}
                    isInteger
                    accent="amber"
                    spec={PARAM_GUIDE_SPECS.shots}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'shots'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) => (curr === 'shots' ? null : 'shots'))
                    }
                    onValidCommit={(val) =>
                      setSolParams((prev) => ({ ...prev, shots: Math.round(val) }))
                    }
                    onValidityChange={(ok) => handleFieldValidityChange('shots', ok)}
                  />

                  <GuidedNumericField
                    id="sol-max-iter"
                    paramKey="maxIter"
                    value={solParams.maxIter}
                    min={1}
                    max={500}
                    step={1}
                    isInteger
                    accent="amber"
                    spec={PARAM_GUIDE_SPECS.maxIter}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'maxIter'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) =>
                        curr === 'maxIter' ? null : 'maxIter'
                      )
                    }
                    onValidCommit={(val) =>
                      setSolParams((prev) => ({ ...prev, maxIter: Math.round(val) }))
                    }
                    onValidityChange={(ok) => handleFieldValidityChange('maxIter', ok)}
                  />
                </div>
              </div>
            ) : (
              // NOX (Qiskit)
              <div className="space-y-6">
                <div className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-5">
                  <div className="flex items-center gap-2 text-sm font-medium text-white">
                    <SlidersHorizontal className="w-4 h-4 text-cyan-300" />
                    <span>{pick10(CW_I18N.noxCircuitHeader, language)}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <GuidedNumericField
                      id="nox-input-qubits"
                      paramKey="numQubits"
                      value={noxQiskitInput.numQubits}
                      min={2}
                      max={54}
                      step={1}
                      isInteger
                      accent="cyan"
                      spec={PARAM_GUIDE_SPECS.numQubits}
                      scenarioTitle={selectedScenario.title}
                      syncSeq={syncSeq}
                      isHelpOpen={openHelpParamKey === 'numQubits'}
                      onToggleHelp={() =>
                        setOpenHelpParamKey((curr) =>
                          curr === 'numQubits' ? null : 'numQubits'
                        )
                      }
                      onValidCommit={(val) =>
                        setNoxQiskitInput((prev) => ({
                          ...prev,
                          numQubits: Math.round(val),
                        }))
                      }
                      onValidityChange={(ok) =>
                        handleFieldValidityChange('numQubits', ok)
                      }
                    />

                    <div>
                      <label
                        htmlFor="nox-input-targets"
                        className="block text-sm font-medium text-slate-200 mb-2"
                      >
                        {pick10(CW_I18N.targetsLabel, language)}
                      </label>
                      <input
                        id="nox-input-targets"
                        type="text"
                        value={noxQiskitInput.targetsText}
                        onChange={(e) =>
                          setNoxQiskitInput((prev) => ({
                            ...prev,
                            targetsText: e.target.value,
                          }))
                        }
                        placeholder="0.5, 0.8, ..."
                        className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <p className="mt-1 text-xs text-slate-400">
                        {pick10(CW_I18N.targetsHint, language)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="nox-input-features"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      {pick10(CW_I18N.featuresLabel, language)}
                    </label>
                    <textarea
                      id="nox-input-features"
                      rows={3}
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
                  </div>

                  {'error' in schemaValidation ? (
                    <div
                      id="step1-validation-error"
                      className="flex items-start gap-3 p-3.5 rounded-xl border border-rose-500/40 bg-rose-950/25 text-rose-100 text-xs sm:text-sm"
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{schemaValidation.error}</span>
                    </div>
                  ) : (
                    <div
                      id="step1-live-summary"
                      className="flex items-center gap-2.5 p-3 rounded-xl border border-emerald-500/35 bg-emerald-950/20 text-xs font-mono text-emerald-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{pick10(CW_I18N.validDataPrefix, language)} {schemaValidation.data.summaryText}</span>
                    </div>
                  )}
                </div>

                {/* Parametri Qiskit (NOX) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="nox-circuit-type"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      {pick10(CW_I18N.circuitTypeLabel, language)}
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
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="parametric_ansatz">{pick10(CW_I18N.circParametric, language)}</option>
                      <option value="bell_state">Bell State</option>
                      <option value="qft">{pick10(CW_I18N.circQft, language)}</option>
                      <option value="custom_qasm">{pick10(CW_I18N.circCustom, language)}</option>
                    </select>
                    <p className="mt-1 text-xs text-slate-400">
                      {pick10(CW_I18N.circuitTypeHint, language)}
                    </p>
                  </div>

                  <GuidedNumericField
                    id="nox-shots"
                    paramKey="shots"
                    value={noxParams.shots}
                    min={1}
                    max={100000}
                    step={64}
                    isInteger
                    accent="cyan"
                    spec={{
                      ...PARAM_GUIDE_SPECS.shots,
                      docUrl: QISKIT_DOC_URL,
                    }}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'shots'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) => (curr === 'shots' ? null : 'shots'))
                    }
                    onValidCommit={(val) =>
                      setNoxParams((prev) => ({ ...prev, shots: Math.round(val) }))
                    }
                    onValidityChange={(ok) => handleFieldValidityChange('shots', ok)}
                  />

                  <div>
                    <label
                      htmlFor="nox-opt-level"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      optimization_level
                    </label>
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
                      <option value={0}>{pick10(CW_I18N.opt0, language)}</option>
                      <option value={1}>{pick10(CW_I18N.opt1, language)}</option>
                      <option value={2}>{pick10(CW_I18N.opt2, language)}</option>
                      <option value={3}>{pick10(CW_I18N.opt3, language)}</option>
                    </select>
                    <p className="mt-1 text-xs text-slate-400">
                      {pick10(CW_I18N.optHint, language)}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="nox-backend"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      {pick10(CW_I18N.backendLabel, language)}
                    </label>
                    <input
                      id="nox-backend"
                      type="text"
                      value={noxParams.backendName}
                      onChange={(e) =>
                        setNoxParams((prev) => ({ ...prev, backendName: e.target.value }))
                      }
                      placeholder={pick10(CW_I18N.backendPlaceholder, language)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      {pick10(CW_I18N.backendHint, language)}
                    </p>
                  </div>

                  <GuidedNumericField
                    id="nox-max-iter"
                    paramKey="maxIter"
                    value={noxParams.maxIter}
                    min={1}
                    max={500}
                    step={1}
                    isInteger
                    accent="cyan"
                    spec={{
                      ...PARAM_GUIDE_SPECS.maxIter,
                      docUrl: QISKIT_DOC_URL,
                    }}
                    scenarioTitle={selectedScenario.title}
                    syncSeq={syncSeq}
                    isHelpOpen={openHelpParamKey === 'maxIter'}
                    onToggleHelp={() =>
                      setOpenHelpParamKey((curr) =>
                        curr === 'maxIter' ? null : 'maxIter'
                      )
                    }
                    onValidCommit={(val) =>
                      setNoxParams((prev) => ({ ...prev, maxIter: Math.round(val) }))
                    }
                    onValidityChange={(ok) => handleFieldValidityChange('maxIter', ok)}
                  />
                </div>

                {noxParams.circuitType === 'custom_qasm' && (
                  <div>
                    <label
                      htmlFor="nox-custom-qasm"
                      className="block text-sm font-medium text-slate-200 mb-2"
                    >
                      {pick10(CW_I18N.customQasmLabel, language)}
                    </label>
                    <textarea
                      id="nox-custom-qasm"
                      rows={6}
                      value={noxParams.customQasm}
                      onChange={(e) =>
                        setNoxParams((prev) => ({ ...prev, customQasm: e.target.value }))
                      }
                      placeholder={pick10(CW_I18N.customQasmPh, language)}
                      className="w-full bg-[#070A10] border border-slate-700 rounded-lg p-3.5 text-xs sm:text-sm font-mono text-cyan-100 focus:outline-none focus:border-cyan-400 leading-relaxed"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Stima indicativa di impatto (Opzione C) */}
            {impactEstimate && (
              <div
                id="impact-estimate-box"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-[#080B12] px-4 py-3 text-xs sm:text-sm"
              >
                <div className="flex items-center gap-2.5 text-slate-200">
                  <Clock className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span className="tabular-nums">{impactEstimate.primaryText}</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400 shrink-0">
                  {pick10(CW_I18N.estDisclaimer, language)}
                </span>
              </div>
            )}

            {/* Accordion "Best practice per questo scenario" (solo per scenari quantistici) */}
            {!isClassicalSelected && (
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
                    <span>{pick10(CW_I18N.bpTitle, language)}</span>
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
                      {(isSol ? CW_BP_SOL : CW_BP_NOX).map((item, idx) => (
                        <li key={idx}>
                          <strong className="text-slate-100">{pick10(item.title, language)}:</strong>{' '}
                          <span>{pick10(item.detail, language)}</span>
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
                        <span>{pick10(CW_I18N.bpDocLink, language)}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ==================== STEP 4: RIEPILOGO + CODICE ==================== */}
        {wizardStep === 4 && selectedScenario && (
          <div data-testid="wizard-step4" className="space-y-6">
            {/* Box riepilogo */}
            <div
              id="wizard-summary-box"
              className="rounded-xl border border-slate-800 bg-[#080B12] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <h3 className="text-base sm:text-lg font-display font-semibold text-white">
                  {cUi.summaryTitle}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  {isClassicalSelected ? (
                    <span className="px-2.5 py-1 rounded-md border border-slate-600/60 bg-slate-800 text-slate-200 text-xs font-mono font-semibold">
                      {cUi.badgeClassical}
                    </span>
                  ) : isSoloHpc ? (
                    <span className="px-2.5 py-1 rounded-md border border-emerald-500/35 bg-emerald-950/30 text-emerald-200 text-xs font-mono font-semibold">
                      {cUi.badgeEmulator}
                    </span>
                  ) : isSol ? (
                    <span className="px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-950/35 text-amber-200 text-xs font-mono font-semibold">
                      {cUi.badgeSol}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-xs font-mono font-semibold">
                      {cUi.badgeNox}
                    </span>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-sm">
                <div>
                  <dt className="text-slate-400">{cUi.summaryCategory}</dt>
                  <dd className="text-white font-medium mt-0.5">{cUi.categories[selectedScenario.category].name}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{cUi.summaryScenario}</dt>
                  <dd className="text-white font-medium mt-0.5">{selectedScenario.title}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{cUi.summaryMode}</dt>
                  <dd className="text-cyan-200 font-medium mt-0.5">{modeSummaryLabel}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{cUi.summaryPreset}</dt>
                  <dd className="text-white font-medium mt-0.5">{activePresetLabel}</dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-slate-800/80 text-xs font-mono text-slate-300 space-y-1">
                {isClassicalSelected ? (
                  <div>
                    {cUi.summaryParamsClassical}: size={classicalParams.problemSize}, CPU={classicalParams.cpuCores}, max_iter={classicalParams.maxIter}
                  </div>
                ) : isSol ? (
                  <>
                    <div>
                      {cUi.summaryData}: {schemaValidation.ok ? schemaValidation.data.summaryText : '—'}
                    </div>
                    <div>
                      Pulser: duration={solParams.pulseDurationNs} ns, Rabi={solParams.rabiAmplitude} rad/µs, detuning=[{solParams.detuningStart}, {solParams.detuningEnd}] rad/µs, wave={solParams.waveform}, shots={solParams.shots}, max_iter={solParams.maxIter}
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      {cUi.summaryData}: {schemaValidation.ok ? schemaValidation.data.summaryText : '—'}
                    </div>
                    <div>
                      Qiskit: circuit={noxParams.circuitType}, shots={noxParams.shots}, optimization_level={noxParams.optimizationLevel}, max_iter={noxParams.maxIter}
                    </div>
                  </>
                )}
              </div>

              <div className="pt-2">
                <button
                  id="generate-code-btn"
                  type="button"
                  onClick={() => setIsCodeGenerated(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Terminal className="w-4 h-4 shrink-0" />
                  <span>{cUi.generateCodeBtn}</span>
                </button>
              </div>
            </div>

            {/* Output generato dopo click su "Genera codice" */}
            {isCodeGenerated && activeBundleForStep4 && (
              <div className="space-y-5">
                <div
                  id="generated-machine-banner"
                  className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border ${
                    isClassicalSelected
                      ? 'bg-slate-800/70 border-slate-500/60 text-slate-100'
                      : effectiveExecutionMode === 'emulator'
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                      : isSol
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                      : 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Terminal className="w-5 h-5 shrink-0" />
                    <span className="font-mono text-sm sm:text-base font-bold tracking-wide">
                      {generatedBannerText}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-300">
                    {isClassicalSelected
                      ? pick10(CW_I18N.bannerSubClassical, language)
                      : effectiveExecutionMode === 'emulator'
                      ? isSol
                        ? pick10(CW_I18N.bannerSubEmuSol, language)
                        : pick10(CW_I18N.bannerSubEmuNox, language)
                      : isSol
                      ? pick10(CW_I18N.bannerSubQpuSol, language)
                      : pick10(CW_I18N.bannerSubQpuNox, language)}
                  </span>
                </div>

                {/* Riepilogo verifiche automatiche già eseguite dal wizard (sola lettura) */}
                {!isClassicalSelected && (
                  <div
                    id="pre-submit-checklist"
                    className="rounded-xl border border-slate-800 bg-[#080B12] p-4 sm:p-5 space-y-3"
                  >
                    <h4 className="text-sm sm:text-base font-display font-semibold text-white">
                      {pick10(CW_I18N.step4VerifTitle, language)}
                    </h4>

                    <ul className="space-y-2">
                      {activeChecklistItems.map((label, idx) => (
                        <li
                          key={label}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed"
                        >
                          {idx < activeChecklistItems.length - 1 ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                          )}
                          <span>{label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Azioni copia / download */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    id="copy-generated-code-btn"
                    type="button"
                    onClick={() => handleCopyCode(activeBundleForStep4.pythonCode, 'python')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedTarget === 'python' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{pick10(CW_I18N.copiedPyBtn, language)}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>{pick10(CW_I18N.copyPyBtn, language)}</span>
                      </>
                    )}
                  </button>

                  <button
                    id="download-python-btn"
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        activeBundleForStep4.pythonFilename,
                        activeBundleForStep4.pythonCode
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>{pick10(CW_I18N.dlPyBtn, language)}</span>
                  </button>

                  <button
                    id="download-slurm-btn"
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        activeBundleForStep4.slurmFilename,
                        activeBundleForStep4.slurmScript
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>{pick10(CW_I18N.dlSlurmBtn, language)}</span>
                  </button>
                </div>

                {/* File 1: Script Python */}
                <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                    <span className="flex items-center gap-2">
                      <FileCode2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{activeBundleForStep4.pythonFilename}</span>
                    </span>
                    <span className="text-slate-400">{pick10(CW_I18N.templateReady, language)}</span>
                  </div>
                  <pre
                    id="generated-python-code"
                    className="p-4 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto max-h-[420px] overflow-y-auto leading-relaxed"
                  >
                    <code>{activeBundleForStep4.pythonCode}</code>
                  </pre>
                </div>

                {/* File 2: Script Slurm */}
                <div className="rounded-xl border border-slate-800 bg-[#06080D] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/60 text-xs font-mono text-slate-300">
                    <span className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-slate-400" />
                      <span>{activeBundleForStep4.slurmFilename}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeBundleForStep4.slurmScript, 'slurm')}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      {copiedTarget === 'slurm' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{pick10(CW_I18N.copiedShort, language)}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{pick10(CW_I18N.copySlurmBtn, language)}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre
                    id="generated-slurm-code"
                    className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed"
                  >
                    <code>{activeBundleForStep4.slurmScript}</code>
                  </pre>
                </div>

                {/* Avviso CINECA */}
                <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-500/35 bg-amber-950/20 text-amber-100">
                  <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {activeBundleForStep4.warningMessage}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigazione Wizard Indietro / Avanti */}
        <div className="mt-7 pt-5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <button
            id="wizard-back-btn"
            type="button"
            disabled={wizardStep === 1}
            onClick={handleStepBack}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
              wizardStep === 1
                ? 'border-slate-800 bg-slate-950 text-slate-600 cursor-not-allowed'
                : 'border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{cUi.backBtn}</span>
          </button>

          {wizardStep < 4 ? (
            <button
              id="wizard-next-btn"
              type="button"
              disabled={isNextDisabled}
              onClick={handleStepNext}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                isNextDisabled
                  ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                  : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 cursor-pointer'
              }`}
            >
              <span>{cUi.nextBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="choose-another-scenario-btn"
              type="button"
              onClick={handleStartOver}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{cUi.chooseAnotherScenarioBtn}</span>
            </button>
          )}
        </div>
      </section>

      {/* SEZIONI CONTESTUALI: Errori comuni & Diagnostica a fine generazione (Step 4) o da navbar */}
      {((wizardStep === 4 && isCodeGenerated) || isDiagnosticsOpenFromNav) && (
        <footer className="mt-auto pt-6 border-t border-slate-800/80 space-y-6">
          {/* Errori comuni e come risolverli: mostrato alla fine della preparazione del codice (Step 4 generato) */}
          {wizardStep === 4 && isCodeGenerated && (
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
                  <span>{cUi.commonErrorsTitle}</span>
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
                    <h4 className="font-mono font-semibold text-amber-300">{cUi.commonErrorsSolTitle}</h4>
                    <ul className="space-y-1.5 list-disc pl-4">
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errSol1T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errSol1D, language)}
                      </li>
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errSol2T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errSol2D, language)}
                      </li>
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errSol3T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errSol3D, language)}
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-mono font-semibold text-cyan-300">{cUi.commonErrorsNoxTitle}</h4>
                    <ul className="space-y-1.5 list-disc pl-4">
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errNox1T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errNox1D, language)}
                      </li>
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errNox2T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errNox2D, language)}
                      </li>
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errNox3T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errNox3D, language)}
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-mono font-semibold text-slate-200">{cUi.commonErrorsBothTitle}</h4>
                    <ul className="space-y-1.5 list-disc pl-4">
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errBoth1T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errBoth1D, language)}
                      </li>
                      <li>
                        <strong className="text-slate-100">{pick10(CINECA_EXTRA.errBoth2T, language)}</strong>{' '}
                        {pick10(CINECA_EXTRA.errBoth2D, language)}
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Diagnostica errori CINECA Quantum: visibile alla fine (dopo generazione codice) oppure su richiesta dal menu "Diagnostica" */}
          {((wizardStep === 4 && isCodeGenerated) || isDiagnosticsOpenFromNav) && (
            <section
              id="error-diagnostics-section"
              ref={diagnosticsSectionRef}
              aria-labelledby="diagnostics-heading"
              className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h3
                    id="diagnostics-heading"
                    className="text-sm sm:text-base font-display font-semibold text-white flex items-center gap-2"
                  >
                    <Stethoscope className="w-4 h-4 text-cyan-300 shrink-0" />
                    <span>{cUi.diagnosticsTitle}</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {cUi.diagnosticsSubtitle}
                  </p>
                </div>

                {isDiagnosticsOpenFromNav && !(wizardStep === 4 && isCodeGenerated) && (
                  <button
                    type="button"
                    onClick={() => setIsDiagnosticsOpenFromNav(false)}
                    className="text-xs font-mono text-slate-400 hover:text-white underline cursor-pointer shrink-0 self-start"
                  >
                    {pick10(CW_I18N.closeDiagBtn, language)}
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <label htmlFor="diagnostics-error-input" className="sr-only">
                  {pick10(CW_I18N.diagInputLabel, language)}
                </label>
                <textarea
                  id="diagnostics-error-input"
                  rows={3}
                  value={diagnosticInput}
                  onChange={(e) => setDiagnosticInput(e.target.value)}
                  placeholder="CircuitJob.data.errors, validate_sequence failed, IQM_TOKENS_FILE not found, sbatch error, ModuleNotFoundError..."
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
                    <span>{pick10(CW_I18N.analyzeErrBtn, language)}</span>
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
                          <span className="text-emerald-300">{pick10(CW_I18N.copiedDiagBtn, language)}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{pick10(CW_I18N.copyDiagBtn, language)}</span>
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
                        <span>{pick10(CW_I18N.docPulser, language)}</span>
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
                        <span>{pick10(CW_I18N.docQiskit, language)}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
        </footer>
      )}
      </div>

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
                {pick10(CW_I18N.accessModalT, language)}
              </h3>
              <button
                type="button"
                aria-label={pick10(CINECA_EXTRA.closeBtn, language)}
                onClick={() => setIsAccessModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <p>{pick10(CW_I18N.accessModalIntro, language)}</p>
              <ul className="space-y-2 list-disc pl-4">
                <li>
                  <strong className="text-white">{pick10(CW_I18N.accessModalIscraT, language)}</strong>{' '}
                  {pick10(CW_I18N.accessModalIscraD, language)}
                </li>
                <li>
                  <strong className="text-white">{pick10(CW_I18N.accessModalCommT, language)}</strong>{' '}
                  {pick10(CW_I18N.accessModalCommD, language)}
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAccessModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-200 transition-colors cursor-pointer"
              >
                {pick10(CINECA_EXTRA.closeBtn, language)}
              </button>
              <button
                id="access-modal-goto-footer-btn"
                type="button"
                onClick={handleScrollToOpportunities}
                className="px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                {pick10(CW_I18N.accessModalGotoBtn, language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface GuidedNumericFieldProps {
  id: string;
  paramKey: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  isInteger?: boolean;
  accent: 'amber' | 'cyan';
  spec: NumericParamGuideSpec;
  scenarioTitle: string;
  syncSeq: number;
  isHelpOpen: boolean;
  onToggleHelp: () => void;
  onValidCommit: (value: number) => void;
  onValidityChange: (isValid: boolean) => void;
}

function GuidedNumericField({
  id,
  paramKey,
  value,
  min,
  max,
  step,
  isInteger,
  accent,
  spec,
  scenarioTitle,
  syncSeq,
  isHelpOpen,
  onToggleHelp,
  onValidCommit,
  onValidityChange,
}: GuidedNumericFieldProps) {
  const { language } = useTranslation();
  const [draft, setDraft] = useState<string>(String(value));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const locSpec = CW_PARAM_LABELS[paramKey];
  const displayLabel = locSpec ? pick10(locSpec.label, language) : spec.label;
  const displayHelper = locSpec ? pick10(locSpec.helper, language) : spec.shortHelper;

  // Sincronizza quando cambia scenario o viene applicato un preset / ripristino
  useEffect(() => {
    setDraft(String(value));
    setErrorMsg(null);
    onValidityChange(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncSeq]);

  const validateRaw = (raw: string): { ok: true; num: number } | { ok: false; message: string } => {
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-') {
      return {
        ok: false,
        message: `${pick10(CW_I18N.errInvalidNum, language)} (${min}–${max}). ${pick10(CW_I18N.errRecSuffix, language)} ${spec.recommendedRange}`,
      };
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || (isInteger && !Number.isInteger(parsed))) {
      return {
        ok: false,
        message: `${pick10(CW_I18N.errInvalidNum, language)}${isInteger ? ` (${pick10(CW_I18N.errNeedInt, language)})` : ''}. ${pick10(CW_I18N.errRecSuffix, language)} ${spec.recommendedRange}`,
      };
    }
    if (parsed < min || parsed > max) {
      return {
        ok: false,
        message: `${pick10(CW_I18N.errOutOfRange, language)} (${min}–${max}). ${pick10(CW_I18N.errRecSuffix, language)} ${spec.recommendedRange}`,
      };
    }
    return { ok: true, num: parsed };
  };

  const handleChange = (next: string) => {
    setDraft(next);
    const check = validateRaw(next);
    if ('num' in check) {
      setErrorMsg(null);
      onValidityChange(true);
      onValidCommit(check.num);
    } else {
      setErrorMsg(check.message);
      onValidityChange(false);
    }
  };

  const focusClass = errorMsg
    ? 'border-rose-500 focus:border-rose-400'
    : accent === 'amber'
    ? 'border-slate-700 focus:border-amber-400'
    : 'border-slate-700 focus:border-cyan-400';

  return (
    <div className="relative">
      <div className="flex items-center justify-between gap-2 mb-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-200">
          {displayLabel}
        </label>

        <button
          type="button"
          data-testid={`param-help-${paramKey}`}
          aria-label={displayLabel}
          aria-expanded={isHelpOpen}
          onClick={onToggleHelp}
          className={`inline-flex items-center justify-center w-5 h-5 rounded-full border text-[11px] font-mono font-bold transition-colors cursor-pointer shrink-0 ${
            accent === 'amber'
              ? 'border-amber-500/50 bg-amber-950/40 text-amber-200 hover:border-amber-400'
              : 'border-cyan-500/50 bg-cyan-950/40 text-cyan-200 hover:border-cyan-400'
          }`}
        >
          ?
        </button>
      </div>

      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={draft}
        aria-invalid={Boolean(errorMsg)}
        onChange={(e) => handleChange(e.target.value)}
        className={`w-full bg-[#070A10] border rounded-lg px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none ${focusClass}`}
      />

      <p className="mt-1 text-xs text-slate-400">{displayHelper}</p>

      {errorMsg && (
        <p
          role="alert"
          data-testid={`param-error-${paramKey}`}
          className="mt-1.5 text-xs text-rose-300 leading-snug"
        >
          {errorMsg}
        </p>
      )}

      {/* Popover dettagliato ? */}
      {isHelpOpen && (
        <div
          role="dialog"
          aria-label={displayLabel}
          data-testid={`param-popover-${paramKey}`}
          className="mt-2 p-3.5 rounded-xl border border-slate-700 bg-[#05080F] text-xs text-slate-200 shadow-xl space-y-2 leading-relaxed"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-white">{displayLabel}</span>
            <button
              type="button"
              aria-label={pick10(CINECA_EXTRA.closeBtn, language)}
              onClick={onToggleHelp}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p>
            <strong className="text-slate-100">{pick10(CW_I18N.helpMeaning, language)}</strong> {spec.meaning}
          </p>
          <p>
            <strong className="text-slate-100">{pick10(CW_I18N.helpRange, language)}</strong>{' '}
            {spec.recommendedRange}
          </p>
          <p>
            <strong className="text-slate-100">{pick10(CW_I18N.helpExampleIn, language)} {scenarioTitle}:</strong>{' '}
            {spec.scenarioExamplePrefix}
          </p>
          <div className="rounded-lg border border-slate-800 bg-[#090D16] p-2.5 space-y-1 font-mono text-[11px]">
            <div className="text-rose-300">
              <strong>{pick10(CW_I18N.helpBefore, language)}</strong> {spec.beforeExample}
            </div>
            <div className="text-emerald-300">
              <strong>{pick10(CW_I18N.helpAfter, language)}</strong> {spec.afterExample}
            </div>
          </div>
          <a
            href={spec.docUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-mono text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
          >
            <span>{pick10(CW_I18N.helpDoc, language)}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </div>
  );
}

interface SolVisualPreviewProps {
  data: ValidatedSolGraphData | ValidatedSolMoleculeData;
  language: string;
}

function SolVisualPreview({ data, language }: SolVisualPreviewProps) {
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
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.25;
      for (let i = 0; i < mapped.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(mapped[i][0], mapped[i][1]);
        ctx.lineTo(mapped[i + 1][0], mapped[i + 1][1]);
        ctx.stroke();
      }
    }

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
            ? pick10(CW_I18N.previewGraphTitle, language)
            : pick10(CW_I18N.previewMolTitle, language)
        }
        className="w-full max-w-[460px] h-[220px] rounded-lg border border-slate-800 bg-[#05070C]"
      />
      <div className="text-xs font-mono text-slate-400 space-y-1">
        {data.schema === 'SOL-GRAFO' ? (
          <>
            <p className="text-slate-200 font-semibold">{pick10(CW_I18N.previewGraphHeading, language)}</p>
            <p>{pick10(CW_I18N.previewNodesShown, language)} {data.numNodes}</p>
            <p>{pick10(CW_I18N.previewEdgesDrawn, language)} {data.edges.length}</p>
            <p>{pick10(CW_I18N.previewRydberg, language)} {data.rydbergRadiusUm} µm</p>
          </>
        ) : (
          <>
            <p className="text-slate-200 font-semibold">{pick10(CW_I18N.previewMolHeading, language)}</p>
            <p>{pick10(CW_I18N.previewAtomsShown, language)} {data.numAtoms}</p>
            <p>
              {pick10(CW_I18N.previewZLabel, language)} {data.atomicNumbers.slice(0, 8).join(', ')}
              {data.atomicNumbers.length > 8 ? '…' : ''}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

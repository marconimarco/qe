export type MachineTarget = 'NOX' | 'SOL' | 'CINECA Leonardo' | 'IBM Quantum';

export type ExecutionMode = 'qpu' | 'emulator';

export type ScenarioRoute = 'classical' | 'SOL' | 'NOX';

export type InputSchemaType = 'SOL-GRAFO' | 'SOL-MOLECOLA' | 'NOX-QISKIT';

export type WizardType = 'nox_circuit' | 'sol_optimization' | 'sol_materials';

export type CategoryName =
  | 'Finanza e Mercati'
  | 'Logistica e Supply Chain'
  | 'Energia e Utilities'
  | 'Chimica, Farmaceutica e Materiali'
  | 'Produzione e Manifattura'
  | 'Sicurezza, Telecomunicazioni e Reti'
  | 'Sanità e Genomica';

export interface CategoryDefinition {
  name: CategoryName;
  icon: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  { name: 'Finanza e Mercati', icon: '💼' },
  { name: 'Logistica e Supply Chain', icon: '🚚' },
  { name: 'Energia e Utilities', icon: '⚡' },
  { name: 'Chimica, Farmaceutica e Materiali', icon: '🧪' },
  { name: 'Produzione e Manifattura', icon: '⚙️' },
  { name: 'Sicurezza, Telecomunicazioni e Reti', icon: '🛡️' },
  { name: 'Sanità e Genomica', icon: '🧬' },
];

export interface QuantumScenario {
  id: string;
  category: CategoryName;
  title: string;
  description: string;
  route: ScenarioRoute;
  inputSchema?: InputSchemaType;
  wizardType?: WizardType;
  confirmationReason?: string;
}

export interface SolGraphInputState {
  numNodes: number;
  edgesText: string;
  weightsText: string;
  coordsText: string;
  rydbergRadiusUm: number;
}

export interface SolMoleculeInputState {
  numAtoms: number;
  coordsText: string;
  atomicNumbersText: string;
  energyCoeffsText: string;
}

export interface NoxQiskitInputState {
  numQubits: number;
  featuresText: string;
  targetsText: string;
}

export interface ValidatedSolGraphData {
  schema: 'SOL-GRAFO';
  numNodes: number;
  edges: Array<[number, number]>;
  weights: number[];
  coordsUm: Array<[number, number]>;
  rydbergRadiusUm: number;
  summaryText: string;
  hardwareLimitWarning?: string;
}

export interface ValidatedSolMoleculeData {
  schema: 'SOL-MOLECOLA';
  numAtoms: number;
  coordsAngstrom: Array<[number, number, number]>;
  atomicNumbers: number[];
  energyCoeffs: number[];
  summaryText: string;
  hardwareLimitWarning?: string;
}

export interface ValidatedNoxQiskitData {
  schema: 'NOX-QISKIT';
  numQubits: number;
  featuresMatrix: number[][];
  targetWeights: number[];
  sampleCount: number;
  featureCount: number;
  summaryText: string;
  hardwareLimitWarning?: string;
}

export type ValidatedStep1Data =
  | ValidatedSolGraphData
  | ValidatedSolMoleculeData
  | ValidatedNoxQiskitData;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type SolWaveformType = 'Blackman' | 'Ramp';

export interface SolWizardParams {
  pulseDurationNs: number;
  rabiAmplitude: number;
  detuningStart: number;
  detuningEnd: number;
  waveform: SolWaveformType;
  shots: number;
  maxIter: number;
}

export type NoxCircuitType = 'parametric_ansatz' | 'bell_state' | 'qft' | 'custom_qasm';

export interface NoxWizardParams {
  circuitType: NoxCircuitType;
  customQasm: string;
  shots: number;
  optimizationLevel: 0 | 1 | 2 | 3;
  backendName: string;
  maxIter: number;
  pLayers?: number;
}

export interface GeneratedCodeBundle {
  machine: MachineTarget;
  machineBanner: string;
  pythonFilename: string;
  pythonCode: string;
  slurmFilename: string;
  slurmScript: string;
  warningMessage: string;
}

export const DEFAULT_CUSTOM_QASM = `OPENQASM 2.0;
include "qelib1.inc";

qreg q[3];
creg c[3];

h q[0];
cx q[0], q[1];
cx q[1], q[2];

measure q -> c;`;

export const DEFAULT_SOL_GRAPH_INPUT: SolGraphInputState = {
  numNodes: 5,
  edgesText: '0-1, 1-2, 2-3, 3-4, 0-4',
  weightsText: '',
  coordsText: '',
  rydbergRadiusUm: 6.5,
};

export const DEFAULT_SOL_MOLECULE_INPUT: SolMoleculeInputState = {
  numAtoms: 4,
  coordsText: '0: 0.0, 0.0, 0.0\n1: 1.2, 0.0, 0.0\n2: 1.2, 1.2, 0.0\n3: 0.0, 1.2, 0.0',
  atomicNumbersText: '1, 6, 8, 1',
  energyCoeffsText: '',
};

export const DEFAULT_NOX_QISKIT_INPUT: NoxQiskitInputState = {
  numQubits: 3,
  featuresText: '0.1, 0.2, 0.3, 0.4\n0.5, 0.6, 0.7, 0.8',
  targetsText: '',
};

const SOL_GRAPH_REASON =
  'lo scenario applica ottimizzazione combinatoria su grafo tramite blocco di Rydberg ad atomi neutri su SOL (Pasqal, Pulser).';
const SOL_MOLECULE_REASON =
  'lo scenario modella sistemi quantistici a molti corpi e geometrie atomiche analogiche su SOL (Pasqal, Pulser).';
const NOX_QISKIT_REASON =
  'lo scenario utilizza porte logiche universali e circuiti variazionali a gate su processore superconduttore IQM (NOX, Qiskit).';

export const QUANTUM_SCENARIOS: QuantumScenario[] = [
  // ============================================================================
  // 1. FINANZA E MERCATI (5 SOL, 2 NOX, 8 classical)
  // ============================================================================
  {
    id: 'fin-hedging',
    category: 'Finanza e Mercati',
    title: 'Hedging Multilivello',
    description: 'Ottimizzazione combinatoria su derivati e copertura swap cross-asset.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'fin-qubo',
    category: 'Finanza e Mercati',
    title: 'Ottimizzazione Portafoglio QUBO',
    description: 'Risoluzione combinatoria per ribilanciamento pesi ed esclusione titoli.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'fin-var-cvar',
    category: 'Finanza e Mercati',
    title: 'VaR/CVaR',
    description: 'Campionamento stocastico per code di probabilità estreme.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'fin-aml',
    category: 'Finanza e Mercati',
    title: 'Rilevamento Anomalie AML',
    description: 'Classificazione avanzata per pattern di transazioni anomale.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'fin-scoring',
    category: 'Finanza e Mercati',
    title: 'Scoring Creditizio',
    description: 'Valutazione del merito creditizio con classificatore multidimensionale.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'fin-eq-diff',
    category: 'Finanza e Mercati',
    title: 'Risoluzione di Equazioni Differenziali',
    description: 'Kernel quantistico per equazioni differenziali, applicazioni in finanza, energia e materiali.',
    route: 'classical',
  },
  {
    id: 'fin-pricing-esotici',
    category: 'Finanza e Mercati',
    title: 'Pricing Derivati Esotici',
    description: 'Valutazione rapida del fair value di contratti strutturati complessi.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'fin-stress-mc',
    category: 'Finanza e Mercati',
    title: 'Stress Testing Monte Carlo',
    description: 'Simulazioni accelerate di scenari macroeconomici avversi.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'fin-hft',
    category: 'Finanza e Mercati',
    title: 'HFT e Order Book Matching',
    description: 'Matching a bassissima latenza con thread paralleli ad alta efficienza.',
    route: 'classical',
  },
  {
    id: 'fin-sentiment-llm',
    category: 'Finanza e Mercati',
    title: 'Analisi Sentiment LLM',
    description: 'Estrazione indicatori di mercato da fonti informative globali.',
    route: 'classical',
  },
  {
    id: 'fin-backtesting',
    category: 'Finanza e Mercati',
    title: 'Backtesting Storico',
    description: 'Simulazione parallela di strategie di trading su serie storiche ad alta frequenza.',
    route: 'classical',
  },
  {
    id: 'fin-lstm',
    category: 'Finanza e Mercati',
    title: 'Previsione LSTM/Transformer',
    description: 'Modello predittivo temporale su dati tick-by-tick ad alta risoluzione.',
    route: 'classical',
  },
  {
    id: 'fin-cnn',
    category: 'Finanza e Mercati',
    title: 'Riconoscimento Pattern CNN',
    description: 'Riconoscimento automatico formazioni grafiche candlestick su grafici.',
    route: 'classical',
  },
  {
    id: 'fin-black-scholes',
    category: 'Finanza e Mercati',
    title: 'Black-Scholes Analitico',
    description: 'Elaborazione analitica simultanea di milioni di opzioni vanilla.',
    route: 'classical',
  },
  {
    id: 'fin-xgboost',
    category: 'Finanza e Mercati',
    title: 'XGBoost Scoring',
    description: 'Valutazione del merito creditizio su dati transazionali tramite gradient boosting.',
    route: 'classical',
  },

  // ============================================================================
  // 2. LOGISTICA E SUPPLY CHAIN (7 SOL, 4 classical)
  // ============================================================================
  {
    id: 'log-vrptw',
    category: 'Logistica e Supply Chain',
    title: 'VRPTW',
    description: 'Ottimizzazione percorsi furgoni e consegne programmate con scadenze.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-bin-packing',
    category: 'Logistica e Supply Chain',
    title: 'Bin Packing 3D',
    description: 'Mappatura geometrica del volume e distribuzione del baricentro.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-turni',
    category: 'Logistica e Supply Chain',
    title: 'Turni Equipaggi',
    description: 'Assegnazione turni con vincoli stringenti di orario e riposo.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-droni',
    category: 'Logistica e Supply Chain',
    title: 'Pianificazione Droni',
    description: 'Gestione nodi aerei con vincoli di autonomia energetica e meteo.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-scorte',
    category: 'Logistica e Supply Chain',
    title: 'Gestione Scorte',
    description: 'Minimizzazione rischio stockout attraverso la supply chain a livelli.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-cross-docking',
    category: 'Logistica e Supply Chain',
    title: 'Cross-Docking',
    description: 'Sincronizzazione banchine di scarico/carico senza stazionamento a terra.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-gate',
    category: 'Logistica e Supply Chain',
    title: 'Pianificazione Gate Aeroportuali',
    description: 'Ottimizzazione piazzali e finger per minimizzare ritardi e coincidenze passeggeri.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'log-xgb',
    category: 'Logistica e Supply Chain',
    title: 'Previsione Domanda XGBoost',
    description: 'Stima dei volumi di riordino per magazzini regionali.',
    route: 'classical',
  },
  {
    id: 'log-ocr',
    category: 'Logistica e Supply Chain',
    title: 'OCR YOLO',
    description: 'Riconoscimento e instradamento pacchi su nastro trasportatore.',
    route: 'classical',
  },
  {
    id: 'log-gps',
    category: 'Logistica e Supply Chain',
    title: 'GPS GIS',
    description: 'Tracciamento coordinate e calcolo ETA dinamico con traffico.',
    route: 'classical',
  },
  {
    id: 'log-des',
    category: 'Logistica e Supply Chain',
    title: 'Digital Twin DES',
    description: 'Stress testing layout logistico contro picchi stagionali.',
    route: 'classical',
  },

  // ============================================================================
  // 3. ENERGIA E UTILITIES (5 SOL, 6 classical)
  // ============================================================================
  {
    id: 'ene-opf',
    category: 'Energia e Utilities',
    title: 'Unit Commitment OPF',
    description: 'Bilanciamento carichi istantanei su centrali di generazione.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'ene-turbine',
    category: 'Energia e Utilities',
    title: 'Posizionamento Turbine Eoliche',
    description: 'Minimizzazione effetto scia e massimizzazione resa di campo.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'ene-v2g',
    category: 'Energia e Utilities',
    title: 'Smart Charging V2G',
    description: 'Sincronizzazione ricarica con surplus solare ed eolico in rete.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'ene-microgrid',
    category: 'Energia e Utilities',
    title: 'Microgrid Blackout',
    description: 'Riconfigurazione commutatori per isolare sezioni guaste e mantenere utenze critiche.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'ene-litio',
    category: 'Energia e Utilities',
    title: 'Simulazione Batteria Litio',
    description: 'Modellazione microscopica dei dendriti di litio per prolungare la vita utile.',
    route: 'classical',
  },
  {
    id: 'ene-ricarica-mis',
    category: 'Energia e Utilities',
    title: 'Ricarica Intelligente Veicoli Elettrici (MIS)',
    description: 'Ottimizzazione della pianificazione di ricarica tramite Maximum Independent Set su Pasqal.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'ene-lstm',
    category: 'Energia e Utilities',
    title: 'Previsione Fotovoltaica LSTM',
    description: 'Analisi meteo oraria per previsione immissione in rete.',
    route: 'classical',
  },
  {
    id: 'ene-fft',
    category: 'Energia e Utilities',
    title: 'Manutenzione Predittiva FFT',
    description: 'Analisi FFT e individuazione anomalie sui cuscinetti del rotore.',
    route: 'classical',
  },
  {
    id: 'ene-opf-classico',
    category: 'Energia e Utilities',
    title: 'OPF classico',
    description: 'Gestione dei flussi di potenza e massimizzazione della longevità della rete elettrica.',
    route: 'classical',
  },
  {
    id: 'ene-hvac',
    category: 'Energia e Utilities',
    title: 'HVAC Reinforcement Learning',
    description: 'Regolazione pompe di calore per minimizzazione consumi kWh e comfort.',
    route: 'classical',
  },
  {
    id: 'ene-stradale',
    category: 'Energia e Utilities',
    title: 'Manutenzione Stradale',
    description: 'Mappatura automatica buche e dissesti stradali da telemetria veicolare.',
    route: 'classical',
  },

  // ============================================================================
  // 4. CHIMICA, FARMACEUTICA E MATERIALI (8 SOL, 1 NOX, 7 classical)
  // ============================================================================
  {
    id: 'chem-vqe',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'VQE Stato Fondamentale',
    description: 'Diagonalizzazione hamiltoniana molecolare con ansatz variazionale.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-azoto',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Catalizzatori Azoto',
    description: 'Modellazione molecolare centri Fe-Mo a basso consumo energetico.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-docking',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Drug Discovery Docking',
    description: 'Valutazione docking conformazionale ad alta affinità di legame.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-superconduttori',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Materiali Superconduttori',
    description: 'Risoluzione modello di Hubbard bidimensionale per correlazioni elettroniche forti.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-folding',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Folding Peptidico',
    description: 'Ricerca conformazione tridimensionale a minima energia libera.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-mof',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Cattura CO2 MOF',
    description: 'Selezione strutture metallo-organiche porose ad alto assorbimento selettivo.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-idrogeno',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Elettrolizzatori Idrogeno',
    description: "Simulazione reazione di evoluzione dell'ossigeno (OER) su elettrodi avanzati.",
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-magneti',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Simulazione Magneti Frustrati',
    description: 'Simulazione quantistica di magneti frustrati su reticoli ad atomi neutri.',
    route: 'SOL',
    inputSchema: 'SOL-MOLECOLA',
    wizardType: 'sol_materials',
    confirmationReason: SOL_MOLECULE_REASON,
  },
  {
    id: 'chem-vqe-iqm',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Simulazione Molecolare con VQE su Hardware Reale',
    description: 'Simulazione chimica con VQE su hardware IQM a gate superconduttori.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'chem-alphafold',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'AlphaFold',
    description: 'Calcolo tridimensionale da sequenza aminoacidica con modelli profondi.',
    route: 'classical',
  },
  {
    id: 'chem-md',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Dinamica Molecolare',
    description: 'Simulazione traiettorie atomiche su finestre temporali di microsecondi.',
    route: 'classical',
  },
  {
    id: 'chem-genai',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'AI Generativa',
    description: 'Sintesi de novo di composti chimici con proprietà farmacologiche target.',
    route: 'classical',
  },
  {
    id: 'chem-admet',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'ADMET GNN',
    description: 'Valutazione assorbimento, distribuzione, metabolismo ed escrezione di composti.',
    route: 'classical',
  },
  {
    id: 'chem-biocarburanti',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Biocarburanti',
    description: 'Ottimizzazione fotobioreattori e accumulo lipidico tramite modelli predittivi.',
    route: 'classical',
  },
  {
    id: 'chem-vernici',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'Vernici Ecologiche',
    description: 'Predizione viscosità e adesione di resine a base acquosa a basso impatto.',
    route: 'classical',
  },
  {
    id: 'chem-cfd',
    category: 'Chimica, Farmaceutica e Materiali',
    title: 'CFD Idrogeno',
    description: 'Simulazione fluidodinamica per prevenire flashback e controllare emissioni NOx.',
    route: 'classical',
  },

  // ============================================================================
  // 5. PRODUZIONE E MANIFATTURA (4 SOL, 5 classical)
  // ============================================================================
  {
    id: 'man-cutting',
    category: 'Produzione e Manifattura',
    title: 'Cutting Stock',
    description: 'Riduzione scarti lineari e 2D su lotti di produzione pesante.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'man-linea',
    category: 'Produzione e Manifattura',
    title: 'Bilanciamento Linea',
    description: 'Distribuzione carichi operatore e tempi ciclo stazioni.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'man-manutenzione',
    category: 'Produzione e Manifattura',
    title: 'Manutenzione Impianti',
    description: 'Sincronizzazione fermo macchine per ridurre impatto sui deliverable.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'man-robot',
    category: 'Produzione e Manifattura',
    title: 'Configurazione Robot Saldatura',
    description: 'Assegnazione percorsi utensile e sequenze di giunzione su scocche metalliche.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'man-cnc',
    category: 'Produzione e Manifattura',
    title: 'Job-Shop CNC',
    description: 'Sequenziamento lavorazioni per minimizzare il makespan complessivo.',
    route: 'classical',
  },
  {
    id: 'man-cnn',
    category: 'Produzione e Manifattura',
    title: 'Controllo Qualità CNN',
    description: 'Scansione ad alta velocità di difetti superficiali e crepe microscopiche.',
    route: 'classical',
  },
  {
    id: 'man-fft',
    category: 'Produzione e Manifattura',
    title: 'FFT Cuscinetti',
    description: 'Prevenzione grippaggi e usura su mandrini di fresatura.',
    route: 'classical',
  },
  {
    id: 'man-stampaggio',
    category: 'Produzione e Manifattura',
    title: 'Stampaggio Iniezione',
    description: 'Regolazione pressione, temperatura e tempo di raffreddamento.',
    route: 'classical',
  },
  {
    id: 'man-audio',
    category: 'Produzione e Manifattura',
    title: 'Analisi Audio CNN',
    description: 'Identificazione disallineamenti meccanici dal rumore operativo della pressa.',
    route: 'classical',
  },

  // ============================================================================
  // 6. SICUREZZA, TELECOMUNICAZIONI E RETI (4 SOL, 3 NOX, 6 classical)
  // ============================================================================
  {
    id: 'sec-routing-5g',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Routing 5G/6G',
    description: 'Instradamento dinamico pacchetti a minima latenza e jitter.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'sec-frequenze',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Pianificazione Frequenze',
    description: 'Assegnazione bande senza sovrapposizione e interferenze co-canale.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'sec-slicing',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Network Slicing',
    description: 'Ripartizione garantita di banda e latenza per servizi mission-critical 5G/6G.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'sec-colorazione-grafi',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Colorazione di Grafi per Assegnazione Frequenze',
    description: 'Metodo ibrido Branch-and-Price per colorazione di grafi su hardware Pasqal.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'sec-qkd',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'QKD Distribuzione Chiavi',
    description: 'Protocollo di sicurezza avanzata con verifica polarizzazione fotonica.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'sec-ddos-q',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Rilevamento DDoS',
    description: 'Riconoscimento anomalie distribuite prima del collasso di banda.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'sec-qaoa',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Ottimizzazione Combinatoria con QAOA',
    description: 'QAOA per problemi di ottimizzazione combinatoria su gate universale.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'sec-malware',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Malware Bytecode',
    description: 'Isolamento binari sospetti e sandboxing dinamico automatizzato.',
    route: 'classical',
  },
  {
    id: 'sec-siem',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'SIEM',
    description: 'Aggregazione flussi syslog paralleli e correlazione eventi di sicurezza.',
    route: 'classical',
  },
  {
    id: 'sec-pqc',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'PQC',
    description: 'Implementazione algoritmi lattice-based resistenti alle future minacce.',
    route: 'classical',
  },
  {
    id: 'sec-facciale',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Riconoscimento Facciale',
    description: "Verifica dell'identità in tempo reale con estrazione feature biometriche.",
    route: 'classical',
  },
  {
    id: 'sec-ransomware',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'Ransomware',
    description: 'Monitoraggio attività di crittografia file anomala e blocco rapido host.',
    route: 'classical',
  },
  {
    id: 'sec-botnet',
    category: 'Sicurezza, Telecomunicazioni e Reti',
    title: 'DDoS Botnet',
    description: 'Filtraggio traffico sintetico malevolo mediante analisi spettrale dei flussi.',
    route: 'classical',
  },

  // ============================================================================
  // 7. SANITÀ E GENOMICA (7 SOL, 1 NOX, 10 classical)
  // ============================================================================
  {
    id: 'san-igrt',
    category: 'Sanità e Genomica',
    title: 'Radioterapia IGRT',
    description: 'Conformazione fascio ionizzante a tutela dei tessuti sani adiacenti.',
    route: 'classical',
  },
  {
    id: 'san-folding',
    category: 'Sanità e Genomica',
    title: 'Protein Folding',
    description: 'Identificazione stati intermedi correlati a patologie complesse.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-gwas',
    category: 'Sanità e Genomica',
    title: 'Diagnostica GWAS',
    description: 'Correlazione mutazioni poligeniche su dataset genomici complessi.',
    route: 'classical',
  },
  {
    id: 'san-sale',
    category: 'Sanità e Genomica',
    title: 'Turni Sale Operatorie',
    description: 'Allocazione spazi operatori con urgenze e disponibilità anestesisti.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-farmacogenomica',
    category: 'Sanità e Genomica',
    title: 'Farmacogenomica',
    description: 'Personalizzazione del dosaggio farmacologico in base al profilo genetico.',
    route: 'classical',
  },
    {
    id: 'san-grover',
    category: 'Sanità e Genomica',
    title: 'Drug Screening (QAOA Grover-inspired)',
    description: 'Ricerca mirata su database molecolari con QAOA Grover-inspired per amplificare legami ad alta affinità.',
    route: 'NOX',
    inputSchema: 'NOX-QISKIT',
    wizardType: 'nox_circuit',
    confirmationReason: NOX_QISKIT_REASON,
  },
  {
    id: 'san-biomarcatori',
    category: 'Sanità e Genomica',
    title: 'Biomarcatori',
    description: 'Screening di mutazioni rare e proteine malformate in campioni biologici.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-microbioma',
    category: 'Sanità e Genomica',
    title: 'Microbioma',
    description: 'Simulazione delle reti simbiotiche tra ceppi batterici e citochine infiammatorie.',
    route: 'classical',
  },
  {
    id: 'san-scaffold',
    category: 'Sanità e Genomica',
    title: 'Scaffold 3D',
    description: 'Ottimizzazione della porosità e resistenza meccanica per la crescita cellulare.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-hla',
    category: 'Sanità e Genomica',
    title: 'Trapianto HLA',
    description: 'Massimizzazione della compatibilità antigenica complessa donatore-ricevente.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-ventilazione',
    category: 'Sanità e Genomica',
    title: 'Ventilazione Meccanica',
    description: 'Regolazione volumetrica e pressoria dinamica per prevenire barotraumi polmonari.',
    route: 'classical',
  },
  {
    id: 'san-mrsa',
    category: 'Sanità e Genomica',
    title: 'Antibiotici MRSA',
    description: 'Progettazione peptidica specifica per penetrare le membrane batteriche resistenti.',
    route: 'classical',
  },
  {
    id: 'san-triage',
    category: 'Sanità e Genomica',
    title: 'Triage PS',
    description: 'Prioritizzazione dinamica dei codici di gravità e gestione barelle.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-scrna',
    category: 'Sanità e Genomica',
    title: 'scRNA-seq',
    description: 'Clustering ad altissima dimensionalità delle popolazioni cellulari.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: SOL_GRAPH_REASON,
  },
  {
    id: 'san-sir',
    category: 'Sanità e Genomica',
    title: 'Modello SIR',
    description: 'Modellazione stocastica avanzata della trasmissione virale su popolazioni.',
    route: 'classical',
  },
  {
    id: 'san-rmn-cnn',
    category: 'Sanità e Genomica',
    title: 'Imaging RMN CNN',
    description: 'Segmentazione automatica lesioni polmonari e mammarie ad alta risoluzione.',
    route: 'classical',
  },
  {
    id: 'san-nlp-cartelle',
    category: 'Sanità e Genomica',
    title: 'NLP/LLM Cartelle Cliniche',
    description: 'Normalizzazione cartelle non strutturate secondo codifica ICD-10.',
    route: 'classical',
  },
  {
    id: 'san-agents',
    category: 'Sanità e Genomica',
    title: 'Simulazione Agents',
    description: 'Simulazione a base di agenti per la diffusione pandemica su larga scala.',
    route: 'classical',
  },
];

// ==============================================================================
// VALIDAZIONE E PARSING GUIDATO DEI CAMPI STEP 1 (INPUT DIRETTO)
// ==============================================================================

const STRICT_NUMBER_REGEX = /^-?\d+(?:\.\d+)?$/;
const STRICT_INT_REGEX = /^-?\d+$/;

function parseNumberToken(raw: string): number | null {
  const clean = raw.trim();
  if (!STRICT_NUMBER_REGEX.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseIntToken(raw: string): number | null {
  const clean = raw.trim();
  if (!STRICT_INT_REGEX.test(clean)) return null;
  const parsed = Number(clean);
  return Number.isInteger(parsed) ? parsed : null;
}

function splitEntriesByNewlineOrSemicolon(raw: string): string[] {
  return raw
    .split(/[\n;]+/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function splitFlatTokens(raw: string): string[] {
  return raw
    .split(/[\s,;]+/)
    .map((tok) => tok.trim())
    .filter((tok) => tok.length > 0);
}

export function validateSolGraphInput(
  input: SolGraphInputState
): ValidationResult<ValidatedSolGraphData> {
  if (!Number.isInteger(input.numNodes) || input.numNodes < 2) {
    return {
      ok: false,
      error: 'Inserisci un numero intero di nodi valido (minimo 2 nodi).',
    };
  }

  if (!Number.isFinite(input.rydbergRadiusUm) || input.rydbergRadiusUm <= 0) {
    return {
      ok: false,
      error: 'Il raggio di blocco Rydberg deve essere un numero positivo in µm (es. 6.5).',
    };
  }

  const edgeTokens = input.edgesText
    .split(/[\n,;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (edgeTokens.length === 0) {
    return {
      ok: false,
      error: 'Inserisci almeno un arco valido nel formato "i-j" (es. "0-1, 1-2").',
    };
  }

  const edges: Array<[number, number]> = [];
  for (const token of edgeTokens) {
    const match = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (!match) {
      return {
        ok: false,
        error: `Arco non valido "${token}". Usa il formato "i-j" con indici interi (es. "0-1").`,
      };
    }
    const u = Number(match[1]);
    const v = Number(match[2]);
    if (u < 0 || u >= input.numNodes || v < 0 || v >= input.numNodes) {
      return {
        ok: false,
        error: `Arco "${token}" fuori intervallo: gli indici devono essere compresi tra 0 e ${
          input.numNodes - 1
        }.`,
      };
    }
    if (u === v) {
      return {
        ok: false,
        error: `Arco "${token}" non valido: un nodo non può collegarsi a se stesso.`,
      };
    }
    edges.push([u, v]);
  }

  // Pesi archi (opzionale -> default 1.0 per arco)
  const weightsTrimmed = input.weightsText.trim();
  let weights: number[] = [];
  if (!weightsTrimmed) {
    weights = edges.map(() => 1.0);
  } else {
    const wTokens = splitFlatTokens(weightsTrimmed);
    for (const tok of wTokens) {
      const parsed = parseNumberToken(tok);
      if (parsed === null) {
        return {
          ok: false,
          error: `Peso non valido "${tok}". Inserisci numeri con punto decimale separati da virgola (es. "1.0, 2.5").`,
        };
      }
      weights.push(parsed);
    }
    if (weights.length !== edges.length) {
      return {
        ok: false,
        error: `Numero di pesi (${weights.length}) diverso dal numero di archi (${edges.length}). Lascia vuoto per usare 1.0 per ogni arco.`,
      };
    }
  }

  // Coordinate atomi (opzionale -> generazione circolare con raggio rydbergRadiusUm)
  const coordsTrimmed = input.coordsText.trim();
  const radius = Number(input.rydbergRadiusUm.toFixed(2));
  let coordsUm: Array<[number, number]> = [];

  if (!coordsTrimmed) {
    for (let i = 0; i < input.numNodes; i++) {
      const angle = (2 * Math.PI * i) / input.numNodes;
      coordsUm.push([
        Number((radius * Math.cos(angle)).toFixed(2)),
        Number((radius * Math.sin(angle)).toFixed(2)),
      ]);
    }
  } else {
    const entries = splitEntriesByNewlineOrSemicolon(coordsTrimmed);
    if (entries.length !== input.numNodes) {
      return {
        ok: false,
        error: `Hai inserito ${entries.length} coordinate, ma il numero di nodi è ${input.numNodes}. Lascia il campo vuoto per generarle automaticamente.`,
      };
    }
    for (let i = 0; i < entries.length; i++) {
      const cleaned = entries[i].replace(/^\d+\s*:\s*/, '');
      const parts = cleaned.split(',').map((p) => p.trim());
      if (parts.length !== 2) {
        return {
          ok: false,
          error: `Coordinata "${entries[i]}" non valida. Usa due numeri separati da virgola, es. "${i}: 6.5, 0.0".`,
        };
      }
      const x = parseNumberToken(parts[0]);
      const y = parseNumberToken(parts[1]);
      if (x === null || y === null) {
        return {
          ok: false,
          error: `Valore numerico non valido nella coordinata "${entries[i]}". Usa il punto decimale.`,
        };
      }
      coordsUm.push([x, y]);
    }
  }

  const hardwareLimitWarning =
    input.numNodes > 256
      ? `Attenzione: ${input.numNodes} nodi superano il limite massimo di 256 atomi/nodi per SOL. Puoi modificare manualmente il numero di nodi; nel codice generato il registro verrà limitato a 256 atomi/nodi.`
      : undefined;

  return {
    ok: true,
    data: {
      schema: 'SOL-GRAFO',
      numNodes: input.numNodes,
      edges,
      weights,
      coordsUm,
      rydbergRadiusUm: radius,
      summaryText: `${input.numNodes} nodi, ${edges.length} archi validi, raggio ${radius} µm`,
      hardwareLimitWarning,
    },
  };
}

export function validateSolMoleculeInput(
  input: SolMoleculeInputState
): ValidationResult<ValidatedSolMoleculeData> {
  if (!Number.isInteger(input.numAtoms) || input.numAtoms < 2) {
    return {
      ok: false,
      error: 'Inserisci un numero intero di atomi valido (minimo 2 atomi).',
    };
  }

  const coordEntries = splitEntriesByNewlineOrSemicolon(input.coordsText);
  if (coordEntries.length !== input.numAtoms) {
    return {
      ok: false,
      error: `Numero di righe di coordinate (${coordEntries.length}) diverso dal numero di atomi (${input.numAtoms}). Inserisci una riga per atomo con tre coordinate separate da virgola.`,
    };
  }

  const coordsAngstrom: Array<[number, number, number]> = [];
  for (let i = 0; i < coordEntries.length; i++) {
    const cleaned = coordEntries[i].replace(/^\d+\s*:\s*/, '');
    const parts = cleaned.split(',').map((p) => p.trim());
    if (parts.length !== 3) {
      return {
        ok: false,
        error: `Riga "${coordEntries[i]}" non valida: servono tre numeri separati da virgola (es. "${i}: 0.0, 0.0, 0.0").`,
      };
    }
    const x = parseNumberToken(parts[0]);
    const y = parseNumberToken(parts[1]);
    const z = parseNumberToken(parts[2]);
    if (x === null || y === null || z === null) {
      return {
        ok: false,
        error: `Coordinata non valida nella riga "${coordEntries[i]}". Usa numeri con il punto decimale.`,
      };
    }
    coordsAngstrom.push([x, y, z]);
  }

  const atomicTokens = splitFlatTokens(input.atomicNumbersText);
  if (atomicTokens.length !== input.numAtoms) {
    return {
      ok: false,
      error: `Inserisci esattamente ${input.numAtoms} numeri atomici interi (attualmente rilevati: ${atomicTokens.length}).`,
    };
  }

  const atomicNumbers: number[] = [];
  for (const tok of atomicTokens) {
    const z = parseIntToken(tok);
    if (z === null || z <= 0) {
      return {
        ok: false,
        error: `Numero atomico "${tok}" non valido: inserisci un intero positivo (es. 1, 6, 8).`,
      };
    }
    atomicNumbers.push(z);
  }

  const coeffTrimmed = input.energyCoeffsText.trim();
  let energyCoeffs: number[] = [];
  if (!coeffTrimmed) {
    energyCoeffs = coordsAngstrom.map(() => 0.0);
  } else {
    const coeffTokens = splitFlatTokens(coeffTrimmed);
    for (const tok of coeffTokens) {
      const val = parseNumberToken(tok);
      if (val === null) {
        return {
          ok: false,
          error: `Coefficiente energetico "${tok}" non valido. Usa numeri con il punto decimale.`,
        };
      }
      energyCoeffs.push(val);
    }
    if (energyCoeffs.length !== input.numAtoms) {
      return {
        ok: false,
        error: `Numero di coefficienti energetici (${energyCoeffs.length}) diverso dal numero di atomi (${input.numAtoms}). Lascia vuoto per impostare 0.0.`,
      };
    }
  }

  const hardwareLimitWarning =
    input.numAtoms > 256
      ? `Attenzione: ${input.numAtoms} atomi superano il limite massimo di 256 atomi/nodi per SOL. Puoi modificare manualmente il numero di atomi; nel codice generato il registro verrà limitato a 256 atomi/nodi.`
      : undefined;

  return {
    ok: true,
    data: {
      schema: 'SOL-MOLECOLA',
      numAtoms: input.numAtoms,
      coordsAngstrom,
      atomicNumbers,
      energyCoeffs,
      summaryText: `${input.numAtoms} atomi, coordinate valide`,
      hardwareLimitWarning,
    },
  };
}

export function validateNoxQiskitInput(
  input: NoxQiskitInputState
): ValidationResult<ValidatedNoxQiskitData> {
  if (!Number.isInteger(input.numQubits) || input.numQubits < 2) {
    return {
      ok: false,
      error: 'Inserisci un numero intero di qubit valido (minimo 2 qubit).',
    };
  }

  const sampleLines = splitEntriesByNewlineOrSemicolon(input.featuresText);
  if (sampleLines.length === 0) {
    return {
      ok: false,
      error: 'Inserisci almeno un campione di feature numeriche (una riga per campione, valori separati da virgola).',
    };
  }

  const featuresMatrix: number[][] = [];
  let expectedCols = -1;

  for (let i = 0; i < sampleLines.length; i++) {
    const parts = sampleLines[i].split(',').map((p) => p.trim());
    if (parts.length === 0 || parts.some((p) => p === '')) {
      return {
        ok: false,
        error: `Campione ${i + 1} ("${sampleLines[i]}") non valido: controlla le virgole tra i valori.`,
      };
    }
    if (expectedCols === -1) {
      expectedCols = parts.length;
    } else if (parts.length !== expectedCols) {
      return {
        ok: false,
        error: `Il campione ${i + 1} contiene ${parts.length} feature invece di ${expectedCols}. Tutte le righe devono avere lo stesso numero di valori.`,
      };
    }

    const row: number[] = [];
    for (const part of parts) {
      const val = parseNumberToken(part);
      if (val === null) {
        return {
          ok: false,
          error: `Valore non numerico "${part}" nel campione ${i + 1}. Usa numeri separati da virgola con punto decimale.`,
        };
      }
      row.push(val);
    }
    featuresMatrix.push(row);
  }

  const targetsTrimmed = input.targetsText.trim();
  let targetWeights: number[] = [];
  if (!targetsTrimmed) {
    targetWeights = featuresMatrix.map(() => 0.0);
  } else {
    const tTokens = splitFlatTokens(targetsTrimmed);
    for (const tok of tTokens) {
      const val = parseNumberToken(tok);
      if (val === null) {
        return {
          ok: false,
          error: `Valore target/peso "${tok}" non valido. Usa numeri con punto decimale.`,
        };
      }
      targetWeights.push(val);
    }
    if (targetWeights.length !== featuresMatrix.length) {
      return {
        ok: false,
        error: `Hai inserito ${targetWeights.length} target/pesi per ${featuresMatrix.length} campioni. Lascia vuoto per impostare 0.0.`,
      };
    }
  }

  const hardwareLimitWarning =
    input.numQubits > 54
      ? `Attenzione: ${input.numQubits} qubit superano il limite hardware massimo di NOX (54 qubit). Puoi modificare manualmente il valore; nel codice generato il circuito verrà limitato a 54 qubit.`
      : undefined;

  return {
    ok: true,
    data: {
      schema: 'NOX-QISKIT',
      numQubits: input.numQubits,
      featuresMatrix,
      targetWeights,
      sampleCount: featuresMatrix.length,
      featureCount: expectedCols,
      summaryText: `${input.numQubits} qubit, ${featuresMatrix.length} campioni, ${expectedCols} feature per campione`,
      hardwareLimitWarning,
    },
  };
}

// ==============================================================================
// GENERAZIONE TEMPLATE TYPESCRIPT: PYTHON + SLURM SEPARATI (SENZA CICLI INTERNI)
// ==============================================================================

function clampInt(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampFloat(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function sanitizePythonString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').trim();
}

export function generateSolBundle(
  scenario: QuantumScenario,
  params: SolWizardParams,
  step1Data: ValidatedSolGraphData | ValidatedSolMoleculeData,
  executionMode: ExecutionMode = 'qpu'
): GeneratedCodeBundle {
  const durationNs = clampInt(params.pulseDurationNs, 100, 20000, 4000);
  const amplitude = clampFloat(params.rabiAmplitude, 0.1, 40.0, 12.57);
  const detStart = clampFloat(params.detuningStart, -50.0, 50.0, -18.85);
  const detEnd = clampFloat(params.detuningEnd, -50.0, 50.0, 12.57);
  const shots = clampInt(params.shots, 50, 50000, 1024);
  const maxIter = clampInt(params.maxIter, 1, 500, 30);

  let numpyDataBlock = '';
  let registerBlock = '';
  let elementCount = 4;

  if (step1Data.schema === 'SOL-MOLECOLA') {
    elementCount = clampInt(step1Data.numAtoms, 2, 256, 4);
    const slicedCoords = step1Data.coordsAngstrom.slice(0, elementCount);
    const slicedAtomic = step1Data.atomicNumbers.slice(0, elementCount);
    const slicedCoeffs = step1Data.energyCoeffs.slice(0, elementCount);
    // Proiezione geometrica nel registro planare XY in micrometri (distanza >= 4.0 um)
    const coordsUm = slicedCoords.map(([x, y], idx) => [
      Number((x * 4.5 + (idx === 0 ? 0 : 0.15)).toFixed(2)),
      Number((y * 4.5).toFixed(2)),
    ]);

    numpyDataBlock = `# Dati inseriti dall'utente nello Step 1 (schema SOL-MOLECOLA)
coords_angstrom = np.array(${JSON.stringify(slicedCoords)}, dtype=float)
atomic_numbers = np.array(${JSON.stringify(slicedAtomic)}, dtype=int)
energy_coeffs = np.array(${JSON.stringify(slicedCoeffs)}, dtype=float)
coords_um = np.array(${JSON.stringify(coordsUm)}, dtype=float)`;

    registerBlock = `# 1. Costruzione del Register su SOL (${elementCount} atomi)
qubit_positions = {f"atom_{idx}": (float(pt[0]), float(pt[1])) for idx, pt in enumerate(coords_um)}
reg = Register(qubit_positions)`;
  } else {
    elementCount = clampInt(step1Data.numNodes, 2, 256, 5);
    const slicedCoords = step1Data.coordsUm.slice(0, elementCount);
    const filteredEdges = step1Data.edges.filter(([u, v]) => u < elementCount && v < elementCount);
    const filteredWeights = step1Data.weights.slice(0, filteredEdges.length);

    numpyDataBlock = `# Dati inseriti dall'utente nello Step 1 (schema SOL-GRAFO)
edges = np.array(${JSON.stringify(filteredEdges)}, dtype=int)
weights = np.array(${JSON.stringify(filteredWeights)}, dtype=float)
coords_um = np.array(${JSON.stringify(slicedCoords)}, dtype=float)
rydberg_blockade_radius_um = ${step1Data.rydbergRadiusUm.toFixed(2)}`;

    registerBlock = `# 1. Costruzione del Register su SOL (${elementCount} nodi, raggio=${step1Data.rydbergRadiusUm.toFixed(2)} um)
qubit_positions = {f"q_{idx}": (float(pt[0]), float(pt[1])) for idx, pt in enumerate(coords_um)}
reg = Register(qubit_positions)`;
  }

  const ampWaveformCode =
    params.waveform === 'Blackman'
      ? `amp_wf = BlackmanWaveform(duration_ns, omega_max)`
      : `amp_wf = RampWaveform(duration_ns, 0.0, omega_max)`;

  const isEmulator = executionMode === 'emulator';

  const pythonFilename = isEmulator ? 'sol_sequence_emulator.py' : 'sol_sequence.py';
  const slurmFilename = isEmulator ? 'job_sol_emulator.sh' : 'job_sol.sh';

  const pythonCode = isEmulator
    ? `# ==============================================================================
# CODICE PER EMULATORE HPC (Leonardo) — SOL / Pasqal (QutipEmulator)
# Scenario: ${scenario.title}
# Template generato lato client per ambiente CINECA (Pulser + QutipEmulator)
# Esecuzione su emulatore QutipEmulator su Leonardo. Nessuna QPU allocata.
# ==============================================================================

import numpy as np
from pulser import Pulse, Register, Sequence
from pulser.devices import DigitalAnalogDevice
from pulser.waveforms import BlackmanWaveform, RampWaveform
from pulser_simulation import QutipEmulator

${numpyDataBlock}

${registerBlock}

# 2. Configurazione della Sequence di impulsi su dispositivo Pasqal
seq = Sequence(reg, DigitalAnalogDevice)
seq.declare_channel("rydberg_global", "rydberg_global")

duration_ns = ${durationNs}
omega_max = ${amplitude.toFixed(2)}      # Ampiezza massima Rabi (rad/us)
detuning_start = ${detStart.toFixed(2)}  # Detuning iniziale (rad/us)
detuning_end = ${detEnd.toFixed(2)}      # Detuning finale (rad/us)
shots = ${shots}

${ampWaveformCode}
det_wf = RampWaveform(duration_ns, detuning_start, detuning_end)
pulse = Pulse(amp_wf, det_wf, 0.0)
seq.add(pulse, "rydberg_global")

# 3. Dichiarazione della misura finale
seq.measure("ground-rydberg")

# 4. Esecuzione su emulatore QutipEmulator su Leonardo (senza QRMI / senza allocazione QPU)
# seq.validate_sequence(seq, mimic_qpu=True)
simul = QutipEmulator.from_sequence(seq)
results = simul.run()
counts = results.sample_final_state(N_samples=shots)
print(f"Emulazione QutipEmulator completata ({len(reg.qubits)} atomi/nodi, {shots} shots). Conteggi: {counts}")
`
    : `# ==============================================================================
# CODICE PER SOL (Pasqal 140 qubit, atomi neutri)
# Scenario: ${scenario.title}
# Template generato lato client per ambiente CINECA (Pulser + QRMI)
# L'accesso alla QPU è gestito dallo script Slurm tramite QRMI, questo script non necessita di gestione manuale della sessione.
# ==============================================================================

import numpy as np
from pulser import Pulse, Register, Sequence
from pulser.devices import DigitalAnalogDevice
from pulser.waveforms import BlackmanWaveform, RampWaveform

${numpyDataBlock}

${registerBlock}

# 2. Configurazione della Sequence di impulsi su dispositivo Pasqal
seq = Sequence(reg, DigitalAnalogDevice)
seq.declare_channel("rydberg_global", "rydberg_global")

duration_ns = ${durationNs}
omega_max = ${amplitude.toFixed(2)}      # Ampiezza massima Rabi (rad/us)
detuning_start = ${detStart.toFixed(2)}  # Detuning iniziale (rad/us)
detuning_end = ${detEnd.toFixed(2)}      # Detuning finale (rad/us)
shots = ${shots}

${ampWaveformCode}
det_wf = RampWaveform(duration_ns, detuning_start, detuning_end)
pulse = Pulse(amp_wf, det_wf, 0.0)
seq.add(pulse, "rydberg_global")

# 3. Dichiarazione della misura finale
seq.measure("ground-rydberg")

# 4. Validazione opzionale sull'emulatore e serializzazione per l'esecuzione tramite QRMI / Slurm
# Decommenta la riga seguente sull'emulatore per validare la sequenza prima dell'invio alla QPU:
# seq.validate_sequence(seq, mimic_qpu=True)
serialized_sequence = seq.to_abstract_repr()
print(f"Sequenza Pulser preparata per SOL ({len(reg.qubits)} atomi/nodi, {shots} shots).")
`;

  const slurmScript = isEmulator
    ? `#!/bin/bash
#SBATCH --job-name=cineca_sol_emu_${scenario.id.replace(/[^a-zA-Z0-9]/g, '_')}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --time=00:30:00
#SBATCH --output=sol_emulator_%j.out
#SBATCH --error=sol_emulator_%j.err

# Caricamento ambiente CINECA / modulo Pulser (solo emulatore HPC, nessuna QPU allocata)
module purge
module load pulser

export HYBRID_MAX_ITER=${maxIter}

echo "Avvio emulazione HPC SOL con QutipEmulator (${elementCount} atomi/nodi, max_iter=$HYBRID_MAX_ITER)"
python3 ${pythonFilename}
`
    : `#!/bin/bash
#SBATCH --job-name=cineca_sol_${scenario.id.replace(/[^a-zA-Z0-9]/g, '_')}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_SOL>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:20:00
#SBATCH --resources=PASQAL_LOCAL:1
#SBATCH --output=sol_qrmi_%j.out
#SBATCH --error=sol_qrmi_%j.err

# Caricamento ambiente CINECA / modulo Pulser
module purge
module load pulser

# Parametro ciclo ibrido passato al flusso Slurm + QRMI di Leonardo
export HYBRID_MAX_ITER=${maxIter}

echo "Avvio job SOL (${elementCount} atomi/nodi, max_iter=$HYBRID_MAX_ITER)"
python3 ${pythonFilename}
`;

  return {
    machine: 'SOL',
    machineBanner: isEmulator
      ? 'CODICE PER EMULATORE HPC (Leonardo)'
      : 'CODICE PER SOL (Pasqal 140 qubit, atomi neutri)',
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage: isEmulator
      ? "Questo codice gira sull'emulatore, non sulla QPU. Utile per testare circuiti più grandi o fare debug prima dell'invio reale."
      : "Il codice è un template di partenza: verifica i parametri fisici sull'emulatore prima dell'invio. L'invio effettivo richiede credenziali CINECA e passa dallo scheduler Slurm di Leonardo.",
  };
}

export function generateNoxBundle(
  scenario: QuantumScenario,
  params: NoxWizardParams,
  step1Data: ValidatedNoxQiskitData,
  executionMode: ExecutionMode = 'qpu'
): GeneratedCodeBundle {
  const numQubits = clampInt(step1Data.numQubits, 2, 54, 3);
  const shots = clampInt(params.shots, 1, 100000, 1024);
  const optLevel = clampInt(params.optimizationLevel, 0, 3, 2);
  const maxIter = clampInt(params.maxIter, 1, 500, 30);
  const backendClean = sanitizePythonString(params.backendName || '');
  const backendExpr = backendClean ? `"${backendClean}"` : '"qiskit_aer_simulator"';

  let circuitBlock = '';
  if (params.circuitType === 'bell_state') {
    circuitBlock = `# Costruzione circuito Bell State su ${numQubits} qubit
qc = QuantumCircuit(${numQubits}, ${numQubits})
qc.h(0)
qc.cx(0, 1)
qc.ry(float(features[0, 0]), 0)
qc.measure(range(${numQubits}), range(${numQubits}))`;
  } else if (params.circuitType === 'qft') {
    circuitBlock = `# Costruzione blocco di fase / trasformata con i dati inseriti (${numQubits} qubit)
qc = QuantumCircuit(${numQubits}, ${numQubits})
qc.h(range(${numQubits}))
qc.p(float(targets[0]), 0)
if ${numQubits} > 1:
    qc.cp(float(features[0, 0]), 0, 1)
qc.h(range(${numQubits}))
qc.measure(range(${numQubits}), range(${numQubits}))`;
  } else if (params.circuitType === 'custom_qasm') {
    const qasmText = (params.customQasm || DEFAULT_CUSTOM_QASM).replace(/"""/g, '\\"\\"\\"').trim();
    circuitBlock = `# Caricamento circuito OpenQASM personalizzato
qasm_source = """
${qasmText}
"""
qc = QuantumCircuit.from_qasm_str(qasm_source)
if qc.num_clbits == 0:
    qc.measure_all()`;
  } else {
    circuitBlock = `# Circuito parametrico iniziale per ${scenario.title} popolato con le feature inserite nello Step 1
qc = QuantumCircuit(${numQubits}, ${numQubits})
sample_0 = features[0]
for q_idx in range(${numQubits}):
    qc.ry(float(sample_0[q_idx % len(sample_0)]), q_idx)
for q_idx in range(${numQubits} - 1):
    qc.cx(q_idx, q_idx + 1)
qc.rz(float(targets[0]), 0)
qc.measure(range(${numQubits}), range(${numQubits}))`;
  }

  const isEmulator = executionMode === 'emulator';
  const pythonFilename = isEmulator ? 'nox_circuit_emulator.py' : 'nox_circuit.py';
  const slurmFilename = isEmulator ? 'job_nox_emulator.sh' : 'job_nox.sh';

  const pythonCode = isEmulator
    ? `# ==============================================================================
# CODICE PER EMULATORE HPC (Leonardo) — NOX / Qiskit (AerSimulator)
# Scenario: ${scenario.title}
# Template generato lato client per ambiente CINECA (Qiskit + AerSimulator)
# Esecuzione su emulatore AerSimulator su Leonardo. Nessuna QPU allocata.
# ==============================================================================

import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator

# Dati inseriti dall'utente nello Step 1 (schema NOX-QISKIT)
features = np.array(${JSON.stringify(step1Data.featuresMatrix)}, dtype=float)
targets = np.array(${JSON.stringify(step1Data.targetWeights)}, dtype=float)

# 1. Costruzione del circuito quantistico (${numQubits} qubit)
${circuitBlock}

# 2. Configurazione emulatore HPC AerSimulator su Leonardo (nessuna QPU allocata)
backend = AerSimulator()

# 3. Transpilazione su AerSimulator (optimization_level=${optLevel})
qc_transpiled = transpile(qc, backend=backend, optimization_level=${optLevel})

# 4. Esecuzione su emulatore AerSimulator
shots = ${shots}
job = backend.run(qc_transpiled, shots=shots)
counts = job.result().get_counts()
print(f"Circuito eseguito su emulatore AerSimulator ({shots} shots). Conteggi: {counts}")
`
    : `# ==============================================================================
# CODICE PER NOX (IQM 54 qubit, superconduttore)
# Scenario: ${scenario.title}
# Template generato lato client per ambiente CINECA (Qiskit)
# L'accesso al backend IQM è gestito dallo script Slurm tramite le credenziali configurate nell'ambiente CINECA.
# Questo script non necessita di gestione manuale della sessione.
# ==============================================================================

import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator

# Dati inseriti dall'utente nello Step 1 (schema NOX-QISKIT)
features = np.array(${JSON.stringify(step1Data.featuresMatrix)}, dtype=float)
targets = np.array(${JSON.stringify(step1Data.targetWeights)}, dtype=float)

# 1. Costruzione del circuito quantistico (${numQubits} qubit)
${circuitBlock}

# 2. Configurazione simulatore locale (su Leonardo il backend IQM è gestito via Slurm)
backend_name = ${backendExpr}
backend = AerSimulator()

# 3. Transpilazione sulle porte native (optimization_level=${optLevel})
qc_transpiled = transpile(qc, backend=backend, optimization_level=${optLevel})

# 4. Verifica preliminare ed esecuzione singola (senza cicli di ottimizzazione interni)
# Verifica il circuito con AerSimulator prima dell'invio al backend IQM
# precheck_counts = AerSimulator().run(qc_transpiled, shots=min(${shots}, 256)).result().get_counts()
shots = ${shots}
job = backend.run(qc_transpiled, shots=shots)
counts = job.result().get_counts()
print(f"Circuito eseguito su {backend_name} ({shots} shots). Conteggi: {counts}")
`;

  const slurmScript = isEmulator
    ? `#!/bin/bash
#SBATCH --job-name=cineca_nox_emu_${scenario.id.replace(/[^a-zA-Z0-9]/g, '_')}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --time=00:25:00
#SBATCH --output=nox_emulator_%j.out
#SBATCH --error=nox_emulator_%j.err

# Caricamento ambiente CINECA / modulo Qiskit (solo emulatore HPC, nessuna QPU allocata)
module purge
module load qiskit

export HYBRID_MAX_ITER=${maxIter}

echo "Avvio emulazione HPC NOX con AerSimulator (${numQubits} qubit, max_iter=$HYBRID_MAX_ITER)"
python3 ${pythonFilename}
`
    : `#!/bin/bash
#SBATCH --job-name=cineca_nox_${scenario.id.replace(/[^a-zA-Z0-9]/g, '_')}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_NOX>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:15:00
#SBATCH --output=nox_job_%j.out
#SBATCH --error=nox_job_%j.err

# Caricamento ambiente CINECA / modulo Qiskit
module purge
module load qiskit

# Parametro ciclo ibrido passato al flusso Slurm di Leonardo
export HYBRID_MAX_ITER=${maxIter}

echo "Avvio job NOX (${numQubits} qubit, max_iter=$HYBRID_MAX_ITER)"
python3 ${pythonFilename}
`;

  return {
    machine: 'NOX',
    machineBanner: isEmulator
      ? 'CODICE PER EMULATORE HPC (Leonardo)'
      : 'CODICE PER NOX (IQM 54 qubit, superconduttore)',
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage: isEmulator
      ? "Questo codice gira sull'emulatore, non sulla QPU. Utile per testare circuiti più grandi o fare debug prima dell'invio reale."
      : "Il codice è un template di partenza: verifica i parametri fisici sull'emulatore prima dell'invio. L'invio effettivo richiede credenziali CINECA e passa dallo scheduler Slurm di Leonardo.",
  };
}

// ==============================================================================
// AGGIUNTA 8: DIAGNOSTICA ERRORI CINECA QUANTUM (PATTERN MATCHING CLIENT-SIDE)
// ==============================================================================

export type ErrorDiagnosisCategory = 'SOL' | 'NOX' | 'COMMON' | 'UNKNOWN';

export interface ErrorDiagnosisResult {
  matched: boolean;
  category: ErrorDiagnosisCategory;
  matchedPatternLabel: string;
  title: string;
  explanation: string;
}

export function diagnoseCinecaError(
  rawErrorText: string,
  machineContext?: MachineTarget
): ErrorDiagnosisResult {
  const normalized = rawErrorText.trim().toLowerCase();

  if (!normalized) {
    return {
      matched: false,
      category: 'UNKNOWN',
      matchedPatternLabel: 'Nessun testo inserito',
      title: 'Inserisci un messaggio di errore',
      explanation:
        'Errore non riconosciuto automaticamente. Incolla il messaggio completo nel supporto CINECA o consulta la documentazione di Pulser/Qiskit. Se vuoi, puoi anche descrivere cosa stavi facendo e ti aiuteremo a capire.',
    };
  }

  const hasSolHint =
    normalized.includes('pulser') ||
    normalized.includes('pasqal') ||
    normalized.includes('rydberg') ||
    normalized.includes('qutip');
  const hasNoxHint =
    normalized.includes('qiskit') ||
    normalized.includes('iqm') ||
    normalized.includes('aersimulator') ||
    normalized.includes('circuitjob');

  // Pattern specifici NOX (IQM/Qiskit)
  if (
    normalized.includes('circuitjob.data.errors') ||
    normalized.includes('job errors')
  ) {
    return {
      matched: true,
      category: 'NOX',
      matchedPatternLabel: 'CircuitJob.data.errors / job errors',
      title: 'Errore esecuzione circuito su backend IQM (NOX)',
      explanation:
        'Il backend IQM ha rifiutato il circuito. Controlla il messaggio dettagliato in CircuitJob.data.errors: spesso indica che il circuito richiede troppo tempo rispetto al tempo di coerenza (T2) dei qubit. Riduci la profondità del circuito o aumenta optimization_level.',
    };
  }

  if (
    normalized.includes('transpile') ||
    normalized.includes('coupling map') ||
    normalized.includes('couplingmap')
  ) {
    return {
      matched: true,
      category: 'NOX',
      matchedPatternLabel: 'transpile / coupling map',
      title: 'Errore di transpilazione (NOX)',
      explanation:
        'Errore di transpilazione. Verifica che il numero di qubit sia ≤ 54 e che il circuito sia compatibile con la topologia del backend IQM.',
    };
  }

  if (normalized.includes('iqm_tokens_file')) {
    return {
      matched: true,
      category: 'NOX',
      matchedPatternLabel: 'IQM_TOKENS_FILE',
      title: 'Autenticazione IQM mancante o non valida (NOX)',
      explanation:
        "Problema di autenticazione IQM. Verifica che la variabile d'ambiente IQM_TOKENS_FILE sia impostata e che il file dei token sia valido.",
    };
  }

  // Pattern specifici SOL (Pasqal/Pulser)
  if (
    normalized.includes('validate_sequence') ||
    normalized.includes('sequence validation')
  ) {
    return {
      matched: true,
      category: 'SOL',
      matchedPatternLabel: 'validate_sequence / sequence validation',
      title: 'Validazione sequenza Pulser fallita (SOL)',
      explanation:
        "La sequenza non ha superato la validazione. Verifica che le coordinate degli atomi siano entro i limiti del dispositivo, che il raggio di blocco Rydberg sia coerente con le distanze, e che la durata dell'impulso non superi i limiti. Prova a eseguire seq.validate_sequence(seq, mimic_qpu=True) sull'emulatore.",
    };
  }

  if (normalized.includes('register') || normalized.includes('coordinates')) {
    return {
      matched: true,
      category: 'SOL',
      matchedPatternLabel: 'register / coordinates',
      title: 'Errore registro atomico o coordinate (SOL)',
      explanation:
        'Errore nella costruzione del registro atomico. Verifica che le coordinate siano in micrometri e che il numero di atomi corrisponda al numero di coordinate fornite.',
    };
  }

  // Pattern condivisi con declinazione SOL / NOX (authentication & timeout)
  if (
    normalized.includes('authentication') ||
    normalized.includes('token') ||
    normalized.includes('credentials')
  ) {
    if (hasNoxHint || (!hasSolHint && machineContext === 'NOX')) {
      return {
        matched: true,
        category: 'NOX',
        matchedPatternLabel: 'authentication / IQM_TOKENS_FILE',
        title: 'Problema di autenticazione IQM (NOX)',
        explanation:
          "Problema di autenticazione IQM. Verifica che la variabile d'ambiente IQM_TOKENS_FILE sia impostata e che il file dei token sia valido.",
      };
    }
    return {
      matched: true,
      category: 'SOL',
      matchedPatternLabel: 'authentication / token / credentials',
      title: 'Problema di autenticazione CINECA / QPU',
      explanation:
        hasSolHint || machineContext === 'SOL'
          ? "Problema di autenticazione. Verifica che le credenziali Pasqal/CINECA siano configurate correttamente nell'ambiente e che il token non sia scaduto."
          : "Problema di autenticazione. Verifica che le credenziali Pasqal/CINECA siano configurate correttamente nell'ambiente e che il token non sia scaduto (per NOX verifica inoltre che IQM_TOKENS_FILE sia impostata e valida).",
    };
  }

  if (normalized.includes('time limit')) {
    return {
      matched: true,
      category: 'SOL',
      matchedPatternLabel: 'time limit',
      title: 'Superamento tempo massimo job (SOL)',
      explanation:
        "Il job ha superato il tempo massimo. Riduci la durata dell'impulso o il numero di shots, oppure suddividi il problema in parti più piccole.",
    };
  }

  if (normalized.includes('timeout')) {
    if (hasNoxHint || (!hasSolHint && machineContext === 'NOX')) {
      return {
        matched: true,
        category: 'NOX',
        matchedPatternLabel: 'timeout',
        title: 'Superamento tempo massimo job (NOX)',
        explanation:
          'Il job ha superato il tempo massimo. Riduci il numero di shots o semplifica il circuito.',
      };
    }
    return {
      matched: true,
      category: 'SOL',
      matchedPatternLabel: 'timeout',
      title: 'Superamento tempo massimo job',
      explanation:
        hasSolHint || machineContext === 'SOL'
          ? "Il job ha superato il tempo massimo. Riduci la durata dell'impulso o il numero di shots, oppure suddividi il problema in parti più piccole."
          : "Il job ha superato il tempo massimo. Riduci la durata dell'impulso o il numero di shots (per SOL), oppure riduci gli shots e semplifica il circuito (per NOX).",
    };
  }

  // Pattern comuni Memoria / Moduli / Slurm (priorità a OOM e ModuleNotFound rispetto a slurm generico)
  if (normalized.includes('memory') || normalized.includes('oom')) {
    return {
      matched: true,
      category: 'COMMON',
      matchedPatternLabel: 'memory / OOM',
      title: 'Errore di memoria insufficiente (OOM)',
      explanation:
        'Errore di memoria. Riduci la dimensione del problema (numero di atomi/qubit) o aumenta la memoria richiesta nello script Slurm.',
    };
  }

  if (
    normalized.includes('module not found') ||
    normalized.includes('modulenotfounderror') ||
    normalized.includes('import error') ||
    normalized.includes('importerror')
  ) {
    return {
      matched: true,
      category: 'COMMON',
      matchedPatternLabel: 'module not found / import error',
      title: 'Modulo Python non trovato su Leonardo',
      explanation:
        "Modulo Python mancante. Verifica di aver caricato i moduli corretti (pulser per SOL, qiskit per NOX) nell'ambiente Leonardo.",
    };
  }

  if (
    normalized.includes('sbatch') ||
    normalized.includes('slurm') ||
    normalized.includes('queue')
  ) {
    return {
      matched: true,
      category: 'COMMON',
      matchedPatternLabel: 'sbatch / slurm / queue',
      title: 'Errore sottomissione o coda Slurm',
      explanation:
        "Errore nell'invio del job Slurm. Verifica che lo script .sh abbia le direttive #SBATCH corrette, che l'account sia valido e che la QPU richiesta sia disponibile.",
    };
  }

  return {
    matched: false,
    category: 'UNKNOWN',
    matchedPatternLabel: 'Nessun pattern noto rilevato',
    title: 'Errore non riconosciuto automaticamente',
    explanation:
      'Errore non riconosciuto automaticamente. Incolla il messaggio completo nel supporto CINECA o consulta la documentazione di Pulser/Qiskit. Se vuoi, puoi anche descrivere cosa stavi facendo e ti aiuteremo a capire.',
  };
}

export { generateSolBundleQuboPortfolio } from './quantumSolvers/quboPortfolio';
export { generateSolBundleQuboRouting } from './quantumSolvers/quboRouting';
export { generateSolBundleQuboMis } from './quantumSolvers/quboMis';
// A3 QUBO Packing — BLOCCO 5
export { generateSolBundleQuboPacking } from './quantumSolvers/quboPacking';
// A4 QUBO Scheduling — BLOCCO 6
export { generateSolBundleQuboScheduling } from './quantumSolvers/quboScheduling';
// A5 QUBO Graph Coloring — BLOCCO 7
export { generateSolBundleQuboColoring } from './quantumSolvers/quboColoring';
// A7 QUBO Energy — BLOCCO 8
export { generateSolBundleQuboEnergy } from './quantumSolvers/quboEnergy';
// A8 QUBO Generic Business — BLOCCO 9
export { generateSolBundleQuboBusiness } from './quantumSolvers/quboBusiness';

export { generateSolBundleQuboVqe } from './quantumSolvers/quboVqe';
// C1 QAOA NOX — BLOCCO 11
export { generateSolBundleQuboQaoa } from './quantumSolvers/quboQaoa';

export { generateSolBundleNoxVqe } from './quantumSolvers/noxVqe';
// A10 QUBO Clustering — BLOCCO 15
export { generateSolBundleQuboClustering } from './quantumSolvers/quboClustering';
// A8 QUBO Coverage — BLOCCO 20
export { generateSolBundleQuboCoverage } from './quantumSolvers/quboCoverage';
// D1 QUBO Monte Carlo — BLOCCO 21
export { generateSolBundleQuboMontecarlo } from './quantumSolvers/quboMontecarlo';
// Discovery QML — BLOCCO QML-1
export { generateDiscoveryBundleQmlKernel } from './discoverySolvers/qmlKernel';
// Discovery QUBO — BLOCCO QUBO-1
export { generateDiscoveryBundleQuboGeneric } from './discoverySolvers/quboGeneric';
// Discovery funnel — BLOCCO FUNNEL-1
export { generateDiscoveryBundleFunnelGeneric } from './discoverySolvers/funnelGeneric';
// Discovery simulazione — BLOCCO SIM-1
export { generateDiscoveryBundleSimulazioneGeneric } from './discoverySolvers/simulazioneGeneric';
// Discovery ML — BLOCCO ML-1
export { generateDiscoveryBundleMlGeneric } from './discoverySolvers/mlGeneric';
// Discovery MILP — BLOCCO MILP-1
export { generateDiscoveryBundleMilpGeneric } from './discoverySolvers/milpGeneric';
// Discovery VQE — BLOCCO VQE-1
export { generateDiscoveryBundleVqeGeneric } from './discoverySolvers/vqeGeneric';
// Discovery DFT — BLOCCO DFT-1
export { generateDiscoveryBundleDftGeneric } from './discoverySolvers/dftGeneric';
// Discovery MD — BLOCCO MD-1
export { generateDiscoveryBundleMdGeneric } from './discoverySolvers/mdGeneric';
// Discovery DP — BLOCCO DP-1
export { generateDiscoveryBundleDpGeneric } from './discoverySolvers/dpGeneric';
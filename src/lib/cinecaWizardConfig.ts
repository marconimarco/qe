import type {
  CategoryName,
  InputSchemaType,
  NoxQiskitInputState,
  NoxWizardParams,
  QuantumScenario,
  SolGraphInputState,
  SolMoleculeInputState,
  SolWizardParams,
} from './cinecaQuantumGenerator';
import { DEFAULT_CUSTOM_QASM } from './cinecaQuantumGenerator';

export type WizardPresetId = 'debug-veloce' | 'test-realistico' | 'produzione';

export interface WizardPresetMeta {
  id: WizardPresetId;
  label: 'Debug veloce' | 'Test realistico' | 'Produzione';
  subtitle: string;
}

export const WIZARD_PRESETS: readonly WizardPresetMeta[] = [
  {
    id: 'debug-veloce',
    label: 'Debug veloce',
    subtitle: 'Scala ridotta per verificare sintassi e flusso in pochi secondi.',
  },
  {
    id: 'test-realistico',
    label: 'Test realistico',
    subtitle: 'Parametri bilanciati per valutare convergenza e qualità.',
  },
  {
    id: 'produzione',
    label: 'Produzione',
    subtitle: 'Statistica elevata e cicli completi per risultati affidabili.',
  },
];

export interface CategoryCardMeta {
  name: CategoryName;
  slug: string;
  icon: string;
  microDescription: string;
}

export const CATEGORY_CARDS: readonly CategoryCardMeta[] = [
  {
    name: 'Finanza e Mercati',
    slug: 'finanza-e-mercati',
    icon: '💼',
    microDescription: 'Ottimizzazione portafogli, pricing derivati, rischio e frodi.',
  },
  {
    name: 'Logistica e Supply Chain',
    slug: 'logistica-e-supply-chain',
    icon: '🚚',
    microDescription: 'Routing, scheduling, magazzino e pianificazione risorse.',
  },
  {
    name: 'Energia e Utilities',
    slug: 'energia-e-utilities',
    icon: '⚡',
    microDescription: 'Rete elettrica, ricarica EV, batterie e fonti rinnovabili.',
  },
  {
    name: 'Chimica, Farmaceutica e Materiali',
    slug: 'chimica-farmaceutica-e-materiali',
    icon: '🧪',
    microDescription: 'Molecole, catalizzatori, farmaci e nuovi materiali.',
  },
  {
    name: 'Produzione e Manifattura',
    slug: 'produzione-e-manifattura',
    icon: '⚙️',
    microDescription: 'Taglio materiali, linee produttive, manutenzione impianti.',
  },
  {
    name: 'Sicurezza, Telecomunicazioni e Reti',
    slug: 'sicurezza-telecomunicazioni-e-reti',
    icon: '🛡️',
    microDescription: 'Routing, frequenze, crittografia e cyber-difesa.',
  },
  {
    name: 'Sanità e Genomica',
    slug: 'sanita-e-genomica',
    icon: '🧬',
    microDescription: 'Diagnostica, farmacogenomica, imaging e gestione ospedaliera.',
  },
];

export interface ClassicalWizardParams {
  problemSize: number;
  cpuCores: number;
  maxIter: number;
}

export const DEFAULT_CLASSICAL_PARAMS: ClassicalWizardParams = {
  problemSize: 10000,
  cpuCores: 8,
  maxIter: 100,
};

export interface NumericParamGuideSpec {
  key: string;
  label: string;
  shortHelper: string;
  recommendedRange: string;
  meaning: string;
  scenarioExamplePrefix: string;
  beforeExample: string;
  afterExample: string;
  outOfRangeReason: string;
  docUrl: string;
}

const PULSER_DOC = 'https://pulser.readthedocs.io/';
const QISKIT_DOC = 'https://docs.quantum.ibm.com/';
const CINECA_HPC_DOC = 'https://www.hpc.cineca.it/';

export const PARAM_GUIDE_SPECS: Record<string, NumericParamGuideSpec> = {
  numNodes: {
    key: 'numNodes',
    label: 'Numero di nodi',
    shortHelper: 'Nodi del grafo da mappare su atomi (consigliato 4–20; max 256).',
    recommendedRange: '4 – 20 nodi (limite hardware SOL: max 256)',
    meaning:
      'Numero di variabili binarie o elementi del grafo rappresentati da singoli atomi neutri nel registro Pulser.',
    scenarioExamplePrefix:
      'Ad esempio, 6 nodi modellano 6 asset/entità con archi di incompatibilità o correlazione.',
    beforeExample: 'numNodes = 500 (supera il registro massimo della QPU SOL da 256 atomi).',
    afterExample: 'numNodes = 8 (eseguibile sia su emulatore HPC CPU Leonardo sia su QPU reale SOL).',
    outOfRangeReason:
      'sotto 2 nodi non esiste un grafo di interazione e oltre 256 atomi si supera la capacità fisica del registro SOL.',
    docUrl: PULSER_DOC,
  },
  rydbergRadiusUm: {
    key: 'rydbergRadiusUm',
    label: 'Raggio di blocco Rydberg (µm)',
    shortHelper: 'Distanza in µm entro cui due atomi interagiscono (consigliato 5.0–10.0).',
    recommendedRange: '5.0 – 10.0 µm (intervallo accettato 1.0 – 30.0 µm)',
    meaning:
      'Soglia spaziale in micrometri entro la quale due atomi eccitati si bloccano a vicenda, codificando i vincoli del grafo.',
    scenarioExamplePrefix:
      'Con raggio 6.5 µm, nodi disposti a distanza ≤ 6.5 µm risultano accoppiati nel modello.',
    beforeExample: 'rydbergRadiusUm = 1.5 µm (atomi troppo lontani: nessun vincolo attivo nel grafo).',
    afterExample: 'rydbergRadiusUm = 6.5 µm (interazioni coerenti con gli archi definiti).',
    outOfRangeReason:
      'valori sotto 1 µm o sopra 30 µm non rispecchiano le distanze fisiche realistiche delle trappole ottiche Pasqal.',
    docUrl: PULSER_DOC,
  },
  numAtoms: {
    key: 'numAtoms',
    label: 'Numero di atomi',
    shortHelper: 'Atomi del sistema molecolare/materiale (consigliato 2–16; max 256).',
    recommendedRange: '2 – 16 atomi per emulazione rapida (max 256 su QPU reale SOL)',
    meaning:
      'Numero di atomi o siti reticolari inclusi nella simulazione a molti corpi del sistema chimico o materiale.',
    scenarioExamplePrefix:
      'Con 4 atomi puoi modellare un piccolo cluster o frammento molecolare in pochi secondi.',
    beforeExample: 'numAtoms = 300 (eccede il limite massimo di 256 atomi su SOL).',
    afterExample: 'numAtoms = 6 (struttura valida per test su emulatore HPC CPU e QPU reale SOL).',
    outOfRangeReason:
      'servono almeno 2 atomi per modellare un legame e al massimo 256 atomi sul registro SOL.',
    docUrl: PULSER_DOC,
  },
  numQubits: {
    key: 'numQubits',
    label: 'Numero di qubit',
    shortHelper: 'Qubit del circuito Qiskit (consigliato 3–12; limite NOX 54).',
    recommendedRange: '3 – 12 qubit per test/emulazione (limite hardware NOX: 54 qubit)',
    meaning:
      'Larghezza del registro quantistico sul processore superconduttore IQM (NOX) o sul simulatore AerSimulator.',
    scenarioExamplePrefix:
      'Con 4–8 qubit codifichi le variabili chiave del circuito senza appesantire la transpilazione.',
    beforeExample: 'numQubits = 80 (supera i 54 qubit fisici del processore NOX IQM).',
    afterExample: 'numQubits = 5 (circuito snello compatibile con topologia e tempi di coerenza).',
    outOfRangeReason:
      'servono almeno 2 qubit per creare entanglement e al massimo 54 qubit per il processore IQM NOX.',
    docUrl: QISKIT_DOC,
  },
  pulseDurationNs: {
    key: 'pulseDurationNs',
    label: 'Durata impulso (ns)',
    shortHelper: 'Durata sequenza laser in nanosecondi (consigliato 1000–8000 ns).',
    recommendedRange: '1000 – 8000 ns (intervallo ammesso 100 – 20000 ns)',
    meaning:
      'Tempo totale in nanosecondi durante il quale l’impulso laser guida l’evoluzione adiabatica del registro atomico.',
    scenarioExamplePrefix:
      'Un impulso intorno a 3000–4000 ns bilancia qualità della soluzione adiabatica e decoerenza.',
    beforeExample: 'pulseDurationNs = 50000 ns (oltre la coerenza: la sequenza viene rifiutata).',
    afterExample: 'pulseDurationNs = 4000 ns (evoluzione adiabatica pulita ed entro i limiti SOL).',
    outOfRangeReason:
      'sotto 100 ns l’impulso è troppo brusco (non adiabatico) e sopra 20000 ns supera i limiti di coerenza del dispositivo.',
    docUrl: PULSER_DOC,
  },
  rabiAmplitude: {
    key: 'rabiAmplitude',
    label: 'Ampiezza massima (rad/µs)',
    shortHelper: 'Intensità massima dell’accoppiamento laser (consigliato 6.0–20.0 rad/µs).',
    recommendedRange: '6.0 – 20.0 rad/µs (intervallo ammesso 0.1 – 40.0 rad/µs)',
    meaning:
      'Frequenza massima di Rabi Ω del canale Rydberg: determina la forza di transizione tra stato fondamentale e stato eccitato.',
    scenarioExamplePrefix:
      'Valori intorno a 12.57 rad/µs (2 MHz) offrono una scala energetica standard per problemi di grafo.',
    beforeExample: 'rabiAmplitude = 80 rad/µs (oltre la potenza ottica consentita dal dispositivo SOL).',
    afterExample: 'rabiAmplitude = 12.57 rad/µs (regime standard stabile e validato).',
    outOfRangeReason:
      'deve rimanere entro 0.1–40.0 rad/µs per rispettare i limiti fisici del laser Rydberg.',
    docUrl: PULSER_DOC,
  },
  detuningStart: {
    key: 'detuningStart',
    label: 'Detuning iniziale (rad/µs)',
    shortHelper: 'Scostamento iniziale di frequenza laser (consigliato -25.0 a -5.0 rad/µs).',
    recommendedRange: '-25.0 – -5.0 rad/µs (intervallo ammesso -50.0 – 50.0 rad/µs)',
    meaning:
      'Detuning Δ(0) all’inizio dell’impulso: un valore negativo prepara facilmente tutti gli atomi nello stato fondamentale |0⟩.',
    scenarioExamplePrefix:
      'Partire da -18.85 rad/µs garantisce una preparazione adiabatica stabile dello stato iniziale.',
    beforeExample: 'detuningStart = +80 rad/µs (fuori scala fisica e contrario all’inizializzazione).',
    afterExample: 'detuningStart = -18.85 rad/µs (stato iniziale ben definito prima della rampa).',
    outOfRangeReason:
      'valori fuori da -50.0 / +50.0 rad/µs eccedono la banda operativa degli modulatori acusto-ottici.',
    docUrl: PULSER_DOC,
  },
  detuningEnd: {
    key: 'detuningEnd',
    label: 'Detuning finale (rad/µs)',
    shortHelper: 'Scostamento finale di frequenza (consigliato 5.0–25.0 rad/µs).',
    recommendedRange: '5.0 – 25.0 rad/µs (intervallo ammesso -50.0 – 50.0 rad/µs)',
    meaning:
      'Detuning Δ(T) a fine sequenza: valori positivi favoriscono la selezione di insiemi indipendenti o stati a bassa energia.',
    scenarioExamplePrefix:
      'Terminare a +12.57 rad/µs premia le configurazioni ammissibili rispetto ai vincoli del grafo.',
    beforeExample: 'detuningEnd = -90 rad/µs (fuori intervallo hardware e sfavorevole al campionamento).',
    afterExample: 'detuningEnd = 12.57 rad/µs (massimizza la probabilità delle soluzioni ottimali).',
    outOfRangeReason:
      'il detuning deve rientrare tra -50.0 e +50.0 rad/µs per rimanere nella finestra hardware.',
    docUrl: PULSER_DOC,
  },
  shots: {
    key: 'shots',
    label: 'Shots',
    shortHelper: 'Ripetizioni di misura della sequenza/circuito (consigliato 500–4096).',
    recommendedRange: '500 – 4096 shots (test rapido: 256; produzione: 2048–8192)',
    meaning:
      'Numero di esecuzioni indipendenti e misure effettuate per stimare la distribuzione di probabilità dei risultati.',
    scenarioExamplePrefix:
      'Con 1024 shots ottieni una distribuzione chiara senza consumare troppe ore di calcolo.',
    beforeExample: 'shots = 10 (campione troppo piccolo: il risultato migliore può perdersi nel rumore).',
    afterExample: 'shots = 2048 (statistica solida per individuare le soluzioni più frequenti).',
    outOfRangeReason:
      'sotto il minimo la statistica è inaffidabile e oltre il massimo la coda sul backend diventa eccessiva.',
    docUrl: PULSER_DOC,
  },
  maxIter: {
    key: 'maxIter',
    label: 'Iterazioni massime ciclo ibrido (max_iter)',
    shortHelper: 'Cicli classici-quantistici Slurm/Leonardo (consigliato 10–100).',
    recommendedRange: '10 – 100 iterazioni (intervallo ammesso 1 – 500)',
    meaning:
      'Numero massimo di passi dell’ottimizzatore classico su Leonardo che aggiorna i parametri del calcolo quantistico.',
    scenarioExamplePrefix:
      'Con 30 iterazioni esplori lo spazio dei parametri mantenendo contenuto il tempo totale di job.',
    beforeExample: 'maxIter = 2000 (sforerebbe il wall-time dello script Slurm su Leonardo).',
    afterExample: 'maxIter = 30 (convergenza efficace entro il limite temporale Slurm).',
    outOfRangeReason:
      'sotto 1 non viene eseguito alcun ciclo e oltre 500 iterazioni il job supera i tempi di coda tipici.',
    docUrl: CINECA_HPC_DOC,
  },
  problemSize: {
    key: 'problemSize',
    label: 'Dimensione campione / dataset',
    shortHelper: 'Numero di record o elementi elaborati su nodi HPC CPU/GPU (100–10000000).',
    recommendedRange: '1.000 – 250.000 elementi per benchmark e produzione standard',
    meaning:
      'Scala numerica dei dati elaborati dall’algoritmo classico parallelo sui nodi CPU/GPU di Leonardo (senza QPU).',
    scenarioExamplePrefix:
      'Con 50.000 record misuri facilmente lo speedup multi-core senza saturare la memoria del nodo.',
    beforeExample: 'problemSize = 5 (troppo piccolo per giustificare l’allocazione di nodi HPC Leonardo).',
    afterExample: 'problemSize = 50000 (carico bilanciato per sfruttare più core CPU su Leonardo).',
    outOfRangeReason:
      'sotto 100 il carico è trascurabile e oltre 10.000.000 richiede partizionamento multi-nodo dedicato.',
    docUrl: CINECA_HPC_DOC,
  },
  cpuCores: {
    key: 'cpuCores',
    label: 'Core CPU su Leonardo',
    shortHelper: 'Thread/core CPU allocati dallo script Slurm (consigliato 4–32).',
    recommendedRange: '4 – 32 core CPU per singolo nodo di calcolo Leonardo (max 128)',
    meaning:
      'Numero di core CPU richiesti tramite #SBATCH --cpus-per-task nello script Slurm su Leonardo (calcolo classico HPC, senza QPU).',
    scenarioExamplePrefix:
      'Con 8–16 core puoi parallelizzare simulazioni Monte Carlo o pipeline ML classiche.',
    beforeExample: 'cpuCores = 1 (esecuzione puramente sequenziale, sotto-utilizza il nodo Leonardo).',
    afterExample: 'cpuCores = 16 (parallelizzazione efficace dentro un singolo socket HPC).',
    outOfRangeReason:
      'deve essere compreso tra 1 e 128 core per rientrare nella configurazione di un nodo standard.',
    docUrl: CINECA_HPC_DOC,
  },
  classicalMaxIter: {
    key: 'classicalMaxIter',
    label: 'Iterazioni / Epoche massime',
    shortHelper: 'Passi massimi dell’algoritmo classico iterativo (consigliato 50–1000).',
    recommendedRange: '50 – 1000 iterazioni/epoche (intervallo ammesso 1 – 10000)',
    meaning:
      'Numero di iterazioni del solver numerico o epoche di addestramento sul nodo HPC classico di Leonardo.',
    scenarioExamplePrefix:
      'Con 200 iterazioni verifichi la convergenza mantenendo tempi di esecuzione prevedibili.',
    beforeExample: 'classicalMaxIter = 50000 (rischia timeout dello script Slurm se non calibrato).',
    afterExample: 'classicalMaxIter = 200 (convergenza stabile entro la finestra di coda).',
    outOfRangeReason:
      'deve essere tra 1 e 10000 per garantire un’esecuzione valida entro il wall-time standard.',
    docUrl: CINECA_HPC_DOC,
  },
};

export interface PresetApplicationResult {
  solGraphInput?: SolGraphInputState;
  solMoleculeInput?: SolMoleculeInputState;
  noxQiskitInput?: NoxQiskitInputState;
  solParams?: SolWizardParams;
  noxParams?: NoxWizardParams;
  classicalParams?: ClassicalWizardParams;
}

export function buildPresetForScenario(
  presetId: WizardPresetId,
  scenario: QuantumScenario
): PresetApplicationResult {
  if (scenario.route === 'classical') {
    if (presetId === 'debug-veloce') {
      return {
        classicalParams: { problemSize: 1000, cpuCores: 4, maxIter: 20 },
      };
    }
    if (presetId === 'test-realistico') {
      return {
        classicalParams: { problemSize: 25000, cpuCores: 8, maxIter: 100 },
      };
    }
    return {
      classicalParams: { problemSize: 200000, cpuCores: 32, maxIter: 500 },
    };
  }

  const schema: InputSchemaType = scenario.inputSchema ?? 'SOL-GRAFO';

  if (scenario.route === 'NOX' || schema === 'NOX-QISKIT') {
    if (presetId === 'debug-veloce') {
      return {
        noxQiskitInput: {
          numQubits: 3,
          featuresText: '0.1, 0.2, 0.3, 0.4\n0.5, 0.6, 0.7, 0.8',
          targetsText: '',
        },
        noxParams: {
          circuitType: 'parametric_ansatz',
          customQasm: DEFAULT_CUSTOM_QASM,
          shots: 256,
          optimizationLevel: 1,
          backendName: '',
          maxIter: 10,
        },
      };
    }
    if (presetId === 'test-realistico') {
      return {
        noxQiskitInput: {
          numQubits: 5,
          featuresText: '0.15, 0.35, 0.55, 0.75\n0.25, 0.45, 0.65, 0.85\n0.3, 0.5, 0.7, 0.9',
          targetsText: '0.4, 0.7, 0.9',
        },
        noxParams: {
          circuitType: 'parametric_ansatz',
          customQasm: DEFAULT_CUSTOM_QASM,
          shots: 1024,
          optimizationLevel: 2,
          backendName: '',
          maxIter: 30,
        },
      };
    }
    return {
      noxQiskitInput: {
        numQubits: 8,
        featuresText:
          '0.12, 0.28, 0.44, 0.61\n0.22, 0.38, 0.54, 0.71\n0.32, 0.48, 0.64, 0.81\n0.42, 0.58, 0.74, 0.91',
        targetsText: '0.2, 0.5, 0.8, 1.0',
      },
      noxParams: {
        circuitType: 'parametric_ansatz',
        customQasm: DEFAULT_CUSTOM_QASM,
        shots: 4096,
        optimizationLevel: 3,
        backendName: '',
        maxIter: 80,
      },
    };
  }

  if (schema === 'SOL-MOLECOLA') {
    if (presetId === 'debug-veloce') {
      return {
        solMoleculeInput: {
          numAtoms: 4,
          coordsText: '0: 0.0, 0.0, 0.0\n1: 1.2, 0.0, 0.0\n2: 1.2, 1.2, 0.0\n3: 0.0, 1.2, 0.0',
          atomicNumbersText: '1, 6, 8, 1',
          energyCoeffsText: '',
        },
        solParams: {
          pulseDurationNs: 2000,
          rabiAmplitude: 12.57,
          detuningStart: -15.0,
          detuningEnd: 10.0,
          waveform: 'Ramp',
          shots: 250,
          maxIter: 10,
        },
      };
    }
    if (presetId === 'test-realistico') {
      return {
        solMoleculeInput: {
          numAtoms: 6,
          coordsText:
            '0: 0.0, 0.0, 0.0\n1: 1.4, 0.0, 0.0\n2: 2.1, 1.2, 0.0\n3: 1.4, 2.4, 0.0\n4: 0.0, 2.4, 0.0\n5: -0.7, 1.2, 0.0',
          atomicNumbersText: '6, 6, 6, 6, 6, 6',
          energyCoeffsText: '',
        },
        solParams: {
          pulseDurationNs: 4000,
          rabiAmplitude: 12.57,
          detuningStart: -18.85,
          detuningEnd: 12.57,
          waveform: 'Blackman',
          shots: 1024,
          maxIter: 30,
        },
      };
    }
    return {
      solMoleculeInput: {
        numAtoms: 8,
        coordsText:
          '0: 0.0, 0.0, 0.0\n1: 1.4, 0.0, 0.0\n2: 2.1, 1.2, 0.0\n3: 1.4, 2.4, 0.0\n4: 0.0, 2.4, 0.0\n5: -0.7, 1.2, 0.0\n6: 0.7, 1.2, 1.1\n7: 0.7, 1.2, -1.1',
        atomicNumbersText: '6, 6, 7, 6, 6, 8, 1, 1',
        energyCoeffsText: '',
      },
      solParams: {
        pulseDurationNs: 6000,
        rabiAmplitude: 15.0,
        detuningStart: -22.0,
        detuningEnd: 16.0,
        waveform: 'Blackman',
        shots: 4096,
        maxIter: 80,
      },
    };
  }

  // SOL-GRAFO
  if (presetId === 'debug-veloce') {
    return {
      solGraphInput: {
        numNodes: 4,
        edgesText: '0-1, 1-2, 2-3, 0-3',
        weightsText: '',
        coordsText: '',
        rydbergRadiusUm: 6.5,
      },
      solParams: {
        pulseDurationNs: 2000,
        rabiAmplitude: 12.57,
        detuningStart: -15.0,
        detuningEnd: 10.0,
        waveform: 'Ramp',
        shots: 250,
        maxIter: 10,
      },
    };
  }
  if (presetId === 'test-realistico') {
    return {
      solGraphInput: {
        numNodes: 6,
        edgesText: '0-1, 1-2, 2-3, 3-4, 4-5, 0-5, 1-4',
        weightsText: '',
        coordsText: '',
        rydbergRadiusUm: 6.5,
      },
      solParams: {
        pulseDurationNs: 4000,
        rabiAmplitude: 12.57,
        detuningStart: -18.85,
        detuningEnd: 12.57,
        waveform: 'Blackman',
        shots: 1024,
        maxIter: 30,
      },
    };
  }
  return {
    solGraphInput: {
      numNodes: 10,
      edgesText: '0-1, 1-2, 2-3, 3-4, 4-5, 5-6, 6-7, 7-8, 8-9, 0-9, 0-5, 2-7',
      weightsText: '',
      coordsText: '',
      rydbergRadiusUm: 7.0,
    },
    solParams: {
      pulseDurationNs: 6500,
      rabiAmplitude: 15.0,
      detuningStart: -22.0,
      detuningEnd: 16.0,
      waveform: 'Blackman',
      shots: 4096,
      maxIter: 80,
    },
  };
}

export interface ClassicalCodeBundle {
  pythonFilename: string;
  pythonCode: string;
  slurmFilename: string;
  slurmScript: string;
  warningMessage: string;
}

export function generateClassicalBundle(
  scenario: QuantumScenario,
  params: ClassicalWizardParams
): ClassicalCodeBundle {
  const safeId = scenario.id.replace(/[^a-zA-Z0-9]/g, '_');
  const pythonFilename = `leonardo_classical_${safeId}.py`;
  const slurmFilename = `job_classical_${safeId}.sh`;

  const pythonCode = `# ==============================================================================
# CODICE METODO CLASSICO — HPC Leonardo (CPU/GPU, nessuna QPU allocata)
# Scenario: ${scenario.title} (${scenario.category})
# Descrizione: ${scenario.description}
# ==============================================================================

import os
import time
import numpy as np

PROBLEM_SIZE = ${params.problemSize}
CPU_CORES = int(os.environ.get("SLURM_CPUS_PER_TASK", ${params.cpuCores}))
MAX_ITER = int(os.environ.get("CLASSICAL_MAX_ITER", ${params.maxIter}))

def run_classical_hpc_solver(size: int, max_iter: int, cores: int) -> dict:
    rng = np.random.default_rng(42)
    state = rng.normal(0.0, 1.0, size=min(size, 50000))
    best_objective = float(np.mean(state ** 2))

    for step in range(1, max_iter + 1):
        grad = 0.05 * state / max(1, np.sqrt(cores))
        state = state - grad
        current_obj = float(np.mean(state ** 2))
        if current_obj < best_objective:
            best_objective = current_obj

    return {
        "scenario": "${scenario.title}",
        "problem_size": size,
        "cpu_cores": cores,
        "iterations": max_iter,
        "final_objective": best_objective,
    }

if __name__ == "__main__":
    t0 = time.perf_counter()
    summary = run_classical_hpc_solver(PROBLEM_SIZE, MAX_ITER, CPU_CORES)
    elapsed = time.perf_counter() - t0
    print(f"Completato metodo classico HPC su Leonardo in {elapsed:.3f}s -> {summary}")
`;

  const slurmScript = `#!/bin/bash
#SBATCH --job-name=cineca_cls_${safeId}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=${params.cpuCores}
#SBATCH --time=00:20:00
#SBATCH --output=classical_%j.out
#SBATCH --error=classical_%j.err

# Metodo classico su risorse HPC di Leonardo (nessuna QPU richiesta)
module purge
module load python

export OMP_NUM_THREADS=${params.cpuCores}
export CLASSICAL_MAX_ITER=${params.maxIter}

echo "Avvio calcolo classico HPC per ${scenario.title} (size=${params.problemSize}, core=${params.cpuCores})"
python3 ${pythonFilename}
`;

  return {
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Questo codice esegue un calcolo classico su nodi HPC di Leonardo (CPU/GPU, nessuna QPU allocata). Adatta la funzione solver ai tuoi dati reali prima dell’invio tramite Slurm.',
  };
}

export function buildScenarioExplanation(scenario: QuantumScenario): {
  problem: string;
  parametersContext: string;
  expectedOutput: string;
} {
  if (scenario.route === 'classical') {
    return {
      problem: `Lo scenario "${scenario.title}" rientra in ${scenario.category}: ${scenario.description} Su CINECA Leonardo è risolto in modo ottimale con calcolo classico HPC (CPU/GPU parallele), senza necessità di una QPU reale.`,
      parametersContext:
        'La "Dimensione campione / dataset" regola il volume di calcolo, "Core CPU su Leonardo" imposta il parallelismo Slurm e "Iterazioni / Epoche massime" controlla la convergenza del solver.',
      expectedOutput:
        'Un template Python vettorizzato + uno script Slurm pronto per le partizioni CPU/GPU di Leonardo, che stampa il valore obiettivo finale e il tempo di esecuzione.',
    };
  }

  if (scenario.route === 'NOX') {
    return {
      problem: `Lo scenario "${scenario.title}" (${scenario.category}) viene mappato su porte logiche universali e circuiti variazionali Qiskit eseguiti sulla QPU reale NOX (processore superconduttore IQM a 54 qubit) oppure verificati su emulatore HPC CPU con AerSimulator.`,
      parametersContext:
        'I campi "Numero di qubit" e "Feature numeriche" definiscono l’ampiezza del circuito e i parametri iniziali dei gate; "Shots", "optimization_level" e "max_iter" regolano statistica delle misure, compattazione del circuito e durata del ciclo ibrido.',
      expectedOutput:
        'Uno script Python Qiskit e uno script Slurm dedicato che restituiscono i conteggi (counts) delle stringhe di bit misurate e il relativo riepilogo statistico.',
    };
  }

  if (scenario.inputSchema === 'SOL-MOLECOLA') {
    return {
      problem: `Lo scenario "${scenario.title}" (${scenario.category}) modella interazioni molecolari o a molti corpi su reticoli ad atomi neutri tramite il framework Pulser della QPU reale SOL (Pasqal a 140 qubit) o tramite emulatore HPC CPU QutipEmulator.`,
      parametersContext:
        'Le coordinate 3D in Ångström e i numeri atomici Z rappresentano la geometria del sistema; "Durata impulso", "Ampiezza massima" e "Detuning" controllano l’evoluzione adiabatica laser verso lo stato fondamentale.',
      expectedOutput:
        'Uno script Python Pulser + uno script Slurm QRMI per Leonardo che restituiscono la distribuzione degli stati atomici misurati (bitstring) e il conteggio dei campioni più frequenti.',
    };
  }

  return {
    problem: `Lo scenario "${scenario.title}" (${scenario.category}) trasforma il problema combinatorio in un grafo di interazione risolto tramite blocco di Rydberg ad atomi neutri sulla QPU reale SOL (Pasqal) o testato su emulatore HPC CPU con QutipEmulator.`,
    parametersContext:
      'Il "Numero di nodi", gli "Archi" e il "Raggio di blocco Rydberg (µm)" codificano i vincoli del problema; "Durata impulso", "Detuning iniziale/finale" e "Shots" guidano l’evoluzione adiabatica verso le configurazioni ottimali.',
    expectedOutput:
      'Uno script Python Pulser + uno script Slurm per Leonardo che restituiscono le bitstring misurate con frequenza maggiore (ciascun bit indica la selezione di un nodo del grafo).',
  };
}

export function buildGuideTipsForScenario(scenario: QuantumScenario): string[] {
  if (scenario.route === 'classical') {
    return [
      `1. Parti dal preset "Debug veloce" per verificare lo script Slurm su un sottoinsieme ridotto di "${scenario.title}".`,
      '2. Aumenta gradualmente "Core CPU su Leonardo" (es. 8 → 32) solo se la dimensione del dataset supera 10.000 elementi.',
      '3. Controlla il tempo stimato qui sotto prima di passare al Riepilogo dello Step 4.',
    ];
  }
  if (scenario.route === 'NOX') {
    return [
      `1. Per "${scenario.title}", mantieni il numero di qubit contenuto (3–8) durante i primi test sull’emulatore HPC CPU (AerSimulator).`,
      '2. Usa optimization_level = 2 come punto di partenza; passa a 3 se la QPU reale NOX segnala errori di profondità/coerenza.',
      '3. Inizia con 256–1024 shots e sali a 4096 solo per la run finale di produzione.',
    ];
  }
  if (scenario.inputSchema === 'SOL-MOLECOLA') {
    return [
      `1. Verifica prima la geometria atomica di "${scenario.title}" nell’anteprima 2D e con il preset "Debug veloce".`,
      '2. Scegli la forma d’onda Blackman per ridurre le oscillazioni indesiderate su impulsi oltre 3000 ns.',
      '3. Testa su emulatore HPC CPU (QutipEmulator) fino a 10–12 atomi prima di richiedere l’esecuzione su QPU reale SOL.',
    ];
  }
  return [
    `1. Per "${scenario.title}", inizia con 4–6 nodi usando "Debug veloce" e verifica gli archi nell’anteprima 2D del registro.`,
    '2. Mantieni il detuning iniziale negativo (es. -18.85 rad/µs) e quello finale positivo (es. +12.57 rad/µs) per guidare la selezione.',
    '3. Imposta shots tra 1024 e 4096 e usa un ciclo max_iter moderato (10–30) prima della produzione.',
  ];
}

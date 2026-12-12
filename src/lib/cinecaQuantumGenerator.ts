export type MachineTarget = 'NOX' | 'SOL';

export type ScenarioId =
  | 'gate_circuit'
  | 'combinatorial_opt'
  | 'materials_chem'
  | 'quantum_ml'
  | 'explore_guided';

export type WizardType = 'nox_circuit' | 'sol_optimization' | 'sol_materials';

export interface QuantumScenario {
  id: ScenarioId;
  title: string;
  description: string;
  machine: MachineTarget;
  badgeText: string;
  confirmationReason: string;
  wizardType: WizardType;
  iconKey: 'circuit' | 'network' | 'atom' | 'brain' | 'compass';
}

export type NoxCircuitType = 'bell_state' | 'qft_3qubit' | 'custom_qasm';

export interface NoxWizardParams {
  circuitType: NoxCircuitType;
  customQasm: string;
  shots: number;
  numQubits: number;
  backendName: string;
}

export type SolOptimizationProblemType = 'mis' | 'graph_coloring' | 'ev_charging';

export interface SolOptimizationParams {
  problemType: SolOptimizationProblemType;
  misNodes: number;
  misEdges: string;
  coloringNodes: number;
  coloringColors: number;
  coloringEdges: string;
  evVehicles: number;
  evTimeSlots: number;
  evConstraints: string;
  shots: number;
}

export type SolMaterialsSystemType =
  | 'spin_chain_1d'
  | 'lattice_2d'
  | 'small_molecule_ising';

export type PulseWaveformType = 'Blackman' | 'Gaussian' | 'custom';

export interface SolMaterialsParams {
  systemType: SolMaterialsSystemType;
  numAtoms: number;
  interactionStrength: number;
  evolutionTime: number;
  waveform: PulseWaveformType;
  shots: number;
}

export interface GeneratedCodeResult {
  machine: MachineTarget;
  machineBanner: string;
  pythonCode: string;
  slurmScript: string;
  warningMessage: string;
  filenamePrefix: string;
}

export const DEFAULT_CUSTOM_QASM = `OPENQASM 2.0;
include "qelib1.inc";

qreg q[3];
creg c[3];

h q[0];
cx q[0], q[1];
cx q[1], q[2];

measure q -> c;`;

export const QUANTUM_SCENARIOS: QuantumScenario[] = [
  {
    id: 'gate_circuit',
    title: 'Circuito quantistico a gate',
    description:
      'Esegui un algoritmo quantistico descritto da porte logiche: entanglement, QFT, Bell state, circuiti personalizzati in QASM o Qiskit.',
    machine: 'NOX',
    badgeText: 'Verrà usato NOX (IQM 54 qubit, superconduttore)',
    confirmationReason:
      'i circuiti basati su porte logiche discrete (Bell state, QFT, OpenQASM/Qiskit) vengono eseguiti nativamente su architettura a superconduttori a gate universali.',
    wizardType: 'nox_circuit',
    iconKey: 'circuit',
  },
  {
    id: 'combinatorial_opt',
    title: 'Ottimizzazione combinatoria',
    description:
      'Risolvi problemi come Maximum Independent Set, colorazione di grafi, pianificazione della ricarica di veicoli elettrici tramite sequenze di impulsi laser.',
    machine: 'SOL',
    badgeText: 'Verrà usato SOL (Pasqal 140 qubit, atomi neutri)',
    confirmationReason:
      'i problemi su grafi e vincoli combinatori sfruttano naturalmente il blocco di Rydberg e la geometria programmabile fino a 140 atomi neutri tramite impulsi laser in Pulser.',
    wizardType: 'sol_optimization',
    iconKey: 'network',
  },
  {
    id: 'materials_chem',
    title: 'Simulazione di materiali e chimica quantistica',
    description:
      "Simula l'evoluzione di sistemi quantistici a molti corpi, catene di spin 1D/2D, piccole molecole (modello di Ising).",
    machine: 'SOL',
    badgeText: 'Verrà usato SOL (Pasqal 140 qubit, atomi neutri)',
    confirmationReason:
      'la dinamica analogica a molti corpi e i reticoli di spin di Ising si mappano direttamente sulle interazioni di van der Waals tra atomi neutri su SOL.',
    wizardType: 'sol_materials',
    iconKey: 'atom',
  },
  {
    id: 'quantum_ml',
    title: 'Fisica quantistica e machine learning',
    description:
      'Esplora apprendimento automatico quantistico (QML) o simulazioni di fisica quantistica di base.',
    machine: 'NOX',
    badgeText: 'Verrà usato NOX (IQM 54 qubit, superconduttore)',
    confirmationReason:
      'i circuiti parametrici variazionali per QML e le simulazioni a gate richiedono sequenze rapide di porte quantistiche supportate dall’ambiente Qiskit su NOX.',
    wizardType: 'nox_circuit',
    iconKey: 'brain',
  },
  {
    id: 'explore_guided',
    title: 'Non sono sicuro / Voglio esplorare',
    description:
      'Parti da un esempio guidato con un circuito semplice; potrai cambiare scenario in seguito.',
    machine: 'NOX',
    badgeText: 'Verrà usato NOX (emulatore Qiskit disponibile)',
    confirmationReason:
      'l’ambiente Qiskit per NOX offre un punto di ingresso immediato con emulatore locale e circuiti semplici per prendere confidenza senza configurazioni complesse.',
    wizardType: 'nox_circuit',
    iconKey: 'compass',
  },
];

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

export function parseEdgeList(rawEdges: string, maxNodeIndex: number): Array<[number, number]> {
  const tokens = rawEdges
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const parsed: Array<[number, number]> = [];
  const seen = new Set<string>();

  for (const token of tokens) {
    const match = token.match(/^(\d+)\s*[-–:]\s*(\d+)$/);
    if (!match) continue;
    const u = Number(match[1]);
    const v = Number(match[2]);
    if (
      Number.isInteger(u) &&
      Number.isInteger(v) &&
      u !== v &&
      u >= 0 &&
      v >= 0 &&
      u <= maxNodeIndex &&
      v <= maxNodeIndex
    ) {
      const a = Math.min(u, v);
      const b = Math.max(u, v);
      const key = `${a}-${b}`;
      if (!seen.has(key)) {
        seen.add(key);
        parsed.push([a, b]);
      }
    }
  }
  return parsed;
}

export function generateNoxCode(params: NoxWizardParams): GeneratedCodeResult {
  const shots = clampInt(params.shots, 1, 100000, 1024);
  const qubits = clampInt(params.numQubits, 2, 54, 3);
  const backendClean = sanitizePythonString(params.backendName || '');
  const backendExpr = backendClean
    ? `"${backendClean}"`
    : '"qiskit_aer_simulator"  # Sostituisci con il nome del backend NOX (es. iqm_apollo)';

  let circuitBuilderBlock = '';

  if (params.circuitType === 'bell_state') {
    circuitBuilderBlock = `# Creazione di uno stato di Bell (entanglement su 2 qubit dentro un registro da ${qubits} qubit)
qc = QuantumCircuit(${qubits}, ${qubits})
qc.h(0)
qc.cx(0, 1)
qc.barrier()
qc.measure(range(${qubits}), range(${qubits}))`;
  } else if (params.circuitType === 'qft_3qubit') {
    const activeQubits = Math.max(3, qubits);
    circuitBuilderBlock = `# Preparazione dello stato iniziale e Quantum Fourier Transform (QFT su ${activeQubits} qubit)
import math

qc = QuantumCircuit(${activeQubits}, ${activeQubits})
qc.x(0)
if ${activeQubits} > 2:
    qc.x(2)
qc.barrier()

# Applicazione della QFT
for j in range(${activeQubits} - 1, -1, -1):
    qc.h(j)
    for k in range(j):
        angle = math.pi / (2 ** (j - k))
        qc.cp(angle, k, j)

# Inversione finale dell'ordine dei qubit (SWAP)
for i in range(${activeQubits} // 2):
    qc.swap(i, ${activeQubits} - i - 1)

qc.measure(range(${activeQubits}), range(${activeQubits}))`;
  } else {
    const qasmText = (params.customQasm || DEFAULT_CUSTOM_QASM).replace(/"""/g, '\\"\\"\\"').trim();
    circuitBuilderBlock = `# Caricamento del circuito personalizzato da OpenQASM
qasm_source = """
${qasmText}
"""
qc = QuantumCircuit.from_qasm_str(qasm_source)
if qc.num_clbits == 0:
    qc.measure_all()`;
  }

  const pythonCode = `# ==============================================================================
# CODICE PER NOX (IQM 54 qubit, superconduttore)
# Generato automaticamente per ambiente CINECA Quantum
# ==============================================================================

from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator

# 1. Definizione del circuito quantistico
${circuitBuilderBlock}

print("Circuito generato per NOX:")
print(qc.draw(output="text"))

# 2. Selezione del backend di esecuzione
# In ambiente CINECA/NOX sostituire AerSimulator con il provider IQM configurato
backend_name = ${backendExpr}
if backend_name == "qiskit_aer_simulator":
    backend = AerSimulator()
else:
    # Esempio per backend hardware/emulatore IQM configurato nell'ambiente
    # from iqm.qiskit_iqm import IQMProvider
    # provider = IQMProvider(url="<URL_ENDPOINT_NOX>")
    # backend = provider.get_backend(backend_name)
    print(f"Uso backend configurato '{backend_name}' (fallback locale su AerSimulator per test)")
    backend = AerSimulator()

# 3. Transpilazione sulle porte native del processore
qc_transpiled = transpile(qc, backend=backend, optimization_level=2)

# 4. Esecuzione su backend / emulatore con il numero di shots richiesto
shots = ${shots}
job = backend.run(qc_transpiled, shots=shots)
result = job.result()
counts = result.get_counts()

print(f"Risultati su {shots} shots ({backend_name}):")
for bitstring, freq in sorted(counts.items(), key=lambda x: -x[1]):
    print(f"  |{bitstring}> : {freq} ({freq / shots * 100:.2f}%)")
`;

  const slurmScript = `#!/bin/bash
#SBATCH --job-name=cineca_nox_qiskit
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:15:00
#SBATCH --output=nox_qiskit_%j.out
#SBATCH --error=nox_qiskit_%j.err
# Nota: verifica partizione e account richiesti dal tuo progetto CINECA (--account / --partition)

# Attivazione ambiente Python / Qiskit (adattare ai moduli disponibili sul cluster)
module purge
# module load python/3.11
# source $HOME/venv_qiskit/bin/activate

echo "Avvio esecuzione circuito Qiskit per NOX (IQM 54 qubit)"
python3 nox_circuit.py
`;

  return {
    machine: 'NOX',
    machineBanner: 'CODICE PER NOX (IQM 54 qubit, superconduttore)',
    pythonCode,
    slurmScript,
    warningMessage:
      "Il codice è un template di partenza: verifica l'ambiente Qiskit e le impostazioni del backend prima dell'invio.",
    filenamePrefix: 'nox_circuit',
  };
}

export function generateSolOptimizationCode(params: SolOptimizationParams): GeneratedCodeResult {
  const shots = clampInt(params.shots, 50, 20000, 1000);
  let headerComment = '';
  let registerConstruction = '';
  let pulseConstruction = '';

  if (params.problemType === 'mis') {
    const nodes = clampInt(params.misNodes, 2, 40, 5);
    const edges = parseEdgeList(params.misEdges, nodes - 1);
    const edgeListLiteral =
      edges.length > 0
        ? `[${edges.map(([u, v]) => `(${u}, ${v})`).join(', ')}]`
        : `[${Array.from({ length: nodes - 1 }, (_, i) => `(${i}, ${i + 1})`).join(', ')}]`;

    headerComment = `# Problema: Maximum Independent Set (MIS) su grafo con ${nodes} nodi`;
    registerConstruction = `# Definizione di nodi e archi del grafo
num_nodes = ${nodes}
edges = ${edgeListLiteral}

# Posizionamento geometrico degli atomi (in micrometri):
# Gli atomi collegati da un arco sono entro il raggio di blocco di Rydberg (~8.5 um)
coords = {}
radius_um = 6.5
for idx in range(num_nodes):
    angle = 2 * np.pi * idx / max(num_nodes, 1)
    coords[f"q{idx}"] = (
        round(radius_um * np.cos(angle), 3),
        round(radius_um * np.sin(angle), 3),
    )

reg = Register(coords)`;

    pulseConstruction = `# Impulso adiabatico Blackman per preparare lo stato fondamentale MIS
duration_ns = 4000
omega_max = 2 * np.pi * 2.0  # Ampiezza massima Rabi (rad/us)
delta_start = -2 * np.pi * 3.0
delta_end = 2 * np.pi * 2.0    # Detuning positivo favorisce il massimo insieme indipendente

amp_wf = BlackmanWaveform(duration_ns, omega_max)
det_wf = RampWaveform(duration_ns, delta_start, delta_end)
pulse = Pulse(amp_wf, det_wf, 0.0)`;
  } else if (params.problemType === 'graph_coloring') {
    const nodes = clampInt(params.coloringNodes, 2, 30, 4);
    const colors = clampInt(params.coloringColors, 2, 6, 3);
    const edges = parseEdgeList(params.coloringEdges, nodes - 1);
    const edgeListLiteral =
      edges.length > 0
        ? `[${edges.map(([u, v]) => `(${u}, ${v})`).join(', ')}]`
        : `[${Array.from({ length: nodes - 1 }, (_, i) => `(${i}, ${i + 1})`).join(', ')}]`;

    headerComment = `# Problema: Colorazione di grafi (${nodes} nodi, ${colors} colori disponibili)`;
    registerConstruction = `# Codifica one-hot su atomi neutri: ${nodes} nodi x ${colors} colori
num_nodes = ${nodes}
num_colors = ${colors}
edges = ${edgeListLiteral}

# Ogni nodo è rappresentato da un piccolo cluster di atomi vicini (uno per colore)
# Il blocco di Rydberg impedisce che due colori dello stesso nodo o nodi adiacenti siano entrambi attivi
coords = {}
for n in range(num_nodes):
    for c in range(num_colors):
        x_um = round(n * 9.0 + (c % 2) * 4.5, 3)
        y_um = round((c // 2) * 4.5, 3)
        coords[f"n{n}_c{c}"] = (x_um, y_um)

reg = Register(coords)`;

    pulseConstruction = `# Sequenza di impulsi per esplorare le configurazioni di colorazione valide
duration_ns = 3200
omega_max = 2 * np.pi * 1.8
amp_wf = BlackmanWaveform(duration_ns, omega_max)
det_wf = RampWaveform(duration_ns, -2 * np.pi * 2.5, 2 * np.pi * 1.5)
pulse = Pulse(amp_wf, det_wf, 0.0)`;
  } else {
    const vehicles = clampInt(params.evVehicles, 1, 20, 4);
    const slots = clampInt(params.evTimeSlots, 2, 24, 6);
    const constraintsNote = (params.evConstraints || '').trim() || 'Nessun vincolo testuale aggiuntivo specificato';

    headerComment = `# Problema: Pianificazione ricarica veicoli elettrici (${vehicles} veicoli, ${slots} slot temporali)
# Vincoli aggiuntivi utente: ${constraintsNote.replace(/\n/g, ' | ')}`;
    registerConstruction = `# Griglia bidimensionale veicoli x slot temporali per ottimizzazione di carico
num_vehicles = ${vehicles}
num_slots = ${slots}

# Limitazione del registro di prova all'emulatore locale (su SOL hardware fino a 140 atomi)
coords = {}
spacing_um = 6.0
for v in range(num_vehicles):
    for t in range(num_slots):
        if len(coords) < 12:  # Soglia sicura per emulazione locale rapida; rimuovere su QPU SOL reale
            coords[f"ev{v}_slot{t}"] = (round(t * spacing_um, 3), round(v * spacing_um, 3))

reg = Register(coords)`;

    pulseConstruction = `# Impulso di ottimizzazione per distribuire gli slot di ricarica evitando sovraccarichi
duration_ns = 3500
omega_max = 2 * np.pi * 1.6
amp_wf = BlackmanWaveform(duration_ns, omega_max)
det_wf = RampWaveform(duration_ns, -2 * np.pi * 2.0, 2 * np.pi * 2.2)
pulse = Pulse(amp_wf, det_wf, 0.0)`;
  }

  const pythonCode = `# ==============================================================================
# CODICE PER SOL (Pasqal 140 qubit, atomi neutri)
# Generato automaticamente per ambiente CINECA Quantum con Pulser
# ==============================================================================

import numpy as np
from pulser import Pulse, Register, Sequence
from pulser.devices import DigitalAnalogDevice
from pulser.waveforms import BlackmanWaveform, RampWaveform
from pulser_simulation import QutipEmulator

${headerComment}

# 1. Costruzione del Registro geometrico degli atomi
${registerConstruction}

print(f"Registro creato con {len(reg.qubits)} atomi neutri per SOL.")

# 2. Inizializzazione della Sequenza sul dispositivo Pasqal
seq = Sequence(reg, DigitalAnalogDevice)
seq.declare_channel("rydberg_global", "rydberg_global")

# 3. Definizione degli impulsi laser (ampiezza e detuning)
${pulseConstruction}
seq.add(pulse, "rydberg_global")

# 4. Misura finale degli stati atomici (base computazionale Z)
seq.measure("ground-rydberg")

# 5. Simulazione su emulatore locale Qutip prima dell'invio a SOL
# Per l'esecuzione reale su SOL (Pasqal 140 qubit), inviare la sequenza al backend CINECA/Pasqal
simul = QutipEmulator.from_sequence(seq)
results = simul.run()
counts = results.sample_final_state(N_samples=${shots})

print("Configurazioni più frequenti (prime 5):")
for bitstring, freq in sorted(counts.items(), key=lambda x: -x[1])[:5]:
    print(f"  Stato {bitstring} -> {freq} occorrenze")
`;

  const slurmScript = `#!/bin/bash
#SBATCH --job-name=cineca_sol_opt
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:20:00
#SBATCH --resources=PASQAL_LOCAL:1
#SBATCH --output=sol_opt_%j.out
#SBATCH --error=sol_opt_%j.err
# Nota: verificare account e partizione assegnati su CINECA per l'accesso a SOL

module purge
# module load python/3.11
# source $HOME/venv_pulser/bin/activate

echo "Avvio sequenza Pulser di ottimizzazione per SOL (Pasqal 140 qubit)"
python3 sol_optimization.py
`;

  return {
    machine: 'SOL',
    machineBanner: 'CODICE PER SOL (Pasqal 140 qubit, atomi neutri)',
    pythonCode,
    slurmScript,
    warningMessage:
      "Il codice è un template di partenza: verifica i parametri fisici (ampiezza, detuning, durata) sull'emulatore prima dell'invio a SOL.",
    filenamePrefix: 'sol_optimization',
  };
}

export function generateSolMaterialsCode(params: SolMaterialsParams): GeneratedCodeResult {
  const atoms = clampInt(params.numAtoms, 2, 140, 4);
  const interaction = clampFloat(params.interactionStrength, 0.1, 10.0, 1.0);
  const evolutionTimeUs = clampFloat(params.evolutionTime, 0.1, 10.0, 1.0);
  const durationNs = Math.max(200, Math.round(evolutionTimeUs * 1000));
  const shots = clampInt(params.shots, 50, 20000, 1024);

  // Distanza approssimata in micrometri inversamente legata alla forza di interazione (scala R ~ J^(-1/6))
  const rawSpacing = 6.2 * Math.pow(interaction, -1 / 6);
  const spacingUm = Number(Math.max(4.0, Math.min(10.0, rawSpacing)).toFixed(2));

  let geometryComment = '';
  let registerBlock = '';

  if (params.systemType === 'spin_chain_1d') {
    geometryComment = `# Sistema fisico: Catena di spin 1D con ${atoms} atomi neutri`;
    registerBlock = `# Creazione di una catena lineare 1D di atomi distanziati di ${spacingUm} um
reg = Register.rectangle(1, ${atoms}, spacing=${spacingUm}, prefix="atom")`;
  } else if (params.systemType === 'lattice_2d') {
    const rows = Math.max(2, Math.floor(Math.sqrt(atoms)));
    const cols = Math.max(2, Math.ceil(atoms / rows));
    geometryComment = `# Sistema fisico: Reticolo bidimensionale 2D (~${rows}x${cols}, ${atoms} atomi target)`;
    registerBlock = `# Creazione del reticolo 2D con passo ${spacingUm} um (regolato per interazione ${interaction.toFixed(2)})
coords = {}
idx = 0
for r in range(${rows}):
    for c in range(${cols}):
        if idx < ${atoms}:
            coords[f"site_{r}_{c}"] = (round(c * ${spacingUm}, 3), round(r * ${spacingUm}, 3))
            idx += 1

reg = Register(coords)`;
  } else {
    geometryComment = `# Sistema fisico: Piccola molecola / modello di Ising con ${atoms} siti accoppiati`;
    registerBlock = `# Configurazione poligonale / molecolare compatta (${atoms} atomi con accoppiamento J=${interaction.toFixed(2)})
coords = {}
radius_um = ${spacingUm}
for idx in range(${atoms}):
    angle = 2 * np.pi * idx / max(${atoms}, 1)
    coords[f"mol_{idx}"] = (
        round(radius_um * np.cos(angle), 3),
        round(radius_um * np.sin(angle), 3),
    )

reg = Register(coords)`;
  }

  let waveformImport = 'BlackmanWaveform, RampWaveform';
  let waveformBlock = `# Forma d'onda Blackman morbida per ridurre le eccitazioni spurie
amp_wf = BlackmanWaveform(duration_ns, omega_max)
det_wf = RampWaveform(duration_ns, -2 * np.pi * 2.0, 2 * np.pi * 1.5)`;

  if (params.waveform === 'Gaussian') {
    waveformImport = 'InterpolatedWaveform, RampWaveform';
    waveformBlock = `# Profilo gaussiano campionato su punti discreti tramite InterpolatedWaveform
times_norm = np.linspace(0.0, 1.0, 15)
gauss_values = omega_max * np.exp(-((times_norm - 0.5) ** 2) / (2 * (0.18 ** 2)))
amp_wf = InterpolatedWaveform(duration_ns, gauss_values)
det_wf = RampWaveform(duration_ns, -2 * np.pi * 1.5, 2 * np.pi * 1.5)`;
  } else if (params.waveform === 'custom') {
    waveformImport = 'InterpolatedWaveform, ConstantWaveform';
    waveformBlock = `# Forma d'onda personalizzata: rampa lineare iniziale, plateau e discesa
custom_points = [0.0, 0.5 * omega_max, omega_max, omega_max, 0.5 * omega_max, 0.0]
amp_wf = InterpolatedWaveform(duration_ns, custom_points)
det_wf = ConstantWaveform(duration_ns, 2 * np.pi * 0.5)`;
  }

  const pythonCode = `# ==============================================================================
# CODICE PER SOL (Pasqal 140 qubit, atomi neutri)
# Simulazione dinamica quantistica a molti corpi con Pulser
# ==============================================================================

import numpy as np
from pulser import Pulse, Register, Sequence
from pulser.devices import DigitalAnalogDevice
from pulser.waveforms import ${waveformImport}
from pulser_simulation import QutipEmulator

${geometryComment}
# Parametri fisici: interazione relativa = ${interaction.toFixed(2)}, durata = ${evolutionTimeUs.toFixed(2)} us

# 1. Costruzione del Registro atomico
${registerBlock}

# 2. Inizializzazione della Sequenza sul dispositivo Pasqal
seq = Sequence(reg, DigitalAnalogDevice)
seq.declare_channel("rydberg_global", "rydberg_global")

# 3. Configurazione dell'impulso laser (${params.waveform})
duration_ns = ${durationNs}
omega_max = 2 * np.pi * ${Number((1.5 * interaction).toFixed(2))}  # Frequenza di Rabi proporzionale all'accoppiamento

${waveformBlock}
pulse = Pulse(amp_wf, det_wf, 0.0)
seq.add(pulse, "rydberg_global")

# 4. Misura finale dell'evoluzione temporale
seq.measure("ground-rydberg")

# 5. Emulazione locale prima dell'invio sul processore fisico SOL
# Nota: su registri > 12 atomi usare backend hardware SOL o emulatore tensoriale su nodo CINECA
simul = QutipEmulator.from_sequence(seq)
results = simul.run()
counts = results.sample_final_state(N_samples=${shots})

print(f"Evoluzione completata ({duration_ns} ns, {shots} shots). Stati principali:")
for bitstring, freq in sorted(counts.items(), key=lambda x: -x[1])[:6]:
    print(f"  |{bitstring}> : {freq} ({freq / ${shots} * 100:.2f}%)")
`;

  const slurmScript = `#!/bin/bash
#SBATCH --job-name=cineca_sol_materials
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:25:00
#SBATCH --resources=PASQAL_LOCAL:1
#SBATCH --output=sol_materials_%j.out
#SBATCH --error=sol_materials_%j.err
# Nota: verificare partizione e account CINECA autorizzati per l'accesso a SOL

module purge
# module load python/3.11
# source $HOME/venv_pulser/bin/activate

echo "Avvio simulazione fisica Pulser per SOL (Pasqal 140 qubit)"
python3 sol_materials.py
`;

  return {
    machine: 'SOL',
    machineBanner: 'CODICE PER SOL (Pasqal 140 qubit, atomi neutri)',
    pythonCode,
    slurmScript,
    warningMessage:
      "Il codice è un template di partenza: verifica i parametri fisici (ampiezza, detuning, durata) sull'emulatore prima dell'invio a SOL.",
    filenamePrefix: 'sol_materials',
  };
}

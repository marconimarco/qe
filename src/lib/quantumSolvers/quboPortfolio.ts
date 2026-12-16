import type {
  ExecutionMode,
  QuantumScenario,
  SolWizardParams,
  ValidatedSolGraphData,
} from '../cinecaQuantumGenerator';

export interface QuboPortfolioBundle {
  machine: 'SOL';
  machineBanner: string;
  pythonFilename: string;
  pythonCode: string;
  slurmFilename: string;
  slurmScript: string;
  warningMessage: string;
}

export function buildQuboMatrix(
  edges: Array<[number, number]>,
  weights: number[],
  numNodes: number
): number[][] {
  const N = Math.max(0, Math.floor(numNodes));
  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0.0));

  for (let i = 0; i < N; i++) {
    Q[i][i] = -1.0;
  }

  for (let k = 0; k < edges.length; k++) {
    const [u, v] = edges[k];
    if (u >= 0 && u < N && v >= 0 && v < N && u !== v) {
      const w = Number.isFinite(weights[k]) ? weights[k] : 1.0;
      Q[u][v] = w;
      Q[v][u] = w;
    }
  }

  return Q;
}

export function quboToIsing(Q: number[][]): {
  J: number[][];
  h: number[];
  offset: number;
} {
  const N = Q.length;
  const J: number[][] = Array.from({ length: N }, () => Array(N).fill(0.0));
  const h: number[] = Array(N).fill(0.0);

  let diagSum = 0.0;
  let totalSum = 0.0;

  for (let i = 0; i < N; i++) {
    let rowOffDiagSum = 0.0;
    for (let j = 0; j < N; j++) {
      const qij = Q[i]?.[j] ?? 0.0;
      totalSum += qij;
      if (i === j) {
        diagSum += qij;
        J[i][j] = 0.0;
      } else {
        rowOffDiagSum += qij;
        J[i][j] = qij / 4.0;
      }
    }
    h[i] = (Q[i]?.[i] ?? 0.0) / 2.0 + rowOffDiagSum / 4.0;
  }

  const offset = diagSum / 2.0 + (totalSum - diagSum) / 8.0;
  return { J, h, offset };
}

function clampInt(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampFloat(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function generateSolBundleQuboPortfolio(
  scenario: QuantumScenario,
  params: SolWizardParams,
  step1Data: ValidatedSolGraphData,
  executionMode: ExecutionMode = 'qpu'
): QuboPortfolioBundle {
  const durationNs = clampInt(params.pulseDurationNs, 100, 20000, 4000);
  const amplitude = clampFloat(params.rabiAmplitude, 0.1, 40.0, 12.57);
  const detStart = clampFloat(params.detuningStart, -50.0, 50.0, -18.85);
  const detEnd = clampFloat(params.detuningEnd, -50.0, 50.0, 12.57);
  const shots = clampInt(params.shots, 50, 50000, 1024);
  const maxIter = clampInt(params.maxIter, 1, 500, 30);

  const elementCount = clampInt(step1Data.numNodes, 2, 256, 5);
  const slicedCoords = step1Data.coordsUm.slice(0, elementCount);
  const filteredEdges = step1Data.edges.filter(
    ([u, v]) => u < elementCount && v < elementCount
  );
  const filteredWeights = step1Data.weights.slice(0, filteredEdges.length);

  const numpyDataBlock = `# Dati inseriti dall'utente nello Step 1 (schema SOL-GRAFO)
N = ${elementCount}
edges = np.array(${JSON.stringify(filteredEdges)}, dtype=int)
weights = np.array(${JSON.stringify(filteredWeights)}, dtype=float)
coords_um = np.array(${JSON.stringify(slicedCoords)}, dtype=float)
rydberg_blockade_radius_um = ${step1Data.rydbergRadiusUm.toFixed(2)}`;

  const quboIsingBlock = `# [A] Costruzione matrice QUBO dai dati del grafo
Q = np.zeros((N, N), dtype=float)
for i in range(N):
    Q[i][i] = -1.0                          # incentivo lineare selezione
for k, (u, v) in enumerate(edges):
    w = weights[k]
    Q[u][v] = w
    Q[v][u] = w                             # penalità co-selezione

# [B] Trasformazione QUBO -> Ising (J, h, offset) per verifica energetica
J = Q / 4.0
np.fill_diagonal(J, 0.0)
h = np.diag(Q) / 2.0 + (Q.sum(axis=1) - np.diag(Q)) / 4.0
offset = np.diag(Q).sum() / 2.0 + (Q.sum() - np.diag(Q).sum()) / 8.0
print(f"Matrice QUBO {N}x{N} costruita (edges={len(edges)}, Ising offset={offset:.4f}).")`;

  const registerBlock = `# 1. Costruzione del Register su SOL (${elementCount} nodi, raggio=${step1Data.rydbergRadiusUm.toFixed(2)} um)
qubit_positions = {f"q_{idx}": (float(pt[0]), float(pt[1])) for idx, pt in enumerate(coords_um)}
reg = Register(qubit_positions)
print(f"Register SOL pronto: {len(reg.qubits)} nodi, raggio blocco Rydberg={rydberg_blockade_radius_um} um")`;

  const ampWaveformCode =
    params.waveform === 'Blackman'
      ? `amp_wf = BlackmanWaveform(duration_ns, omega_max)`
      : `amp_wf = RampWaveform(duration_ns, 0.0, omega_max)`;

  const decodeBlock = `# [D] Decodifica delle bitstring misurate in soluzioni QUBO Portfolio
def qubo_value(x, Q):
    n = len(x)
    total = 0.0
    for i in range(n):
        if x[i]:
            total += Q[i][i]
        for j in range(i + 1, n):
            if x[i] and x[j]:
                total += Q[i][j]
    return total

def decode_qubo_counts(counts, Q, shots):
    solutions = []
    for bitstring, count in counts.items():
        x = [int(b) for b in bitstring]
        solutions.append((qubo_value(x, Q), x, count))
    solutions.sort(key=lambda t: t[0])
    print("Top 5 soluzioni QUBO Portfolio:")
    for val, x, cnt in solutions[:5]:
        selected = [i for i, b in enumerate(x) if b == 1]
        print(f"  QUBO={val:.4f}  selected_nodes={selected}  freq={cnt}/{shots}")
    return solutions`;

  const isEmulator = executionMode === 'emulator';
  const pythonFilename = isEmulator ? 'sol_sequence_emulator.py' : 'sol_sequence.py';
  const slurmFilename = isEmulator ? 'job_sol_emulator.sh' : 'job_sol.sh';

  const pythonCode = isEmulator
    ? `# ==============================================================================
# CODICE PER EMULATORE HPC (Leonardo) — SOL / Pasqal (QutipEmulator)
# Scenario: ${scenario.title} (${scenario.id})
# Obiettivo: ${scenario.description}
# Solver: QUBO Portfolio + Ising + decodifica top-5 (Pilota A1)
# Esecuzione su emulatore QutipEmulator su Leonardo. Nessuna QPU allocata.
# ==============================================================================

import numpy as np
from pulser import Pulse, Register, Sequence
from pulser.devices import DigitalAnalogDevice
from pulser.waveforms import BlackmanWaveform, RampWaveform
from pulser_simulation import QutipEmulator

${numpyDataBlock}

${quboIsingBlock}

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

${decodeBlock}

# 4. Esecuzione su emulatore QutipEmulator su Leonardo (senza QRMI / senza allocazione QPU)
# seq.validate_sequence(seq, mimic_qpu=True)
simul = QutipEmulator.from_sequence(seq)
results = simul.run()
counts = results.sample_final_state(N_samples=shots)
print(f"Emulazione QutipEmulator completata ({len(reg.qubits)} atomi/nodi, {shots} shots).")
decode_qubo_counts(counts, Q, shots)
`
    : `# ==============================================================================
# CODICE PER SOL (Pasqal 140 qubit, atomi neutri)
# Scenario: ${scenario.title} (${scenario.id})
# Obiettivo: ${scenario.description}
# Solver: QUBO Portfolio + Ising + flusso QRMI + decodifica top-5 (Pilota A1)
# Il submit alla QPU avviene tramite QRMI da questo script (o dal file di risultati prodotto dal job QRMI).
# Lo script Slurm gestisce solo coda e ambiente Leonardo.
# ==============================================================================

import numpy as np
from pulser import Pulse, Register, Sequence
from pulser.devices import DigitalAnalogDevice
from pulser.waveforms import BlackmanWaveform, RampWaveform

${numpyDataBlock}

${quboIsingBlock}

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

${decodeBlock}

# 4. Serializzazione per submit QRMI e lettura risultati QRMI (pattern CINECA)
import json
import os
import pathlib

serialized_sequence = seq.to_abstract_repr()
SEQUENCE_FILE = pathlib.Path(os.environ.get("QRMI_SEQUENCE_FILE", "qrmi_sequence.json"))
SEQUENCE_FILE.write_text(serialized_sequence, encoding="utf-8")
print(f"Sequenza Pulser salvata in {SEQUENCE_FILE} per il submit QRMI ({len(reg.qubits)} atomi/nodi, {shots} shots).")

# Il job QRMI (eseguito tramite client/CLI QRMI del tuo progetto CINECA) produce il file JSON dei conteggi.
# Se il tuo progetto CINECA usa un percorso o nome file diverso, imposta QRMI_RESULTS_FILE.
RESULTS_FILE = pathlib.Path(os.environ.get("QRMI_RESULTS_FILE", "qrmi_results.json"))
if not RESULTS_FILE.exists():
    raise FileNotFoundError(
        f"File risultati QRMI non trovato: {RESULTS_FILE}. "
        "Verifica che il submit QRMI della sequenza qrmi_sequence.json sia terminato "
        "e che il file dei risultati sia stato generato (oppure imposta QRMI_RESULTS_FILE). "
        "Vedi documentazione CINECA per il flusso QRMI corretto."
    )

with RESULTS_FILE.open("r", encoding="utf-8") as f:
    raw_results = json.load(f)
counts = (
    raw_results.get("counts", raw_results.get("counter", raw_results))
    if isinstance(raw_results, dict)
    else raw_results
)
if not isinstance(counts, dict) or len(counts) == 0:
    raise ValueError(
        f"Contenuto risultati QRMI non valido o vuoto in {RESULTS_FILE}: atteso un dizionario {{bitstring: count}}."
    )
print(f"Risultati QRMI caricati da {RESULTS_FILE}: {len(counts)} bitstring distinte.")

# --- Decodifica ATTIVA ---
decode_qubo_counts(counts, Q, shots)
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

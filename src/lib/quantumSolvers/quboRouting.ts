import type {
  ExecutionMode,
  QuantumScenario,
  SolWizardParams,
  ValidatedSolGraphData,
} from '../cinecaQuantumGenerator';

export interface QuboRoutingBundle {
  machine: 'SOL';
  machineBanner: string;
  pythonFilename: string;
  pythonCode: string;
  slurmFilename: string;
  slurmScript: string;
  warningMessage: string;
}

export function buildQuboRoutingMatrix(
  edges: Array<[number, number]>,
  weights: number[],
  numNodes: number
): number[][] {
  const N = Math.max(0, Math.floor(numNodes));
  const M = edges.length;
  const Q: number[][] = Array.from({ length: M }, () => Array(M).fill(0.0));
  if (M === 0) return Q;

  let maxW = 1.0;
  for (let k = 0; k < M; k++) {
    const w = Number.isFinite(weights[k]) ? weights[k] : 1.0;
    Q[k][k] = w;
    if (Math.abs(w) > maxW) maxW = Math.abs(w);
  }

  const P = 10.0 * maxW * Math.max(1, N);

  const addOneHot = (S: number[]) => {
    for (const a of S) {
      Q[a][a] += -P;
    }
    for (let i = 0; i < S.length; i++) {
      for (let j = i + 1; j < S.length; j++) {
        const a = S[i];
        const b = S[j];
        Q[a][b] += 2.0 * P;
        Q[b][a] += 2.0 * P;
      }
    }
  };

  // Vincolo 1: start (nodo 0) ha esattamente 1 arco uscente
  const S_out_0: number[] = [];
  for (let k = 0; k < M; k++) {
    if (edges[k][0] === 0) S_out_0.push(k);
  }
  addOneHot(S_out_0);

  // Vincolo 2: end (nodo N - 1) ha esattamente 1 arco entrante
  const S_in_end: number[] = [];
  for (let k = 0; k < M; k++) {
    if (edges[k][1] === N - 1) S_in_end.push(k);
  }
  addOneHot(S_in_end);

  // Vincolo 3: conservazione di flusso sui nodi intermedi 1 .. N - 2
  for (let node = 1; node < N - 1; node++) {
    const S_out: number[] = [];
    const S_in: number[] = [];
    for (let k = 0; k < M; k++) {
      if (edges[k][0] === node) S_out.push(k);
      if (edges[k][1] === node) S_in.push(k);
    }

    for (const a of S_out) Q[a][a] += P;
    for (let i = 0; i < S_out.length; i++) {
      for (let j = i + 1; j < S_out.length; j++) {
        const a = S_out[i];
        const b = S_out[j];
        Q[a][b] += 2.0 * P;
        Q[b][a] += 2.0 * P;
      }
    }

    for (const b of S_in) Q[b][b] += P;
    for (let i = 0; i < S_in.length; i++) {
      for (let j = i + 1; j < S_in.length; j++) {
        const a = S_in[i];
        const b = S_in[j];
        Q[a][b] += 2.0 * P;
        Q[b][a] += 2.0 * P;
      }
    }

    for (const a of S_out) {
      for (const b of S_in) {
        if (a === b) {
          Q[a][a] += -2.0 * P;
        } else {
          Q[a][b] += -2.0 * P;
          Q[b][a] += -2.0 * P;
        }
      }
    }
  }

  return Q;
}

export function quboRoutingToIsing(Q: number[][]): {
  J: number[][];
  h: number[];
  offset: number;
} {
  const M = Q.length;
  const J: number[][] = Array.from({ length: M }, () => Array(M).fill(0.0));
  const h: number[] = Array(M).fill(0.0);

  let diagSum = 0.0;
  let totalSum = 0.0;

  for (let i = 0; i < M; i++) {
    let rowOffDiagSum = 0.0;
    for (let j = 0; j < M; j++) {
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

export function reconstructPath(
  x: number[],
  edges: Array<[number, number]>,
  numNodes: number
): number[] | null {
  if (numNodes < 2) return null;
  const selected: number[] = [];
  for (let k = 0; k < x.length && k < edges.length; k++) {
    if (x[k] === 1) selected.push(k);
  }
  if (selected.length === 0) return null;

  const adj = new Map<number, number>();
  for (const k of selected) {
    const [u, v] = edges[k];
    if (adj.has(u)) return null;
    adj.set(u, v);
  }

  const path: number[] = [0];
  const visited = new Set<number>([0]);
  let current = 0;
  const target = numNodes - 1;

  while (current !== target) {
    const nxt = adj.get(current);
    if (nxt === undefined) return null;
    if (visited.has(nxt)) return null;
    visited.add(nxt);
    path.push(nxt);
    current = nxt;
    if (path.length > numNodes) return null;
  }

  return path;
}

function evalUpperQubo(x: number[], Q: number[][]): number {
  const n = x.length;
  let total = 0.0;
  for (let i = 0; i < n; i++) {
    if (x[i]) total += Q[i][i];
    for (let j = i + 1; j < n; j++) {
      if (x[i] && x[j]) total += Q[i][j];
    }
  }
  return total;
}

export function bruteforceRoutingBest(
  edges: Array<[number, number]>,
  weights: number[],
  numNodes: number
): { value: number; x: number[]; path: number[] | null; cost: number } {
  const M = edges.length;
  const Q = buildQuboRoutingMatrix(edges, weights, numNodes);
  const totalStates = 1 << M;

  let bestValue = Number.POSITIVE_INFINITY;
  let bestX: number[] = Array(M).fill(0);

  for (let mask = 0; mask < totalStates; mask++) {
    const x = Array.from({ length: M }, (_, k) => (mask >> k) & 1);
    const val = evalUpperQubo(x, Q);
    if (val < bestValue) {
      bestValue = val;
      bestX = x;
    }
  }

  let cost = 0.0;
  for (let k = 0; k < M; k++) {
    if (bestX[k] === 1) {
      cost += Number.isFinite(weights[k]) ? weights[k] : 1.0;
    }
  }

  return {
    value: bestValue,
    x: bestX,
    path: reconstructPath(bestX, edges, numNodes),
    cost,
  };
}

function clampInt(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampFloat(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function generateSolBundleQuboRouting(
  scenario: QuantumScenario,
  params: SolWizardParams,
  step1Data: ValidatedSolGraphData,
  executionMode: ExecutionMode = 'qpu'
): QuboRoutingBundle {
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
M = len(edges)
weights = np.array(${JSON.stringify(filteredWeights)}, dtype=float)
coords_um = np.array(${JSON.stringify(slicedCoords)}, dtype=float)
rydberg_blockade_radius_um = ${step1Data.rydbergRadiusUm.toFixed(2)}`;

  const quboIsingBlock = `# [A]-[B] Costruzione matrice QUBO Minimum Path (M x M su variabili arco x_k)
if M == 0:
    raise ValueError("Nessun arco valido definito per il calcolo Minimum Path.")

P = 10.0 * max(float(np.max(np.abs(weights))), 1.0) * N
Q = np.zeros((M, M), dtype=float)
for k in range(M):
    Q[k][k] = weights[k]

def add_one_hot(Q_mat, S, penalty):
    S_list = list(S)
    for a in S_list:
        Q_mat[a][a] += -penalty
    for idx_a, a in enumerate(S_list):
        for b in S_list[idx_a + 1:]:
            Q_mat[a][b] += 2.0 * penalty
            Q_mat[b][a] += 2.0 * penalty

# Vincolo 1: start (nodo 0) ha esattamente 1 arco uscente
S_out_0 = [k for k in range(M) if edges[k][0] == 0]
add_one_hot(Q, S_out_0, P)

# Vincolo 2: end (nodo N - 1) ha esattamente 1 arco entrante
S_in_end = [k for k in range(M) if edges[k][1] == N - 1]
add_one_hot(Q, S_in_end, P)

# Vincolo 3: conservazione di flusso sui nodi intermedi
for node_i in range(1, N - 1):
    S_out = [k for k in range(M) if edges[k][0] == node_i]
    S_in = [k for k in range(M) if edges[k][1] == node_i]
    for a in S_out:
        Q[a][a] += P
    for idx_a, a in enumerate(S_out):
        for b in S_out[idx_a + 1:]:
            Q[a][b] += 2.0 * P
            Q[b][a] += 2.0 * P
    for b in S_in:
        Q[b][b] += P
    for idx_a, a in enumerate(S_in):
        for b in S_in[idx_a + 1:]:
            Q[a][b] += 2.0 * P
            Q[b][a] += 2.0 * P
    for a in S_out:
        for b in S_in:
            if a == b:
                Q[a][a] += -2.0 * P
            else:
                Q[a][b] += -2.0 * P
                Q[b][a] += -2.0 * P

# [C] Trasformazione QUBO -> Ising (J, h, offset)
J = Q / 4.0
np.fill_diagonal(J, 0.0)
h = np.diag(Q) / 2.0 + (Q.sum(axis=1) - np.diag(Q)) / 4.0
offset = np.diag(Q).sum() / 2.0 + (Q.sum() - np.diag(Q).sum()) / 8.0
print(f"Matrice QUBO Routing {M}x{M} costruita (nodi={N}, P={P:.2f}, Ising offset={offset:.4f}).")`;

  const registerBlock = `# [D] Verifica raggiungibilità 0 -> N-1 e Register su M atomi (edge-midpoint)
adj_reach = {}
for u_idx, v_idx in edges:
    adj_reach.setdefault(int(u_idx), []).append(int(v_idx))
queue_reach = [0]
seen_reach = {0}
while queue_reach:
    cur_node = queue_reach.pop(0)
    for nxt_node in adj_reach.get(cur_node, []):
        if nxt_node not in seen_reach:
            seen_reach.add(nxt_node)
            queue_reach.append(nxt_node)
if (N - 1) not in seen_reach:
    raise ValueError(
        f"Grafo disconnesso: nessun percorso raggiungibile da start=0 a end={N - 1} negli archi forniti."
    )

coords_edge_um = np.zeros((M, 2), dtype=float)
for k, (u, v) in enumerate(edges):
    coords_edge_um[k][0] = (coords_um[u][0] + coords_um[v][0]) / 2.0
    coords_edge_um[k][1] = (coords_um[u][1] + coords_um[v][1]) / 2.0

if len(coords_edge_um) > 256:
    raise ValueError(
        f"Troppi archi ({len(coords_edge_um)}) per il registro SOL (max 256 atomi). "
        "Riduci il numero di archi o usa un problema più piccolo."
    )

qubit_positions = {f"x_{k}": (float(pt[0]), float(pt[1])) for k, pt in enumerate(coords_edge_um)}
reg = Register(qubit_positions)
print(f"Register SOL pronto: {len(reg.qubits)} atomi-arco (edge-midpoint), raggio blocco={rydberg_blockade_radius_um} um")`;

  const ampWaveformCode =
    params.waveform === 'Blackman'
      ? `amp_wf = BlackmanWaveform(duration_ns, omega_max)`
      : `amp_wf = RampWaveform(duration_ns, 0.0, omega_max)`;

  const decodeBlock = `# [E] Decodifica delle bitstring misurate e ricostruzione percorso Minimum Path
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

def reconstruct_path(x, edges, N):
    selected = [k for k, b in enumerate(x) if b == 1]
    if not selected:
        return None
    adj = {}
    for k in selected:
        u, v = int(edges[k][0]), int(edges[k][1])
        if u in adj:
            return None
        adj[u] = v
    path = [0]
    visited = {0}
    current = 0
    while current != N - 1:
        if current not in adj:
            return None
        nxt = adj[current]
        if nxt in visited:
            return None
        visited.add(nxt)
        path.append(nxt)
        current = nxt
        if len(path) > N:
            return None
    return path

def decode_routing_counts(counts, Q, edges, N, shots):
    solutions = []
    for bitstring, count in counts.items():
        x = [int(b) for b in bitstring]
        val = qubo_value(x, Q)
        path = reconstruct_path(x, edges, N)
        solutions.append((val, x, count, path))
    solutions.sort(key=lambda t: t[0])
    print("Top 5 soluzioni QUBO Minimum Path:")
    for val, x, cnt, path in solutions[:5]:
        if path is not None:
            path_str = " -> ".join(map(str, path))
            cost = sum(float(weights[k]) for k, b in enumerate(x) if b == 1)
            print(f"  QUBO={val:.4f}  path={path_str}  costo={cost:.4f}  freq={cnt}/{shots}")
        else:
            print(f"  QUBO={val:.4f}  path=PERCORSO NON VALIDO  freq={cnt}/{shots}")
    return solutions`;

  const isEmulator = executionMode === 'emulator';
  const pythonFilename = isEmulator ? 'sol_sequence_emulator.py' : 'sol_sequence.py';
  const slurmFilename = isEmulator ? 'job_sol_emulator.sh' : 'job_sol.sh';

  const pythonCode = isEmulator
    ? `# ==============================================================================
# CODICE PER EMULATORE HPC (Leonardo) — SOL / Pasqal (QutipEmulator)
# Scenario: ${scenario.title} (${scenario.id})
# Obiettivo: ${scenario.description}
# Modello: Minimum Path (cammino minimo semplice 0 -> N-1)
# NOTA: semplificazione del VRPTW completo. Non impone visita di tutti
# i clienti né vincoli di capacità o time window. Per VRPTW completo
# serve una formulazione Hamiltoniana N×N (in sviluppo).
# Solver: QUBO Routing + Ising + Register su M atomi + decodifica percorso (Pilota A2)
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
print(f"Emulazione QutipEmulator completata ({len(reg.qubits)} atomi-arco, {shots} shots).")
decode_routing_counts(counts, Q, edges, N, shots)
`
    : `# ==============================================================================
# CODICE PER SOL (Pasqal 140 qubit, atomi neutri)
# Scenario: ${scenario.title} (${scenario.id})
# Obiettivo: ${scenario.description}
# Modello: Minimum Path (cammino minimo semplice 0 -> N-1)
# NOTA: semplificazione del VRPTW completo. Non impone visita di tutti
# i clienti né vincoli di capacità o time window. Per VRPTW completo
# serve una formulazione Hamiltoniana N×N (in sviluppo).
# Solver: QUBO Routing + Ising + flusso QRMI + decodifica percorso (Pilota A2)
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
print(f"Sequenza Pulser salvata in {SEQUENCE_FILE} per il submit QRMI ({len(reg.qubits)} atomi-arco, {shots} shots).")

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
decode_routing_counts(counts, Q, edges, N, shots)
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

echo "Avvio emulazione HPC SOL con QutipEmulator (${filteredEdges.length} atomi-arco, max_iter=$HYBRID_MAX_ITER)"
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

echo "Avvio job SOL (${filteredEdges.length} atomi-arco, max_iter=$HYBRID_MAX_ITER)"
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

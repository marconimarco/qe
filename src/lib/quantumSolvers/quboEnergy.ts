// src/lib/quantumSolvers/quboEnergy.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * A7 QUBO Energy — Pilota archetipo A7
 *
 * Scenari: ene-opf, ene-turbine, ene-v2g, ene-microgrid
 *
 * Formulazione QUBO (Q upper-triangular, N variabili binarie x_i):
 *   x_i ∈ {0,1}, i∈[0,N-1] unità/sorgenti/turbine/EV/commutatori
 *
 *   Vincolo 1 (hard, P1) — indipendenza su archi:
 *     per ogni arco (u,v): P1 · x_u · x_v
 *       off-diag (u,v): +2P1
 *
 *   Vincolo 2 (hard, P2) — copertura (dominant set):
 *     per ogni nodo i: P2 · (1 − x_i − Σ_{j∈N(i)} x_j)^2
 *       diag x_i:    +P2
 *       diag x_j (j∈N(i)): +P2·deg(j)
 *       off-diag (i,j) con j∈N(i): +2P2
 *       off-diag (j1,j2) entrambi ∈ N(i): +2P2
 *       lineare x_i: −2P2
 *       lineare x_j (j∈N(i)): −2P2
 *       costante: +P2
 *
 *   Obiettivo (soft, P3) — minimizza costo:
 *     + P3 · w_i · x_i  sulla diag x_i
 *
 *   P1 = 10 · N² · max_w   (dominante)
 *   P2 = 10 · N · max_w
 *   P3 = 1
 *
 * Register Pulser: N atomi (grid 2D).
 * Decode: top-K counts → validazione → activeSet + activeCount + totalCost.
 */

// SHA-256 puro TypeScript (sincrono, browser-safe, zero dipendenze)
function sha256Hex(input: string): string {
  const utf8 = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const l = utf8.length;
  const bitLen = l * 8;
  const totalLen = (((l + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(totalLen);
  buf.set(utf8);
  buf[l] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  dv.setUint32(totalLen - 4, bitLen >>> 0, false);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < totalLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H).map((x) => x.toString(16).padStart(8, '0')).join('');
}

// ---------- TYPES ----------

export interface EnergyInput {
  numNodes: number;
  edges: Array<[number, number]>;
  weights: number[];
}

export interface EnergyProblem {
  N: number;
  Q: number[][];
  weights: number[];
  edges: Array<[number, number]>;
  P1: number;
  P2: number;
  P3: number;
}

export interface EnergyValidation {
  valid: boolean;
  reason: string | null;
  activeSet: number[];
  activeCount: number;
  totalCost: number;
}

export interface EnergyDecodeResult extends EnergyValidation {
  selectedNodes: Array<{ index: number; nodeId: string }>;
  topSolutions: Array<{
    bits: number[];
    energy: number;
    frequency: number;
    activeSet: number[];
    activeCount: number;
    totalCost: number;
    valid: boolean;
    reason: string | null;
  }>;
}

// ---------- QUBO CONSTRUCTION ----------

export function buildEnergyQubo(input: EnergyInput): EnergyProblem {
  const { numNodes: N, edges, weights } = input;
  if (N < 2) throw new Error('EnergyInput: N deve essere >= 2');
  const maxW = Math.max(...weights.map((w) => Math.max(w, 1)), 1);

  const P1 = 10 * N * N * maxW;
  const P2 = 10 * N * maxW;
  const P3 = 1;

  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0));

  // Obiettivo soft
  for (let i = 0; i < N; i++) {
    const wi = weights[i] ?? 1;
    Q[i][i] += P3 * wi;
  }

  // Vincolo 1: indipendenza (arco → non entrambi attivi)
  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= N || v >= N) continue;
    Q[Math.min(u, v)][Math.max(u, v)] += 2 * P1;
  }

  // Vincolo 2: copertura — (1 − x_i − Σ_{j∈N(i)} x_j)^2
  const adj: number[][] = Array.from({ length: N }, () => []);
  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= N || v >= N) continue;
    adj[u].push(v);
    adj[v].push(u);
  }
  for (let i = 0; i < N; i++) {
    const nbrs = Array.from(new Set(adj[i]));
    // lineari: −2P2 su x_i e su x_j
    Q[i][i] += P2 - 2 * P2;
    for (const j of nbrs) {
      Q[j][j] += P2 - 2 * P2;
    }
    // off-diag: +2P2 tra i e j, +2P2 tra j1 e j2
    for (const j of nbrs) {
      Q[Math.min(i, j)][Math.max(i, j)] += 2 * P2;
    }
    for (let a = 0; a < nbrs.length; a++) {
      for (let b = a + 1; b < nbrs.length; b++) {
        const j1 = nbrs[a];
        const j2 = nbrs[b];
        Q[Math.min(j1, j2)][Math.max(j1, j2)] += 2 * P2;
      }
    }
  }

  return { N, Q, weights, edges, P1, P2, P3 };
}

export function quboEnergy(bits: number[], Q: number[][]): number {
  let e = 0;
  for (let i = 0; i < bits.length; i++) {
    if (!bits[i]) continue;
    e += Q[i][i];
    for (let j = i + 1; j < bits.length; j++) {
      if (bits[j]) e += Q[i][j];
    }
  }
  return e;
}

// ---------- VALIDATION ----------

export function is_valid_energy(
  bits: number[],
  input: EnergyInput,
): EnergyValidation {
  const { numNodes: N, edges, weights } = input;
  const activeSet: number[] = [];
  for (let i = 0; i < N; i++) if (bits[i] === 1) activeSet.push(i);
  const activeCount = activeSet.length;
  const totalCost = activeSet.reduce((s, i) => s + (weights[i] ?? 1), 0);

  // Vincolo 1: nessun arco con entrambi attivi
  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= N || v >= N) continue;
    if (bits[u] === 1 && bits[v] === 1) {
      return { valid: false, reason: `ARCO_CONFLITTO u=${u} v=${v}`, activeSet, activeCount, totalCost };
    }
  }

  // Vincolo 2: ogni nodo attivo o con almeno un vicino attivo
  const adj: number[][] = Array.from({ length: N }, () => []);
  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= N || v >= N) continue;
    adj[u].push(v);
    adj[v].push(u);
  }
  for (let i = 0; i < N; i++) {
    if (bits[i] === 1) continue;
    const hasActiveNeighbor = adj[i].some((j) => bits[j] === 1);
    if (!hasActiveNeighbor) {
      return { valid: false, reason: `NODO_SCOPERTO v=${i}`, activeSet, activeCount, totalCost };
    }
  }

  return { valid: true, reason: null, activeSet, activeCount, totalCost };
}

// ---------- DECODE ----------

export function decode_energy_counts(
  counts: Record<string, number>,
  input: EnergyInput,
  topK = 5,
): EnergyDecodeResult {
  const problem = buildEnergyQubo(input);
  const { N } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_energy(bits, input);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      activeSet: v.activeSet,
      activeCount: v.activeCount,
      totalCost: v.totalCost,
      valid: v.valid,
      reason: v.reason,
    };
  });

  const selectedNodes: Array<{ index: number; nodeId: string }> = [];
  if (entries.length > 0) {
    const top = /^[01]+$/.test(entries[0][0])
      ? entries[0][0].padStart(N, '0').slice(-N)
      : BigInt(entries[0][0]).toString(2).padStart(N, '0').slice(-N);
    for (let i = 0; i < N; i++) {
      if (top[i] === '1') selectedNodes.push({ index: i, nodeId: `n${i + 1}` });
    }
  }

  const top = topSolutions[0];
  if (!top) {
    return {
      valid: false,
      reason: 'NO_SOLUTIONS',
      activeSet: [],
      activeCount: 0,
      totalCost: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_energy(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    activeSet: v.activeSet,
    activeCount: v.activeCount,
    totalCost: v.totalCost,
    selectedNodes,
    topSolutions,
  };
}

// ---------- DEFAULT INSTANCES ----------

export function defaultEnergyInstance(scenarioId: string): EnergyInput {
  // fallback: 5 nodi, ciclo 5, pesi 1
  const N = 5;
  const edges: Array<[number, number]> = [[0,1],[1,2],[2,3],[3,4],[0,4]];
  const weights = Array.from({ length: N }, () => 1);
  return { numNodes: N, edges, weights };
}

// ---------- PYTHON GENERATORS ----------

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: EnergyProblem, scenarioId: string): string {
  const { N, Q, weights, edges, P1, P2, P3 } = problem;
  return `#!/usr/bin/env python3
# QPU script — ${energyScenarioLabel(scenarioId)} — scenario: ${scenarioId}
# Generato da quboEnergy.ts (BLOCCO 8)
import os, json
import numpy as np

N = ${N}
weights = np.array(${pyList(weights)})
edges = ${JSON.stringify(edges)}
P1 = ${P1}; P2 = ${P2}; P3 = ${P3}
Q = np.array(${pyMatrix(Q)})

# --- QUBO -> Ising ---
Jm = np.zeros((N, N)); h = np.zeros(N); const = 0.0
for i in range(N):
    const += Q[i, i] / 2.0; h[i] += Q[i, i] / 2.0
    for j in range(i + 1, N):
        q = Q[i, j]
        if q == 0: continue
        Jm[i, j] = Jm[j, i] = q / 4.0
        h[i] += q / 4.0; h[j] += q / 4.0; const += q / 4.0

SEQUENCE_FILE = os.environ.get("SEQUENCE_FILE", "sequence.json")
RESULTS_FILE = os.environ.get("RESULTS_FILE", "results.json")
sequence = {"n_atoms": N, "J": Jm.tolist(), "h": h.tolist(), "const": float(const)}
with open(SEQUENCE_FILE, "w") as f:
    json.dump(sequence, f)

try:
    import qrmi  # noqa
    raise NotImplementedError("QRMI hook: replicare da A1/A2/A3/A4/A5/A6")
except ImportError:
    print("[WARN] qrmi non disponibile — solo generazione sequence")

def decode_energy_counts(counts, N, edges, weights):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        active = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        for (u, v) in edges:
            if 0 <= u < N and 0 <= v < N and u != v and bits[u] == 1 and bits[v] == 1:
                valid, reason = False, f"ARCO_CONFLITTO u={u} v={v}"; break
        if valid:
            adj = [[] for _ in range(N)]
            for (u, v) in edges:
                if 0 <= u < N and 0 <= v < N and u != v:
                    adj[u].append(v); adj[v].append(u)
            for i in range(N):
                if bits[i] == 1: continue
                if not any(bits[j] == 1 for j in adj[i]):
                    valid, reason = False, f"NODO_SCOPERTO v={i}"; break
        total_cost = float(sum(weights[i] for i in active))
        out.append({"bits": bits, "freq": freq, "active_set": active,
                    "active_count": len(active), "total_cost": total_cost,
                    "valid": valid, "reason": reason})
    return out

if os.path.exists(RESULTS_FILE):
    with open(RESULTS_FILE) as f:
        raw = json.load(f)
    counts = raw.get("counts", {})
    decoded = decode_energy_counts(counts, N, edges, weights)
    print(json.dumps({"decoded": decoded}, indent=2))
`;
}

function buildEmulatorScript(problem: EnergyProblem, scenarioId: string): string {
  const { N, Q, weights, edges } = problem;
  return `#!/usr/bin/env python3
# Emulator script — ${energyScenarioLabel(scenarioId)} — scenario: ${scenarioId}
# Generato da quboEnergy.ts (BLOCCO 8)
import json
import numpy as np
from pulser import Register, Sequence, Pulse
from pulser.devices import MockDevice
from pulser_simulation import QutipEmulator

N = ${N}
weights = np.array(${pyList(weights)})
edges = ${JSON.stringify(edges)}
Q = np.array(${pyMatrix(Q)})

cols = int(np.ceil(np.sqrt(N)))
coords = [(i % cols, i // cols) for i in range(N)]
reg = Register.from_coordinates(coords, prefix="q")

Jm = np.zeros((N, N)); h = np.zeros(N); const = 0.0
for i in range(N):
    const += Q[i, i] / 2.0; h[i] += Q[i, i] / 2.0
    for j in range(i + 1, N):
        q = Q[i, j]
        if q == 0: continue
        Jm[i, j] = Jm[j, i] = q / 4.0
        h[i] += q / 4.0; h[j] += q / 4.0; const += q / 4.0

seq = Sequence(reg, MockDevice)
seq.declare_channel("ising", "rydberg_global")
seq.add(Pulse.ConstantPulse(1000, 2 * np.pi, 0, 0), "ising")
seq.measure("ground-rydberg")

sim = QutipEmulator.from_sequence(seq)
res = sim.run()
counts = res.sample_final_state(N_samples=1000)
counts_str = {bin(k)[2:].rjust(N, '0'): v for k, v in counts.items()}

def decode_energy_counts(counts, N, edges, weights):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        active = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        for (u, v) in edges:
            if 0 <= u < N and 0 <= v < N and u != v and bits[u] == 1 and bits[v] == 1:
                valid, reason = False, f"ARCO_CONFLITTO u={u} v={v}"; break
        if valid:
            adj = [[] for _ in range(N)]
            for (u, v) in edges:
                if 0 <= u < N and 0 <= v < N and u != v:
                    adj[u].append(v); adj[v].append(u)
            for i in range(N):
                if bits[i] == 1: continue
                if not any(bits[j] == 1 for j in adj[i]):
                    valid, reason = False, f"NODO_SCOPERTO v={i}"; break
        total_cost = float(sum(weights[i] for i in active))
        out.append({"bits": bits, "freq": freq, "active_set": active,
                    "active_count": len(active), "total_cost": total_cost,
                    "valid": valid, "reason": reason})
    return out

decoded = decode_energy_counts(counts_str, N, edges, weights)
print(json.dumps({"counts": counts_str, "decoded": decoded}, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, mode: 'qpu' | 'emulator'): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_sol_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_${mode === 'qpu' ? 'SOL' : 'CPU_LEONARDO'}>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=${mode === 'qpu' ? 4 : 8}
#SBATCH --time=${mode === 'qpu' ? '00:20:00' : '00:30:00'}
${mode === 'qpu' ? '#SBATCH --resources=PASQAL_LOCAL:1' : ''}
#SBATCH --output=sol_qrmi_%j.out
#SBATCH --error=sol_qrmi_%j.err

module purge
module load pulser

export HYBRID_MAX_ITER=30

echo "Avvio job ${mode === 'qpu' ? 'SOL' : 'EMULATORE HPC'} — scenario=${scenarioId}"
python3 sol_sequence_${tag}.py
`;
}

// ---------- PUBLIC GENERATOR ----------

export function generateSolBundleQuboEnergy(
  selectedScenario: any,
  solParams: any,
  graphData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: EnergyInput = energyInputFromGraph(scenarioId, graphData);
  const problem = buildEnergyQubo(input);

  const modeStr = String(executionMode ?? '').toUpperCase();
  const isQpu =
    modeStr.includes('QPU') ||
    modeStr.includes('QUANTUM') ||
    modeStr.includes('SOL');
  const mode: 'qpu' | 'emulator' = isQpu ? 'qpu' : 'emulator';

  const pythonCode =
    mode === 'qpu'
      ? buildQpuScript(problem, scenarioId)
      : buildEmulatorScript(problem, scenarioId);

  const slurmScript = buildSlurmScript(scenarioId, mode);

  const machine = 'SOL';
  const label = energyScenarioLabel(scenarioId);
  const machineBanner = isQpu
    ? `CODICE PER QPU SOL — ${label} (${scenarioId})`
    : `CODICE PER EMULATORE HPC — ${label} (${scenarioId})`;

  const pythonFilename = `sol_sequence_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_sol_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage: '',
  };
}

export function energyInputFromGraph(
  scenarioId: string,
  graphData?: {
    numNodes?: number;
    edges?: Array<[number, number]>;
    weights?: number[];
    coordsUm?: Array<[number, number]>;
    rydbergRadiusUm?: number;
  },
): EnergyInput {
  const n = graphData?.numNodes;
  if (typeof n === 'number' && n >= 2) {
    const N = Math.min(n, 256);
    const rawW = graphData?.weights ?? [];
    const weights: number[] = Array.from({ length: N }, (_, i) => {
      const w = rawW[i];
      return typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : 1;
    });
    const edges = (graphData?.edges ?? []).filter(
      ([u, v]) => u >= 0 && v >= 0 && u < N && v < N && u !== v,
    );
    return { numNodes: N, edges, weights };
  }
  return defaultEnergyInstance(scenarioId);
}

export function energyScenarioLabel(scenarioId: string): string {
  const g2 = [
    'log-scorte',
    'san-triage',
    'san-scaffold',
    'san-folding',
    'san-biomarcatori',
  ];
  return g2.includes(scenarioId)
    ? 'A8 QUBO Coverage'
    : 'A7 QUBO Energy';
}
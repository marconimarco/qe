// src/lib/quantumSolvers/quboPacking.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';
/**
 * A3 QUBO Packing — Pilota archetipo A3
 *
 * Scenari: log-bin-packing, man-cutting
 *
 * Formulazione QUBO (Q upper-triangular, N = M*B variabili):
 *   x_{i,b} ∈ {0,1}, k = i*B + b, i∈[0,M-1] items, b∈[0,B-1] bins
 *
 *   Vincolo 1 — assegnamento (hard, via penalità P1):
 *     P1 * (Σ_b x_{i,b} − 1)^2  per ogni item i
 *       diag x_{i,b}:        −P1
 *       off-diag (stesso i): +2·P1
 *
 *   Vincolo 2 — capacità (target formulation, penalità P2):
 *     P2 * (Σ_i w_i·x_{i,b} − C_b)^2  per ogni bin b
 *       diag x_{i,b}:        P2·(w_i² − 2·C_b·w_i)
 *       off-diag (stesso b): P2·2·w_i·w_j
 *
 *   Nota: per man-cutting (cutting stock) la target-capacity è esatta
 *   (minimizza scarto = |Σ w_i − C_b|). Per log-bin-packing è
 *   approssimazione pratica: minimizzare deviazione da C_b riempie i bin,
 *   riducendo indirettamente il numero di bin usati. La validazione
 *   in is_valid_packing() controlla comunque che nessun bin ecceda C_b.
 *
 *   P1 = 10 · (C_max² · B + w_max · M)   → dominante
 *   P2 = 1
 *
 * Register Pulser: N = M*B atomi (grid 2D, un atomo per variabile).
 * Decode: top-K counts → validazione → assignment + bin_loads + bins_used.
 */

// SHA-256 puro TypeScript (sincrono, browser-safe, zero dipendenze)
// Restituisce hex da 64 caratteri. Compatibile con l'API di crypto.createHash('sha256').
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
  // write bitLen as big-endian 64-bit in last 8 bytes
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

export interface PackingItem {
  id: string;
  weight: number;
}

export interface PackingBin {
  id: string;
  capacity: number;
}

export interface PackingInput {
  items: PackingItem[];
  bins: PackingBin[];
}

export interface PackingProblem {
  M: number;
  B: number;
  N: number;
  Q: number[][];        // upper-triangular
  weights: number[];
  capacities: number[];
  P1: number;
  P2: number;
  itemIds: string[];
  binIds: string[];
}

export interface PackingValidation {
  valid: boolean;
  reason: string | null;
  assignment: Record<string, string>;   // item_id -> bin_id
  binLoads: Record<string, number>;     // bin_id -> load
  binsUsed: number;
}

export interface PackingDecodeResult extends PackingValidation {
  selectedNodes: Array<{ index: number; itemId: string; binId: string }>;
  topSolutions: Array<{
    bits: number[];
    energy: number;
    frequency: number;
    assignment: Record<string, string>;
    valid: boolean;
    reason: string | null;
  }>;
}

// ---------- QUBO CONSTRUCTION ----------

export function buildPackingQubo(input: PackingInput): PackingProblem {
  const { items, bins } = input;
  const M = items.length;
  const B = bins.length;
  const N = M * B;

  if (M === 0 || B === 0) {
    throw new Error('PackingInput vuoto: items e bins richiesti');
  }

  const weights = items.map((i) => i.weight);
  const capacities = bins.map((b) => b.capacity);
  const maxW = Math.max(...weights, 1);
  const maxC = Math.max(...capacities, 1);

  const P2 = 1;
  const P1 = 10 * (maxC * maxC * B + maxW * M);

  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0));

  // Diagonal: assignment (−P1) + capacity (w_i² − 2·C_b·w_i)
  for (let i = 0; i < M; i++) {
    for (let b = 0; b < B; b++) {
      const k = i * B + b;
      Q[k][k] += -P1;
      Q[k][k] += P2 * (weights[i] * weights[i] - 2 * capacities[b] * weights[i]);
    }
  }

  // Off-diagonal: same item, different bins → +2·P1
  for (let i = 0; i < M; i++) {
    for (let b1 = 0; b1 < B; b1++) {
      for (let b2 = b1 + 1; b2 < B; b2++) {
        const k1 = i * B + b1;
        const k2 = i * B + b2;
        const lo = Math.min(k1, k2);
        const hi = Math.max(k1, k2);
        Q[lo][hi] += 2 * P1;
      }
    }
  }

  // Off-diagonal: different items, same bin → +2·P2·w_i·w_j
  for (let b = 0; b < B; b++) {
    for (let i = 0; i < M; i++) {
      for (let j = i + 1; j < M; j++) {
        const k1 = i * B + b;
        const k2 = j * B + b;
        const lo = Math.min(k1, k2);
        const hi = Math.max(k1, k2);
        Q[lo][hi] += 2 * P2 * weights[i] * weights[j];
      }
    }
  }

  return {
    M, B, N, Q, weights, capacities, P1, P2,
    itemIds: items.map((i) => i.id),
    binIds: bins.map((b) => b.id),
  };
}

// ---------- ENERGY (upper-triangular convention: e = Σ_{i≤j} Q[i][j]·x_i·x_j) ----------

export function quboEnergy(bits: number[], Q: number[][]): number {
  const n = bits.length;
  let e = 0;
  for (let i = 0; i < n; i++) {
    if (bits[i] === 0) continue;
    e += Q[i][i];
    for (let j = i + 1; j < n; j++) {
      if (bits[j] === 1) e += Q[i][j];
    }
  }
  return e;
}

// ---------- VALIDATION ----------

export function is_valid_packing(
  bits: number[],
  input: PackingInput,
): PackingValidation {
  const { items, bins } = input;
  const M = items.length;
  const B = bins.length;

  const assignment: Record<string, string> = {};
  const binLoads: Record<string, number> = {};
  for (const b of bins) binLoads[b.id] = 0;

  for (let i = 0; i < M; i++) {
    const assigned: number[] = [];
    for (let b = 0; b < B; b++) {
      if (bits[i * B + b] === 1) assigned.push(b);
    }
    if (assigned.length === 0) {
      return {
        valid: false,
        reason: `ITEM_NON_ASSEGNATO item=${items[i].id}`,
        assignment, binLoads,
        binsUsed: new Set(Object.values(assignment)).size,
      };
    }
    if (assigned.length > 1) {
      return {
        valid: false,
        reason: `ITEM_MULTIASSEGNATO item=${items[i].id} bins=${assigned.map((x) => bins[x].id).join(',')}`,
        assignment, binLoads,
        binsUsed: new Set(Object.values(assignment)).size,
      };
    }
    const b = assigned[0];
    assignment[items[i].id] = bins[b].id;
    binLoads[bins[b].id] += items[i].weight;
  }

  for (const b of bins) {
    if (binLoads[b.id] > b.capacity) {
      return {
        valid: false,
        reason: `CAPACITA_SUPERATA bin=${b.id} load=${binLoads[b.id]} cap=${b.capacity}`,
        assignment, binLoads,
        binsUsed: new Set(Object.values(assignment)).size,
      };
    }
  }

  return {
    valid: true,
    reason: null,
    assignment, binLoads,
    binsUsed: new Set(Object.values(assignment)).size,
  };
}

// ---------- DECODE ----------

export function decode_packing_counts(
  counts: Record<string, number>,
  input: PackingInput,
  topK = 5,
): PackingDecodeResult {
  const problem = buildPackingQubo(input);
  const { M, B, N } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    // Accept both "0101..." and bigint-decimals
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_packing(bits, input);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      assignment: v.assignment,
      valid: v.valid,
      reason: v.reason,
    };
  });

  // selected_nodes dal bitstring più frequente
  const selectedNodes: Array<{ index: number; itemId: string; binId: string }> = [];
  if (entries.length > 0) {
    const top = /^[01]+$/.test(entries[0][0])
      ? entries[0][0].padStart(N, '0').slice(-N)
      : BigInt(entries[0][0]).toString(2).padStart(N, '0').slice(-N);
    for (let i = 0; i < M; i++) {
      for (let b = 0; b < B; b++) {
        const k = i * B + b;
        if (top[k] === '1') {
          selectedNodes.push({
            index: k,
            itemId: problem.itemIds[i],
            binId: problem.binIds[b],
          });
        }
      }
    }
  }

  const top = topSolutions[0];
  if (!top) {
    return {
      valid: false,
      reason: 'NO_SOLUTIONS',
      assignment: {},
      binLoads: {},
      binsUsed: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_packing(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    assignment: v.assignment,
    binLoads: v.binLoads,
    binsUsed: v.binsUsed,
    selectedNodes,
    topSolutions,
  };
}

// ---------- QUBO → ISING (upper-triangular Q) ----------
// e = Σ_{i≤j} Q[i][j]·x_i·x_j,  x_i = (1+s_i)/2
// → e = Const + Σ_i h_i·s_i + Σ_{i<j} J_ij·s_i·s_j
//   J_ij = Q[i][j] / 4              (i<j)
//   h_i  = Q[i][i]/2 + Σ_{j≠i} Q[min(i,j)][max(i,j)] / 4
//   Const = Σ_i Q[i][i]/2 + Σ_{i<j} Q[i][j]/4

export function quboToIsing(Q: number[][]): { J: number[][]; h: number[]; constant: number } {
  const N = Q.length;
  const J: number[][] = Array.from({ length: N }, () => Array(N).fill(0));
  const h: number[] = Array(N).fill(0);
  let constant = 0;

  for (let i = 0; i < N; i++) {
    constant += Q[i][i] / 2;
    h[i] += Q[i][i] / 2;
    for (let j = i + 1; j < N; j++) {
      const q = Q[i][j];
      if (q === 0) continue;
      J[i][j] = q / 4;
      J[j][i] = q / 4;
      h[i] += q / 4;
      h[j] += q / 4;
      constant += q / 4;
    }
  }
  return { J, h, constant };
}





export function defaultPackingInstance(scenarioId: string): PackingInput {
  if (scenarioId === 'man-cutting') {
    return {
      items: [
        { id: 'p1', weight: 45 }, { id: 'p2', weight: 35 }, { id: 'p3', weight: 30 },
        { id: 'p4', weight: 55 }, { id: 'p5', weight: 25 }, { id: 'p6', weight: 40 },
      ],
      bins: [
        { id: 'b1', capacity: 100 }, { id: 'b2', capacity: 100 }, { id: 'b3', capacity: 100 },
      ],
    };
  }
  return {
    items: [
      { id: 'i1', weight: 4 }, { id: 'i2', weight: 5 }, { id: 'i3', weight: 6 },
      { id: 'i4', weight: 3 }, { id: 'i5', weight: 2 }, { id: 'i6', weight: 7 },
    ],
    bins: [
      { id: 'c1', capacity: 10 }, { id: 'c2', capacity: 10 }, { id: 'c3', capacity: 10 },
    ],
  };
}








// ---------- DEFAULT INSTANCES (per scenario, se params mancanti) ----------

export function packingInputFromGraph(
  scenarioId: string,
  graphData?: {
    numNodes?: number;
    edges?: Array<[number, number]>;
    weights?: number[];
    coordsUm?: Array<[number, number]>;
    rydbergRadiusUm?: number;
  },
): PackingInput {
  const n = graphData?.numNodes;
  if (typeof n === 'number' && n >= 2) {
    const M = Math.min(n, 256);
    const B = Math.max(2, Math.round(Math.sqrt(M)));
    const rawW = graphData?.weights ?? [];
    const weights: number[] = Array.from({ length: M }, (_, i) => {
      const w = rawW[i];
      return typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : 1;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    const cap = Math.max(1, Math.ceil(total / B));
    const items: PackingItem[] = weights.map((w, i) => ({ id: `i${i + 1}`, weight: w }));
    const bins: PackingBin[] = Array.from({ length: B }, (_, b) => ({ id: `c${b + 1}`, capacity: cap }));
    return { items, bins };
  }
  return defaultPackingInstance(scenarioId); // fallback hardcoded
}

// ---------- PYTHON GENERATORS (seguono pattern A1/A2/A6) ----------
// TODO verify: adattare la struttura esatta a quanto già generato in
// quboPortfolio.ts / quboRouting.ts / quboMis.ts (stile Sequence, import, etc.)

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}

function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: PackingProblem, scenarioId: string): string {
  const { N, Q, weights, capacities, M, B } = problem;
  return `#!/usr/bin/env python3
# QPU script — A3 QUBO Packing — scenario: ${scenarioId}
# Generato da quboPacking.ts (BLOCCO 5)
import os, json, hashlib
import numpy as np

# --- QUBO problem ---
M = ${M}
B = ${B}
N = ${N}
weights = np.array(${pyList(weights)})
capacities = np.array(${pyList(capacities)})
Q = np.array(${pyMatrix(Q)})

# --- QUBO -> Ising (upper-triangular) ---
J = np.zeros((N, N))
h = np.zeros(N)
const = 0.0
for i in range(N):
    const += Q[i, i] / 2.0
    h[i] += Q[i, i] / 2.0
    for j in range(i + 1, N):
        q = Q[i, j]
        if q == 0: continue
        J[i, j] = q / 4.0
        J[j, i] = q / 4.0
        h[i] += q / 4.0
        h[j] += q / 4.0
        const += q / 4.0

# --- QRMI submission (SEQUENCE_FILE + RESULTS_FILE) ---
SEQUENCE_FILE = os.environ.get("SEQUENCE_FILE", "sequence.json")
RESULTS_FILE = os.environ.get("RESULTS_FILE", "results.json")

sequence = {
    "n_atoms": N,
    "J": J.tolist(),
    "h": h.tolist(),
    "const": float(const),
}
with open(SEQUENCE_FILE, "w") as f:
    json.dump(sequence, f)

# QRMI run (verificare libreria esatta rispetto agli altri piloti)
try:
    import qrmi  # noqa
    # ... chiamata QRMI come in A1/A2/A6 ...
    raise NotImplementedError("QRMI hook: replicare da A1/A2/A6")
except ImportError:
    print("[WARN] qrmi non disponibile — solo generazione sequence")

# --- Decode ---
def decode_packing_counts(counts, M, B, weights, capacities):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(M * B, '0')[-M * B:]]
        assignment = {}
        loads = [0.0] * B
        valid, reason = True, None
        for i in range(M):
            assigned = [b for b in range(B) if bits[i * B + b] == 1]
            if len(assigned) == 0:
                valid, reason = False, f"ITEM_NON_ASSEGNATO i={i}"; break
            if len(assigned) > 1:
                valid, reason = False, f"ITEM_MULTIASSEGNATO i={i}"; break
            b = assigned[0]
            assignment[i] = b
            loads[b] += weights[i]
        if valid:
            for b in range(B):
                if loads[b] > capacities[b]:
                    valid, reason = False, f"CAPACITA_SUPERATA b={b}"; break
        out.append({"bits": bits, "freq": freq, "assignment": assignment,
                    "loads": loads, "valid": valid, "reason": reason})
    return out

if os.path.exists(RESULTS_FILE):
    with open(RESULTS_FILE) as f:
        raw = json.load(f)
    # raw atteso: {"counts": {"0101...": freq, ...}}
    counts = raw.get("counts", {})
    decoded = decode_packing_counts(counts, M, B, weights, capacities)
    print(json.dumps({"decoded": decoded}, indent=2))
`;
}

function buildEmulatorScript(problem: PackingProblem, scenarioId: string): string {
  const { N, Q, weights, capacities, M, B } = problem;
  return `#!/usr/bin/env python3
# Emulator script — A3 QUBO Packing — scenario: ${scenarioId}
# Generato da quboPacking.ts (BLOCCO 5)
# Pattern: sample_final_state + decode (segue A1/A2/A6)
import json
import numpy as np
from pulser import Register, Sequence, Pulse
from pulser.devices import MockDevice

M = ${M}
B = ${B}
N = ${N}
weights = np.array(${pyList(weights)})
capacities = np.array(${pyList(capacities)})
Q = np.array(${pyMatrix(Q)})

# Register: N atomi in griglia (edge-midpoint vs grid — qui griglia 2D)
cols = int(np.ceil(np.sqrt(N)))
coords = [(i % cols, i // cols) for i in range(N)]
reg = Register.from_coordinates(coords, prefix="q")

# QUBO -> Ising
J = np.zeros((N, N)); h = np.zeros(N); const = 0.0
for i in range(N):
    const += Q[i, i] / 2.0; h[i] += Q[i, i] / 2.0
    for j in range(i + 1, N):
        q = Q[i, j]
        if q == 0: continue
        J[i, j] = J[j, i] = q / 4.0
        h[i] += q / 4.0; h[j] += q / 4.0; const += q / 4.0

seq = Sequence(reg, MockDevice)
# ... pulse di annealing come in A1/A2/A6 (TODO allineare) ...
seq.declare_channel("ising", "rydberg_global")
seq.add(Pulse.ConstantPulse(1000, 2 * np.pi, 0, 0), "ising")
seq.measure("ground-rydberg")

# Emulatore: sample_final_state
from pulser_simulation import QutipEmulator
sim = QutipEmulator.from_sequence(seq)
res = sim.run()
counts = res.sample_final_state(N_samples=1000)
# counts: dict {int: freq} → normalizza a bitstring
counts_str = {bin(k)[2:].rjust(N, '0'): v for k, v in counts.items()}

# Decode
def decode_packing_counts(counts, M, B, weights, capacities):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(M * B, '0')[-M * B:]]
        assignment = {}; loads = [0.0] * B
        valid, reason = True, None
        for i in range(M):
            assigned = [b for b in range(B) if bits[i * B + b] == 1]
            if len(assigned) == 0:
                valid, reason = False, f"ITEM_NON_ASSEGNATO i={i}"; break
            if len(assigned) > 1:
                valid, reason = False, f"ITEM_MULTIASSEGNATO i={i}"; break
            b = assigned[0]; assignment[i] = b; loads[b] += weights[i]
        if valid:
            for b in range(B):
                if loads[b] > capacities[b]:
                    valid, reason = False, f"CAPACITA_SUPERATA b={b}"; break
        out.append({"bits": bits, "freq": freq, "assignment": assignment,
                    "loads": loads, "valid": valid, "reason": reason})
    return out

decoded = decode_packing_counts(counts_str, M, B, weights, capacities)
print(json.dumps({"counts": counts_str, "decoded": decoded}, indent=2))
`;
}

// ---------- PUBLIC GENERATOR ----------

export function generateSolBundleQuboPacking(
  selectedScenario: any,
  solParams: any,
  graphData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: PackingInput = packingInputFromGraph(scenarioId, graphData);
  const problem = buildPackingQubo(input);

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
  const machineBanner = isQpu
    ? `CODICE PER QPU SOL — A3 QUBO Packing (${scenarioId})`
    : `CODICE PER EMULATORE HPC — A3 QUBO Packing (${scenarioId})`;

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

function buildSlurmScript(scenarioId: string, mode: 'qpu' | 'emulator'): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_sol_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_${mode === 'qpu' ? 'SOL' : 'HPC'}>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:20:00
${mode === 'qpu' ? '#SBATCH --resources=PASQAL_LOCAL:1' : ''}
#SBATCH --output=sol_qrmi_%j.out
#SBATCH --error=sol_qrmi_%j.err

module purge
module load pulser

export HYBRID_MAX_ITER=30

echo "Avvio job ${mode === 'qpu' ? 'SOL' : 'HPC'} — scenario=${scenarioId}"
python3 sol_sequence_${tag}.py
`;
}
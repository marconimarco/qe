// src/lib/quantumSolvers/quboScheduling.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * A4 QUBO Scheduling — Pilota archetipo A4
 *
 * Scenari: log-turni, log-cross-docking, man-linea, man-manutenzione, man-robot, san-sale
 *
 * Formulazione QUBO (Q upper-triangular, N = J*S variabili):
 *   x_{j,s} ∈ {0,1}, k = j*S + s, j∈[0,J-1] job, s∈[0,S-1] slot
 *
 *   Vincolo 1 (hard, P1) — ogni job in esattamente 1 slot:
 *     P1 * (Σ_s x_{j,s} − 1)^2
 *       diag: −P1; off-diag stesso job: +2P1
 *
 *   Vincolo 2 (hard, P2) — capacità slot cap_s (default 1):
 *     P2 * (Σ_j x_{j,s} − cap_s)^2
 *       diag: P2·(1 − 2·cap_s); off-diag stesso slot: +2P2
 *
 *   Vincolo 3 (hard, P3) — precedenza j1 → j2 (s1 < s2):
 *     penalità P3·x_{j1,s1}·x_{j2,s2} per s1 ≥ s2
 *       off-diag (j1,j2 su slot s1≥s2): +2·P3
 *
 *   Obiettivo (soft, P4) — earliness/tardiness lineare:
 *     + P4 · w_j · s  sulla diag x_{j,s}
 *
 *   P1 = 10 · (J+S)^2 · max_w  (dominante)
 *   P2 = 10 · (J+S) · max_w · maxCap
 *   P3 = J · max_w
 *   P4 = 1
 *
 * Register Pulser: N = J*S atomi (grid 2D).
 * Decode: top-K counts → validazione → assignment + slotLoads + makespan.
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

export interface SchedulingJob {
  id: string;
  weight: number;
}
export interface SchedulingSlot {
  id: string;
  capacity: number;
}
export interface SchedulingPrecedence {
  before: string;
  after: string;
}
export interface SchedulingInput {
  jobs: SchedulingJob[];
  slots: SchedulingSlot[];
  precedences?: SchedulingPrecedence[];
}
export interface SchedulingProblem {
  J: number;
  S: number;
  N: number;
  Q: number[][];
  weights: number[];
  capacities: number[];
  precedences: Array<[number, number]>;
  P1: number;
  P2: number;
  P3: number;
  P4: number;
  jobIds: string[];
  slotIds: string[];
}
export interface SchedulingValidation {
  valid: boolean;
  reason: string | null;
  assignment: Record<string, string>;
  slotLoads: Record<string, number>;
  makespan: number;
}
export interface SchedulingDecodeResult extends SchedulingValidation {
  selectedNodes: Array<{ index: number; jobId: string; slotId: string }>;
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

export function buildSchedulingQubo(input: SchedulingInput): SchedulingProblem {
  const { jobs, slots } = input;
  const J = jobs.length;
  const S = slots.length;
  const N = J * S;
  const precedences = input.precedences ?? [];

  if (J === 0 || S === 0) {
    throw new Error('SchedulingInput vuoto: jobs e slots richiesti');
  }

  const weights = jobs.map((j) => Math.max(0, j.weight));
  const capacities = slots.map((s) => Math.max(1, s.capacity));
  const maxW = Math.max(...weights, 1);
  const maxCap = Math.max(...capacities, 1);

  const P1 = 10 * Math.pow(J + S, 2) * maxW;
  const P2 = 10 * (J + S) * maxW * maxCap;
  const P3 = J * maxW;
  const P4 = 1;

  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0));

  // Vincolo 1 + obiettivo earliness
  for (let j = 0; j < J; j++) {
    for (let s = 0; s < S; s++) {
      const k = j * S + s;
      Q[k][k] += -P1 + P4 * weights[j] * s;
    }
    for (let s1 = 0; s1 < S; s1++) {
      for (let s2 = s1 + 1; s2 < S; s2++) {
        const k1 = j * S + s1;
        const k2 = j * S + s2;
        const lo = Math.min(k1, k2);
        const hi = Math.max(k1, k2);
        Q[lo][hi] += 2 * P1;
      }
    }
  }

  // Vincolo 2 capacità slot
  for (let s = 0; s < S; s++) {
    const cap = capacities[s];
    for (let j = 0; j < J; j++) {
      const k = j * S + s;
      Q[k][k] += P2 - 2 * P2 * cap;
    }
    for (let j1 = 0; j1 < J; j1++) {
      for (let j2 = j1 + 1; j2 < J; j2++) {
        const k1 = j1 * S + s;
        const k2 = j2 * S + s;
        const lo = Math.min(k1, k2);
        const hi = Math.max(k1, k2);
        Q[lo][hi] += 2 * P2;
      }
    }
  }

  // Vincolo 3 precedenze
  const jobIdToIdx = new Map<string, number>();
  jobs.forEach((j, i) => jobIdToIdx.set(j.id, i));
  const precPairs: Array<[number, number]> = [];
  for (const p of precedences) {
    const j1 = jobIdToIdx.get(p.before);
    const j2 = jobIdToIdx.get(p.after);
    if (j1 === undefined || j2 === undefined || j1 === j2) continue;
    precPairs.push([j1, j2]);
    for (let s1 = 0; s1 < S; s1++) {
      for (let s2 = 0; s2 <= s1; s2++) {
        const k1 = j1 * S + s1;
        const k2 = j2 * S + s2;
        const lo = Math.min(k1, k2);
        const hi = Math.max(k1, k2);
        Q[lo][hi] += 2 * P3;
      }
    }
  }

  return {
    J, S, N, Q, weights, capacities,
    precedences: precPairs,
    P1, P2, P3, P4,
    jobIds: jobs.map((j) => j.id),
    slotIds: slots.map((s) => s.id),
  };
}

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

export function is_valid_scheduling(
  bits: number[],
  input: SchedulingInput,
): SchedulingValidation {
  const { jobs, slots } = input;
  const J = jobs.length;
  const S = slots.length;
  const precedences = input.precedences ?? [];

  const assignment: Record<string, string> = {};
  const slotLoads: Record<string, number> = {};
  for (const s of slots) slotLoads[s.id] = 0;
  const slotOf: number[] = [];

  for (let j = 0; j < J; j++) {
    const assigned: number[] = [];
    for (let s = 0; s < S; s++) {
      if (bits[j * S + s] === 1) assigned.push(s);
    }
    if (assigned.length === 0) {
      return {
        valid: false,
        reason: `JOB_NON_ASSEGNATO job=${jobs[j].id}`,
        assignment, slotLoads,
        makespan: slotOf.length > 0 ? Math.max(...slotOf) : 0,
      };
    }
    if (assigned.length > 1) {
      return {
        valid: false,
        reason: `JOB_MULTIASSEGNATO job=${jobs[j].id} slots=${assigned.map((x) => slots[x].id).join(',')}`,
        assignment, slotLoads,
        makespan: slotOf.length > 0 ? Math.max(...slotOf) : 0,
      };
    }
    const s = assigned[0];
    assignment[jobs[j].id] = slots[s].id;
    slotLoads[slots[s].id] += 1;
    slotOf[j] = s;
  }

  for (let s = 0; s < S; s++) {
    if (slotLoads[slots[s].id] > slots[s].capacity) {
      return {
        valid: false,
        reason: `SLOT_DOPPIO slot=${slots[s].id} load=${slotLoads[slots[s].id]} cap=${slots[s].capacity}`,
        assignment, slotLoads,
        makespan: Math.max(...slotOf),
      };
    }
  }

  const jobIdToIdx = new Map<string, number>();
  jobs.forEach((j, i) => jobIdToIdx.set(j.id, i));
  for (const p of precedences) {
    const j1 = jobIdToIdx.get(p.before);
    const j2 = jobIdToIdx.get(p.after);
    if (j1 === undefined || j2 === undefined) continue;
    if (slotOf[j1] >= slotOf[j2]) {
      return {
        valid: false,
        reason: `PRECEDENZA_VIOLATA before=${p.before} after=${p.after} s_before=${slotOf[j1]} s_after=${slotOf[j2]}`,
        assignment, slotLoads,
        makespan: Math.max(...slotOf),
      };
    }
  }

  return {
    valid: true,
    reason: null,
    assignment, slotLoads,
    makespan: Math.max(...slotOf),
  };
}

// ---------- DECODE ----------

export function decode_scheduling_counts(
  counts: Record<string, number>,
  input: SchedulingInput,
  topK = 5,
): SchedulingDecodeResult {
  const problem = buildSchedulingQubo(input);
  const { J, S, N } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_scheduling(bits, input);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      assignment: v.assignment,
      valid: v.valid,
      reason: v.reason,
    };
  });

  const selectedNodes: Array<{ index: number; jobId: string; slotId: string }> = [];
  if (entries.length > 0) {
    const top = /^[01]+$/.test(entries[0][0])
      ? entries[0][0].padStart(N, '0').slice(-N)
      : BigInt(entries[0][0]).toString(2).padStart(N, '0').slice(-N);
    for (let j = 0; j < J; j++) {
      for (let s = 0; s < S; s++) {
        const k = j * S + s;
        if (top[k] === '1') {
          selectedNodes.push({
            index: k,
            jobId: problem.jobIds[j],
            slotId: problem.slotIds[s],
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
      slotLoads: {},
      makespan: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_scheduling(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    assignment: v.assignment,
    slotLoads: v.slotLoads,
    makespan: v.makespan,
    selectedNodes,
    topSolutions,
  };
}

// ---------- DEFAULT INSTANCES ----------

export function defaultSchedulingInstance(scenarioId: string): SchedulingInput {
  switch (scenarioId) {
    case 'log-turni':
      return {
        jobs: [
          { id: 'emp1', weight: 2 }, { id: 'emp2', weight: 3 },
          { id: 'emp3', weight: 2 }, { id: 'emp4', weight: 4 },
          { id: 'emp5', weight: 3 }, { id: 'emp6', weight: 2 },
        ],
        slots: [
          { id: 't1', capacity: 1 }, { id: 't2', capacity: 1 },
          { id: 't3', capacity: 1 }, { id: 't4', capacity: 1 },
          { id: 't5', capacity: 1 }, { id: 't6', capacity: 1 },
        ],
        precedences: [],
      };
    case 'log-cross-docking':
      return {
        jobs: [
          { id: 'camion1', weight: 3 }, { id: 'camion2', weight: 2 },
          { id: 'camion3', weight: 4 }, { id: 'camion4', weight: 2 },
          { id: 'camion5', weight: 3 },
        ],
        slots: [
          { id: 'bay1', capacity: 2 }, { id: 'bay2', capacity: 2 },
          { id: 'bay3', capacity: 2 }, { id: 'bay4', capacity: 2 },
        ],
        precedences: [],
      };
    case 'man-linea':
      return {
        jobs: [
          { id: 'op1', weight: 2 }, { id: 'op2', weight: 3 },
          { id: 'op3', weight: 2 }, { id: 'op4', weight: 4 },
          { id: 'op5', weight: 3 }, { id: 'op6', weight: 2 },
        ],
        slots: [
          { id: 'st1', capacity: 1 }, { id: 'st2', capacity: 1 },
          { id: 'st3', capacity: 1 }, { id: 'st4', capacity: 1 },
        ],
        precedences: [
          { before: 'op1', after: 'op2' },
          { before: 'op3', after: 'op4' },
        ],
      };
    case 'man-manutenzione':
      return {
        jobs: [
          { id: 'int1', weight: 4 }, { id: 'int2', weight: 3 },
          { id: 'int3', weight: 2 }, { id: 'int4', weight: 3 },
          { id: 'int5', weight: 2 },
        ],
        slots: [
          { id: 's1', capacity: 1 }, { id: 's2', capacity: 1 },
          { id: 's3', capacity: 1 }, { id: 's4', capacity: 1 },
          { id: 's5', capacity: 1 },
        ],
        precedences: [
          { before: 'int1', after: 'int3' },
        ],
      };
    case 'man-robot':
      return {
        jobs: [
          { id: 'task1', weight: 2 }, { id: 'task2', weight: 3 },
          { id: 'task3', weight: 4 }, { id: 'task4', weight: 2 },
          { id: 'task5', weight: 3 }, { id: 'task6', weight: 2 },
        ],
        slots: [
          { id: 'robot1', capacity: 2 }, { id: 'robot2', capacity: 2 },
          { id: 'robot3', capacity: 2 }, { id: 'robot4', capacity: 2 },
        ],
        precedences: [
          { before: 'task1', after: 'task2' },
        ],
      };
    case 'san-sale':
    default:
      return {
        jobs: [
          { id: 'chir1', weight: 5 }, { id: 'chir2', weight: 4 },
          { id: 'chir3', weight: 3 }, { id: 'chir4', weight: 4 },
          { id: 'chir5', weight: 3 },
        ],
        slots: [
          { id: 'sala1', capacity: 1 }, { id: 'sala2', capacity: 1 },
          { id: 'sala3', capacity: 1 }, { id: 'sala4', capacity: 1 },
          { id: 'sala5', capacity: 1 },
        ],
        precedences: [
          { before: 'chir1', after: 'chir3' },
        ],
      };
  }
}

// ---------- PYTHON GENERATORS ----------

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: SchedulingProblem, scenarioId: string): string {
  const { N, Q, weights, capacities, J, S, precedences, P1, P2, P3, P4 } = problem;
  return `#!/usr/bin/env python3
# QPU script — A4 QUBO Scheduling — scenario: ${scenarioId}
# Generato da quboScheduling.ts (BLOCCO 6)
import os, json
import numpy as np

J = ${J}
S = ${S}
N = ${N}
weights = np.array(${pyList(weights)})
capacities = np.array(${pyList(capacities)})
precedences = ${JSON.stringify(precedences)}
P1 = ${P1}; P2 = ${P2}; P3 = ${P3}; P4 = ${P4}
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
    raise NotImplementedError("QRMI hook: replicare da A1/A2/A3/A6")
except ImportError:
    print("[WARN] qrmi non disponibile — solo generazione sequence")

def decode_scheduling_counts(counts, J, S, capacities, precedences):
    out = []
    N = J * S
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        assignment = {}; loads = [0] * S
        slot_of = [None] * J
        valid, reason = True, None
        for j in range(J):
            assigned = [s for s in range(S) if bits[j * S + s] == 1]
            if len(assigned) == 0:
                valid, reason = False, f"JOB_NON_ASSEGNATO j={j}"; break
            if len(assigned) > 1:
                valid, reason = False, f"JOB_MULTIASSEGNATO j={j}"; break
            s = assigned[0]; assignment[j] = s; loads[s] += 1; slot_of[j] = s
        if valid:
            for s in range(S):
                if loads[s] > capacities[s]:
                    valid, reason = False, f"SLOT_DOPPIO s={s}"; break
        if valid:
            for (j1, j2) in precedences:
                if slot_of[j1] is not None and slot_of[j2] is not None:
                    if slot_of[j1] >= slot_of[j2]:
                        valid, reason = False, f"PRECEDENZA_VIOLATA {j1}->{j2}"; break
        makespan = max([x for x in slot_of if x is not None], default=0)
        out.append({"bits": bits, "freq": freq, "assignment": assignment,
                    "loads": loads, "valid": valid, "reason": reason,
                    "makespan": makespan})
    return out

if os.path.exists(RESULTS_FILE):
    with open(RESULTS_FILE) as f:
        raw = json.load(f)
    counts = raw.get("counts", {})
    decoded = decode_scheduling_counts(counts, J, S, capacities, precedences)
    print(json.dumps({"decoded": decoded}, indent=2))
`;
}

function buildEmulatorScript(problem: SchedulingProblem, scenarioId: string): string {
  const { N, Q, weights, capacities, J, S, precedences } = problem;
  return `#!/usr/bin/env python3
# Emulator script — A4 QUBO Scheduling — scenario: ${scenarioId}
# Generato da quboScheduling.ts (BLOCCO 6)
import json
import numpy as np
from pulser import Register, Sequence, Pulse
from pulser.devices import MockDevice
from pulser_simulation import QutipEmulator

J = ${J}
S = ${S}
N = ${N}
weights = np.array(${pyList(weights)})
capacities = np.array(${pyList(capacities)})
precedences = ${JSON.stringify(precedences)}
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

def decode_scheduling_counts(counts, J, S, capacities, precedences):
    out = []
    N = J * S
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        assignment = {}; loads = [0] * S
        slot_of = [None] * J
        valid, reason = True, None
        for j in range(J):
            assigned = [s for s in range(S) if bits[j * S + s] == 1]
            if len(assigned) == 0:
                valid, reason = False, f"JOB_NON_ASSEGNATO j={j}"; break
            if len(assigned) > 1:
                valid, reason = False, f"JOB_MULTIASSEGNATO j={j}"; break
            s = assigned[0]; assignment[j] = s; loads[s] += 1; slot_of[j] = s
        if valid:
            for s in range(S):
                if loads[s] > capacities[s]:
                    valid, reason = False, f"SLOT_DOPPIO s={s}"; break
        if valid:
            for (j1, j2) in precedences:
                if slot_of[j1] is not None and slot_of[j2] is not None:
                    if slot_of[j1] >= slot_of[j2]:
                        valid, reason = False, f"PRECEDENZA_VIOLATA {j1}->{j2}"; break
        makespan = max([x for x in slot_of if x is not None], default=0)
        out.append({"bits": bits, "freq": freq, "assignment": assignment,
                    "loads": loads, "valid": valid, "reason": reason,
                    "makespan": makespan})
    return out

decoded = decode_scheduling_counts(counts_str, J, S, capacities, precedences)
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

export function generateSolBundleQuboScheduling(
  selectedScenario: any,
  solParams: any,
  graphData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: SchedulingInput = schedulingInputFromGraph(scenarioId, graphData);
  const problem = buildSchedulingQubo(input);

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
    ? `CODICE PER QPU SOL — A4 QUBO Scheduling (${scenarioId})`
    : `CODICE PER EMULATORE HPC — A4 QUBO Scheduling (${scenarioId})`;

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
 export function schedulingInputFromGraph(
  scenarioId: string,
  graphData?: {
    numNodes?: number;
    edges?: Array<[number, number]>;
    weights?: number[];
    coordsUm?: Array<[number, number]>;
    rydbergRadiusUm?: number;
  },
): SchedulingInput {
  const n = graphData?.numNodes;
  if (typeof n === 'number' && n >= 2) {
    const J = Math.min(n, 256);
    const S = Math.max(2, J); // 1 slot per job
    const rawW = graphData?.weights ?? [];
    const weights: number[] = Array.from({ length: J }, (_, i) => {
      const w = rawW[i];
      return typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : 1;
    });
    const cap = Math.max(1, Math.ceil(J / S));
    const jobs: SchedulingJob[] = weights.map((w, i) => ({ id: `j${i + 1}`, weight: w }));
    const slots: SchedulingSlot[] = Array.from({ length: S }, (_, s) => ({ id: `s${s + 1}`, capacity: cap }));
    const edges = graphData?.edges ?? [];
    const precedences: SchedulingPrecedence[] = edges
      .filter(([u, v]) => u < J && v < J && u !== v)
      .map(([u, v]) => ({ before: `j${u + 1}`, after: `j${v + 1}` }));
    return { jobs, slots, precedences };
  }
  return defaultSchedulingInstance(scenarioId); // fallback hardcoded
}

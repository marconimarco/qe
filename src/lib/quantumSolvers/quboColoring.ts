// src/lib/quantumSolvers/quboColoring.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * A5 QUBO Graph Coloring — Pilota archetipo A5
 *
 * Scenari: sec-frequenze, sec-slicing, sec-colorazione-grafi
 *
 * Formulazione QUBO (Q upper-triangular, N = V*K variabili):
 *   x_{v,c} ∈ {0,1}, k = v*K + c, v∈[0,V-1] vertici, c∈[0,K-1] colori
 *
 *   Vincolo 1 (hard, P1) — ogni vertice in esattamente 1 colore:
 *     P1 * (Σ_c x_{v,c} − 1)^2
 *       diag: −P1; off-diag stesso vertice: +2P1
 *
 *   Vincolo 2 (hard, P2) — archi adiacenti con colori diversi:
 *     per ogni arco (u,v) e colore c: P2 * x_{u,c} * x_{v,c}
 *       off-diag (u,c)-(v,c): +2P2
 *
 *   Obiettivo (soft, P3) — minimizza indice colore pesato:
 *     + P3 · w_v · c sulla diag x_{v,c}
 *
 *   P1 = 10 · (V+K)^2 · max_w   (dominante)
 *   P2 = 10 · (V+K) · max_w
 *   P3 = 1
 *
 * Register Pulser: N = V*K atomi (grid 2D).
 * Decode: top-K counts → validazione → coloring + colorsUsed.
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

export interface ColoringInput {
  numNodes: number;
  numColors: number;
  edges: Array<[number, number]>;
  weights: number[];
}

export interface ColoringProblem {
  V: number;
  K: number;
  N: number;
  Q: number[][];
  weights: number[];
  edges: Array<[number, number]>;
  P1: number;
  P2: number;
  P3: number;
}

export interface ColoringValidation {
  valid: boolean;
  reason: string | null;
  coloring: Record<number, number>; // vertice -> colore
  colorsUsed: number;
}

export interface ColoringDecodeResult extends ColoringValidation {
  selectedNodes: Array<{ index: number; vertex: number; color: number }>;
  topSolutions: Array<{
    bits: number[];
    energy: number;
    frequency: number;
    coloring: Record<number, number>;
    valid: boolean;
    reason: string | null;
  }>;
}

// ---------- QUBO CONSTRUCTION ----------

export function buildColoringQubo(input: ColoringInput): ColoringProblem {
  const { numNodes: V, numColors: K, edges, weights } = input;
  const N = V * K;
  if (V < 2 || K < 2) throw new Error('ColoringInput: V e K devono essere >= 2');
  const maxW = Math.max(...weights.map((w) => Math.max(w, 1)), 1);

  const P1 = 10 * Math.pow(V + K, 2) * maxW;
  const P2 = 10 * (V + K) * maxW;
  const P3 = 1;

  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0));

  // Vincolo 1 + obiettivo
  for (let v = 0; v < V; v++) {
    const wv = weights[v] ?? 1;
    for (let c = 0; c < K; c++) {
      const k = v * K + c;
      Q[k][k] += -P1 + P3 * wv * c;
    }
    for (let c1 = 0; c1 < K; c1++) {
      for (let c2 = c1 + 1; c2 < K; c2++) {
        const k1 = v * K + c1;
        const k2 = v * K + c2;
        Q[Math.min(k1, k2)][Math.max(k1, k2)] += 2 * P1;
      }
    }
  }

  // Vincolo 2: archi adiacenti → colori diversi
  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= V || v >= V) continue;
    for (let c = 0; c < K; c++) {
      const k1 = u * K + c;
      const k2 = v * K + c;
      Q[Math.min(k1, k2)][Math.max(k1, k2)] += 2 * P2;
    }
  }

  return { V, K, N, Q, weights, edges, P1, P2, P3 };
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

export function is_valid_coloring(
  bits: number[],
  input: ColoringInput,
): ColoringValidation {
  const { numNodes: V, numColors: K, edges } = input;
  const coloring: Record<number, number> = {};
  const colorOf = new Array<number>(V).fill(-1);

  for (let v = 0; v < V; v++) {
    const assigned: number[] = [];
    for (let c = 0; c < K; c++) {
      if (bits[v * K + c] === 1) assigned.push(c);
    }
    if (assigned.length === 0) {
      return { valid: false, reason: `VERTICE_NON_COLORATO v=${v}`, coloring, colorsUsed: 0 };
    }
    if (assigned.length > 1) {
      return {
        valid: false,
        reason: `VERTICE_MULTICOLORE v=${v} colors=${assigned.join(',')}`,
        coloring, colorsUsed: 0,
      };
    }
    colorOf[v] = assigned[0];
    coloring[v] = assigned[0];
  }

  for (const [u, v] of edges) {
    if (u < 0 || v < 0 || u >= V || v >= V || u === v) continue;
    if (colorOf[u] === colorOf[v]) {
      return {
        valid: false,
        reason: `CONFLITTO_COLORI u=${u} v=${v} color=${colorOf[u]}`,
        coloring, colorsUsed: new Set(colorOf).size,
      };
    }
  }

  return {
    valid: true,
    reason: null,
    coloring,
    colorsUsed: new Set(colorOf).size,
  };
}

// ---------- DECODE ----------

export function decode_coloring_counts(
  counts: Record<string, number>,
  input: ColoringInput,
  topK = 5,
): ColoringDecodeResult {
  const problem = buildColoringQubo(input);
  const { V, K, N } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_coloring(bits, input);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      coloring: v.coloring,
      valid: v.valid,
      reason: v.reason,
    };
  });

  const selectedNodes: Array<{ index: number; vertex: number; color: number }> = [];
  if (entries.length > 0) {
    const top = /^[01]+$/.test(entries[0][0])
      ? entries[0][0].padStart(N, '0').slice(-N)
      : BigInt(entries[0][0]).toString(2).padStart(N, '0').slice(-N);
    for (let v = 0; v < V; v++) {
      for (let c = 0; c < K; c++) {
        const k = v * K + c;
        if (top[k] === '1') {
          selectedNodes.push({ index: k, vertex: v, color: c });
        }
      }
    }
  }

  const top = topSolutions[0];
  if (!top) {
    return {
      valid: false,
      reason: 'NO_SOLUTIONS',
      coloring: {},
      colorsUsed: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_coloring(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    coloring: v.coloring,
    colorsUsed: v.colorsUsed,
    selectedNodes,
    topSolutions,
  };
}

// ---------- DEFAULT INSTANCES ----------

export function defaultColoringInstance(scenarioId: string): ColoringInput {
  // fallback hardcoded per scenario (se graphData mancante)
  const V = 5;
  const K = Math.ceil(Math.sqrt(V)) + 1;
  const edges: Array<[number, number]> = [[0,1],[1,2],[2,3],[3,4],[0,4]];
  const weights = Array.from({ length: V }, () => 1);
  return { numNodes: V, numColors: K, edges, weights };
}

// ---------- PYTHON GENERATORS ----------

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: ColoringProblem, scenarioId: string): string {
  const { N, Q, weights, edges, V, K, P1, P2, P3 } = problem;
  return `#!/usr/bin/env python3
# QPU script — A5 QUBO Graph Coloring — scenario: ${scenarioId}
# Generato da quboColoring.ts (BLOCCO 7)
import os, json
import numpy as np

V = ${V}
K = ${K}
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
    raise NotImplementedError("QRMI hook: replicare da A1/A2/A3/A4/A6")
except ImportError:
    print("[WARN] qrmi non disponibile — solo generazione sequence")

def decode_coloring_counts(counts, V, K, edges):
    out = []
    N = V * K
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        color_of = [-1] * V
        coloring = {}
        valid, reason = True, None
        for v in range(V):
            assigned = [c for c in range(K) if bits[v * K + c] == 1]
            if len(assigned) == 0:
                valid, reason = False, f"VERTICE_NON_COLORATO v={v}"; break
            if len(assigned) > 1:
                valid, reason = False, f"VERTICE_MULTICOLORE v={v}"; break
            color_of[v] = assigned[0]
            coloring[v] = assigned[0]
        if valid:
            for (u, v) in edges:
                if u >= 0 and v >= 0 and u < V and v < V and u != v:
                    if color_of[u] == color_of[v]:
                        valid, reason = False, f"CONFLITTO_COLORI u={u} v={v}"; break
        colors_used = len(set(c for c in color_of if c >= 0)) if valid else 0
        out.append({"bits": bits, "freq": freq, "coloring": coloring,
                    "valid": valid, "reason": reason, "colors_used": colors_used})
    return out

if os.path.exists(RESULTS_FILE):
    with open(RESULTS_FILE) as f:
        raw = json.load(f)
    counts = raw.get("counts", {})
    decoded = decode_coloring_counts(counts, V, K, edges)
    print(json.dumps({"decoded": decoded}, indent=2))
`;
}

function buildEmulatorScript(problem: ColoringProblem, scenarioId: string): string {
  const { N, Q, weights, edges, V, K } = problem;
  return `#!/usr/bin/env python3
# Emulator script — A5 QUBO Graph Coloring — scenario: ${scenarioId}
# Generato da quboColoring.ts (BLOCCO 7)
import json
import numpy as np
from pulser import Register, Sequence, Pulse
from pulser.devices import MockDevice
from pulser_simulation import QutipEmulator

V = ${V}
K = ${K}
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

def decode_coloring_counts(counts, V, K, edges):
    out = []
    N = V * K
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        color_of = [-1] * V
        coloring = {}
        valid, reason = True, None
        for v in range(V):
            assigned = [c for c in range(K) if bits[v * K + c] == 1]
            if len(assigned) == 0:
                valid, reason = False, f"VERTICE_NON_COLORATO v={v}"; break
            if len(assigned) > 1:
                valid, reason = False, f"VERTICE_MULTICOLORE v={v}"; break
            color_of[v] = assigned[0]
            coloring[v] = assigned[0]
        if valid:
            for (u, v) in edges:
                if u >= 0 and v >= 0 and u < V and v < V and u != v:
                    if color_of[u] == color_of[v]:
                        valid, reason = False, f"CONFLITTO_COLORI u={u} v={v}"; break
        colors_used = len(set(c for c in color_of if c >= 0)) if valid else 0
        out.append({"bits": bits, "freq": freq, "coloring": coloring,
                    "valid": valid, "reason": reason, "colors_used": colors_used})
    return out

decoded = decode_coloring_counts(counts_str, V, K, edges)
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

export function generateSolBundleQuboColoring(
  selectedScenario: any,
  solParams: any,
  graphData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: ColoringInput = coloringInputFromGraph(scenarioId, graphData);
  const problem = buildColoringQubo(input);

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
    ? `CODICE PER QPU SOL — A5 QUBO Graph Coloring (${scenarioId})`
    : `CODICE PER EMULATORE HPC — A5 QUBO Graph Coloring (${scenarioId})`;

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

export function coloringInputFromGraph(
  scenarioId: string,
  graphData?: {
    numNodes?: number;
    edges?: Array<[number, number]>;
    weights?: number[];
    coordsUm?: Array<[number, number]>;
    rydbergRadiusUm?: number;
  },
): ColoringInput {
  const n = graphData?.numNodes;
  if (typeof n === 'number' && n >= 2) {
    const V = Math.min(n, 256);
    const K = Math.max(2, Math.ceil(Math.sqrt(V)) + 1);
    const rawW = graphData?.weights ?? [];
    const weights: number[] = Array.from({ length: V }, (_, i) => {
      const w = rawW[i];
      return typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : 1;
    });
    const edges = (graphData?.edges ?? []).filter(
      ([u, v]) => u >= 0 && v >= 0 && u < V && v < V && u !== v,
    );
    return { numNodes: V, numColors: K, edges, weights };
  }
  return defaultColoringInstance(scenarioId);
}
// src/lib/quantumSolvers/quboBusiness.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * A8 QUBO Generic Business — Gruppo 1 (selezione con cardinalità + conflitti)
 *
 * Scenari: fin-aml, fin-scoring, san-hla
 *
 * Formulazione QUBO (Q upper-triangular, N variabili binarie x_i):
 *   x_i ∈ {0,1}, i∈[0,N-1] item/asset/paziente selezionato
 *
 *   Vincolo 1 (hard, P1) — cardinalità: esattamente k selezionati
 *     P1 * (Σ_i x_i − k)^2
 *       diag: P1 − 2·P1·k
 *       off-diag (tutti i i<j): +2P1
 *
 *   Vincolo 2 (hard, P3) — conflitti da archi (non entrambi selezionati)
 *     per ogni arco (u,v): P3 · x_u · x_v
 *       off-diag (u,v): +2P3
 *
 *   Obiettivo (soft, P2) — massimizza valore:
 *     − P2 · w_i · x_i  sulla diag x_i
 *
 *   P1 = 10 · N² · max_w   (dominante)
 *   P2 = 10 · N · max_w
 *   P3 = 10 · max_w
 *
 *   k = ceil(N/2) (default)
 *
 * Register Pulser: N atomi (grid 2D).
 * Decode: top-K counts → validazione → selectedSet + selectedCount + totalValue.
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

export interface BusinessInput {
  numNodes: number;
  cardinality: number;
  edges: Array<[number, number]>;
  weights: number[];
}

export interface BusinessProblem {
  N: number;
  k: number;
  Q: number[][];
  weights: number[];
  edges: Array<[number, number]>;
  P1: number;
  P2: number;
  P3: number;
}

export interface BusinessValidation {
  valid: boolean;
  reason: string | null;
  selectedSet: number[];
  selectedCount: number;
  totalValue: number;
}

export interface BusinessDecodeResult extends BusinessValidation {
  selectedNodes: Array<{ index: number; nodeId: string }>;
  topSolutions: Array<{
    bits: number[];
    energy: number;
    frequency: number;
    selectedSet: number[];
    selectedCount: number;
    totalValue: number;
    valid: boolean;
    reason: string | null;
  }>;
}

// ---------- QUBO CONSTRUCTION ----------

export function buildBusinessQubo(input: BusinessInput): BusinessProblem {
  const { numNodes: N, cardinality: k, edges, weights } = input;
  if (N < 2) throw new Error('BusinessInput: N deve essere >= 2');
  const kEff = Math.max(0, Math.min(N, k));
  const maxW = Math.max(...weights.map((w) => Math.max(w, 1)), 1);

  const P1 = 10 * N * N * maxW;
  const P2 = 10 * N * maxW;
  const P3 = 10 * maxW;

  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0));

  // Cardinalità P1·(Σx − k)² + obiettivo −P2·w_i·x_i
  for (let i = 0; i < N; i++) {
    Q[i][i] += P1 - 2 * P1 * kEff;
    Q[i][i] += -P2 * (weights[i] ?? 1);
  }
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      Q[i][j] += 2 * P1;
    }
  }

  // Conflitti
  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= N || v >= N) continue;
    Q[Math.min(u, v)][Math.max(u, v)] += 2 * P3;
  }

  return { N, k: kEff, Q, weights, edges, P1, P2, P3 };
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

export function is_valid_business(
  bits: number[],
  input: BusinessInput,
): BusinessValidation {
  const { numNodes: N, cardinality: k, edges, weights } = input;
  const selectedSet: number[] = [];
  for (let i = 0; i < N; i++) if (bits[i] === 1) selectedSet.push(i);
  const selectedCount = selectedSet.length;
  const totalValue = selectedSet.reduce((s, i) => s + (weights[i] ?? 1), 0);

  if (selectedCount !== k) {
    return {
      valid: false,
      reason: `CARDINALITA_ERRATA count=${selectedCount} atteso=${k}`,
      selectedSet, selectedCount, totalValue,
    };
  }

  for (const [u, v] of edges) {
    if (u === v || u < 0 || v < 0 || u >= N || v >= N) continue;
    if (bits[u] === 1 && bits[v] === 1) {
      return {
        valid: false,
        reason: `CONFLITTO_SELEZIONE u=${u} v=${v}`,
        selectedSet, selectedCount, totalValue,
      };
    }
  }

  return { valid: true, reason: null, selectedSet, selectedCount, totalValue };
}

// ---------- DECODE ----------

export function decode_business_counts(
  counts: Record<string, number>,
  input: BusinessInput,
  topK = 5,
): BusinessDecodeResult {
  const problem = buildBusinessQubo(input);
  const { N } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_business(bits, input);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      selectedSet: v.selectedSet,
      selectedCount: v.selectedCount,
      totalValue: v.totalValue,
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
      selectedSet: [],
      selectedCount: 0,
      totalValue: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_business(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    selectedSet: v.selectedSet,
    selectedCount: v.selectedCount,
    totalValue: v.totalValue,
    selectedNodes,
    topSolutions,
  };
}

// ---------- DEFAULT INSTANCES ----------

export function defaultBusinessInstance(scenarioId: string): BusinessInput {
  const N = 5;
  const edges: Array<[number, number]> = [[0,1],[1,2],[2,3],[3,4],[0,4]];
  const weights = Array.from({ length: N }, () => 1);
  const cardinality = businessCardinalityForScenario(scenarioId, N);
  return { numNodes: N, cardinality, edges, weights };
}

// ---------- PYTHON GENERATORS ----------

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: BusinessProblem, scenarioId: string): string {
  const { N, k, Q, weights, edges, P1, P2, P3 } = problem;

  const montecarloBlock = scenarioId === 'fin-var-cvar' ? `
def decode_montecarlo_counts(counts, N, K, edges, weights):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        selected = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        if len(selected) != K:
            valid, reason = False, f"CARDINALITA_ERRATA count={len(selected)} atteso={K}"
        if valid:
            for (u, v) in edges:
                if 0 <= u < N and 0 <= v < N and u != v and bits[u] == 1 and bits[v] == 1:
                    valid, reason = False, f"CONFLITTO_SELEZIONE u={u} v={v}"; break
        losses = [float(weights[i]) for i in selected]
        VaR_95 = min(losses) if losses else 0.0
        CVaR_95 = sum(losses) / len(losses) if losses else 0.0
        out.append({"bits": bits, "freq": freq, "selected_set": selected,
                    "selected_count": len(selected), "VaR_95": VaR_95, "CVaR_95": CVaR_95,
                    "valid": valid, "reason": reason})
    return out
` : '';

  const decodeCall = scenarioId === 'fin-var-cvar'
    ? 'decoded = decode_montecarlo_counts(counts, N, K, edges, weights)'
    : 'decoded = decode_business_counts(counts, N, K, edges, weights)';

  return `#!/usr/bin/env python3
# QPU script — A8 QUBO Generic Business — scenario: ${scenarioId}
# Generato da quboBusiness.ts (BLOCCO 9)
import os, json
import numpy as np

N = ${N}
K = ${k}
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
    raise NotImplementedError("QRMI hook: replicare da A1/A2/A3/A4/A5/A6/A7")
except ImportError:
    print("[WARN] qrmi non disponibile — solo generazione sequence")

def decode_business_counts(counts, N, K, edges, weights):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        selected = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        if len(selected) != K:
            valid, reason = False, f"CARDINALITA_ERRATA count={len(selected)} atteso={K}"
        if valid:
            for (u, v) in edges:
                if 0 <= u < N and 0 <= v < N and u != v and bits[u] == 1 and bits[v] == 1:
                    valid, reason = False, f"CONFLITTO_SELEZIONE u={u} v={v}"; break
        total_value = float(sum(weights[i] for i in selected))
        out.append({"bits": bits, "freq": freq, "selected_set": selected,
                    "selected_count": len(selected), "total_value": total_value,
                    "valid": valid, "reason": reason})
    return out

${montecarloBlock}

if os.path.exists(RESULTS_FILE):
    with open(RESULTS_FILE) as f:
        raw = json.load(f)
    counts = raw.get("counts", {})
    ${decodeCall}
    print(json.dumps({"decoded": decoded}, indent=2))
`;
}

function buildEmulatorScript(problem: BusinessProblem, scenarioId: string): string {
  const { N, k, Q, weights, edges } = problem;

  const montecarloBlock = scenarioId === 'fin-var-cvar' ? `
def decode_montecarlo_counts(counts, N, K, edges, weights):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        selected = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        if len(selected) != K:
            valid, reason = False, f"CARDINALITA_ERRATA count={len(selected)} atteso={K}"
        if valid:
            for (u, v) in edges:
                if 0 <= u < N and 0 <= v < N and u != v and bits[u] == 1 and bits[v] == 1:
                    valid, reason = False, f"CONFLITTO_SELEZIONE u={u} v={v}"; break
        losses = [float(weights[i]) for i in selected]
        VaR_95 = min(losses) if losses else 0.0
        CVaR_95 = sum(losses) / len(losses) if losses else 0.0
        out.append({"bits": bits, "freq": freq, "selected_set": selected,
                    "selected_count": len(selected), "VaR_95": VaR_95, "CVaR_95": CVaR_95,
                    "valid": valid, "reason": reason})
    return out
` : '';

  const decodeCall = scenarioId === 'fin-var-cvar'
    ? 'decoded = decode_montecarlo_counts(counts_str, N, K, edges, weights)'
    : 'decoded = decode_business_counts(counts_str, N, K, edges, weights)';

  return `#!/usr/bin/env python3
# Emulator script — A8 QUBO Generic Business — scenario: ${scenarioId}
# Generato da quboBusiness.ts (BLOCCO 9)
import json
import numpy as np
from pulser import Register, Sequence, Pulse
from pulser.devices import MockDevice
from pulser_simulation import QutipEmulator

N = ${N}
K = ${k}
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

def decode_business_counts(counts, N, K, edges, weights):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        selected = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        if len(selected) != K:
            valid, reason = False, f"CARDINALITA_ERRATA count={len(selected)} atteso={K}"
        if valid:
            for (u, v) in edges:
                if 0 <= u < N and 0 <= v < N and u != v and bits[u] == 1 and bits[v] == 1:
                    valid, reason = False, f"CONFLITTO_SELEZIONE u={u} v={v}"; break
        total_value = float(sum(weights[i] for i in selected))
        out.append({"bits": bits, "freq": freq, "selected_set": selected,
                    "selected_count": len(selected), "total_value": total_value,
                    "valid": valid, "reason": reason})
    return out

${montecarloBlock}

${decodeCall}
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

export function generateSolBundleQuboBusiness(
  selectedScenario: any,
  solParams: any,
  graphData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: BusinessInput = businessInputFromGraph(scenarioId, graphData);
  const problem = buildBusinessQubo(input);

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
    ? `CODICE PER QPU SOL — A8 QUBO Business (${scenarioId})`
    : `CODICE PER EMULATORE HPC — A8 QUBO Business (${scenarioId})`;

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

export function businessInputFromGraph(
  scenarioId: string,
  graphData?: {
    numNodes?: number;
    edges?: Array<[number, number]>;
    weights?: number[];
    coordsUm?: Array<[number, number]>;
    rydbergRadiusUm?: number;
  },
): BusinessInput {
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
    const cardinality = businessCardinalityForScenario(scenarioId, N);
    return { numNodes: N, cardinality, edges, weights };
  }
  return defaultBusinessInstance(scenarioId);
}

export interface MonteCarloDecodeResult {
  valid: boolean;
  reason: string | null;
  selectedSet: number[];
  selectedCount: number;
  VaR_95: number;
  CVaR_95: number;
  selectedNodes: Array<{ index: number; nodeId: string }>;
  topSolutions: Array<{
    bits: number[];
    energy: number;
    frequency: number;
    selectedSet: number[];
    selectedCount: number;
    VaR_95: number;
    CVaR_95: number;
    valid: boolean;
    reason: string | null;
  }>;
}

export function decode_montecarlo_counts(
  counts: Record<string, number>,
  input: BusinessInput,
  topK = 5,
): MonteCarloDecodeResult {
  const problem = buildBusinessQubo(input);
  const { N, k } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const computeVaRCVaR = (selected: number[]) => {
    if (selected.length === 0) return { VaR_95: 0, CVaR_95: 0 };
    const losses = selected.map((i) => input.weights[i] ?? 0);
    const VaR_95 = Math.min(...losses);
    const CVaR_95 = losses.reduce((s, l) => s + l, 0) / losses.length;
    return { VaR_95, CVaR_95 };
  };

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_business(bits, input);
    const { VaR_95, CVaR_95 } = computeVaRCVaR(v.selectedSet);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      selectedSet: v.selectedSet,
      selectedCount: v.selectedCount,
      VaR_95,
      CVaR_95,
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
      selectedSet: [],
      selectedCount: 0,
      VaR_95: 0,
      CVaR_95: 0,
      selectedNodes,
      topSolutions,
    };
  }

  return {
    valid: top.valid,
    reason: top.reason,
    selectedSet: top.selectedSet,
    selectedCount: top.selectedCount,
    VaR_95: top.VaR_95,
    CVaR_95: top.CVaR_95,
    selectedNodes,
    topSolutions,
  };
}

export function businessCardinalityForScenario(scenarioId: string, N: number): number {
  // D1 Monte Carlo: k = ceil(N * 0.05) per VaR/CVaR 95%
  if (scenarioId === 'fin-var-cvar') {
    return Math.max(1, Math.ceil(N * 0.05));
  }
  // Default A8 G1: k = ceil(N/2)
  return Math.max(1, Math.ceil(N / 2));
}
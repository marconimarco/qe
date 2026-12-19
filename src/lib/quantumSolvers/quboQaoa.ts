// src/lib/quantumSolvers/quboQaoa.ts
import type { GeneratedCodeBundle, ValidatedNoxQiskitData } from '../cinecaQuantumGenerator';
/**
 * C1 QAOA NOX — Pilota archetipo C1
 *
 * Scenari (NOX-QISKIT):
 *   fin-pricing-esotici, fin-stress-mc, sec-qkd, sec-ddos-q, sec-qaoa, san-grover
 *
 * Formulazione QAOA:
 *   n = numQubits (da ValidatedNoxQiskitData.numQubits, max 54)
 *   Hamiltoniana costo approssimata:
 *     H_C = Σ h_i·Z_i + Σ J_ij·Z_i·Z_j
 *   dove:
 *     h_i  = targetWeights[i] (o 0)
 *     J_ij = featuresMatrix[i][j] (se sampleCount >= n) o 0
 *
 *   Circuito Qiskit:
 *     - Hadamard su tutti i qubit
 *     - p layer QAOA: RZZ(γ, i, j) per ogni coppia + RX(2β, i)
 *     - misura finale
 *
 *   p = 2 (default)
 *
 * Decode: top-K counts → validazione → bestBits + bestCost + topSolutions.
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

export interface QaoaInput {
  numQubits: number;
  h: number[];        // campo (da targetWeights)
  J: number[][];      // accoppiamento (da featuresMatrix / adj)
  p: number;          // numero layer QAOA
}

export interface QaoaProblem {
  n: number;
  h: number[];
  J: number[][];
  p: number;
}

export interface QaoaValidation {
  valid: boolean;
  reason: string | null;
  bestBits: number[];
  bestCost: number;
}

export interface QaoaDecodeResult extends QaoaValidation {
  selectedNodes: Array<{ index: number; nodeId: string }>;
  topSolutions: Array<{
    bits: number[];
    cost: number;
    frequency: number;
    valid: boolean;
    reason: string | null;
  }>;
}

// ---------- QUBO / COST ----------

export function buildQaoaProblem(input: QaoaInput): QaoaProblem {
  const n = Math.min(Math.max(2, input.numQubits), 54);
  const p = Math.max(1, Math.min(10, input.p));
  const h = Array.from({ length: n }, (_, i) => input.h[i] ?? 0);
  const J: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      i < j ? (input.J[i]?.[j] ?? 0) : 0,
    ),
  );
  return { n, h, J, p };
}

export function qaoaCost(bits: number[], h: number[], J: number[][]): number {
  const n = bits.length;
  let c = 0;
  for (let i = 0; i < n; i++) {
    const z = bits[i] ? -1 : 1; // x=1 → z=-1, x=0 → z=+1
    c += h[i] * z;
  }
  for (let i = 0; i < n; i++) {
    const zi = bits[i] ? -1 : 1;
    for (let j = i + 1; j < n; j++) {
      const zj = bits[j] ? -1 : 1;
      c += J[i][j] * zi * zj;
    }
  }
  return c;
}

// ---------- VALIDATION ----------

export function is_valid_qaoa(
  bits: number[],
  input: QaoaInput,
): QaoaValidation {
  const problem = buildQaoaProblem(input);
  if (bits.length !== problem.n) {
    return {
      valid: false,
      reason: `DIMENSIONE_ERRATA bits=${bits.length} atteso=${problem.n}`,
      bestBits: bits,
      bestCost: 0,
    };
  }
  const cost = qaoaCost(bits, problem.h, problem.J);
  return { valid: true, reason: null, bestBits: bits, bestCost: cost };
}

// ---------- DECODE ----------

export function decode_qaoa_counts(
  counts: Record<string, number>,
  input: QaoaInput,
  topK = 5,
): QaoaDecodeResult {
  const problem = buildQaoaProblem(input);
  const { n } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(n, '0').slice(-n)
      : BigInt(bitstr).toString(2).padStart(n, '0').slice(-n);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_qaoa(bits, input);
    return {
      bits,
      cost: v.bestCost,
      frequency: freq,
      valid: v.valid,
      reason: v.reason,
    };
  });

  const selectedNodes: Array<{ index: number; nodeId: string }> = [];
  if (entries.length > 0) {
    const top = /^[01]+$/.test(entries[0][0])
      ? entries[0][0].padStart(n, '0').slice(-n)
      : BigInt(entries[0][0]).toString(2).padStart(n, '0').slice(-n);
    for (let i = 0; i < n; i++) {
      if (top[i] === '1') selectedNodes.push({ index: i, nodeId: `q${i + 1}` });
    }
  }

  const top = topSolutions[0];
  if (!top) {
    return {
      valid: false,
      reason: 'NO_SOLUTIONS',
      bestBits: [],
      bestCost: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_qaoa(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    bestBits: v.bestBits,
    bestCost: v.bestCost,
    selectedNodes,
    topSolutions,
  };
}

// ---------- DEFAULT INSTANCES ----------

export function defaultQaoaInstance(scenarioId: string): QaoaInput {
  const n = 4;
  return {
    numQubits: n,
    h: Array.from({ length: n }, () => 1),
    J: Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i < j ? 1 : 0)),
    ),
    p: 2,
  };
}

// ---------- PYTHON GENERATORS (Qiskit) ----------

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: QaoaProblem, scenarioId: string): string {
  const { n, h, J, p } = problem;
  return `#!/usr/bin/env python3
# QPU script — C1 QAOA NOX — scenario: ${scenarioId}
# Generato da quboQaoa.ts (BLOCCO 11)
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
import numpy as np

n = ${n}
p_layers = ${p}
h = np.array(${pyList(h)})
J = np.array(${pyMatrix(J)})

# --- Costruzione circuito QAOA ---
qc = QuantumCircuit(n, n)
qc.h(range(n))

# layer QAOA
for layer in range(p_layers):
    gamma = 0.5 * (layer + 1)
    beta = 0.5 * (layer + 1)
    for i in range(n):
        for j in range(i + 1, n):
            if J[i, j] != 0:
                qc.rzz(gamma * J[i, j], i, j)
    for i in range(n):
        if h[i] != 0:
            qc.rz(gamma * h[i], i)
        qc.rx(2 * beta, i)

qc.measure(range(n), range(n))

# --- Esecuzione su AerSimulator (pre-check) ---
backend = AerSimulator()
qc_t = transpile(qc, backend=backend, optimization_level=1)
job = backend.run(qc_t, shots=1024)
counts = job.result().get_counts()

# --- Decode ---
def decode_qaoa_counts(counts, n, h, J):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(n, '0')[-n:]]
        z = [(-1 if b == 1 else 1) for b in bits]
        cost = sum(h[i] * z[i] for i in range(n))
        for i in range(n):
            for j in range(i + 1, n):
                cost += J[i, j] * z[i] * z[j]
        out.append({"bits": bits, "freq": freq, "cost": float(cost), "valid": True, "reason": None})
    return out

decoded = decode_qaoa_counts(counts, n, h, J)
print(decoded)
`;
}

function buildEmulatorScript(problem: QaoaProblem, scenarioId: string): string {
  const { n, h, J, p } = problem;
  return `#!/usr/bin/env python3
# Emulator script — C1 QAOA NOX — scenario: ${scenarioId}
# Generato da quboQaoa.ts (BLOCCO 11)
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator
import numpy as np

n = ${n}
p_layers = ${p}
h = np.array(${pyList(h)})
J = np.array(${pyMatrix(J)})

qc = QuantumCircuit(n, n)
qc.h(range(n))
for layer in range(p_layers):
    gamma = 0.5 * (layer + 1)
    beta = 0.5 * (layer + 1)
    for i in range(n):
        for j in range(i + 1, n):
            if J[i, j] != 0:
                qc.rzz(gamma * J[i, j], i, j)
    for i in range(n):
        if h[i] != 0:
            qc.rz(gamma * h[i], i)
        qc.rx(2 * beta, i)
qc.measure(range(n), range(n))

backend = AerSimulator()
qc_t = transpile(qc, backend=backend, optimization_level=1)
job = backend.run(qc_t, shots=1024)
counts = job.result().get_counts()

def decode_qaoa_counts(counts, n, h, J):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(n, '0')[-n:]]
        z = [(-1 if b == 1 else 1) for b in bits]
        cost = sum(h[i] * z[i] for i in range(n))
        for i in range(n):
            for j in range(i + 1, n):
                cost += J[i, j] * z[i] * z[j]
        out.append({"bits": bits, "freq": freq, "cost": float(cost), "valid": True, "reason": None})
    return out

decoded = decode_qaoa_counts(counts, n, h, J)
print(decoded)
`;
}

function buildSlurmScript(scenarioId: string, mode: 'qpu' | 'emulator'): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_nox_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_${mode === 'qpu' ? 'NOX' : 'CPU_LEONARDO'}>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=${mode === 'qpu' ? 4 : 8}
#SBATCH --time=${mode === 'qpu' ? '00:15:00' : '00:25:00'}
#SBATCH --output=nox_job_%j.out
#SBATCH --error=nox_job_%j.err

module purge
module load qiskit

export HYBRID_MAX_ITER=30

echo "Avvio job NOX (${mode === 'qpu' ? 'QPU IQM' : 'EMULATORE HPC'}) — scenario=${scenarioId}"
python3 nox_qaoa_${tag}.py
`;
}

// ---------- PUBLIC GENERATOR ----------

export function generateSolBundleQuboQaoa(
  selectedScenario: any,
  noxParams: any,
  noxData: ValidatedNoxQiskitData,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: QaoaInput = qaoaInputFromNox(scenarioId, noxData, noxParams);
  const problem = buildQaoaProblem(input);

  const modeStr = String(executionMode ?? '').toUpperCase();
  const isQpu =
    modeStr.includes('QPU') ||
    modeStr.includes('QUANTUM') ||
    modeStr.includes('NOX');
  const mode: 'qpu' | 'emulator' = isQpu ? 'qpu' : 'emulator';

  const pythonCode =
    mode === 'qpu'
      ? buildQpuScript(problem, scenarioId)
      : buildEmulatorScript(problem, scenarioId);

  const slurmScript = buildSlurmScript(scenarioId, mode);

  const machine = 'NOX';
  const machineBanner = isQpu
    ? `CODICE PER QPU NOX — C1 QAOA (${scenarioId})`
    : `CODICE PER EMULATORE HPC — C1 QAOA (${scenarioId})`;

  const pythonFilename = `nox_qaoa_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_nox_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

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

export function qaoaInputFromNox(
  scenarioId: string,
  noxData?: {
    numQubits?: number;
    featuresMatrix?: number[][];
    targetWeights?: number[];
    sampleCount?: number;
    featureCount?: number;
  },
  noxParams?: { maxIter?: number; pLayers?: number },
): QaoaInput {
  const n = noxData?.numQubits;
  if (typeof n === 'number' && n >= 2) {
    const N = Math.min(n, 54);
    const h = Array.from({ length: N }, (_, i) => noxData?.targetWeights?.[i] ?? 1);
    const fm = noxData?.featuresMatrix ?? [];
    const J: number[][] = Array.from({ length: N }, (_, i) =>
      Array.from({ length: N }, (_, j) => {
        if (i >= j) return 0;
        const row = fm[i] ?? [];
        const val = row[j] ?? 0;
        return Number.isFinite(val) ? val : 0;
      }),
    );
    // p configurabile: pLayers diretto, altrimenti derivato da maxIter (default 2)
    const pRaw =
      typeof noxParams?.pLayers === 'number'
        ? noxParams.pLayers
        : typeof noxParams?.maxIter === 'number'
          ? Math.max(1, Math.floor(noxParams.maxIter / 15))
          : 2;
    const p = Math.max(1, Math.min(10, pRaw));
    return { numQubits: N, h, J, p };
  }
  return defaultQaoaInstance(scenarioId);
}
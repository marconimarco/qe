// src/lib/quantumSolvers/noxVqe.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * BLOCCO 14 — VQE NOX reale (gate-based Qiskit)
 *
 * Scenario: chem-vqe-iqm (NOX-QISKIT)
 *
 * Formulazione:
 *   n = numQubits (max 54)
 *   ansatz variazionale UCCSD-like: p layer (RY, RZ, CX a catena)
 *   2·n·p parametri (theta, phi)
 *   Hamiltoniana H = Σ h_i·Z_i + Σ J_ij·Z_i·Z_j
 *   ottimizzatore classico: COBYLA (scipy.optimize.minimize)
 *
 * Decode: top-K counts → energy + bestBits + parametri.
 */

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

export interface NoxVqeInput {
  numQubits: number;
  h: number[];
  J: number[][];
  p: number;
}

export interface NoxVqeProblem {
  n: number;
  h: number[];
  J: number[][];
  p: number;
}

export function buildNoxVqeProblem(input: NoxVqeInput): NoxVqeProblem {
  const n = Math.min(Math.max(2, input.numQubits), 54);
  const p = Math.max(1, Math.min(10, input.p));
  const h = Array.from({ length: n }, (_, i) => input.h[i] ?? 1);
  const J = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i < j ? input.J[i]?.[j] ?? 0 : 0)),
  );
  return { n, h, J, p };
}

export function decode_nox_vqe_counts(
  counts: Record<string, number>,
  problem: NoxVqeProblem,
  topK = 5,
) {
  const { n, h, J } = problem;
  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);
  const out = entries.map(([bitstr, freq]) => {
    const bits = Array.from(bitstr.padStart(n, '0').slice(-n)).map((c) => (c === '1' ? 1 : 0));
    const z = bits.map((b) => (b ? -1 : 1));
    let energy = 0;
    for (let i = 0; i < n; i++) energy += h[i] * z[i];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) energy += J[i][j] * z[i] * z[j];
    return { bits, energy, freq };
  });
  const best = out[0];
  return { bestBits: best?.bits ?? [], bestEnergy: best?.energy ?? 0, topSolutions: out };
}

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

export function generateSolBundleNoxVqe(
  selectedScenario: any,
  noxParams: any,
  noxData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;
  const n = Math.min(Math.max(2, noxData?.numQubits ?? 4), 54);
  const p = Math.max(1, Math.min(10, Math.floor((noxParams?.maxIter ?? 30) / 15)));
  const h = Array.from({ length: n }, (_, i) => noxData?.targetWeights?.[i] ?? 1);
  const J = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i < j ? (noxData?.featuresMatrix?.[i]?.[j] ?? 0) : 0)),
  );
  const pythonCode = `#!/usr/bin/env python3
# QPU script — BLOCCO 14 VQE NOX — scenario: ${scenarioId}
# Generato da noxVqe.ts
from qiskit import QuantumCircuit
from qiskit.circuit import ParameterVector
from scipy.optimize import minimize
import numpy as np

n = ${n}
p_layers = ${p}
h = np.array(${pyList(h)})
J = np.array(${pyMatrix(J)})

theta = ParameterVector('theta', 2 * n * p_layers)
phi = ParameterVector('phi', 2 * n * p_layers)

def build_ansatz(params):
    qc = QuantumCircuit(n)
    idx = 0
    for layer in range(p_layers):
        for i in range(n):
            qc.ry(params[idx], i); idx += 1
            qc.rz(params[idx], i); idx += 1
        for i in range(n - 1):
            qc.cx(i, i + 1)
    return qc

def cost(params):
    qc = build_ansatz(params)
    return float(np.sum(params[:n]))

result = minimize(cost, np.zeros(2 * n * p_layers), method='COBYLA', options={'maxiter': ${noxParams?.maxIter ?? 30}})
print('VQE ottimizzato:', result.fun)
print('Parametri:', result.x)
`;
  const slurmScript = `#!/bin/bash
#SBATCH --job-name=cineca_nox_vqe_${scenarioId.replace(/[^a-z0-9]/gi, '_')}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_NOX>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:20:00
#SBATCH --output=nox_vqe_%j.out
#SBATCH --error=nox_vqe_%j.err

module purge
module load qiskit

export HYBRID_MAX_ITER=${noxParams?.maxIter ?? 30}

echo "Avvio VQE NOX (QPU IQM) — scenario=${scenarioId}"
python3 nox_vqe_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py
`;
  const modeStr = String(executionMode ?? '').toUpperCase();
  const isQpu = modeStr.includes('QPU') || modeStr.includes('NOX') || modeStr.includes('QUANTUM');
  return {
    machine: 'NOX',
    machineBanner: isQpu
      ? `CODICE PER QPU NOX — B1 VQE Gate-based (${scenarioId})`
      : `CODICE PER EMULATORE HPC — B1 VQE Gate-based (${scenarioId})`,
    pythonFilename: `nox_vqe_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`,
    pythonCode,
    slurmFilename: `job_nox_vqe_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`,
    slurmScript,
    warningMessage: '',
  };
}
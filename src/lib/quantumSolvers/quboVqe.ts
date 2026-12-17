// src/lib/quantumSolvers/quboVqe.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * B1 VQE Molecolare — Pilota archetipo B1
 *
 * Scenari (SOL-MOLECOLA):
 *   chem-vqe, chem-azoto, chem-docking, chem-superconduttori,
 *   chem-folding, chem-mof, chem-idrogeno, chem-magneti
 *
 * Formulazione QUBO (Q upper-triangular, N variabili binarie x_i):
 *   x_i ∈ {0,1}, i∈[0,N-1] atomi (occupato/non occupato)
 *
 *   Hamiltoniana approssimata:
 *     h_i = -energyCoeffs[i] - 0.1·Z_i
 *     J_ij = (Z_i·Z_j) / max(dist_ij, 0.5)
 *
 *   Vincolo (hard, P1) — cardinalità:
 *     P1 * (Σ_i x_i − n_e)^2
 *       diag: P1 − 2·P1·n_e
 *       off-diag: +2P1
 *
 *   P1 = 10 · N² · max(|h|, |J|)
 *
 * Register Pulser: N atomi (grid 2D, coordinate da coordsAngstrom proiettate).
 * Decode: top-K counts → validazione → selectedSet + electronicEnergy.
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

// ---------- TYPES ----------

export interface VqeInput {
  numAtoms: number;
  coordsAngstrom: Array<[number, number, number]>;
  atomicNumbers: number[];
  energyCoeffs: number[];
  numElectrons: number;
}

export interface VqeProblem {
  N: number;
  nE: number;
  Q: number[][];
  h: number[];
  J: number[][];
  P1: number;
}

export interface VqeValidation {
  valid: boolean;
  reason: string | null;
  selectedSet: number[];
  selectedCount: number;
  electronicEnergy: number;
}

export interface VqeDecodeResult extends VqeValidation {
  selectedNodes: Array<{ index: number; nodeId: string }>;
  topSolutions: Array<{
    bits: number[];
    energy: number;
    frequency: number;
    selectedSet: number[];
    selectedCount: number;
    electronicEnergy: number;
    valid: boolean;
    reason: string | null;
  }>;
}

// ---------- QUBO CONSTRUCTION ----------

export function buildVqeQubo(input: VqeInput): VqeProblem {
  const { numAtoms: N, coordsAngstrom, atomicNumbers, energyCoeffs, numElectrons } = input;
  if (N < 2) throw new Error('VqeInput: N deve essere >= 2');
  const nE = Math.max(0, Math.min(N, numElectrons));

  const h: number[] = Array.from({ length: N }, (_, i) => {
    const e = energyCoeffs[i] ?? 0;
    const z = atomicNumbers[i] ?? 1;
    return -(e + 0.1 * z);
  });

  const J: number[][] = Array.from({ length: N }, () => Array(N).fill(0));
  let maxAbs = Math.max(...h.map((x) => Math.abs(x)), 1);
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const zi = atomicNumbers[i] ?? 1;
      const zj = atomicNumbers[j] ?? 1;
      const ci = coordsAngstrom[i] ?? [0, 0, 0];
      const cj = coordsAngstrom[j] ?? [0, 0, 0];
      const dx = ci[0] - cj[0];
      const dy = ci[1] - cj[1];
      const dz = ci[2] - cj[2];
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy + dz * dz), 0.5);
      const val = (zi * zj) / dist;
      J[i][j] = val;
      J[j][i] = val;
      if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
    }
  }

  const P1 = 10 * N * N * maxAbs;

  const Q: number[][] = Array.from({ length: N }, () => Array(N).fill(0));
  for (let i = 0; i < N; i++) {
    Q[i][i] += P1 - 2 * P1 * nE + h[i];
  }
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      Q[i][j] += 2 * P1 + J[i][j];
    }
  }

  return { N, nE, Q, h, J, P1 };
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

export function is_valid_vqe(
  bits: number[],
  input: VqeInput,
): VqeValidation {
  const { numAtoms: N, atomicNumbers, energyCoeffs, numElectrons } = input;
  const selectedSet: number[] = [];
  for (let i = 0; i < N; i++) if (bits[i] === 1) selectedSet.push(i);
  const selectedCount = selectedSet.length;
  const electronicEnergy = selectedSet.reduce((s, i) => {
    const e = energyCoeffs[i] ?? 0;
    const z = atomicNumbers[i] ?? 1;
    return s + (-(e + 0.1 * z));
  }, 0);

  if (selectedCount !== numElectrons) {
    return {
      valid: false,
      reason: `OCCUPAZIONE_ERRATA count=${selectedCount} atteso=${numElectrons}`,
      selectedSet, selectedCount, electronicEnergy,
    };
  }

  return { valid: true, reason: null, selectedSet, selectedCount, electronicEnergy };
}

// ---------- DECODE ----------

export function decode_vqe_counts(
  counts: Record<string, number>,
  input: VqeInput,
  topK = 5,
): VqeDecodeResult {
  const problem = buildVqeQubo(input);
  const { N } = problem;

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const topSolutions = entries.map(([bitstr, freq]) => {
    const normalized = /^[01]+$/.test(bitstr)
      ? bitstr.padStart(N, '0').slice(-N)
      : BigInt(bitstr).toString(2).padStart(N, '0').slice(-N);
    const bits = Array.from(normalized).map((ch) => (ch === '1' ? 1 : 0));
    const v = is_valid_vqe(bits, input);
    return {
      bits,
      energy: quboEnergy(bits, problem.Q),
      frequency: freq,
      selectedSet: v.selectedSet,
      selectedCount: v.selectedCount,
      electronicEnergy: v.electronicEnergy,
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
      if (top[i] === '1') selectedNodes.push({ index: i, nodeId: `atom${i + 1}` });
    }
  }

  const top = topSolutions[0];
  if (!top) {
    return {
      valid: false,
      reason: 'NO_SOLUTIONS',
      selectedSet: [],
      selectedCount: 0,
      electronicEnergy: 0,
      selectedNodes,
      topSolutions,
    };
  }

  const v = is_valid_vqe(top.bits, input);
  return {
    valid: v.valid,
    reason: v.reason,
    selectedSet: v.selectedSet,
    selectedCount: v.selectedCount,
    electronicEnergy: v.electronicEnergy,
    selectedNodes,
    topSolutions,
  };
}

// ---------- DEFAULT INSTANCES ----------

export function defaultVqeInstance(scenarioId: string): VqeInput {
  const N = 4;
  return {
    numAtoms: N,
    coordsAngstrom: [
      [0, 0, 0], [1.2, 0, 0], [1.2, 1.2, 0], [0, 1.2, 0],
    ],
    atomicNumbers: [1, 6, 8, 1],
    energyCoeffs: Array.from({ length: N }, () => 0),
    numElectrons: Math.ceil(N / 2),
  };
}

// ---------- PYTHON GENERATORS ----------

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}
function pyMatrix(Q: number[][]): string {
  return '[\n' + Q.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function buildQpuScript(problem: VqeProblem, scenarioId: string): string {
  const { N, nE, Q, h, J, P1 } = problem;
  return `#!/usr/bin/env python3
# QPU script — B1 VQE Molecolare — scenario: ${scenarioId}
# Generato da quboVqe.ts (BLOCCO 10)
import os, json
import numpy as np

N = ${N}
n_e = ${nE}
h = np.array(${pyList(h)})
J_int = np.array(${pyMatrix(J)})
P1 = ${P1}
Q = np.array(${pyMatrix(Q)})

# --- QUBO -> Ising ---
Jm = np.zeros((N, N)); h_ising = np.zeros(N); const = 0.0
for i in range(N):
    const += Q[i, i] / 2.0; h_ising[i] += Q[i, i] / 2.0
    for j in range(i + 1, N):
        q = Q[i, j]
        if q == 0: continue
        Jm[i, j] = Jm[j, i] = q / 4.0
        h_ising[i] += q / 4.0; h_ising[j] += q / 4.0; const += q / 4.0

SEQUENCE_FILE = os.environ.get("SEQUENCE_FILE", "sequence.json")
RESULTS_FILE = os.environ.get("RESULTS_FILE", "results.json")
sequence = {"n_atoms": N, "J": Jm.tolist(), "h": h_ising.tolist(), "const": float(const)}
with open(SEQUENCE_FILE, "w") as f:
    json.dump(sequence, f)

try:
    import qrmi  # noqa
    raise NotImplementedError("QRMI hook: replicare da A1/A2/A3/A4/A5/A6/A7/A8")
except ImportError:
    print("[WARN] qrmi non disponibile — solo generazione sequence")

def decode_vqe_counts(counts, N, n_e):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        selected = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        if len(selected) != n_e:
            valid, reason = False, f"OCCUPAZIONE_ERRATA count={len(selected)} atteso={n_e}"
        out.append({"bits": bits, "freq": freq, "selected_set": selected,
                    "selected_count": len(selected), "valid": valid, "reason": reason})
    return out

if os.path.exists(RESULTS_FILE):
    with open(RESULTS_FILE) as f:
        raw = json.load(f)
    counts = raw.get("counts", {})
    decoded = decode_vqe_counts(counts, N, n_e)
    print(json.dumps({"decoded": decoded}, indent=2))
`;
}

function buildEmulatorScript(problem: VqeProblem, scenarioId: string): string {
  const { N, nE, Q, h, J } = problem;
  return `#!/usr/bin/env python3
# Emulator script — B1 VQE Molecolare — scenario: ${scenarioId}
# Generato da quboVqe.ts (BLOCCO 10)
import json
import numpy as np
from pulser import Register, Sequence, Pulse
from pulser.devices import MockDevice
from pulser_simulation import QutipEmulator

N = ${N}
n_e = ${nE}
h = np.array(${pyList(h)})
J_int = np.array(${pyMatrix(J)})
Q = np.array(${pyMatrix(Q)})

cols = int(np.ceil(np.sqrt(N)))
coords = [(i % cols, i // cols) for i in range(N)]
reg = Register.from_coordinates(coords, prefix="q")

Jm = np.zeros((N, N)); h_ising = np.zeros(N); const = 0.0
for i in range(N):
    const += Q[i, i] / 2.0; h_ising[i] += Q[i, i] / 2.0
    for j in range(i + 1, N):
        q = Q[i, j]
        if q == 0: continue
        Jm[i, j] = Jm[j, i] = q / 4.0
        h_ising[i] += q / 4.0; h_ising[j] += q / 4.0; const += q / 4.0

seq = Sequence(reg, MockDevice)
seq.declare_channel("ising", "rydberg_global")
seq.add(Pulse.ConstantPulse(1000, 2 * np.pi, 0, 0), "ising")
seq.measure("ground-rydberg")

sim = QutipEmulator.from_sequence(seq)
res = sim.run()
counts = res.sample_final_state(N_samples=1000)
counts_str = {bin(k)[2:].rjust(N, '0'): v for k, v in counts.items()}

def decode_vqe_counts(counts, N, n_e):
    out = []
    for bitstr, freq in sorted(counts.items(), key=lambda kv: -kv[1])[:5]:
        bits = [int(c) for c in bitstr.rjust(N, '0')[-N:]]
        selected = [i for i in range(N) if bits[i] == 1]
        valid, reason = True, None
        if len(selected) != n_e:
            valid, reason = False, f"OCCUPAZIONE_ERRATA count={len(selected)} atteso={n_e}"
        out.append({"bits": bits, "freq": freq, "selected_set": selected,
                    "selected_count": len(selected), "valid": valid, "reason": reason})
    return out

decoded = decode_vqe_counts(counts_str, N, n_e)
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

export function generateSolBundleQuboVqe(
  selectedScenario: any,
  solParams: any,
  moleculeData: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: VqeInput = vqeInputFromMolecule(scenarioId, moleculeData);
  const problem = buildVqeQubo(input);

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
    ? `CODICE PER QPU SOL — B1 VQE Molecolare (${scenarioId})`
    : `CODICE PER EMULATORE HPC — B1 VQE Molecolare (${scenarioId})`;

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

export function vqeInputFromMolecule(
  scenarioId: string,
  moleculeData?: {
    numAtoms?: number;
    coordsAngstrom?: Array<[number, number, number]>;
    atomicNumbers?: number[];
    energyCoeffs?: number[];
  },
): VqeInput {
  const n = moleculeData?.numAtoms;
  if (typeof n === 'number' && n >= 2) {
    const N = Math.min(n, 256);
    const coords = (moleculeData?.coordsAngstrom ?? []).slice(0, N);
    while (coords.length < N) coords.push([0, 0, 0]);
    const zs = (moleculeData?.atomicNumbers ?? []).slice(0, N);
    while (zs.length < N) zs.push(1);
    const coeffs = (moleculeData?.energyCoeffs ?? []).slice(0, N);
    while (coeffs.length < N) coeffs.push(0);
    const numElectrons = Math.max(1, Math.ceil(N / 2));
    return {
      numAtoms: N,
      coordsAngstrom: coords,
      atomicNumbers: zs,
      energyCoeffs: coeffs,
      numElectrons,
    };
  }
  return defaultVqeInstance(scenarioId);
}
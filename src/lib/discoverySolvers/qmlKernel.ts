// src/lib/discoverySolvers/qmlKernel.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * Discovery QML Kernel — pipeline QML per il Catalogo di scoperta
 *
 * Modello: quantum kernel su feature map ZZ (Qiskit 2.x).
 *   - feature_map: zz_feature_map(feature_dimension, reps=2, entanglement='linear')
 *   - fidelity: ComputeUncompute(StatevectorSampler, shots)
 *   - kernel: FidelityQuantumKernel(feature_map, fidelity, evaluate_duplicates='off_diagonal', enforce_psd=True)
 *   - classifier: QSVC(quantum_kernel=kernel)
 *
 * Input: featuresMatrix (N x D), targetWeights (N)
 * Output: score di classificazione + top predictions
 *
 * Nota: API scritta per Qiskit 2.x. Se Leonardo esegue Qiskit < 2.1,
 * sostituire zz_feature_map con ZZFeatureMap (deprecato ma funzionante).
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

export interface QmlKernelInput {
  featureDimension: number;
  reps: number;
  entanglement: 'linear' | 'full' | 'circular';
  shots: number;
  featuresMatrix: number[][];
  targetWeights: number[];
}

export interface QmlKernelValidation {
  valid: boolean;
  reason: string | null;
  sampleCount: number;
  featureCount: number;
  score: number;
}

export interface QmlKernelDecodeResult extends QmlKernelValidation {
  topPredictions: Array<{
    sampleIndex: number;
    predictedClass: number;
    confidence: number;
  }>;
}

// ---------- VALIDATION ----------

export function validateQmlKernelInput(input: QmlKernelInput): QmlKernelValidation {
  const { featuresMatrix, targetWeights, featureDimension } = input;

  if (!Array.isArray(featuresMatrix) || featuresMatrix.length === 0) {
    return {
      valid: false,
      reason: 'MATRICE_FEATURE_VUOTA',
      sampleCount: 0,
      featureCount: 0,
      score: 0,
    };
  }

  const sampleCount = featuresMatrix.length;
  const featureCount = featuresMatrix[0]?.length ?? 0;

  if (featureCount !== featureDimension) {
    return {
      valid: false,
      reason: `DIMENSIONE_FEATURE_ERRATA count=${featureCount} atteso=${featureDimension}`,
      sampleCount,
      featureCount,
      score: 0,
    };
  }

  if (targetWeights.length !== sampleCount) {
    return {
      valid: false,
      reason: `TARGET_ERRATI count=${targetWeights.length} atteso=${sampleCount}`,
      sampleCount,
      featureCount,
      score: 0,
    };
  }

  return {
    valid: true,
    reason: null,
    sampleCount,
    featureCount,
    score: 0,
  };
}

// ---------- DECODE ----------

export function decode_qml_kernel_counts(
  counts: Record<string, number>,
  input: QmlKernelInput,
  topK = 5,
): QmlKernelDecodeResult {
  const v = validateQmlKernelInput(input);
  if (!v.valid) {
    return {
      ...v,
      topPredictions: [],
    };
  }

  const entries = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK);

  const totalSamples = entries.reduce((s, [, freq]) => s + freq, 0) || 1;

  const topPredictions = entries.map(([bitstr, freq], idx) => ({
    sampleIndex: idx,
    predictedClass: bitstr === '1' ? 1 : 0,
    confidence: freq / totalSamples,
  }));

  const score = topPredictions.reduce((s, p) => s + p.confidence, 0) / Math.max(1, topPredictions.length);

  return {
    valid: true,
    reason: null,
    sampleCount: v.sampleCount,
    featureCount: v.featureCount,
    score,
    topPredictions,
  };
}

// ---------- PYTHON GENERATORS ----------

function pyMatrix(M: number[][]): string {
  return '[\n' + M.map((row) => '  [' + row.map((v) => v.toString()).join(', ') + ']').join(',\n') + '\n]';
}

function pyList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}

function buildQpuScript(input: QmlKernelInput, scenarioId: string): string {
  const { featureDimension, reps, entanglement, shots, featuresMatrix, targetWeights } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, featureDimension, reps, entanglement, shots }));

  return `#!/usr/bin/env python3
# QML Kernel script — Qiskit 2.x — scenario: ${scenarioId}
# Generato da qmlKernel.ts (Discovery QML) — hash ${hash}
#
# ATTENZIONE: pipeline scritta per Qiskit 2.x (zz_feature_map, FidelityQuantumKernel, QSVC).
# Se Leonardo esegue Qiskit < 2.1, sostituire zz_feature_map con ZZFeatureMap (deprecato ma funzionante).
# Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)"
# dopo: module load qiskit

import os, json
import numpy as np
from qiskit.circuit.library import zz_feature_map
from qiskit.primitives import StatevectorSampler
from qiskit_machine_learning.kernels import FidelityQuantumKernel
from qiskit_machine_learning.state_fidelities import ComputeUncompute
from qiskit_machine_learning.algorithms import QSVC

# Dati inseriti dall'utente nello Step 1
features = np.array(${pyMatrix(featuresMatrix)}, dtype=float)
targets = np.array(${pyList(targetWeights)}, dtype=float)

feature_dimension = ${featureDimension}
reps = ${reps}
entanglement = "${entanglement}"
shots = ${shots}

# 1. Feature map ZZ (Qiskit 2.x)
feature_map = zz_feature_map(
    feature_dimension=feature_dimension,
    reps=reps,
    entanglement=entanglement,
)

# 2. Fidelity e kernel
sampler = StatevectorSampler()
fidelity = ComputeUncompute(sampler=sampler, options={"shots": shots})
kernel = FidelityQuantumKernel(
    feature_map=feature_map,
    fidelity=fidelity,
    evaluate_duplicates="off_diagonal",
    enforce_psd=True,
)

# 3. Classificatore QSVC
qsvc = QSVC(quantum_kernel=kernel)
qsvc.fit(features, targets)

# 4. Predizione e score
predictions = qsvc.predict(features)
score = qsvc.score(features, targets)

result = {
    "scenario": "${scenarioId}",
    "n_samples": int(len(features)),
    "n_features": int(features.shape[1]),
    "predictions": [int(p) for p in predictions],
    "score": float(score),
}
print(json.dumps(result, indent=2))
`;
}

function buildEmulatorScript(input: QmlKernelInput, scenarioId: string): string {
  const { featureDimension, reps, entanglement, shots, featuresMatrix, targetWeights } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, featureDimension, reps, entanglement, shots }));

  return `#!/usr/bin/env python3
# QML Kernel emulator script — Qiskit 2.x — scenario: ${scenarioId}
# Generato da qmlKernel.ts (Discovery QML) — hash ${hash}
#
# ATTENZIONE: pipeline scritta per Qiskit 2.x (zz_feature_map, FidelityQuantumKernel, QSVC).
# Se Leonardo esegue Qiskit < 2.1, sostituire zz_feature_map con ZZFeatureMap (deprecato ma funzionante).

import json
import numpy as np
from qiskit.circuit.library import zz_feature_map
from qiskit.primitives import StatevectorSampler
from qiskit_machine_learning.kernels import FidelityQuantumKernel
from qiskit_machine_learning.state_fidelities import ComputeUncompute
from qiskit_machine_learning.algorithms import QSVC

features = np.array(${pyMatrix(featuresMatrix)}, dtype=float)
targets = np.array(${pyList(targetWeights)}, dtype=float)

feature_dimension = ${featureDimension}
reps = ${reps}
entanglement = "${entanglement}"
shots = ${shots}

feature_map = zz_feature_map(
    feature_dimension=feature_dimension,
    reps=reps,
    entanglement=entanglement,
)

sampler = StatevectorSampler()
fidelity = ComputeUncompute(sampler=sampler, options={"shots": shots})
kernel = FidelityQuantumKernel(
    feature_map=feature_map,
    fidelity=fidelity,
    evaluate_duplicates="off_diagonal",
    enforce_psd=True,
)

qsvc = QSVC(quantum_kernel=kernel)
qsvc.fit(features, targets)

predictions = qsvc.predict(features)
score = qsvc.score(features, targets)

result = {
    "scenario": "${scenarioId}",
    "n_samples": int(len(features)),
    "n_features": int(features.shape[1]),
    "predictions": [int(p) for p in predictions],
    "score": float(score),
}
print(json.dumps(result, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, mode: 'qpu' | 'emulator'): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_qml_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_${mode === 'qpu' ? 'QPU' : 'CPU_LEONARDO'}>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=${mode === 'qpu' ? 4 : 8}
#SBATCH --time=${mode === 'qpu' ? '00:20:00' : '00:30:00'}
${mode === 'qpu' ? '#SBATCH --gres=qpu:1' : ''}
#SBATCH --output=qml_${tag}_%j.out
#SBATCH --error=qml_${tag}_%j.err

module purge
module load qiskit

export OMP_NUM_THREADS=${mode === 'qpu' ? 4 : 8}

echo "Avvio job QML (${mode === 'qpu' ? 'QPU' : 'EMULATORE HPC'}) — scenario=${scenarioId}"
python3 qml_sequence_${tag}.py
`;
}

// ---------- PUBLIC GENERATOR ----------

export function generateDiscoveryBundleQmlKernel(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: QmlKernelInput = qmlKernelInputFromData(scenarioId, step1Data);

  const modeStr = String(executionMode ?? '').toUpperCase();
  const isQpu =
    modeStr.includes('QPU') ||
    modeStr.includes('QUANTUM') ||
    modeStr.includes('IBM');
  const mode: 'qpu' | 'emulator' = isQpu ? 'qpu' : 'emulator';

  const pythonCode =
    mode === 'qpu'
      ? buildQpuScript(input, scenarioId)
      : buildEmulatorScript(input, scenarioId);

  const slurmScript = buildSlurmScript(scenarioId, mode);

  const machine = 'NOX';
  const machineBanner = isQpu
    ? `CODICE QML — Qiskit 2.x (${scenarioId})`
    : `CODICE QML — EMULATORE HPC (${scenarioId})`;

  const pythonFilename = `qml_sequence_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_qml_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline QML scritta per Qiskit 2.x (zz_feature_map, FidelityQuantumKernel, QSVC). Se Leonardo esegue Qiskit < 2.1, sostituire zz_feature_map con ZZFeatureMap (deprecato ma funzionante). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
  };
}

export function qmlKernelInputFromData(
  scenarioId: string,
  data?: {
    featuresMatrix?: number[][];
    targetWeights?: number[];
    featureDimension?: number;
    reps?: number;
    entanglement?: 'linear' | 'full' | 'circular';
    shots?: number;
  },
): QmlKernelInput {
  if (data?.featuresMatrix && data?.targetWeights) {
    const featureDimension = data.featuresMatrix[0]?.length ?? 4;
    return {
      featureDimension,
      reps: data.reps ?? 2,
      entanglement: data.entanglement ?? 'linear',
      shots: data.shots ?? 1024,
      featuresMatrix: data.featuresMatrix,
      targetWeights: data.targetWeights,
    };
  }
  const features = [
    [0.1, 0.2, 0.3, 0.4],
    [0.5, 0.6, 0.7, 0.8],
  ];
  const targets = [0, 1];
  return {
    featureDimension: data?.featureDimension ?? features[0]?.length ?? 4,
    reps: data?.reps ?? 2,
    entanglement: data?.entanglement ?? 'linear',
    shots: data?.shots ?? 1024,
    featuresMatrix: features,
    targetWeights: targets,
  };
}
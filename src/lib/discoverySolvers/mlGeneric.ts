// src/lib/discoverySolvers/mlGeneric.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * Discovery ML Generic — pipeline ML classico per il Catalogo di scoperta
 *
 * Modello: machine learning classico (scikit-learn: GradientBoosting, RandomForest, LogisticRegression).
 *   - Input: problemSize, modelType, trainSplit, maxIter, nEstimators
 *   - Output: score (accuracy), tempo di esecuzione, feature importance
 *
 * Nota: modello ML classico. Se Leonardo esegue scikit-learn con API diverse,
 * verificare la versione con: python -c "import sklearn; print(sklearn.__version__)" dopo module load python.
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

export type MlModelType = 'gradient_boosting' | 'random_forest' | 'logistic_regression';

export interface MlGenericInput {
  problemSize: number;
  modelType: MlModelType;
  trainSplit: number;
  maxIter: number;
  nEstimators: number;
}

export interface MlGenericValidation {
  valid: boolean;
  reason: string | null;
  problemSize: number;
  modelType: MlModelType;
  trainSplit: number;
}

// ---------- VALIDATION ----------

export function validateMlGenericInput(input: MlGenericInput): MlGenericValidation {
  if (!Number.isInteger(input.problemSize) || input.problemSize < 100) {
    return {
      valid: false,
      reason: `PROBLEM_SIZE_ERRATO size=${input.problemSize} min=100`,
      problemSize: input.problemSize,
      modelType: input.modelType,
      trainSplit: input.trainSplit,
    };
  }
  if (input.trainSplit < 0.5 || input.trainSplit > 0.95) {
    return {
      valid: false,
      reason: `TRAIN_SPLIT_ERRATO split=${input.trainSplit} range=0.5-0.95`,
      problemSize: input.problemSize,
      modelType: input.modelType,
      trainSplit: input.trainSplit,
    };
  }
  if (!Number.isInteger(input.maxIter) || input.maxIter < 1 || input.maxIter > 10000) {
    return {
      valid: false,
      reason: `MAX_ITER_ERRATO iter=${input.maxIter} range=1-10000`,
      problemSize: input.problemSize,
      modelType: input.modelType,
      trainSplit: input.trainSplit,
    };
  }
  return {
    valid: true,
    reason: null,
    problemSize: input.problemSize,
    modelType: input.modelType,
    trainSplit: input.trainSplit,
  };
}

// ---------- PYTHON GENERATORS ----------

function buildPythonScript(input: MlGenericInput, scenarioId: string): string {
  const { problemSize, modelType, trainSplit, maxIter, nEstimators } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, problemSize, modelType, trainSplit, maxIter, nEstimators }));

  return `#!/usr/bin/env python3
# ML Generic script — scenario: ${scenarioId}
# Generato da mlGeneric.ts (Discovery ML) — hash ${hash}
#
# Modello: machine learning classico (scikit-learn).

import json
import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

PROBLEM_SIZE = ${problemSize}
MODEL_TYPE = "${modelType}"
TRAIN_SPLIT = ${trainSplit}
MAX_ITER = ${maxIter}
N_ESTIMATORS = ${nEstimators}

def get_model(model_type, max_iter, n_estimators):
    if model_type == "gradient_boosting":
        return GradientBoostingClassifier(n_estimators=n_estimators, max_iter=max_iter, random_state=42)
    if model_type == "random_forest":
        return RandomForestClassifier(n_estimators=n_estimators, max_depth=max_iter, random_state=42)
    return LogisticRegression(max_iter=max_iter, random_state=42)

X, y = make_classification(n_samples=PROBLEM_SIZE, n_features=20, n_informative=10, random_state=42)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=TRAIN_SPLIT, random_state=42)

model = get_model(MODEL_TYPE, MAX_ITER, N_ESTIMATORS)
model.fit(X_train, y_train)
predictions = model.predict(X_test)
score = accuracy_score(y_test, predictions)

result = {
    "scenario": "${scenarioId}",
    "problem_size": PROBLEM_SIZE,
    "model_type": MODEL_TYPE,
    "train_split": TRAIN_SPLIT,
    "accuracy": float(score),
    "n_train": int(len(X_train)),
    "n_test": int(len(X_test)),
}
print(json.dumps(result, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, cpuCores: number, maxIter: number): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_ml_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=${cpuCores}
#SBATCH --time=00:30:00
#SBATCH --output=ml_${tag}_%j.out
#SBATCH --error=ml_${tag}_%j.err

module purge
module load python

export OMP_NUM_THREADS=${cpuCores}
export ML_MAX_ITER=${maxIter}

echo "Avvio job ML — scenario=${scenarioId}"
python3 ml_${tag}.py
`;
}

// ---------- PUBLIC GENERATOR ----------

export function generateDiscoveryBundleMlGeneric(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: MlGenericInput = mlGenericInputFromData(scenarioId, step1Data);

  const pythonCode = buildPythonScript(input, scenarioId);
  const slurmScript = buildSlurmScript(scenarioId, 8, input.maxIter);

  const machine = 'CINECA Leonardo';
  const machineBanner = `CODICE ML — CINECA Leonardo (${scenarioId})`;

  const pythonFilename = `ml_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_ml_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline ML classico (scikit-learn). Verificare la versione con: python -c "import sklearn; print(sklearn.__version__)" dopo module load python.',
  };
}

export function mlGenericInputFromData(
  scenarioId: string,
  data?: {
    problemSize?: number;
    modelType?: MlModelType;
    trainSplit?: number;
    maxIter?: number;
    nEstimators?: number;
  },
): MlGenericInput {
  const problemSize = Math.max(100, Math.min(1000000, data?.problemSize ?? 1000));
  const modelType = data?.modelType ?? 'gradient_boosting';
  const trainSplit = Math.max(0.5, Math.min(0.95, data?.trainSplit ?? 0.8));
  const maxIter = Math.max(1, Math.min(10000, data?.maxIter ?? 100));
  const nEstimators = Math.max(1, Math.min(1000, data?.nEstimators ?? 100));

  return { problemSize, modelType, trainSplit, maxIter, nEstimators };
}
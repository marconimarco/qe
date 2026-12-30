// src/lib/discoverySolvers/dpGeneric.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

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

export interface DpTransition {
  state: number;
  action: number;
  reward: number;
  nextState: number;
}

export interface DpGenericInput {
  horizonSteps: number;
  stateSpaceSize: number;
  discountFactor: number;
  transitions: DpTransition[];
}

export interface DpGenericValidation {
  valid: boolean;
  reason: string | null;
  horizonSteps: number;
  stateSpaceSize: number;
}

export function validateDpGenericInput(input: DpGenericInput): DpGenericValidation {
  if (!Number.isInteger(input.horizonSteps) || input.horizonSteps < 1 || input.horizonSteps > 10000) {
    return { valid: false, reason: `HORIZON_ERRATO steps=${input.horizonSteps} range=1-10000`, horizonSteps: input.horizonSteps, stateSpaceSize: input.stateSpaceSize };
  }
  if (!Number.isInteger(input.stateSpaceSize) || input.stateSpaceSize < 1 || input.stateSpaceSize > 100000) {
    return { valid: false, reason: `STATE_SPACE_ERRATO size=${input.stateSpaceSize} range=1-100000`, horizonSteps: input.horizonSteps, stateSpaceSize: input.stateSpaceSize };
  }
  return { valid: true, reason: null, horizonSteps: input.horizonSteps, stateSpaceSize: input.stateSpaceSize };
}

function buildPythonScript(input: DpGenericInput, scenarioId: string): string {
  const { horizonSteps, stateSpaceSize, discountFactor, transitions } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, horizonSteps, stateSpaceSize, discountFactor }));

  return `#!/usr/bin/env python3
# DP Generic script — scenario: ${scenarioId}
# Generato da dpGeneric.ts (Discovery DP) — hash ${hash}
#
# Modello: programmazione dinamica / ricorsione su stati.
# Input: horizonSteps, stateSpaceSize, discountFactor, transitions

import json
import numpy as np

HORIZON_STEPS = ${horizonSteps}
STATE_SPACE_SIZE = ${stateSpaceSize}
DISCOUNT_FACTOR = ${discountFactor}
TRANSITIONS = ${JSON.stringify(transitions)}

def solve_dp(horizon, state_size, discount, transitions):
    values = np.zeros(state_size)
    policy = np.zeros((horizon, state_size), dtype=int)
    by_state = {}
    for t in transitions:
        by_state.setdefault(int(t["state"]), []).append(t)
    for h in range(horizon - 1, -1, -1):
        for s in range(state_size):
            actions = by_state.get(s, [])
            if not actions:
                continue
            best_val = -1e18
            best_act = 0
            for tr in actions:
                ns = int(tr["nextState"])
                val = float(tr["reward"]) + discount * values[min(ns, state_size - 1)]
                if val > best_val:
                    best_val = val
                    best_act = int(tr["action"])
            values[s] = best_val
            policy[h, s] = best_act
    return {
        "scenario": "${scenarioId}",
        "horizon_steps": horizon,
        "state_space_size": state_size,
        "discount_factor": discount,
        "expected_value": float(values[0]),
        "policy_first_step": policy[0].tolist()[:10],
    }

result = solve_dp(HORIZON_STEPS, STATE_SPACE_SIZE, DISCOUNT_FACTOR, TRANSITIONS)
print(json.dumps(result, indent=2))
`;
}

function buildSlurmScript(scenarioId: string): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_dp_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --time=00:30:00
#SBATCH --output=dp_${tag}_%j.out
#SBATCH --error=dp_${tag}_%j.err

module purge
module load python

export OMP_NUM_THREADS=8

echo "Avvio job DP — scenario=${scenarioId}"
python3 dp_${tag}.py
`;
}

export function generateDiscoveryBundleDpGeneric(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;
  const input: DpGenericInput = dpGenericInputFromData(scenarioId, step1Data);
  const pythonCode = buildPythonScript(input, scenarioId);
  const slurmScript = buildSlurmScript(scenarioId);
  const machine = 'CINECA Leonardo';
  const machineBanner = `CODICE DP — CINECA Leonardo (${scenarioId})`;
  const pythonFilename = `dp_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_dp_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline DP (programmazione dinamica). Verificare la versione Python su Leonardo con: python3 --version dopo module load python.',
  };
}

export function dpGenericInputFromData(
  scenarioId: string,
  data?: {
    horizonSteps?: number;
    stateSpaceSize?: number;
    discountFactor?: number;
    transitions?: DpTransition[];
  },
): DpGenericInput {
  const transitions = data?.transitions ?? [
    { state: 0, action: 0, reward: 0.1, nextState: 1 },
    { state: 1, action: 1, reward: 0.25, nextState: 2 },
    { state: 2, action: 0, reward: 0.4, nextState: 3 },
    { state: 3, action: 1, reward: 0.55, nextState: 0 },
  ];
  const horizonSteps = Math.max(1, Math.min(10000, data?.horizonSteps ?? 100));
  const stateSpaceSize = Math.max(
    1,
    Math.min(
      100000,
      data?.stateSpaceSize ??
        (transitions.length > 0
          ? Math.max(...transitions.map((t) => Math.max(t.state, t.nextState))) + 1
          : 1000)
    )
  );
  const discountFactor = Math.max(0.0, Math.min(1.0, data?.discountFactor ?? 0.95));
  return { horizonSteps, stateSpaceSize, discountFactor, transitions };
}
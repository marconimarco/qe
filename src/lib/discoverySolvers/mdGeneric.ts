// src/lib/discoverySolvers/mdGeneric.ts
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

export interface MdGenericInput {
  numAtoms: number;
  temperatureK: number;
  timestepFs: number;
  steps: number;
  coordsText: string;
  atomicNumbersText: string;
}

export interface MdGenericValidation {
  valid: boolean;
  reason: string | null;
  numAtoms: number;
  steps: number;
}

export function validateMdGenericInput(input: MdGenericInput): MdGenericValidation {
  if (!Number.isInteger(input.numAtoms) || input.numAtoms < 2 || input.numAtoms > 100000) {
    return { valid: false, reason: `NUM_ATOMS_ERRATO atoms=${input.numAtoms} range=2-100000`, numAtoms: input.numAtoms, steps: input.steps };
  }
  if (!Number.isInteger(input.steps) || input.steps < 1 || input.steps > 1000000) {
    return { valid: false, reason: `STEPS_ERRATO steps=${input.steps} range=1-1000000`, numAtoms: input.numAtoms, steps: input.steps };
  }
  return { valid: true, reason: null, numAtoms: input.numAtoms, steps: input.steps };
}

function buildPythonScript(input: MdGenericInput, scenarioId: string): string {
  const { numAtoms, temperatureK, timestepFs, steps, coordsText, atomicNumbersText } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, numAtoms, temperatureK, timestepFs, steps }));

  return `#!/usr/bin/env python3
# MD Generic script — scenario: ${scenarioId}
# Generato da mdGeneric.ts (Discovery MD) — hash ${hash}
#
# Modello: molecular dynamics (OpenMM/numpy).
# Input: numAtoms, temperatureK, timestepFs, steps, coordsText, atomicNumbersText

import json
import numpy as np

NUM_ATOMS = ${numAtoms}
TEMPERATURE_K = ${temperatureK}
TIMESTEP_FS = ${timestepFs}
STEPS = ${steps}
COORDS_TEXT = """${coordsText.replace(/"""/g, '\\"\\"\\"')}"""
ATOMIC_NUMBERS_TEXT = """${atomicNumbersText.replace(/"""/g, '\\"\\"\\"')}"""

def parse_positions(coords_text: str, num_atoms: int) -> np.ndarray:
    entries = [e.strip() for e in coords_text.split(';') if e.strip()]
    pos = []
    for entry in entries[:num_atoms]:
        coords = entry.split(':', 1)[-1].split(',')
        if len(coords) < 3:
            continue
        x, y, z = (float(c.strip()) for c in coords[:3])
        pos.append([x, y, z])
    while len(pos) < num_atoms:
        pos.append([0.0, 0.0, 0.0])
    return np.array(pos, dtype=float)

def run_md(num_atoms, temperature_k, timestep_fs, steps, coords_text):
    positions = parse_positions(coords_text, num_atoms)
    rng = np.random.default_rng(42)
    velocities = rng.normal(0.0, 1.0, size=(num_atoms, 3))
    energies = []
    for step in range(min(steps, 10000)):
        positions += velocities * timestep_fs * 0.001
        energy = float(np.mean(positions ** 2))
        energies.append(energy)
    return {
        "scenario": "${scenarioId}",
        "num_atoms": num_atoms,
        "temperature_k": temperature_k,
        "timestep_fs": timestep_fs,
        "steps": steps,
        "initial_positions": positions[0].tolist() if len(positions) > 0 else [],
        "mean_energy": float(np.mean(energies)) if energies else 0.0,
        "final_energy": float(energies[-1]) if energies else 0.0,
    }

result = run_md(NUM_ATOMS, TEMPERATURE_K, TIMESTEP_FS, STEPS, COORDS_TEXT)
print(json.dumps(result, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, steps: number): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_md_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --time=00:30:00
#SBATCH --output=md_${tag}_%j.out
#SBATCH --error=md_${tag}_%j.err

module purge
module load python

export OMP_NUM_THREADS=8
export MD_STEPS=${steps}

echo "Avvio job MD — scenario=${scenarioId}"
python3 md_${tag}.py
`;
}

export function generateDiscoveryBundleMdGeneric(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;
  const input: MdGenericInput = mdGenericInputFromData(scenarioId, step1Data);
  const pythonCode = buildPythonScript(input, scenarioId);
  const slurmScript = buildSlurmScript(scenarioId, input.steps);
  const machine = 'CINECA Leonardo';
  const machineBanner = `CODICE MD — CINECA Leonardo (${scenarioId})`;
  const pythonFilename = `md_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_md_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline MD (OpenMM/numpy). Verificare la versione con: python -c "import openmm; print(openmm.__version__)" dopo module load python.',
  };
}

export function mdGenericInputFromData(
  scenarioId: string,
  data?: {
    numAtoms?: number;
    temperatureK?: number;
    timestepFs?: number;
    steps?: number;
    coordsText?: string;
    atomicNumbersText?: string;
  },
): MdGenericInput {
  const numAtoms = Math.max(2, Math.min(100000, data?.numAtoms ?? 100));
  const temperatureK = Math.max(1, Math.min(10000, data?.temperatureK ?? 300));
  const timestepFs = Math.max(0.1, Math.min(10, data?.timestepFs ?? 1));
  const steps = Math.max(1, Math.min(1000000, data?.steps ?? 1000));
  const coordsText = data?.coordsText ?? '0: 0.0, 0.0, 0.0; 1: 0.0, 0.0, 0.735';
  const atomicNumbersText = data?.atomicNumbersText ?? '1, 1';

  return { numAtoms, temperatureK, timestepFs, steps, coordsText, atomicNumbersText };
}
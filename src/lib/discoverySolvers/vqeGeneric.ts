// src/lib/discoverySolvers/vqeGeneric.ts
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

export interface VqeGenericInput {
  numAtoms: number;
  coordsText: string;
  atomicNumbersText: string;
  energyCoeffsText: string;
  ansatz: string;
  optimizer: string;
  shots: number;
}

export interface VqeGenericValidation {
  valid: boolean;
  reason: string | null;
  numAtoms: number;
  shots: number;
}

export function validateVqeGenericInput(input: VqeGenericInput): VqeGenericValidation {
  if (!Number.isInteger(input.numAtoms) || input.numAtoms < 2 || input.numAtoms > 256) {
    return {
      valid: false,
      reason: `NUM_ATOMS_ERRATO atoms=${input.numAtoms} range=2-256`,
      numAtoms: input.numAtoms,
      shots: input.shots,
    };
  }
  if (!Number.isInteger(input.shots) || input.shots < 100 || input.shots > 100000) {
    return {
      valid: false,
      reason: `SHOTS_ERRATO shots=${input.shots} range=100-100000`,
      numAtoms: input.numAtoms,
      shots: input.shots,
    };
  }
  return {
    valid: true,
    reason: null,
    numAtoms: input.numAtoms,
    shots: input.shots,
  };
}

function buildPythonScript(input: VqeGenericInput, scenarioId: string): string {
  const { numAtoms, coordsText, atomicNumbersText, energyCoeffsText, ansatz, optimizer, shots } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, numAtoms, ansatz, optimizer, shots }));

  return `#!/usr/bin/env python3
# VQE Generic script — scenario: ${scenarioId}
# Generato da vqeGeneric.ts (Discovery VQE) — hash ${hash}
#
# Modello: variational quantum eigensolver (Qiskit Nature + PySCF).

import json
import re
import numpy as np
from qiskit_nature.second_q.drivers import PySCFDriver
from qiskit_nature.second_q.mappers import JordanWignerMapper
from qiskit_nature.second_q.algorithms import GroundStateEigensolver
from qiskit_algorithms import VQE
from qiskit_algorithms.optimizers import SLSQP
from qiskit.circuit.library import EfficientSU2

NUM_ATOMS = ${numAtoms}
COORDS_TEXT = """${coordsText.replace(/"""/g, '\\"\\"\\"')}"""
ATOMIC_NUMBERS_TEXT = """${atomicNumbersText.replace(/"""/g, '\\"\\"\\"')}"""
ENERGY_COEFFS_TEXT = """${energyCoeffsText.replace(/"""/g, '\\"\\"\\"')}"""
ANSATZ = "${ansatz}"
OPTIMIZER = "${optimizer}"
SHOTS = ${shots}

def build_atom_string(coords_text: str, atomic_numbers_text: str) -> str:
    """Converte COORDS_TEXT e ATOMIC_NUMBERS_TEXT in stringa atomi PySCF."""
    z_map = {1: 'H', 2: 'He', 3: 'Li', 4: 'Be', 5: 'B', 6: 'C', 7: 'N', 8: 'O', 9: 'F', 10: 'Ne',
             11: 'Na', 12: 'Mg', 13: 'Al', 14: 'Si', 15: 'P', 16: 'S', 17: 'Cl', 18: 'Ar'}
    zs = [int(z.strip()) for z in atomic_numbers_text.split(',') if z.strip()]
    entries = [e.strip() for e in coords_text.split(';') if e.strip()]
    atoms = []
    for i, entry in enumerate(entries):
        coords = entry.split(':', 1)[-1].split(',')
        if len(coords) < 3:
            continue
        x, y, z = (float(c.strip()) for c in coords[:3])
        z_num = zs[i] if i < len(zs) else 1
        el = z_map.get(z_num, 'H')
        atoms.append(f"{el} {x} {y} {z}")
    return "; ".join(atoms)

def run_vqe(num_atoms, ansatz_name, optimizer_name, shots, coords_text, atomic_numbers_text):
    atom_string = build_atom_string(coords_text, atomic_numbers_text)
    if not atom_string:
        atom_string = "H 0 0 0; H 0 0 0.735"
    driver = PySCFDriver(atom=atom_string, basis="sto3g")
    problem = driver.run()
    mapper = JordanWignerMapper()
    ansatz = EfficientSU2(problem.num_spatial_orbitals * 2, reps=2)
    optimizer = SLSQP(maxiter=100)
    vqe = VQE(ansatz=ansatz, optimizer=optimizer, quantum_instance=None)
    solver = GroundStateEigensolver(mapper, vqe)
    result = solver.solve(problem)
    return {
        "scenario": "${scenarioId}",
        "num_atoms": num_atoms,
        "ansatz": ansatz_name,
        "optimizer": optimizer_name,
        "shots": shots,
        "atom_string": atom_string,
        "ground_state_energy": float(result.total_energies[0]) if hasattr(result, "total_energies") else 0.0,
    }

result = run_vqe(NUM_ATOMS, ANSATZ, OPTIMIZER, SHOTS, COORDS_TEXT, ATOMIC_NUMBERS_TEXT)
print(json.dumps(result, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, shots: number): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_vqe_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_QPU>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --time=00:30:00
#SBATCH --gres=qpu:1
#SBATCH --output=vqe_${tag}_%j.out
#SBATCH --error=vqe_${tag}_%j.err

module purge
module load qiskit

export OMP_NUM_THREADS=4
export VQE_SHOTS=${shots}

echo "Avvio job VQE — scenario=${scenarioId}"
python3 vqe_${tag}.py
`;
}

export function generateDiscoveryBundleVqeGeneric(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;
  const input: VqeGenericInput = vqeGenericInputFromData(scenarioId, step1Data);
  const pythonCode = buildPythonScript(input, scenarioId);
  const slurmScript = buildSlurmScript(scenarioId, input.shots);
  const machine = 'IBM Quantum';
  const machineBanner = `CODICE VQE — IBM Quantum (${scenarioId})`;
  const pythonFilename = `vqe_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_vqe_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline VQE (Qiskit Nature + PySCF). Verificare la versione con: python -c "import qiskit_nature; print(qiskit_nature.__version__)" dopo module load qiskit.',
  };
}

export function vqeGenericInputFromData(
  scenarioId: string,
  data?: {
    numAtoms?: number;
    coordsText?: string;
    atomicNumbersText?: string;
    energyCoeffsText?: string;
    ansatz?: string;
    optimizer?: string;
    shots?: number;
  },
): VqeGenericInput {
  const numAtoms = Math.max(2, Math.min(256, data?.numAtoms ?? 2));
  const coordsText = data?.coordsText ?? '0: 0.0, 0.0, 0.0; 1: 0.0, 0.0, 0.735';
  const atomicNumbersText = data?.atomicNumbersText ?? '1, 1';
  const energyCoeffsText = data?.energyCoeffsText ?? '';
  const ansatz = data?.ansatz ?? 'EfficientSU2';
  const optimizer = data?.optimizer ?? 'SLSQP';
  const shots = Math.max(100, Math.min(100000, data?.shots ?? 1024));
  return { numAtoms, coordsText, atomicNumbersText, energyCoeffsText, ansatz, optimizer, shots };
}
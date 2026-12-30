// src/lib/discoverySolvers/milpGeneric.ts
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

export interface MilpGenericInput {
  numVariables: number;
  constraintsText: string;
  objectiveText: string;
  timeLimit: number;
}

export interface MilpGenericValidation {
  valid: boolean;
  reason: string | null;
  numVariables: number;
  timeLimit: number;
}

export function validateMilpGenericInput(input: MilpGenericInput): MilpGenericValidation {
  if (!Number.isInteger(input.numVariables) || input.numVariables < 1 || input.numVariables > 10000) {
    return {
      valid: false,
      reason: `NUM_VARIABLES_ERRATO num=${input.numVariables} range=1-10000`,
      numVariables: input.numVariables,
      timeLimit: input.timeLimit,
    };
  }
  if (!Number.isFinite(input.timeLimit) || input.timeLimit < 1 || input.timeLimit > 3600) {
    return {
      valid: false,
      reason: `TIME_LIMIT_ERRATO limit=${input.timeLimit} range=1-3600`,
      numVariables: input.numVariables,
      timeLimit: input.timeLimit,
    };
  }
  return {
    valid: true,
    reason: null,
    numVariables: input.numVariables,
    timeLimit: input.timeLimit,
  };
}

function buildPythonScript(input: MilpGenericInput, scenarioId: string): string {
  const { numVariables, constraintsText, objectiveText, timeLimit } = input;
  const hash = sha256Hex(JSON.stringify({ scenarioId, numVariables, timeLimit }));

  return `#!/usr/bin/env python3
# MILP Generic script — scenario: ${scenarioId}
# Generato da milpGeneric.ts (Discovery MILP) — hash ${hash}
#
# Modello: ottimizzazione classica esatta (MILP/LP/CP-SAT).
# Input: numVariables, constraintsText, objectiveText, timeLimit

import json
import re
from ortools.linear_solver import pywraplp

NUM_VARIABLES = ${numVariables}
CONSTRAINTS_TEXT = """${constraintsText.replace(/"""/g, '\\"\\"\\"')}"""
OBJECTIVE_TEXT = """${objectiveText.replace(/"""/g, '\\"\\"\\"')}"""
TIME_LIMIT_SECONDS = ${timeLimit}

def parse_objective(text: str):
    """Estrae 'maximize'/'minimize' e l'espressione."""
    t = text.strip()
    if re.match(r"^maximize", t, re.IGNORECASE):
        return "maximize", re.sub(r"^maximize\\s*", "", t, flags=re.IGNORECASE).strip()
    if re.match(r"^minimize", t, re.IGNORECASE):
        return "minimize", re.sub(r"^minimize\\s*", "", t, flags=re.IGNORECASE).strip()
    return "maximize", t

def parse_constraints(text: str):
    """Divide i vincoli per ';' o nuova riga, ignora righe vuote."""
    parts = re.split(r"[;\\n]", text)
    out = []
    for p in parts:
        s = p.strip()
        if s and not s.lower().startswith("subject to") and not s.lower().startswith("s.t."):
            out.append(s)
    return out

def apply_linear_expression(solver, x, expr: str):
    """Applica un'espressione lineare semplice su x (es. 'sum(x)' o 'x_0 + 2*x_1')."""
    e = expr.strip()
    if e.lower() == "sum(x)":
        return solver.Sum(x)
    # sostituisci x_i con le variabili
    tokens = re.split(r"(\\+|-)", e)
    total = 0
    sign = 1
    for tok in tokens:
        t = tok.strip()
        if t == "+":
            sign = 1
            continue
        if t == "-":
            sign = -1
            continue
        if not t:
            continue
        m = re.match(r"^(\\d*\\.?\\d*)\\s*\\*?\\s*x_(\\d+)$", t)
        if m:
            coeff = float(m.group(1)) if m.group(1) else 1.0
            idx = int(m.group(2))
            if 0 <= idx < len(x):
                total += sign * coeff * x[idx]
            sign = 1
        else:
            # costante o variabile non riconosciuta: ignora
            sign = 1
    return total

def solve_milp(num_vars, constraints_text, objective_text, time_limit):
    solver = pywraplp.Solver.CreateSolver("SCIP")
    if solver is None:
        return {"error": "SCIP solver non disponibile"}
    solver.SetTimeLimit(int(time_limit * 1000))
    x = [solver.NumVar(0, 1, f"x_{i}") for i in range(num_vars)]

    sense, obj_expr = parse_objective(objective_text)
    obj = apply_linear_expression(solver, x, obj_expr)
    if sense == "maximize":
        solver.Maximize(obj)
    else:
        solver.Minimize(obj)

    for c in parse_constraints(constraints_text):
        m = re.match(r"^(.+?)(<=|>=|=)(.+)$", c)
        if not m:
            continue
        lhs = apply_linear_expression(solver, x, m.group(1))
        op = m.group(2)
        rhs_expr = m.group(3).strip()
        rhs = float(rhs_expr) if re.match(r"^-?\\d*\\.?\\d+$", rhs_expr) else 0.0
        if op == "<=":
            solver.Add(lhs <= rhs)
        elif op == ">=":
            solver.Add(lhs >= rhs)
        else:
            solver.Add(lhs == rhs)

    status = solver.Solve()
    return {
        "scenario": "${scenarioId}",
        "num_variables": num_vars,
        "status": "OPTIMAL" if status == pywraplp.Solver.OPTIMAL else "FEASIBLE",
        "objective": float(solver.Objective().Value()) if status in (pywraplp.Solver.OPTIMAL, pywraplp.Solver.FEASIBLE) else 0.0,
        "time_limit_seconds": time_limit,
    }

result = solve_milp(NUM_VARIABLES, CONSTRAINTS_TEXT, OBJECTIVE_TEXT, TIME_LIMIT_SECONDS)
print(json.dumps(result, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, timeLimit: number): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_milp_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_CPU_LEONARDO>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=8
#SBATCH --time=00:30:00
#SBATCH --output=milp_${tag}_%j.out
#SBATCH --error=milp_${tag}_%j.err

module purge
module load python

export OMP_NUM_THREADS=8
export MILP_TIME_LIMIT=${timeLimit}

echo "Avvio job MILP — scenario=${scenarioId}"
python3 milp_${tag}.py
`;
}

export function generateDiscoveryBundleMilpGeneric(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;
  const input: MilpGenericInput = milpGenericInputFromData(scenarioId, step1Data);
  const pythonCode = buildPythonScript(input, scenarioId);
  const slurmScript = buildSlurmScript(scenarioId, input.timeLimit);
  const machine = 'CINECA Leonardo';
  const machineBanner = `CODICE MILP — CINECA Leonardo (${scenarioId})`;
  const pythonFilename = `milp_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_milp_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline MILP classico (OR-Tools SCIP). Il parser LP gestisce espressioni semplici (sum(x), x_i, coefficienti). Per vincoli/obiettivi complessi, adattare il testo LP al formato dello script. Verificare: python -c "import ortools; print(ortools.__version__)" dopo module load python.',
  };
}

export function milpGenericInputFromData(
  scenarioId: string,
  data?: {
    numVariables?: number;
    constraintsText?: string;
    objectiveText?: string;
    timeLimit?: number;
  },
): MilpGenericInput {
  const numVariables = Math.max(1, Math.min(10000, data?.numVariables ?? 100));
  const constraintsText = data?.constraintsText ?? 'sum(x) <= 50';
  const objectiveText = data?.objectiveText ?? 'maximize sum(x)';
  const timeLimit = Math.max(1, Math.min(3600, data?.timeLimit ?? 60));

  return { numVariables, constraintsText, objectiveText, timeLimit };
}
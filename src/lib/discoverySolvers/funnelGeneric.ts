// src/lib/discoverySolvers/funnelGeneric.ts
import type { GeneratedCodeBundle } from '../cinecaQuantumGenerator';

/**
 * Discovery Funnel Generic — pipeline funnel per il Catalogo di scoperta
 *
 * Modello: screening multi-stadio + ranking.
 *   - Input: candidates (lista di candidati con score/feature), stages (numero di stadi), topK
 *   - Stadio 1: filtro soglia (score minimo)
 *   - Stadio 2: ranking per score
 *   - Stadio 3: shortlist topK
 *   - Output: shortlist con score e posizione
 *
 * Nota: modello funnel. Se Leonardo esegue librerie con API diverse,
 * verificare la versione con i moduli caricati su Leonardo.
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

export interface FunnelCandidate {
  id: string;
  score: number;
  [key: string]: unknown;
}

export interface FunnelInput {
  candidates: FunnelCandidate[];
  stages: number;
  topK: number;
  threshold: number;
}

export interface FunnelValidation {
  valid: boolean;
  reason: string | null;
  candidateCount: number;
  shortlistCount: number;
  topScore: number;
}

export interface FunnelDecodeResult extends FunnelValidation {
  shortlist: Array<{
    id: string;
    score: number;
    rank: number;
  }>;
}

// ---------- VALIDATION ----------

export function validateFunnelInput(input: FunnelInput): FunnelValidation {
  if (!Array.isArray(input.candidates) || input.candidates.length === 0) {
    return {
      valid: false,
      reason: 'CANDIDATI_VUOTI',
      candidateCount: 0,
      shortlistCount: 0,
      topScore: 0,
    };
  }
  if (input.topK < 1 || input.topK > input.candidates.length) {
    return {
      valid: false,
      reason: `TOP_K_ERRATO topK=${input.topK} max=${input.candidates.length}`,
      candidateCount: input.candidates.length,
      shortlistCount: 0,
      topScore: 0,
    };
  }
  const topScore = Math.max(...input.candidates.map((c) => c.score));
  return {
    valid: true,
    reason: null,
    candidateCount: input.candidates.length,
    shortlistCount: Math.min(input.topK, input.candidates.length),
    topScore,
  };
}

// ---------- DECODE ----------

export function decode_funnel_results(
  candidates: FunnelCandidate[],
  input: FunnelInput,
  topK = 5,
): FunnelDecodeResult {
  const v = validateFunnelInput(input);
  if (!v.valid) {
    return { ...v, shortlist: [] };
  }

  const filtered = candidates
    .filter((c) => c.score >= input.threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, input.topK);

  const shortlist = filtered.map((c, idx) => ({
    id: c.id,
    score: c.score,
    rank: idx + 1,
  }));

  const topScore = shortlist[0]?.score ?? 0;

  return {
    valid: true,
    reason: null,
    candidateCount: input.candidates.length,
    shortlistCount: shortlist.length,
    topScore,
    shortlist,
  };
}

// ---------- PYTHON GENERATORS ----------

function pyList(arr: string[]): string {
  return '[' + arr.map((v) => `"${v}"`).join(', ') + ']';
}

function pyScoreList(arr: number[]): string {
  return '[' + arr.map((v) => v.toString()).join(', ') + ']';
}

function buildQpuScript(input: FunnelInput, scenarioId: string): string {
  const { candidates, stages, topK, threshold } = input;
  const ids = candidates.map((c) => c.id);
  const scores = candidates.map((c) => c.score);
  const hash = sha256Hex(JSON.stringify({ scenarioId, stages, topK, threshold }));

  return `#!/usr/bin/env python3
# Funnel script — scenario: ${scenarioId}
# Generato da funnelGeneric.ts (Discovery funnel) — hash ${hash}
#
# Screening multi-stadio + ranking.
# Stadio 1: filtro soglia (score >= threshold)
# Stadio 2: ranking per score
# Stadio 3: shortlist topK

import numpy as np
import json

candidate_ids = ${pyList(ids)}
candidate_scores = np.array(${pyScoreList(scores)}, dtype=float)
stages = ${stages}
top_k = ${topK}
threshold = ${threshold}

def funnel_screen(ids, scores, stages, top_k, threshold):
    selected = [(i, s) for i, s in zip(ids, scores) if s >= threshold]
    selected.sort(key=lambda x: -x[1])
    selected = selected[:top_k]
    shortlist = [{"id": i, "score": float(s), "rank": r + 1} for r, (i, s) in enumerate(selected)]
    return shortlist

shortlist = funnel_screen(candidate_ids, candidate_scores, stages, top_k, threshold)
print(json.dumps({"shortlist": shortlist}, indent=2))
`;
}

function buildEmulatorScript(input: FunnelInput, scenarioId: string): string {
  const { candidates, stages, topK, threshold } = input;
  const ids = candidates.map((c) => c.id);
  const scores = candidates.map((c) => c.score);
  const hash = sha256Hex(JSON.stringify({ scenarioId, stages, topK, threshold }));

  return `#!/usr/bin/env python3
# Funnel emulator script — scenario: ${scenarioId}
# Generato da funnelGeneric.ts (Discovery funnel) — hash ${hash}
#
# Screening multi-stadio + ranking.

import json

candidate_ids = ${pyList(ids)}
candidate_scores = np.array(${pyScoreList(scores)}, dtype=float)
stages = ${stages}
top_k = ${topK}
threshold = ${threshold}

def funnel_screen(ids, scores, stages, top_k, threshold):
    selected = [(i, s) for i, s in zip(ids, scores) if s >= threshold]
    selected.sort(key=lambda x: -x[1])
    selected = selected[:top_k]
    shortlist = [{"id": i, "score": float(s), "rank": r + 1} for r, (i, s) in enumerate(selected)]
    return shortlist

shortlist = funnel_screen(candidate_ids, candidate_scores, stages, top_k, threshold)
print(json.dumps({"shortlist": shortlist}, indent=2))
`;
}

function buildSlurmScript(scenarioId: string, mode: 'qpu' | 'emulator'): string {
  const tag = scenarioId.replace(/[^a-z0-9]/gi, '_');
  return `#!/bin/bash
#SBATCH --job-name=cineca_funnel_${tag}
#SBATCH --account=<PROGETTO_CINECA>
#SBATCH --partition=<PARTIZIONE_${mode === 'qpu' ? 'CPU_LEONARDO' : 'CPU_LEONARDO'}>
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=${mode === 'qpu' ? 8 : 8}
#SBATCH --time=00:20:00
#SBATCH --output=funnel_${tag}_%j.out
#SBATCH --error=funnel_${tag}_%j.err

module purge
module load python

export OMP_NUM_THREADS=8

echo "Avvio job funnel — scenario=${scenarioId}"
python3 funnel_${tag}.py
`;
}

// ---------- PUBLIC GENERATOR ----------

export function generateDiscoveryBundleFunnelGeneric(
  selectedScenario: any,
  solParams: any,
  step1Data: any,
  executionMode?: any,
): GeneratedCodeBundle {
  const scenarioId: string = selectedScenario.id;

  const input: FunnelInput = funnelInputFromData(scenarioId, step1Data);

  const pythonCode = buildQpuScript(input, scenarioId);
  const slurmScript = buildSlurmScript(scenarioId, 'emulator');

  const machine = 'CINECA Leonardo';
  const machineBanner = `CODICE FUNNEL — CINECA Leonardo (${scenarioId})`;

  const pythonFilename = `funnel_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.py`;
  const slurmFilename = `job_funnel_${scenarioId.replace(/[^a-z0-9]/gi, '_')}.sh`;

  return {
    machine,
    machineBanner,
    pythonFilename,
    pythonCode,
    slurmFilename,
    slurmScript,
    warningMessage:
      'Pipeline funnel (screening multi-stadio + ranking). Verificare la versione Python su Leonardo con: python3 --version dopo module load python.',
  };
}

export function funnelInputFromData(
  scenarioId: string,
  data?: {
    candidates?: Array<{ id: string; score: number }>;
    stages?: number;
    topK?: number;
    threshold?: number;
  },
): FunnelInput {
  if (data?.candidates && data.candidates.length > 0) {
    const topK = data.topK ?? Math.min(3, data.candidates.length);
    return {
      candidates: data.candidates,
      stages: data.stages ?? 3,
      topK,
      threshold: data.threshold ?? 0.5,
    };
  }
  const defaultCandidates = [
    { id: 'cand_1', score: 0.92 },
    { id: 'cand_2', score: 0.85 },
    { id: 'cand_3', score: 0.78 },
    { id: 'cand_4', score: 0.65 },
    { id: 'cand_5', score: 0.55 },
  ];
  return {
    candidates: defaultCandidates,
    stages: data?.stages ?? 3,
    topK: data?.topK ?? Math.min(3, defaultCandidates.length),
    threshold: data?.threshold ?? 0.5,
  };
}
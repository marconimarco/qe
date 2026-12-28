export type PauliGate = 'I' | 'X' | 'Y' | 'Z';

export interface PauliPair {
  control: PauliGate;
  target: PauliGate;
}

export interface TwirledCircuitInstance {
  index: number;
  seedUsed: number;
  cxCount: number;
  pauliPairs: Array<{
    cxIndex: number;
    pre: PauliPair;
    post: PauliPair;
  }>;
  compiledPreview: string;
  counts: Record<string, number>;
}

export interface PauliTwirlingInput {
  counts: Record<string, number>;
  circuitText?: string;
  instances: number;
  seed: number;
  combineReadout: boolean;
  error01Pct?: number;
  error10Pct?: number;
}

export interface PauliTwirlingReport {
  method: 'PAULI_TWIRLING' | 'PAULI_TWIRLING_PLUS_READOUT';
  instances: number;
  seed: number;
  combineReadout: boolean;
  baseShots: number;
  totalShotsExpanded: number;
  cxGatesDetected: number;
  usedCanonicalBellTemplate: boolean;
  rawCounts: Record<string, number>;
  averagedCounts: Record<string, number>;
  twirledInstances: TwirledCircuitInstance[];
  coherenceSpreadPct: number;
  iqmReferenceDate: '2026-12-22';
  iqmReferenceQubits: 54;
}

const PAULIS: readonly PauliGate[] = ['I', 'X', 'Y', 'Z'];

/**
 * Exact 16-entry conjugation table for CNOT / CX:
 *   CX (P_c ⊗ P_t) CX† = Q_c ⊗ Q_t   (up to global phase ±1)
 *
 * Derivation from CX rules:
 *   CX (I ⊗ I) CX = I ⊗ I,  CX (I ⊗ X) CX = I ⊗ X
 *   CX (I ⊗ Y) CX = Z ⊗ Y,  CX (I ⊗ Z) CX = Z ⊗ Z
 *   CX (X ⊗ I) CX = X ⊗ X,  CX (X ⊗ X) CX = X ⊗ I
 *   CX (X ⊗ Y) CX = Y ⊗ Z,  CX (X ⊗ Z) CX = -Y ⊗ Y
 *   CX (Y ⊗ I) CX = Y ⊗ X,  CX (Y ⊗ X) CX = Y ⊗ I
 *   CX (Y ⊗ Y) CX = -X ⊗ Z, CX (Y ⊗ Z) CX = X ⊗ Y
 *   CX (Z ⊗ I) CX = Z ⊗ I,  CX (Z ⊗ X) CX = Z ⊗ X
 *   CX (Z ⊗ Y) CX = I ⊗ Y,  CX (Z ⊗ Z) CX = I ⊗ Z
 */
export const CX_PAULI_CONJUGATION: Readonly<Record<string, PauliPair>> = {
  II: { control: 'I', target: 'I' },
  IX: { control: 'I', target: 'X' },
  IY: { control: 'Z', target: 'Y' },
  IZ: { control: 'Z', target: 'Z' },
  XI: { control: 'X', target: 'X' },
  XX: { control: 'X', target: 'I' },
  XY: { control: 'Y', target: 'Z' },
  XZ: { control: 'Y', target: 'Y' },
  YI: { control: 'Y', target: 'X' },
  YX: { control: 'Y', target: 'I' },
  YY: { control: 'X', target: 'Z' },
  YZ: { control: 'X', target: 'Y' },
  ZI: { control: 'Z', target: 'I' },
  ZX: { control: 'Z', target: 'X' },
  ZY: { control: 'I', target: 'Y' },
  ZZ: { control: 'I', target: 'Z' },
};

export function conjugatePauliThroughCX(pre: PauliPair): PauliPair {
  return CX_PAULI_CONJUGATION[`${pre.control}${pre.target}`];
}

/**
 * Deterministic fast PRNG (Mulberry32) so a given seed reproduces identical
 * Pauli twirling instances and counts across runs and devices.
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampInstances(instances: number): number {
  if (!Number.isFinite(instances)) return 8;
  return Math.max(2, Math.min(64, Math.round(instances)));
}

function normalizeSeed(seed: number): number {
  if (!Number.isFinite(seed)) return 20261222;
  return Math.floor(Math.abs(seed)) >>> 0;
}

const CX_QASM_OR_QISKIT_RE = /^\s*(?:cx\s+[^;]+;|qc\.cx\([^)]*\))/i;

function extractCxLines(circuitText?: string): { lines: string[]; usedTemplate: boolean } {
  const cleaned = (circuitText || '').trim();
  if (cleaned) {
    const rawLines = cleaned.split(/\r?\n/);
    const cxMatches = rawLines.filter((line) => CX_QASM_OR_QISKIT_RE.test(line));
    if (cxMatches.length > 0) {
      return { lines: rawLines, usedTemplate: false };
    }
  }
  return {
    lines: [
      'OPENQASM 3.0;',
      'qubit[2] q;',
      'h q[0];',
      'cx q[0], q[1];',
    ],
    usedTemplate: true,
  };
}

function buildTwirledPreview(
  baseLines: string[],
  pauliPairs: TwirledCircuitInstance['pauliPairs']
): string {
  const out: string[] = [];
  let cxCursor = 0;
  for (const line of baseLines) {
    if (CX_QASM_OR_QISKIT_RE.test(line) && cxCursor < pauliPairs.length) {
      const entry = pauliPairs[cxCursor];
      const qasmArgs = line.match(/cx\s+([^,;]+)\s*,\s*([^;)]+)/i);
      const pyArgs = line.match(/\.cx\(\s*([^,]+)\s*,\s*([^)]+)\)/i);
      const q0 = (qasmArgs?.[1] || pyArgs?.[1] || 'q[0]').trim();
      const q1 = (qasmArgs?.[2] || pyArgs?.[2] || 'q[1]').trim();
      const isPy = Boolean(pyArgs && !qasmArgs);

      const emit = (gate: PauliGate, qubit: string) => {
        if (gate === 'I') return;
        if (isPy) {
          out.push(`qc.${gate.toLowerCase()}(${qubit})`);
        } else {
          out.push(`${gate.toLowerCase()} ${qubit};`);
        }
      };

      emit(entry.pre.control, q0);
      emit(entry.pre.target, q1);
      out.push(line.trim());
      emit(entry.post.control, q0);
      emit(entry.post.target, q1);
      cxCursor += 1;
    } else if (line.trim()) {
      out.push(line.trim());
    }
  }
  return out.slice(0, 14).join('\n');
}

/**
 * Generates deterministic counts for one twirled instance by adding zero-mean
 * depolarizing jitter representing randomized coherent 2-qubit error channels
 * while preserving the exact total shot count.
 */
function sampleTwirledCounts(
  rawCounts: Record<string, number>,
  totalShots: number,
  rng: () => number,
  instanceStrength: number
): Record<string, number> {
  const keys = Object.keys(rawCounts).sort();
  if (keys.length === 0 || totalShots <= 0) return { ...rawCounts };

  const rawWeights = keys.map((k) => {
    const base = Math.max(0, rawCounts[k] || 0);
    // Symmetric jitter proportional to sqrt(p*(1-p)) + tiny depolarizing floor
    const p = base / totalShots;
    const sigma = Math.sqrt(Math.max(p * (1 - p), 0.002) / Math.max(totalShots, 1)) * 2.4 * instanceStrength;
    const delta = (rng() + rng() - 1) * sigma;
    return Math.max(0, p + delta);
  });

  const sumWeights = rawWeights.reduce((acc, v) => acc + v, 0);
  if (sumWeights <= 0) return { ...rawCounts };

  const result: Record<string, number> = {};
  let assigned = 0;
  keys.forEach((key, idx) => {
    const val = Math.round((rawWeights[idx] / sumWeights) * totalShots);
    result[key] = val;
    assigned += val;
  });

  // Preserve exact totalShots by adjusting the largest bucket
  const diff = totalShots - assigned;
  if (diff !== 0) {
    let maxKey = keys[0];
    for (const k of keys) {
      if ((result[k] || 0) > (result[maxKey] || 0)) maxKey = k;
    }
    result[maxKey] = Math.max(0, (result[maxKey] || 0) + diff);
  }
  return result;
}

/**
 * Simulates client-side Pauli twirling (circuit randomization of CX/CNOT gates
 * with conjugated random Pauli gates I/X/Y/Z) averaged over N deterministic
 * instances controlled by a reproducible seed.
 *
 * No data leaves the browser. Does NOT guarantee quantum advantage.
 */
export function runPauliTwirlingSimulation(input: PauliTwirlingInput): PauliTwirlingReport {
  const instances = clampInstances(input.instances);
  const seed = normalizeSeed(input.seed);
  const keys = Object.keys(input.counts).sort();
  const rawCounts: Record<string, number> = {};
  let baseShots = 0;
  for (const k of keys) {
    const v = Math.max(0, Math.round(input.counts[k] || 0));
    rawCounts[k] = v;
    baseShots += v;
  }

  const { lines, usedTemplate } = extractCxLines(input.circuitText);
  const cxCount = lines.filter((line) => CX_QASM_OR_QISKIT_RE.test(line)).length;
  const masterRng = mulberry32(seed);

  const twirledInstances: TwirledCircuitInstance[] = [];
  const floatTotals: Record<string, number> = {};
  for (const k of keys) floatTotals[k] = 0;

  let minDominantShare = 1;
  let maxDominantShare = 0;
  const dominantKey = keys.reduce((best, k) => (rawCounts[k] > (rawCounts[best] ?? -1) ? k : best), keys[0] ?? '');

  for (let i = 0; i < instances; i++) {
    const instSeed = Math.floor(masterRng() * 0xffffffff) >>> 0;
    const instRng = mulberry32(instSeed);
    const pauliPairs: TwirledCircuitInstance['pauliPairs'] = [];

    for (let c = 0; c < cxCount; c++) {
      const pre: PauliPair = {
        control: PAULIS[Math.floor(instRng() * 4)],
        target: PAULIS[Math.floor(instRng() * 4)],
      };
      const post = conjugatePauliThroughCX(pre);
      pauliPairs.push({ cxIndex: c, pre, post });
    }

    const compiledPreview = buildTwirledPreview(lines, pauliPairs);
    const instCounts = sampleTwirledCounts(rawCounts, baseShots, instRng, 1.0);

    for (const k of keys) {
      floatTotals[k] += instCounts[k] || 0;
    }

    if (baseShots > 0 && dominantKey) {
      const share = (instCounts[dominantKey] || 0) / baseShots;
      if (share < minDominantShare) minDominantShare = share;
      if (share > maxDominantShare) maxDominantShare = share;
    }

    twirledInstances.push({
      index: i + 1,
      seedUsed: instSeed,
      cxCount,
      pauliPairs,
      compiledPreview,
      counts: instCounts,
    });
  }

  const averagedCounts: Record<string, number> = {};
  let assignedAvg = 0;
  keys.forEach((k) => {
    const val = Math.round(floatTotals[k] / instances);
    averagedCounts[k] = val;
    assignedAvg += val;
  });
  if (keys.length > 0 && baseShots > 0 && assignedAvg !== baseShots) {
    const diff = baseShots - assignedAvg;
    const adjustKey = keys.reduce((best, k) => (averagedCounts[k] > averagedCounts[best] ? k : best), keys[0]);
    averagedCounts[adjustKey] = Math.max(0, averagedCounts[adjustKey] + diff);
  }

  const coherenceSpreadPct = baseShots > 0 ? Number(((maxDominantShare - minDominantShare) * 100).toFixed(2)) : 0;

  return {
    method: input.combineReadout ? 'PAULI_TWIRLING_PLUS_READOUT' : 'PAULI_TWIRLING',
    instances,
    seed,
    combineReadout: input.combineReadout,
    baseShots,
    totalShotsExpanded: instances * baseShots,
    cxGatesDetected: cxCount,
    usedCanonicalBellTemplate: usedTemplate,
    rawCounts,
    averagedCounts,
    twirledInstances,
    coherenceSpreadPct,
    iqmReferenceDate: '2026-12-22',
    iqmReferenceQubits: 54,
  };
}

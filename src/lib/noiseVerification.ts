export type ExecutionSourceType = 'simulation' | 'physical_processor';
export type SymmetryCheckMode = 'none' | 'even_parity' | 'odd_parity' | 'hamming_weight';
export type ReliabilityLevel = 'high' | 'medium' | 'low';

export interface NoiseVerificationInput {
  counts: Record<string, number>;
  sourceType: ExecutionSourceType;
  backendName: string;
  declaredShots?: number;
  mitigationApplied: string;
  symmetryCheck: SymmetryCheckMode;
  targetHammingWeight?: number;
  maxDiscardRatePct?: number;
}

export interface ConsistencyCheckItem {
  id: string;
  passed: boolean;
  labelKey:
    | 'chk_non_empty'
    | 'chk_bitstring_width'
    | 'chk_non_negative_ints'
    | 'chk_shots_match'
    | 'chk_symmetry';
  detail: string;
}

export interface NoiseVerificationResult {
  provenance: {
    sourceType: ExecutionSourceType;
    backendName: string;
    totalShots: number;
    declaredShots: number;
    mitigationApplied: string;
    verificationMethod: string;
  };
  consistencyChecks: ConsistencyCheckItem[];
  keptCounts: Record<string, number>;
  discardedCounts: Record<string, number>;
  keptShots: number;
  discardedShots: number;
  discardedPercent: number;
  retainedPercent: number;
  statErrorBoundPct: number;
  reliability: ReliabilityLevel;
  validityConditionsMet: boolean;
  validityConditions: string[];
  postSelectedProbabilities: Record<string, number>;
}

function hammingWeight(bitstring: string): number {
  let count = 0;
  for (let i = 0; i < bitstring.length; i++) {
    if (bitstring[i] === '1') count++;
  }
  return count;
}

export function verifyQuantumMeasurementCounts(
  input: NoiseVerificationInput
): NoiseVerificationResult {
  const entries = Object.entries(input.counts || {});
  const maxDiscardThreshold = input.maxDiscardRatePct ?? 25;

  const isNonEmpty = entries.length > 0;
  const widths = new Set(entries.map(([k]) => k.trim().length));
  const binaryKeysOnly = entries.every(([k]) => /^[01]+$/.test(k.trim()));
  const uniformWidth = isNonEmpty && widths.size === 1 && binaryKeysOnly;

  const nonNegativeInts =
    isNonEmpty &&
    entries.every(([, v]) => Number.isFinite(v) && v >= 0 && Math.floor(v) === v);

  const observedTotalShots = entries.reduce(
    (sum, [, v]) => sum + (Number.isFinite(v) && v > 0 ? Math.round(v) : 0),
    0
  );
  const declaredShots =
    input.declaredShots && input.declaredShots > 0 ? Math.round(input.declaredShots) : observedTotalShots;
  const shotsMatch = observedTotalShots > 0 && observedTotalShots === declaredShots;

  const keptCounts: Record<string, number> = {};
  const discardedCounts: Record<string, number> = {};
  let keptShots = 0;
  let discardedShots = 0;

  const expectedWidth = isNonEmpty ? entries[0][0].trim().length : 0;

  for (const [rawKey, rawVal] of entries) {
    const key = rawKey.trim();
    const val = Number.isFinite(rawVal) && rawVal > 0 ? Math.round(rawVal) : 0;
    if (val === 0) continue;

    let passes = true;
    // Basic format validity
    if (uniformWidth && key.length !== expectedWidth) passes = false;
    if (!binaryKeysOnly && !/^[01]+$/.test(key)) passes = false;

    // Optional physical symmetry post-selection
    if (passes && input.symmetryCheck !== 'none') {
      const hw = hammingWeight(key);
      if (input.symmetryCheck === 'even_parity' && hw % 2 !== 0) {
        passes = false;
      } else if (input.symmetryCheck === 'odd_parity' && hw % 2 !== 1) {
        passes = false;
      } else if (
        input.symmetryCheck === 'hamming_weight' &&
        input.targetHammingWeight !== undefined &&
        hw !== input.targetHammingWeight
      ) {
        passes = false;
      }
    }

    if (passes) {
      keptCounts[key] = (keptCounts[key] || 0) + val;
      keptShots += val;
    } else {
      discardedCounts[key] = (discardedCounts[key] || 0) + val;
      discardedShots += val;
    }
  }

  const totalAccounted = keptShots + discardedShots;
  const discardedPercent =
    totalAccounted === 0 ? 0 : Math.round((discardedShots / totalAccounted) * 1000) / 10;
  const retainedPercent =
    totalAccounted === 0 ? 0 : Math.round((keptShots / totalAccounted) * 1000) / 10;

  const statErrorBoundPct =
    keptShots === 0 ? 100 : Math.round((1 / Math.sqrt(keptShots)) * 1000) / 10;

  const symmetryPassed =
    input.symmetryCheck === 'none'
      ? true
      : discardedPercent <= maxDiscardThreshold && keptShots > 0;

  const consistencyChecks: ConsistencyCheckItem[] = [
    {
      id: 'non_empty',
      passed: isNonEmpty && observedTotalShots > 0,
      labelKey: 'chk_non_empty',
      detail: `${entries.length} states · ${observedTotalShots} shots`,
    },
    {
      id: 'bitstring_width',
      passed: uniformWidth,
      labelKey: 'chk_bitstring_width',
      detail: binaryKeysOnly
        ? `${Array.from(widths).join('/')} bit`
        : 'Non-binary keys detected',
    },
    {
      id: 'non_negative_ints',
      passed: nonNegativeInts,
      labelKey: 'chk_non_negative_ints',
      detail: nonNegativeInts ? 'Integer ≥ 0' : 'Invalid count values',
    },
    {
      id: 'shots_match',
      passed: shotsMatch,
      labelKey: 'chk_shots_match',
      detail: `${observedTotalShots} / ${declaredShots}`,
    },
    {
      id: 'symmetry',
      passed: symmetryPassed,
      labelKey: 'chk_symmetry',
      detail:
        input.symmetryCheck === 'none'
          ? 'Off (format check only)'
          : `Discard ${discardedPercent}% (limit ${maxDiscardThreshold}%)`,
    },
  ];

  const postSelectedProbabilities: Record<string, number> = {};
  if (keptShots > 0) {
    for (const [k, v] of Object.entries(keptCounts)) {
      postSelectedProbabilities[k] = Math.round((v / keptShots) * 10000) / 100;
    }
  }

  const backendDeclared = input.backendName.trim().length > 0;
  const enoughShots = keptShots >= 100;
  const discardAcceptable = discardedPercent <= maxDiscardThreshold;
  const structuralValid = isNonEmpty && uniformWidth && nonNegativeInts && shotsMatch;

  const validityConditions: string[] = [
    `Shots validi ≥ 100 (attuali: ${keptShots})`,
    `Tasso di scarto ≤ ${maxDiscardThreshold}% (attuale: ${discardedPercent}%)`,
    `Margine statistico 1/√N ≈ ±${statErrorBoundPct}%`,
    `Origine dichiarata: ${
      input.sourceType === 'physical_processor' ? 'Processore fisico (QPU)' : 'Simulazione'
    } — ${backendDeclared ? input.backendName.trim() : 'backend non specificato'}`,
  ];

  const validityConditionsMet =
    structuralValid && backendDeclared && enoughShots && discardAcceptable;

  let reliability: ReliabilityLevel;
  if (
    structuralValid &&
    backendDeclared &&
    keptShots >= 500 &&
    discardedPercent <= Math.min(15, maxDiscardThreshold)
  ) {
    reliability = 'high';
  } else if (structuralValid && keptShots >= 50 && discardedPercent <= Math.max(35, maxDiscardThreshold)) {
    reliability = 'medium';
  } else {
    reliability = 'low';
  }

  const verificationLabel =
    input.symmetryCheck === 'even_parity'
      ? 'Consistency + Post-Selection (Even Parity)'
      : input.symmetryCheck === 'odd_parity'
      ? 'Consistency + Post-Selection (Odd Parity)'
      : input.symmetryCheck === 'hamming_weight'
      ? `Consistency + Post-Selection (Hamming Weight = ${input.targetHammingWeight ?? 1})`
      : 'Consistency Checks (Format & Shots)';

  return {
    provenance: {
      sourceType: input.sourceType,
      backendName: backendDeclared ? input.backendName.trim() : 'unspecified',
      totalShots: observedTotalShots,
      declaredShots,
      mitigationApplied: input.mitigationApplied || 'none',
      verificationMethod: verificationLabel,
    },
    consistencyChecks,
    keptCounts,
    discardedCounts,
    keptShots,
    discardedShots,
    discardedPercent,
    retainedPercent,
    statErrorBoundPct,
    reliability,
    validityConditionsMet,
    validityConditions,
    postSelectedProbabilities,
  };
}

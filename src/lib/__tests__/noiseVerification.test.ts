import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyQuantumMeasurementCounts } from '../noiseVerification';
import {
  CX_PAULI_CONJUGATION,
  conjugatePauliThroughCX,
  runPauliTwirlingSimulation,
} from '../pauliTwirling';

test('verifyQuantumMeasurementCounts validates consistent Bell counts with even parity post-selection', () => {
  const result = verifyQuantumMeasurementCounts({
    counts: { '00': 480, '11': 470, '01': 25, '10': 25 },
    sourceType: 'physical_processor',
    backendName: 'ibm_brisbane',
    declaredShots: 1000,
    mitigationApplied: 'M3 Readout + ZNE',
    symmetryCheck: 'even_parity',
  });

  assert.equal(result.provenance.sourceType, 'physical_processor');
  assert.equal(result.provenance.backendName, 'ibm_brisbane');
  assert.equal(result.provenance.totalShots, 1000);
  assert.equal(result.keptShots, 950);
  assert.equal(result.discardedShots, 50);
  assert.equal(result.discardedPercent, 5);
  assert.equal(result.retainedPercent, 95);
  assert.equal(result.reliability, 'high');
  assert.equal(result.validityConditionsMet, true);
  assert.ok(result.consistencyChecks.every((c) => c.passed));
  assert.ok(result.postSelectedProbabilities['00'] > 50);
  assert.equal(result.discardedCounts['01'], 25);
});

test('verifyQuantumMeasurementCounts applies Hamming weight post-selection and flags high discard rate', () => {
  const result = verifyQuantumMeasurementCounts({
    counts: { '001': 120, '010': 130, '100': 150, '111': 600 },
    sourceType: 'simulation',
    backendName: 'AER Ideal Simulator',
    declaredShots: 1000,
    mitigationApplied: 'none',
    symmetryCheck: 'hamming_weight',
    targetHammingWeight: 1,
    maxDiscardRatePct: 25,
  });

  assert.equal(result.keptShots, 400);
  assert.equal(result.discardedShots, 600);
  assert.equal(result.discardedPercent, 60);
  assert.equal(result.validityConditionsMet, false);
  assert.equal(result.reliability, 'low');
  const symCheck = result.consistencyChecks.find((c) => c.id === 'symmetry');
  assert.equal(symCheck?.passed, false);
});

test('verifyQuantumMeasurementCounts detects shot count mismatch and low sample size', () => {
  const result = verifyQuantumMeasurementCounts({
    counts: { '00': 40, '11': 40 },
    sourceType: 'simulation',
    backendName: 'Quantum Engine Browser Sim',
    declaredShots: 200,
    mitigationApplied: 'Readout Matrix Inversion',
    symmetryCheck: 'none',
  });

  assert.equal(result.validityConditionsMet, false);
  assert.equal(result.reliability, 'low');
  const shotsCheck = result.consistencyChecks.find((c) => c.id === 'shots_match');
  assert.equal(shotsCheck?.passed, false);
  assert.equal(result.provenance.sourceType, 'simulation');
  assert.equal(result.provenance.mitigationApplied, 'Readout Matrix Inversion');
});

test('CX Pauli conjugation table has all 16 pairs and is self-inverse', () => {
  const keys = Object.keys(CX_PAULI_CONJUGATION);
  assert.equal(keys.length, 16);
  for (const key of keys) {
    const pre = { control: key[0] as 'I' | 'X' | 'Y' | 'Z', target: key[1] as 'I' | 'X' | 'Y' | 'Z' };
    const mid = conjugatePauliThroughCX(pre);
    const back = conjugatePauliThroughCX(mid);
    assert.deepEqual(back, pre, `CX conjugation must be self-inverse for ${key}`);
  }
});

test('runPauliTwirlingSimulation is reproducible for identical seed and expands shots correctly', () => {
  const input = {
    counts: { '00': 450, '01': 52, '10': 48, '11': 474 },
    circuitText: 'h q[0];\ncx q[0], q[1];\ncx q[1], q[2];',
    instances: 8,
    seed: 20261222,
    combineReadout: true,
  };
  const runA = runPauliTwirlingSimulation(input);
  const runB = runPauliTwirlingSimulation(input);
  const runDifferentSeed = runPauliTwirlingSimulation({ ...input, seed: 999 });

  assert.deepEqual(runA.averagedCounts, runB.averagedCounts);
  assert.deepEqual(
    runA.twirledInstances.map((i) => i.compiledPreview),
    runB.twirledInstances.map((i) => i.compiledPreview)
  );
  assert.equal(runA.instances, 8);
  assert.equal(runA.baseShots, 1024);
  assert.equal(runA.totalShotsExpanded, 8192);
  assert.equal(runA.cxGatesDetected, 2);
  assert.equal(runA.usedCanonicalBellTemplate, false);
  assert.equal(runA.method, 'PAULI_TWIRLING_PLUS_READOUT');
  assert.equal(runA.iqmReferenceDate, '2026-12-22');
  assert.equal(runA.iqmReferenceQubits, 54);
  assert.notEqual(
    runA.twirledInstances[0].compiledPreview,
    runDifferentSeed.twirledInstances[0].compiledPreview
  );
  const sumAvg = Object.values(runA.averagedCounts).reduce((a, b) => a + b, 0);
  assert.equal(sumAvg, 1024);
});


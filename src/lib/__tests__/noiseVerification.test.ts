import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyQuantumMeasurementCounts } from '../noiseVerification';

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

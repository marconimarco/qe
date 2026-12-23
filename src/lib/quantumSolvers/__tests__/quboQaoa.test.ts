import { describe, it, expect } from './_testHarness';
import {
  buildQaoaProblem,
  qaoaCost,
  is_valid_qaoa,
  decode_qaoa_counts,
  qaoaInputFromNox,
} from '../quboQaoa';

const SMALL = {
  numQubits: 4,
  h: [1, 1, 1, 1],
  J: [
    [0, 0.2, 0.3, 0.4],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  p: 2,
};

describe('C1 QAOA NOX', () => {
  it('buildQaoaProblem: dimensioni corrette', () => {
    const p = buildQaoaProblem(SMALL);
    expect(p.n).toBe(4);
    expect(p.p).toBe(2);
    expect(p.h.length).toBe(4);
    expect(p.J.length).toBe(4);
  });

  it('qaoaCost: Ising z=1-2x', () => {
    const cost0 = qaoaCost([0,0,0,0], SMALL.h, SMALL.J);
    expect(cost0).toBeCloseTo(4 + 0.2 + 0.3 + 0.4, 5);

    const cost1 = qaoaCost([1,1,1,1], SMALL.h, SMALL.J);
    expect(cost1).toBeCloseTo(-4 + 0.2 + 0.3 + 0.4, 5);
  });

  it('is_valid_qaoa: rifiuta DIMENSIONE_ERRATA', () => {
    const v = is_valid_qaoa([1, 0, 1], SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/DIMENSIONE_ERRATA/);
  });

  it('decode_qaoa_counts: sceglie soluzione più frequente', () => {
    const counts: Record<string, number> = { '0011': 800, '1100': 200 };
    const r = decode_qaoa_counts(counts, SMALL);
    expect(r.valid).toBe(true);
    expect(r.bestBits).toEqual([0, 0, 1, 1]);
  });

  it('qaoaInputFromNox: usa numQubits e targetWeights', () => {
    const inp = qaoaInputFromNox('sec-qaoa', {
      numQubits: 4,
      featuresMatrix: [[0, 0.2, 0.3, 0.4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
      targetWeights: [1, 1, 1, 1],
      sampleCount: 4,
      featureCount: 4,
    });
    expect(inp.numQubits).toBe(4);
    expect(inp.h.length).toBe(4);
    expect(inp.J[0][1]).toBeCloseTo(0.2, 5);
  });
});
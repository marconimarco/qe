import { describe, it, expect } from './_testHarness';
import {
  buildBusinessQubo,
  is_valid_business,
  decode_business_counts,
  decode_montecarlo_counts,
  businessInputFromGraph,
  businessCardinalityForScenario,
} from '../quboBusiness';

const SMALL = {
  numNodes: 5,
  cardinality: 2,
  edges: [[0,1],[1,2],[2,3],[3,4],[0,4]] as Array<[number, number]>,
  weights: [1, 2, 3, 4, 5],
};

describe('A8 QUBO Generic Business + D1 Monte Carlo', () => {
  it('buildBusinessQubo: k corretto e P1 dominante', () => {
    const p = buildBusinessQubo(SMALL);
    expect(p.N).toBe(5);
    expect(p.k).toBe(2);
    expect(p.P1).toBeGreaterThan(p.P2);
  });

  it('is_valid_business: rifiuta cardinalità errata', () => {
    const invalid = [1, 1, 1, 0, 0];
    const v = is_valid_business(invalid, SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/CARDINALITA_ERRATA/);
  });

  it('is_valid_business: rifiuta conflitto', () => {
    const invalid = [1, 1, 0, 0, 0];
    const v = is_valid_business(invalid, SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/CONFLITTO_SELEZIONE/);
  });

  it('decode_business_counts: soluzione valida', () => {
    const validBits = [1, 0, 1, 0, 0].join('');
    const counts: Record<string, number> = { [validBits]: 800 };
    const r = decode_business_counts(counts, SMALL);
    expect(r.valid).toBe(true);
    expect(r.selectedCount).toBe(2);
    expect(r.totalValue).toBe(4);
  });

  it('businessCardinalityForScenario: fin-var-cvar → ceil(N·0.05)', () => {
    expect(businessCardinalityForScenario('fin-var-cvar', 100)).toBe(5);
    expect(businessCardinalityForScenario('fin-var-cvar', 5)).toBe(1);
    expect(businessCardinalityForScenario('fin-aml', 10)).toBe(5);
  });

  it('decode_montecarlo_counts: VaR/CVaR', () => {
    const inputVar = {
      numNodes: 5,
      cardinality: 1,
      edges: [[0,1],[1,2],[2,3],[3,4],[0,4]] as Array<[number, number]>,
      weights: [1.5, 2.0, 0.5, 3.2, 1.1],
    };
    const bestBits = [0, 0, 0, 1, 0].join('');
    const counts: Record<string, number> = { [bestBits]: 950 };
    const r = decode_montecarlo_counts(counts, inputVar);
    expect(r.valid).toBe(true);
    expect(r.selectedCount).toBe(1);
    expect(r.VaR_95).toBe(3.2);
    expect(r.CVaR_95).toBe(3.2);
  });

  it('businessInputFromGraph: usa cardinality da scenario', () => {
    const inp = businessInputFromGraph('fin-var-cvar', {
      numNodes: 20,
      edges: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],
              [9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,0]],
      weights: Array.from({ length: 20 }, (_, i) => i * 0.1),
    });
    expect(inp.cardinality).toBe(1);
  });
});
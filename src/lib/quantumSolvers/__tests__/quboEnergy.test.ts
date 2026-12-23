import { describe, it, expect } from './_testHarness';
import {
  buildEnergyQubo,
  is_valid_energy,
  decode_energy_counts,
  energyInputFromGraph,
  energyScenarioLabel,
} from '../quboEnergy';

const SMALL = {
  numNodes: 4,
  edges: [[0,1],[1,2],[2,3],[3,0]] as Array<[number, number]>,
  weights: [1, 2, 3, 4],
};

describe('A7 QUBO Energy + A8 G2 Coverage', () => {
  it('buildEnergyQubo: dimensioni e penalità corrette', () => {
    const p = buildEnergyQubo(SMALL);
    expect(p.N).toBe(4);
    expect(p.P1).toBeGreaterThan(p.P2);
    expect(p.P3).toBe(1);
  });

  it('is_valid_energy: rifiuta arco con entrambi attivi', () => {
    const invalid = [1, 1, 0, 0];
    const v = is_valid_energy(invalid, SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/ARCO_CONFLITTO/);
  });

  it('is_valid_energy: rifiuta nodo scoperto', () => {
    const invalid = [1, 0, 0, 0];
    const v = is_valid_energy(invalid, SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/NODO_SCOPERTO/);
  });

  it('decode_energy_counts: top solution corretta', () => {
    const validBits = [1, 0, 1, 0].join('');
    const counts: Record<string, number> = { [validBits]: 700 };
    const r = decode_energy_counts(counts, SMALL);
    expect(r.valid).toBe(true);
    expect(r.activeCount).toBe(2);
    expect(r.totalCost).toBe(4);
  });

  it('energyScenarioLabel: A7 vs A8 G2', () => {
    expect(energyScenarioLabel('ene-opf')).toBe('A7 QUBO Energy');
    expect(energyScenarioLabel('log-scorte')).toBe('A8 QUBO Coverage');
    expect(energyScenarioLabel('san-folding')).toBe('A8 QUBO Coverage');
    expect(energyScenarioLabel('san-biomarcatori')).toBe('A8 QUBO Coverage');
  });
});
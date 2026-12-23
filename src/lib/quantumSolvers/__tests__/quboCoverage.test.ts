import { describe, it, expect } from './_testHarness';
import {
  buildCoverageQubo,
  is_valid_coverage,
  decode_coverage_counts,
  defaultCoverageInstance,
  generateSolBundleQuboCoverage,
  coverageInputFromGraph,
} from '../quboCoverage';

describe('quboCoverage (A8 G2, BLOCCO 20)', () => {
  it('defaultCoverageInstance produce 5 nodi e 5 archi', () => {
    const inst = defaultCoverageInstance('log-scorte');
    expect(inst.numNodes).toBe(5);
    expect(inst.edges.length).toBe(5);
  });

  it('buildCoverageQubo produce Q con penalità dominanti P1>P2>P3', () => {
    const inst = defaultCoverageInstance('log-scorte');
    const p = buildCoverageQubo(inst);
    expect(p.N).toBe(5);
    expect(p.P1).toBeGreaterThan(p.P2);
    expect(p.P2).toBeGreaterThan(p.P3);
  });

  it('is_valid_coverage rifiuta arco conflittuale', () => {
    const inst = defaultCoverageInstance('log-scorte');
    const bits = [1, 1, 0, 0, 0]; // 0 e 1 sono adiacenti
    const v = is_valid_coverage(bits, inst);
    expect(v.valid).toBe(false);
    expect(v.reason).toContain('ARCO_CONFLITTO');
  });

  it('is_valid_coverage rifiuta nodo scoperto', () => {
    const inst = defaultCoverageInstance('log-scorte');
    const bits = [1, 0, 0, 0, 0]; // solo 0 attivo, 2 e 3 scoperti
    const v = is_valid_coverage(bits, inst);
    expect(v.valid).toBe(false);
    expect(v.reason).toContain('NODO_SCOPERTO');
  });

  it('decode_coverage_counts decodifica il bitstring più frequente', () => {
    const inst = defaultCoverageInstance('log-scorte');
    const counts = { '10001': 500, '01010': 300 };
    const res = decode_coverage_counts(counts, inst);
    expect(res.topSolutions.length).toBe(2);
    expect(res.activeSet).toEqual([0, 4]);
  });

  it('generateSolBundleQuboCoverage produce bundle SOL con banner A8 QUBO Coverage', () => {
    const scenario = { id: 'log-scorte', title: 'Gestione Scorte' } as any;
    const graphData = { numNodes: 5, edges: [[0,1],[1,2],[2,3],[3,4],[0,4]], weights: [1,1,1,1,1] } as any;
    const bundle = generateSolBundleQuboCoverage(scenario, {}, graphData, 'emulator');
    expect(bundle.machine).toBe('SOL');
    expect(bundle.machineBanner).toContain('A8 QUBO Coverage');
    expect(bundle.pythonCode).toContain('decode_coverage_counts');
    expect(bundle.slurmScript).toContain('log_scorte');
  });

  it('coverageInputFromGraph usa i dati del grafo', () => {
    const inst = coverageInputFromGraph('log-scorte', {
      numNodes: 4,
      edges: [[0,1],[2,3]],
      weights: [2, 1, 1, 1],
    });
    expect(inst.numNodes).toBe(4);
    expect(inst.edges.length).toBe(2);
  });
});
import { describe, it, expect } from './_testHarness';
import {
  buildScrnaQubo,
  is_valid_scrna,
  decode_scrna_counts,
  defaultScrnaInstance,
  generateSolBundleQuboClustering,
  scrnaInputFromGraph,
} from '../quboClustering';

describe('quboClustering (A10, BLOCCO 15)', () => {
  it('defaultScrnaInstance(san-scrna) ha cardinalità ceil(N*0.2)', () => {
    const inst = defaultScrnaInstance('san-scrna');
    expect(inst.numNodes).toBe(5);
    expect(inst.cardinality).toBe(1); // ceil(5*0.2)=1
  });

  it('buildScrnaQubo produce Q simmetrica upper-triangular con penalità dominanti', () => {
    const inst = defaultScrnaInstance('san-scrna');
    const p = buildScrnaQubo(inst);
    expect(p.N).toBe(5);
    expect(p.Q.length).toBe(5);
    expect(p.P1).toBeGreaterThan(p.P2);
    expect(p.P2).toBeGreaterThan(p.P3);
  });

  it('is_valid_scrna rifiuta cardinalità errata', () => {
    const inst = defaultScrnaInstance('san-scrna');
    const bits = [1, 0, 0, 0, 0]; // 1 selezionato, atteso 1 → valido
    expect(is_valid_scrna(bits, inst).valid).toBe(true);
    const bad = [1, 1, 0, 0, 0]; // 2 selezionati
    const v = is_valid_scrna(bad, inst);
    expect(v.valid).toBe(false);
    expect(v.reason).toContain('CARDINALITA_ERRATA');
  });

  it('decode_scrna_counts decodifica il bitstring più frequente', () => {
    const inst = defaultScrnaInstance('san-scrna');
    const counts = { '10000': 500, '01000': 300 };
    const res = decode_scrna_counts(counts, inst);
    expect(res.topSolutions.length).toBe(2);
    expect(res.selectedSet).toEqual([0]);
    expect(res.valid).toBe(true);
  });

  it('generateSolBundleQuboClustering produce bundle SOL con banner', () => {
    const scenario = { id: 'san-scrna', title: 'scRNA-seq' } as any;
    const graphData = { numNodes: 5, edges: [[0,1],[1,2]], weights: [1,1,1,1,1] } as any;
    const bundle = generateSolBundleQuboClustering(scenario, {}, graphData, 'emulator');
    expect(bundle.machine).toBe('SOL');
    expect(bundle.machineBanner).toContain('EMULATORE HPC');
    expect(bundle.pythonCode).toContain('decode_scrna_counts');
    expect(bundle.slurmScript).toContain('san_scrna');
  });

  it('scrnaInputFromGraph usa i dati del grafo quando presenti', () => {
    const inst = scrnaInputFromGraph('san-scrna', {
      numNodes: 4,
      edges: [[0,1],[2,3]],
      weights: [2, 1, 1, 1],
    });
    expect(inst.numNodes).toBe(4);
    expect(inst.cardinality).toBe(1); // ceil(4*0.2)=1
    expect(inst.edges.length).toBe(2);
  });
});
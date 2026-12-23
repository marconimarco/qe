import { describe, it, expect } from './_testHarness';
import {
  buildColoringQubo,
  is_valid_coloring,
  decode_coloring_counts,
  defaultColoringInstance,
  coloringInputFromGraph,
} from '../quboColoring';

const SMALL = {
  numNodes: 4,
  numColors: 3,
  edges: [[0,1],[1,2],[2,3],[3,0]] as Array<[number, number]>,
  weights: [1,1,1,1],
};

describe('A5 QUBO Graph Coloring', () => {
  it('buildColoringQubo: dimensioni corrette', () => {
    const p = buildColoringQubo(SMALL);
    expect(p.V).toBe(4);
    expect(p.K).toBe(3);
    expect(p.N).toBe(12);
    expect(p.P1).toBeGreaterThan(p.P2);
  });

  it('is_valid_coloring: accetta coloring valido, rifiuta conflitto', () => {
    const valid = [
      1,0,0,
      0,1,0,
      1,0,0,
      0,1,0,
    ];
    const v = is_valid_coloring(valid, SMALL);
    expect(v.valid).toBe(true);
    expect(v.colorsUsed).toBe(2);

    const invalid = [
      1,0,0,
      1,0,0,
      1,0,0,
      0,1,0,
    ];
    const v2 = is_valid_coloring(invalid, SMALL);
    expect(v2.valid).toBe(false);
    expect(v2.reason).toMatch(/CONFLITTO_COLORI/);
  });

  it('is_valid_coloring: rifiuta VERTICE_NON_COLORATO', () => {
    const invalid = [
      0,0,0,
      0,1,0,
      1,0,0,
      0,1,0,
    ];
    const v = is_valid_coloring(invalid, SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/VERTICE_NON_COLORATO/);
  });

  it('decode_coloring_counts: sceglie soluzione più frequente', () => {
    const validBits = [1,0,0, 0,1,0, 1,0,0, 0,1,0].join('');
    const counts: Record<string, number> = { [validBits]: 900 };
    const r = decode_coloring_counts(counts, SMALL);
    expect(r.valid).toBe(true);
    expect(r.colorsUsed).toBe(2);
  });

  it('coloringInputFromGraph: K = ceil(sqrt(V)) + 1', () => {
    const inp = coloringInputFromGraph('sec-frequenze', {
      numNodes: 5,
      edges: [[0,1],[1,2],[2,3],[3,4],[0,4]],
      weights: [1,1,1,1,1],
    });
    expect(inp.numNodes).toBe(5);
    expect(inp.numColors).toBe(4);
  });
});
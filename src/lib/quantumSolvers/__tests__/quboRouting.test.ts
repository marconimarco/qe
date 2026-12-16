import {
  bruteforceRoutingBest,
  buildQuboRoutingMatrix,
  quboRoutingToIsing,
  reconstructPath,
} from '../quboRouting';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (Math.abs(actual - expected) > tol) {
    throw new Error(`${label}: expected ${expected}, got ${actual} (tol=${tol})`);
  }
}

function evalUpperQubo(x: number[], Q: number[][]): number {
  const n = x.length;
  let total = 0.0;
  for (let i = 0; i < n; i++) {
    if (x[i]) total += Q[i][i];
    for (let j = i + 1; j < n; j++) {
      if (x[i] && x[j]) total += Q[i][j];
    }
  }
  return total;
}

function evalIsingSpin(
  x: number[],
  J: number[][],
  h: number[],
  offset: number
): number {
  const n = x.length;
  const s = x.map((b) => 2 * b - 1);
  let energy = offset;
  for (let i = 0; i < n; i++) {
    energy += h[i] * s[i];
    for (let j = i + 1; j < n; j++) {
      energy += J[i][j] * s[i] * s[j];
    }
  }
  return energy;
}

export function runQuboRoutingTests(): void {
  // 1. Roundtrip Ising su grafo a 4 nodi e 5 archi (tutte le 2^5 = 32 configurazioni)
  {
    const edges: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 2],
      [1, 3],
    ];
    const weights = [1.0, 2.0, 1.5, 4.0, 3.0];
    const Q = buildQuboRoutingMatrix(edges, weights, 4);
    const { J, h, offset } = quboRoutingToIsing(Q);

    for (let mask = 0; mask < 1 << edges.length; mask++) {
      const x = Array.from({ length: edges.length }, (_, k) => (mask >> k) & 1);
      const qVal = evalUpperQubo(x, Q);
      const isingVal = evalIsingSpin(x, J, h, offset);
      assertClose(isingVal, qVal, 1e-8, `Routing Ising roundtrip mask=${mask}`);
    }
  }

  // 2. Cammino minimo semplice con pesi: 0->1->2->3 (1+1+1 = 3) vs 0->3 (peso 10)
  {
    const edges: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 3],
    ];
    const weights = [1.0, 1.0, 1.0, 10.0];
    const best = bruteforceRoutingBest(edges, weights, 4);
    assert(best.path !== null, 'Expected valid path for connected graph');
    assert(best.path!.join('->') === '0->1->2->3', `Expected 0->1->2->3, got ${best.path!.join('->')}`);
    assertClose(best.cost, 3.0, 1e-9, 'Weighted path cost');
  }

  // 3. Cammino minimo semplice NON Hamiltoniano: 0->4 (peso 1) batte 0->1->2->3->4 (peso 4)
  {
    const edges: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 4],
    ];
    const weights = [1.0, 1.0, 1.0, 1.0, 1.0];
    const best = bruteforceRoutingBest(edges, weights, 5);
    assert(best.path !== null, 'Expected valid simple path 0->4');
    assert(best.path!.join('->') === '0->4', `Expected short path 0->4, got ${best.path!.join('->')}`);
    assertClose(best.cost, 1.0, 1e-9, 'Direct edge cost');
  }

  // 4. reconstructPath rifiuta cicli, dead-end, ramificazioni e selezioni vuote
  {
    const edges: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 1],
      [0, 2],
      [2, 3],
    ];
    assert(reconstructPath([0, 0, 0, 0, 0], edges, 4) === null, 'Empty selection must be null');
    assert(reconstructPath([1, 0, 0, 0, 0], edges, 4) === null, 'Dead end must be null');
    assert(reconstructPath([1, 1, 1, 0, 0], edges, 4) === null, 'Cycle must be null');
    assert(reconstructPath([1, 0, 0, 1, 1], edges, 4) === null, 'Branching out of node 0 must be null');
    const valid = reconstructPath([0, 0, 0, 1, 1], edges, 4);
    assert(valid !== null && valid.join('->') === '0->2->3', 'Valid non-Hamiltonian path 0->2->3');
  }

  console.log('ALL QUBO ROUTING UNIT TESTS PASSED (4/4)');
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('quboRouting.test');

if (isDirectExecution) {
  runQuboRoutingTests();
}

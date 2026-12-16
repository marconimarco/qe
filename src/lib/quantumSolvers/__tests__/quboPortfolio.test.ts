import { buildQuboMatrix, quboToIsing } from '../quboPortfolio';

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

export function runQuboPortfolioTests(): void {
  // 1. buildQuboMatrix con edges vuoti -> Q diagonale -1, fuori diagonale 0
  {
    const Q = buildQuboMatrix([], [], 4);
    assert(Q.length === 4, 'Q matrix should have 4 rows');
    for (let i = 0; i < 4; i++) {
      assert(Q[i].length === 4, `Row ${i} should have 4 cols`);
      for (let j = 0; j < 4; j++) {
        assertClose(Q[i][j], i === j ? -1.0 : 0.0, 1e-12, `Empty edges Q[${i}][${j}]`);
      }
    }
  }

  // 2. buildQuboMatrix con edges [0-1, 1-2], weights [2.5, 1.0]
  {
    const Q = buildQuboMatrix(
      [
        [0, 1],
        [1, 2],
      ],
      [2.5, 1.0],
      3
    );
    assertClose(Q[0][0], -1.0, 1e-12, 'Q[0][0]');
    assertClose(Q[1][1], -1.0, 1e-12, 'Q[1][1]');
    assertClose(Q[2][2], -1.0, 1e-12, 'Q[2][2]');
    assertClose(Q[0][1], 2.5, 1e-12, 'Q[0][1]');
    assertClose(Q[1][0], 2.5, 1e-12, 'Q[1][0]');
    assertClose(Q[1][2], 1.0, 1e-12, 'Q[1][2]');
    assertClose(Q[2][1], 1.0, 1e-12, 'Q[2][1]');
    assertClose(Q[0][2], 0.0, 1e-12, 'Q[0][2]');
  }

  // 3. quboToIsing roundtrip: verifica su tutti i 2^N bitstring x binari
  {
    const Q = buildQuboMatrix(
      [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 3],
      ],
      [2.5, 1.0, 3.2, 1.5],
      4
    );
    const { J, h, offset } = quboToIsing(Q);

    for (let mask = 0; mask < 16; mask++) {
      const x = [0, 1, 2, 3].map((bit) => (mask >> bit) & 1);
      const qVal = evalUpperQubo(x, Q);
      const isingVal = evalIsingSpin(x, J, h, offset);
      assertClose(isingVal, qVal, 1e-9, `Roundtrip mask=${mask}`);
    }
  }

  // 4. Caso noto 2x2: Q = [[-1, 2], [2, -1]]
  //    [0,0] -> 0, [1,0] -> -1, [0,1] -> -1, [1,1] -> 0
  //    Minimo atteso = -1 per [1,0] e [0,1]
  {
    const Q = buildQuboMatrix([[0, 1]], [2.0], 2);
    const { J, h, offset } = quboToIsing(Q);
    const candidates = [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ].map((x) => ({
      x,
      qubo: evalUpperQubo(x, Q),
      ising: evalIsingSpin(x, J, h, offset),
    }));

    for (const c of candidates) {
      assertClose(c.ising, c.qubo, 1e-9, `2x2 roundtrip ${c.x.join('')}`);
    }

    const minVal = Math.min(...candidates.map((c) => c.qubo));
    assertClose(minVal, -1.0, 1e-12, '2x2 minimum QUBO value');
    const optima = candidates.filter((c) => Math.abs(c.qubo - minVal) < 1e-12);
    assert(optima.length === 2, '2x2 should have 2 optimal bitstrings [1,0] and [0,1]');
  }

  console.log('ALL QUBO PORTFOLIO UNIT TESTS PASSED (4/4)');
}

// Auto-esecuzione quando invocato direttamente (es. npx tsx)
const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('quboPortfolio.test');

if (isDirectExecution) {
  runQuboPortfolioTests();
}

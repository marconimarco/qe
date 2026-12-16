import {
  buildQuboMisMatrix,
  generateSolBundleQuboMis,
  isIndependentSet,
  quboMisToIsing,
} from '../quboMis';
import type {
  QuantumScenario,
  SolWizardParams,
  ValidatedSolGraphData,
} from '../../cinecaQuantumGenerator';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    throw new Error('ASSERTION FAILED: ' + msg);
  }
}

function assertClose(a: number, b: number, msg: string, eps = 1e-9) {
  if (Math.abs(a - b) > eps) {
    throw new Error(`ASSERTION FAILED (${msg}): expected ${b}, got ${a}`);
  }
}

function evalUpperQubo(x: number[], Q: number[][]): number {
  let total = 0;
  for (let i = 0; i < x.length; i++) {
    if (x[i]) total += Q[i][i];
    for (let j = i + 1; j < x.length; j++) {
      if (x[i] && x[j]) total += Q[i][j];
    }
  }
  return total;
}

function evalIsing(
  x: number[],
  J: number[][],
  h: number[],
  offset: number
): number {
  const z = x.map((b) => (b === 1 ? 1 : -1));
  let total = offset;
  for (let i = 0; i < z.length; i++) {
    total += h[i] * z[i];
    for (let j = i + 1; j < z.length; j++) {
      total += J[i][j] * z[i] * z[j];
    }
  }
  return total;
}

// 1. Matrice QUBO MIS e verifica equivalenza Ising su grafo C4 + diagonale (N=4)
{
  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [0, 2],
  ];
  const N = 4;
  const Q = buildQuboMisMatrix(edges, N);
  const P = Math.max(10.0, N + 5.0);
  assertClose(Q[0][0], -1, 'diag 0');
  assertClose(Q[0][1], P, 'edge 0-1');
  assertClose(Q[1][0], P, 'edge 1-0');
  assertClose(Q[1][3], 0, 'non-edge 1-3');

  const { J, h, offset } = quboMisToIsing(Q);
  for (let mask = 0; mask < 1 << N; mask++) {
    const x = Array.from({ length: N }, (_, i) => (mask >> i) & 1);
    const qVal = evalUpperQubo(x, Q);
    const iVal = evalIsing(x, J, h, offset);
    assertClose(iVal, qVal, `Ising roundtrip mask=${mask}`);
  }
}

// 2. Ottimo MIS garantito con P > N anche su grafo denso (N=6)
{
  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [0, 5],
    [1, 4],
  ];
  const N = 6;
  const Q = buildQuboMisMatrix(edges, N);

  let bestVal = Number.POSITIVE_INFINITY;
  let bestX: number[] = [];
  for (let mask = 0; mask < 1 << N; mask++) {
    const x = Array.from({ length: N }, (_, i) => (mask >> i) & 1);
    const val = evalUpperQubo(x, Q);
    if (val < bestVal) {
      bestVal = val;
      bestX = x;
    }
  }
  const check = isIndependentSet(bestX, edges);
  assert(check.valid, 'Optimal MIS solution must be valid independent set');
  assertClose(bestVal, -3, 'Optimal MIS size on C6 + chord (1,4) is 3 ({0,2,4} or {1,3,5})');

  const invalid = isIndependentSet([1, 1, 0, 0, 0, 0], edges);
  assert(!invalid.valid, 'Adjacent nodes 0,1 must trigger violation');
  assert(invalid.violations.length === 1, 'Exactly one violation (0,1)');
}

// 3. Generatore QPU solo-QPU per ene-ricarica-mis
{
  const scenario: QuantumScenario = {
    id: 'ene-ricarica-mis',
    category: 'Energia e Utilities',
    title: 'Ricarica Intelligente Veicoli Elettrici (MIS)',
    description:
      'Ottimizzazione della pianificazione di ricarica tramite Maximum Independent Set su Pasqal.',
    route: 'SOL',
    inputSchema: 'SOL-GRAFO',
    wizardType: 'sol_optimization',
    confirmationReason: 'MIS su grafo',
  };
  const params: SolWizardParams = {
    pulseDurationNs: 4000,
    rabiAmplitude: 12.57,
    detuningStart: -18.85,
    detuningEnd: 12.57,
    waveform: 'Blackman',
    shots: 1024,
    maxIter: 30,
  };
  const step1Data: ValidatedSolGraphData = {
    schema: 'SOL-GRAFO',
    numNodes: 6,
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [0, 5],
      [1, 4],
    ],
    weights: [9, 9, 9, 9, 9, 9, 9],
    coordsUm: [
      [6.5, 0],
      [3.25, 5.63],
      [-3.25, 5.63],
      [-6.5, 0],
      [-3.25, -5.63],
      [3.25, -5.63],
    ],
    rydbergRadiusUm: 6.5,
    summaryText: '6 nodi, 7 archi',
  };

  const bundle = generateSolBundleQuboMis(scenario, params, step1Data);
  assert(bundle.pythonFilename === 'sol_sequence.py', 'Solo QPU filename');
  assert(bundle.pythonCode.includes('Maximum Independent Set'), 'MIS header');
  assert(bundle.pythonCode.includes('def is_independent_set'), 'is_independent_set');
  assert(bundle.pythonCode.includes('def decode_mis_counts'), 'decode_mis_counts');
  assert(bundle.pythonCode.includes('IND_SET_VALIDO'), 'IND_SET_VALIDO');
  assert(bundle.pythonCode.includes('VIOLAZIONE='), 'VIOLAZIONE=');
  assert(bundle.pythonCode.includes('P = max(10.0'), 'Fixed P');
  assert(
    bundle.pythonCode.includes('decode_mis_counts(counts, Q, edges, N, shots)'),
    'Active decode_mis_counts call'
  );
  assert(!bundle.pythonCode.includes('QutipEmulator'), 'No emulator in QPU-only MIS');
  assert(!bundle.pythonCode.includes('decode_qubo_counts'), 'No A1 decode');
  assert(!bundle.pythonCode.includes('decode_routing_counts'), 'No A2 decode');
}

console.log('ALL QUBO MIS UNIT TESTS PASSED (3/3)');

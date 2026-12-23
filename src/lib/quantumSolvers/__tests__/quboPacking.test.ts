import { describe, it, expect } from './_testHarness';
import {
  buildPackingQubo,
  quboEnergy,
  is_valid_packing,
  decode_packing_counts,
  quboToIsing,
  defaultPackingInstance,
  generateSolBundleQuboPacking,
} from '../quboPacking';

const SMALL = {
  items: [
    { id: 'i1', weight: 3 }, { id: 'i2', weight: 4 },
    { id: 'i3', weight: 5 }, { id: 'i4', weight: 6 },
  ],
  bins: [
    { id: 'b1', capacity: 9 }, { id: 'b2', capacity: 9 },
  ],
};

describe('A3 QUBO Packing', () => {
  it('buildPackingQubo: dimensioni e penalità corrette', () => {
    const p = buildPackingQubo(SMALL);
    expect(p.M).toBe(4);
    expect(p.B).toBe(2);
    expect(p.N).toBe(8);
    expect(p.Q.length).toBe(8);
    expect(p.Q[0].length).toBe(8);
    // P1 dominante (deve essere >> P2·B·C²)
    expect(p.P1).toBeGreaterThan(p.P2 * p.B * 9 * 9);
  });

  it('is_valid_packing: accetta soluzione valida, rifiuta item non assegnato', () => {
    // x_{0,b1}=1, x_{1,b1}=1 (3+4=7≤9), x_{2,b2}=1, x_{3,b2}=1 (5+6=11>9 → invalido!)
    // Usiamo {i1,i2} in b1 (7), {i3} in b2 (5), {i4} in b1? no → riproviamo
    // Valid: {i1,i2} in b1 (7), {i3} in b2 (5), i4 in b2 (6) → 11 > 9 ✗
    // Valid: {i1,i4} in b1 (9), {i2,i3} in b2 (9) ✓
    const bits = [
      /* i1 */ 1, 0,
      /* i2 */ 0, 1,
      /* i3 */ 0, 1,
      /* i4 */ 1, 0,
    ];
    const v = is_valid_packing(bits, SMALL);
    expect(v.valid).toBe(true);
    expect(v.binsUsed).toBe(2);
    expect(v.binLoads.b1).toBe(9);
    expect(v.binLoads.b2).toBe(9);

    // item non assegnato
    const bits2 = [...bits]; bits2[0] = 0; bits2[1] = 0;
    const v2 = is_valid_packing(bits2, SMALL);
    expect(v2.valid).toBe(false);
    expect(v2.reason).toMatch(/ITEM_NON_ASSEGNATO/);

    // item multi-assegnato
    const bits3 = [...bits]; bits3[1] = 1;
    const v3 = is_valid_packing(bits3, SMALL);
    expect(v3.valid).toBe(false);
    expect(v3.reason).toMatch(/ITEM_MULTIASSEGNATO/);

    // capacità superata: {i1,i2,i3} in b1 → 12 > 9
    const bits4 = [
      /* i1 */ 1, 0,
      /* i2 */ 1, 0,
      /* i3 */ 1, 0,
      /* i4 */ 0, 1,
    ];
    const v4 = is_valid_packing(bits4, SMALL);
    expect(v4.valid).toBe(false);
    expect(v4.reason).toMatch(/CAPACITA_SUPERATA/);
  });

  it('decode_packing_counts: sceglie la soluzione più frequente e la valida', () => {
    // bitstring valido {i1,i4}→b1, {i2,i3}→b2:  1 0 | 0 1 | 0 1 | 1 0  → "10010110"
    // bitstring invalido (multi): "10110110"
    const counts: Record<string, number> = {
      '10010110': 700,
      '10110110': 300,
    };
    const r = decode_packing_counts(counts, SMALL, 5);
    expect(r.valid).toBe(true);
    expect(r.binsUsed).toBe(2);
    expect(r.topSolutions[0].bits.join('')).toBe('10010110');
    expect(r.selectedNodes.length).toBe(4);
    expect(r.topSolutions[1].valid).toBe(false);
  });

  it('quboToIsing: energia QUBO ≡ energia Ising + const', () => {
    const p = buildPackingQubo(SMALL);
    const { J, h, constant } = quboToIsing(p.Q);
    // Prendi un bitstring valido
    const bits = [1, 0, 0, 1, 0, 1, 1, 0];
    const eQubo = quboEnergy(bits, p.Q);
    // s_i = 2*x_i - 1
    const s = bits.map((x) => 2 * x - 1);
    let eIsing = constant;
    for (let i = 0; i < s.length; i++) {
      eIsing += h[i] * s[i];
      for (let j = i + 1; j < s.length; j++) {
        eIsing += J[i][j] * s[i] * s[j];
      }
    }
    expect(Math.abs(eQubo - eIsing)).toBeLessThan(1e-6);
  });

  it('defaultPackingInstance: log-bin-packing e man-cutting generano istanze diverse', () => {
    const lbp = defaultPackingInstance('log-bin-packing');
    const cut = defaultPackingInstance('man-cutting');
    expect(lbp.items.length).toBeGreaterThan(0);
    expect(cut.items.length).toBeGreaterThan(0);
    expect(lbp.bins[0].capacity).not.toBe(cut.bins[0].capacity);
  });

  it('generateSolBundleQuboPacking: produce script QPU/emulatore coerenti', () => {
    const qpu = generateSolBundleQuboPacking({ id: 'log-bin-packing' }, {}, undefined, 'qpu');
    expect(qpu.machine).toBe('SOL');
    expect(qpu.pythonCode).toMatch(/QPU script — A3 QUBO Packing/);
    expect(qpu.machineBanner).toContain('QPU SOL');
    expect(qpu.slurmScript).toContain('PASQAL_LOCAL:1');

    const emu = generateSolBundleQuboPacking({ id: 'man-cutting' }, {}, undefined, 'emulator');
    expect(emu.machine).toBe('SOL');
    expect(emu.pythonCode).toMatch(/sample_final_state/);
    expect(emu.machineBanner).toContain('EMULATORE HPC');
  });
});
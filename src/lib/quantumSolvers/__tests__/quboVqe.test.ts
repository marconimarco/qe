import { describe, it, expect } from './_testHarness';
import {
  buildVqeQubo,
  is_valid_vqe,
  decode_vqe_counts,
  vqeInputFromMolecule,
} from '../quboVqe';

const SMALL = {
  numAtoms: 4,
  coordsAngstrom: [[0,0,0],[1.2,0,0],[1.2,1.2,0],[0,1.2,0]] as Array<[number, number, number]>,
  atomicNumbers: [1, 6, 8, 1],
  energyCoeffs: [0, 0, 0, 0],
  numElectrons: 2,
};

describe('B1 VQE Molecolare', () => {
  it('buildVqeQubo: dimensioni corrette', () => {
    const p = buildVqeQubo(SMALL);
    expect(p.N).toBe(4);
    expect(p.nE).toBe(2);
    expect(p.P1).toBeGreaterThan(0);
    expect(p.h.length).toBe(4);
    expect(p.J.length).toBe(4);
  });

  it('is_valid_vqe: rifiuta OCCUPAZIONE_ERRATA', () => {
    const invalid = [1, 1, 1, 0];
    const v = is_valid_vqe(invalid, SMALL);
    expect(v.valid).toBe(false);
    expect(v.reason).toMatch(/OCCUPAZIONE_ERRATA/);
  });

  it('is_valid_vqe: accetta 2 elettroni', () => {
    const valid = [1, 1, 0, 0];
    const v = is_valid_vqe(valid, SMALL);
    expect(v.valid).toBe(true);
    expect(v.selectedCount).toBe(2);
  });

  it('decode_vqe_counts: restituisce selectedSet', () => {
    const validBits = [1, 1, 0, 0].join('');
    const counts: Record<string, number> = { [validBits]: 900 };
    const r = decode_vqe_counts(counts, SMALL);
    expect(r.valid).toBe(true);
    expect(r.selectedCount).toBe(2);
    expect(r.selectedSet).toEqual([0, 1]);
  });

  it('vqeInputFromMolecule: numElectrons = ceil(N/2)', () => {
    const inp = vqeInputFromMolecule('chem-vqe', SMALL);
    expect(inp.numAtoms).toBe(4);
    expect(inp.numElectrons).toBe(2);
  });
});
import { describe, it, expect } from './_testHarness';
import {
  buildNoxVqeProblem,
  decode_nox_vqe_counts,
  generateSolBundleNoxVqe,
} from '../noxVqe';

describe('noxVqe (BLOCCO 14, chem-vqe-iqm)', () => {
  it('buildNoxVqeProblem normalizza n tra 2 e 54 e p tra 1 e 10', () => {
    const p = buildNoxVqeProblem({
      numQubits: 4,
      h: [0.1, 0.2, 0.3, 0.4],
      J: [
        [0, 1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, 0],
      ],
      p: 2,
    });
    expect(p.n).toBe(4);
    expect(p.p).toBe(2);
    expect(p.h.length).toBe(4);
    expect(p.J.length).toBe(4);
  });

  it('buildNoxVqeProblem clampa numQubits > 54 e p > 10', () => {
    const p = buildNoxVqeProblem({
      numQubits: 100,
      h: [],
      J: [],
      p: 50,
    });
    expect(p.n).toBe(54);
    expect(p.p).toBe(10);
  });

  it('decode_nox_vqe_counts restituisce bestBits e bestEnergy', () => {
    const problem = buildNoxVqeProblem({
      numQubits: 3,
      h: [0, 0, 1],
      J: [
        [0, 0.2, 0.3],
        [0, 0, 0.7],
        [0, 0, 0],
      ],
      p: 2,
    });
    const counts = { '000': 500, '001': 300, '111': 100 };
    const res = decode_nox_vqe_counts(counts, problem);
    expect(res.bestBits.length).toBe(3);
    expect(res.topSolutions.length).toBe(3);
    expect(res.topSolutions[0].bits).toEqual([0, 0, 0]);
  });

  it('decode_nox_vqe_counts calcola energia coerente per bitstring noto', () => {
    const problem = buildNoxVqeProblem({
      numQubits: 2,
      h: [1, 0],
      J: [
        [0, 0],
        [0, 0],
      ],
      p: 1,
    });
    // bits [0,0] → z=[1,1] → energy = h[0]*1 = 1
    const res = decode_nox_vqe_counts({ '00': 10 }, problem);
    expect(res.bestEnergy).toBe(1);
  });

  it('generateSolBundleNoxVqe produce bundle NOX con banner VQE', () => {
    const scenario = {
      id: 'chem-vqe-iqm',
      title: 'Simulazione Molecolare con VQE su Hardware Reale',
    } as any;
    const noxData = {
      numQubits: 4,
      featuresMatrix: [
        [0.1, 0.2, 0.3, 0.4],
        [0.5, 0.6, 0.7, 0.8],
      ],
      targetWeights: [0, 0],
    } as any;
    const bundle = generateSolBundleNoxVqe(
      scenario,
      { maxIter: 30, shots: 1024 },
      noxData,
      'qpu'
    );
    expect(bundle.machine).toBe('NOX');
    expect(bundle.machineBanner).toContain('VQE');
    expect(bundle.pythonCode).toContain('COBYLA');
    expect(bundle.slurmScript).toContain('chem_vqe_iqm');
  });

  it('generateSolBundleNoxVqe in modalità emulator usa banner emulatore', () => {
    const scenario = { id: 'chem-vqe-iqm', title: 'VQE' } as any;
    const noxData = {
      numQubits: 4,
      featuresMatrix: [],
      targetWeights: [],
    } as any;
    const bundle = generateSolBundleNoxVqe(
      scenario,
      { maxIter: 30 },
      noxData,
      'emulator'
    );
    expect(bundle.machine).toBe('NOX');
    expect(bundle.machineBanner).toContain('EMULATORE HPC');
  });
});
import { describe, it, expect } from './_testHarness';
import {
  buildNoxVqeProblem,
  decode_nox_vqe_counts,
  generateSolBundleNoxVqe,
} from '../noxVqe';

describe('noxVqe (BLOCCO 14, chem-vqe-iqm)', () => {
  it('buildNoxVqeProblem normalizza dimensioni e campi h/J', () => {
    const p = buildNoxVqeProblem({
      numQubits: 4,
      h: [0.5, -0.5, 1, 0],
      J: [
        [0, 0.25, 0, 0],
        [0, 0, -0.5, 0],
        [0, 0, 0, 0.1],
        [0, 0, 0, 0],
      ],
      p: 2,
    });
    expect(p.n).toBe(4);
    expect(p.p).toBe(2);
    expect(p.h.length).toBe(4);
    expect(p.J.length).toBe(4);
    expect(p.J[0][1]).toBe(0.25);
  });

  it('buildNoxVqeProblem applica clamp su numQubits e p', () => {
    const p = buildNoxVqeProblem({
      numQubits: 1,
      h: [1],
      J: [[0]],
      p: 0,
    });
    expect(p.n).toBe(2);
    expect(p.p).toBe(1);
  });

  it('decode_nox_vqe_counts ordina i conteggi e calcola bestBits/bestEnergy', () => {
    const p = buildNoxVqeProblem({
      numQubits: 3,
      h: [1, -1, 0.5],
      J: [
        [0, 0.5, 0],
        [0, 0, 0],
        [0, 0, 0],
      ],
      p: 1,
    });
    const res = decode_nox_vqe_counts({ '010': 500, '101': 120 }, p, 2);
    expect(res.topSolutions.length).toBe(2);
    expect(res.bestBits).toEqual([0, 1, 0]);
    expect(res.bestEnergy).toBe(2);
  });

  it('generateSolBundleNoxVqe produce bundle NOX con banner VQE e script Slurm', () => {
    const scenario = { id: 'chem-vqe-iqm', title: 'Simulazione Molecolare con VQE su Hardware Reale' };
    const noxData = {
      numQubits: 4,
      featuresMatrix: [
        [0.1, 0.2, 0.3, 0.4],
        [0.5, 0.6, 0.7, 0.8],
      ],
      targetWeights: [0, 0, 0, 0],
    };
    const bundle = generateSolBundleNoxVqe(scenario, { maxIter: 30, shots: 1024 }, noxData, 'qpu');
    expect(bundle.machine).toBe('NOX');
    expect(bundle.machineBanner).toContain('VQE');
    expect(bundle.pythonCode).toContain('build_ansatz');
    expect(bundle.pythonCode).toContain('COBYLA');
    expect(bundle.slurmScript).toContain('chem_vqe_iqm');
  });
});
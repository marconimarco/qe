import { describe, it, expect } from 'vitest';
import {
  buildNoxVqeProblem,
  is_valid_nox_vqe,
  decode_nox_vqe_counts,
  defaultNoxVqeInstance,
  generateSolBundleNoxVqe,
  noxVqeInputFromNox,
} from '../noxVqe';

describe('noxVqe (BLOCCO 14, chem-vqe-iqm)', () => {
  it('defaultNoxVqeInstance(chem-vqe-iqm) ha cardinalità e numeri quantici coerenti', () => {
    const inst = defaultNoxVqeInstance('chem-vqe-iqm');
    expect(inst.numQubits).toBeGreaterThanOrEqual(2);
    expect(inst.nElectrons).toBeGreaterThanOrEqual(1);
    expect(inst.nElectrons).toBeLessThanOrEqual(inst.numQubits);
  });

  it('buildNoxVqeProblem produce Q con penalità P1 dominante', () => {
    const inst = defaultNoxVqeInstance('chem-vqe-iqm');
    const p = buildNoxVqeProblem(inst);
    expect(p.N).toBe(inst.numQubits);
    expect(p.Q.length).toBe(inst.numQubits);
    expect(p.P1).toBeGreaterThan(0);
  });

  it('is_valid_nox_vqe rifiuta occupazione errata', () => {
    const inst = defaultNoxVqeInstance('chem-vqe-iqm');
    // bits con numero di elettroni diverso da nElectrons
    const badBits = Array.from({ length: inst.numQubits }, (_, i) =>
      i < inst.nElectrons - 1 ? 1 : 0
    );
    const v = is_valid_nox_vqe(badBits, inst);
    expect(v.valid).toBe(false);
    expect(v.reason).toContain('OCCUPAZIONE_ERRATA');
  });

  it('is_valid_nox_vqe accetta occupazione corretta', () => {
    const inst = defaultNoxVqeInstance('chem-vqe-iqm');
    const goodBits = Array.from({ length: inst.numQubits }, (_, i) =>
      i < inst.nElectrons ? 1 : 0
    );
    const v = is_valid_nox_vqe(goodBits, inst);
    expect(v.valid).toBe(true);
    expect(v.reason).toBeNull();
  });

  it('decode_nox_vqe_counts decodifica il bitstring più frequente', () => {
    const inst = defaultNoxVqeInstance('chem-vqe-iqm');
    const bitsStr = Array.from({ length: inst.numQubits }, (_, i) =>
      i < inst.nElectrons ? '1' : '0'
    ).join('');
    const counts = { [bitsStr]: 500 };
    const res = decode_nox_vqe_counts(counts, inst);
    expect(res.topSolutions.length).toBe(1);
    expect(res.valid).toBe(true);
  });

  it('generateSolBundleNoxVqe produce bundle NOX con banner VQE', () => {
    const scenario = { id: 'chem-vqe-iqm', title: 'Simulazione Molecolare con VQE su Hardware Reale' } as any;
    const noxData = {
      numQubits: 4,
      featuresMatrix: [[0.1, 0.2, 0.3, 0.4], [0.5, 0.6, 0.7, 0.8]],
      targetWeights: [0, 0],
      sampleCount: 2,
      featureCount: 4,
    } as any;
    const bundle = generateSolBundleNoxVqe(scenario, { maxIter: 30, shots: 1024 }, noxData, 'qpu');
    expect(bundle.machine).toBe('NOX');
    expect(bundle.machineBanner).toContain('VQE');
    expect(bundle.pythonCode).toContain('decode_nox_vqe_counts');
    expect(bundle.pythonCode).toContain('OCCUPAZIONE_ERRATA');
    expect(bundle.slurmScript).toContain('chem_vqe_iqm');
  });

  it('noxVqeInputFromNox usa i dati NOX-QISKIT', () => {
    const inst = noxVqeInputFromNox('chem-vqe-iqm', {
      numQubits: 4,
      featuresMatrix: [[0.1, 0.2, 0.3, 0.4]],
      targetWeights: [0],
    });
    expect(inst.numQubits).toBe(4);
  });
});
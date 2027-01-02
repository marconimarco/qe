// src/lib/discoverySolvers/codeCombos.ts

export type DiscoveryArchetype =
  | 'QML'
  | 'VQE'
  | 'QUBO'
  | 'simulazione'
  | 'ML'
  | 'MILP'
  | 'DP'
  | 'funnel'
  | 'DFT'
  | 'MD';

export interface CodeCombo {
  id: string;
  label: string;
  requirements: string;
  notes: string;
}

export const CODE_COMBOS: Record<DiscoveryArchetype, CodeCombo[]> = {
  QML: [
    {
      id: 'qml-modern',
      label: 'qiskit 2.0+ · qiskit-machine-learning 0.8.2+ (zz_feature_map, StatevectorSampler)',
      requirements: 'qiskit>=2.0 qiskit-machine-learning>=0.8.2',
      notes: 'Combo moderna: zz_feature_map (minuscolo), StatevectorSampler V2.',
    },
    {
      id: 'qml-intermediate',
      label: 'qiskit 1.3–1.4 · qiskit-machine-learning 0.8.x (ZZFeatureMap, StatevectorSampler)',
      requirements: 'qiskit>=1.3,<1.5 qiskit-machine-learning>=0.8,<0.9',
      notes: 'Combo intermedia: ZZFeatureMap, StatevectorSampler.',
    },
    {
      id: 'qml-base',
      label: 'qiskit 1.0–1.2 · qiskit-machine-learning 0.7.x (ZZFeatureMap, Sampler V1)',
      requirements: 'qiskit>=1.0,<1.3 qiskit-machine-learning>=0.7,<0.8',
      notes: 'Combo base: ZZFeatureMap, Sampler V1.',
    },
    {
      id: 'qml-legacy',
      label: 'qiskit 0.45–0.46 · qiskit-machine-learning 0.6.x (ZZFeatureMap, Sampler V1)',
      requirements: 'qiskit>=0.45,<0.47 qiskit-machine-learning>=0.6,<0.7',
      notes: 'Combo legacy: ZZFeatureMap, Sampler V1.',
    },
  ],
  VQE: [
    {
      id: 'vqe-modern',
      label: 'qiskit 2.0+ · qiskit-algorithms 0.4+ · qiskit-nature 0.8+ (StatevectorEstimator V2, efficient_su2)',
      requirements: 'qiskit>=2.0 qiskit-algorithms>=0.4 qiskit-nature>=0.8',
      notes: 'Combo moderna: StatevectorEstimator V2, funzioni minuscole.',
    },
    {
      id: 'vqe-intermediate',
      label: 'qiskit 1.x · qiskit-algorithms 0.3.x · qiskit-nature 0.7.x (Estimator V1, EfficientSU2)',
      requirements: 'qiskit>=1.0,<2.0 qiskit-algorithms>=0.3,<0.4 qiskit-nature>=0.7,<0.8',
      notes: 'Combo intermedia: Estimator V1, classi maiuscole.',
    },
    {
      id: 'vqe-legacy',
      label: 'qiskit 0.4x · qiskit-nature 0.6.x (algoritmi da qiskit.algorithms)',
      requirements: 'qiskit>=0.40,<0.47 qiskit-nature>=0.6,<0.7',
      notes: 'Combo legacy: qiskit.algorithms invece di qiskit_algorithms.',
    },
  ],
  QUBO: [
    {
      id: 'qubo-modern',
      label: 'qiskit 2.0+ · qiskit-optimization 0.7+ · qiskit-algorithms 0.4+ (QAOA con StatevectorSampler V2)',
      requirements: 'qiskit>=2.0 qiskit-optimization>=0.7 qiskit-algorithms>=0.4',
      notes: 'Combo moderna gate-based.',
    },
    {
      id: 'qubo-intermediate',
      label: 'qiskit 1.x · qiskit-optimization 0.6.x · qiskit-algorithms 0.3.x (QAOA con Sampler V1)',
      requirements: 'qiskit>=1.0,<2.0 qiskit-optimization>=0.6,<0.7 qiskit-algorithms>=0.3,<0.4',
      notes: 'Combo intermedia gate-based.',
    },
    {
      id: 'qubo-annealing',
      label: 'dwave-ocean-sdk 6.x/8.x + pyqubo 1.4+ oppure neal (Simulated Annealing, indipendente da Qiskit)',
      requirements: 'dwave-ocean-sdk>=6.0 pyqubo>=1.4',
      notes: 'Combo annealing/classica, indipendente da Qiskit.',
    },
  ],
  simulazione: [
    {
      id: 'sim-modern',
      label: 'qiskit 2.0+ · qiskit-aer 0.15+ (o 0.16+) · CUDA 12.x',
      requirements: 'qiskit>=2.0 qiskit-aer>=0.15',
      notes: 'Combo moderna GPU/CPU su Leonardo.',
    },
    {
      id: 'sim-intermediate',
      label: 'qiskit 1.x · qiskit-aer 0.14.x · CUDA 11.8/12.1',
      requirements: 'qiskit>=1.0,<2.0 qiskit-aer>=0.14,<0.15',
      notes: 'Combo intermedia.',
    },
    {
      id: 'sim-statevector',
      label: 'qiskit 2.x (StatevectorSampler nativo, senza qiskit-aer)',
      requirements: 'qiskit>=2.0',
      notes: 'Combo statevector puro.',
    },
  ],
  ML: [
    {
      id: 'ml-tabular',
      label: 'scikit-learn 1.5+ (o 1.3.x) · xgboost 2.x · numpy 2.0 vs 1.26',
      requirements: 'scikit-learn>=1.3 xgboost>=2.0',
      notes: 'Combo tabellare. Attenzione: numpy 2.0 vs 1.26.',
    },
    {
      id: 'ml-deep',
      label: 'pytorch 2.3–2.5+ (o tensorflow 2.16+) · CUDA 12.x · cuDNN 8.9/9.x',
      requirements: 'torch>=2.3',
      notes: 'Combo deep learning GPU.',
    },
  ],
  MILP: [
    {
      id: 'milp-opensource',
      label: 'scipy 1.11–1.14+ (scipy.optimize.milp, HiGHS) oppure highspy',
      requirements: 'scipy>=1.11 highspy',
      notes: 'Combo open-source integrata.',
    },
    {
      id: 'milp-solver',
      label: 'pyomo 6.7+ (o pulp 2.8+) + Gurobi 10/11, CPLEX 22.1, SCIP o CBC',
      requirements: 'pyomo>=6.7 pulp>=2.8',
      notes: 'Combo modellazione + solver esterno su CINECA.',
    },
    {
      id: 'milp-ortools',
      label: 'ortools 9.8–9.11+ (CP-SAT / SCIP integrato)',
      requirements: 'ortools>=9.8',
      notes: 'Combo Google OR-Tools.',
    },
  ],
  DP: [
    {
      id: 'dp-standard',
      label: 'python 3.10–3.12 · numpy 1.26/2.x · numba 0.59+',
      requirements: 'python>=3.10 numba>=0.59',
      notes: 'Combo standard, immune da rotture tra versioni.',
    },
  ],
  funnel: [
    {
      id: 'funnel-standard',
      label: 'pandas 2.0–2.2+ · numpy 1.26/2.x (oppure polars 0.20/1.x)',
      requirements: 'pandas>=2.0 polars>=0.20',
      notes: 'Combo standard.',
    },
    {
      id: 'funnel-legacy',
      label: 'pandas 1.5.x (sintassi legacy, .append() rimosso in Pandas 2.0)',
      requirements: 'pandas>=1.5,<2.0',
      notes: 'Combo legacy.',
    },
  ],
  DFT: [
    {
      id: 'dft-cineca',
      label: 'Quantum ESPRESSO 7.2/7.3.1 · OpenMPI 4.1 · CUDA 12.x + ASE 3.22/3.23+',
      requirements: 'quantum-espresso>=7.2 ase>=3.22',
      notes: 'Combo CINECA nativa (GPU-accelerated).',
    },
    {
      id: 'dft-pyscf',
      label: 'pyscf 2.5–2.7+ · numpy 1.26 · BLAS/LAPACK (Intel MKL o OpenBLAS)',
      requirements: 'pyscf>=2.5',
      notes: 'Combo Python pura.',
    },
    {
      id: 'dft-hpc',
      label: 'VASP 6.4 o CP2K 2024.x (licenze/moduli dedicati)',
      requirements: 'vasp>=6.4 cp2k>=2024.1',
      notes: 'Combo alternative HPC.',
    },
  ],
  MD: [
    {
      id: 'md-biomol',
      label: 'GROMACS 2023.x/2024.x · CUDA 12.x · OpenMPI + MDAnalysis 2.7+',
      requirements: 'gromacs>=2023.1 MDAnalysis>=2.7',
      notes: 'Combo biomolecolare.',
    },
    {
      id: 'md-materiali',
      label: 'LAMMPS 2023/2024 + KOKKOS (GPU A100) + interfaccia Python lammps',
      requirements: 'lammps>=2023.1',
      notes: 'Combo materiali.',
    },
    {
      id: 'md-python',
      label: 'OpenMM 8.1+ · CUDA 12.x · mdtraj 1.9+',
      requirements: 'openmm>=8.1 mdtraj>=1.9',
      notes: 'Combo Python-native.',
    },
  ],
};

export function getCombosForArchetype(archetype: string): CodeCombo[] {
  if (archetype in CODE_COMBOS) {
    return CODE_COMBOS[archetype as DiscoveryArchetype];
  }
  return [];
}

export function getDefaultComboId(archetype: string): string | null {
  const combos = getCombosForArchetype(archetype);
  return combos.length > 0 ? combos[0].id : null;
}

export function getComboById(archetype: string, comboId: string | null): CodeCombo | null {
  if (!comboId) return null;
  const combos = getCombosForArchetype(archetype);
  return combos.find((c) => c.id === comboId) ?? null;
}
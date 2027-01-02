// src/lib/discoverySolvers/snippets/quboSnippet.ts

export interface QuboSnippet {
  imports: string;
  solverBlock: string;
  warning: string;
}

export function buildQuboSnippet(comboId: string | undefined): QuboSnippet {
  switch (comboId) {
    case 'qubo-intermediate':
      return {
        imports:
          'import os, json\n' +
          'import numpy as np\n' +
          'from qiskit_optimization import QuadraticProgram\n' +
          'from qiskit_optimization.algorithms import MinimumEigenOptimizer\n' +
          'from qiskit_algorithms import QAOA\n' +
          'from qiskit_algorithms.optimizers import COBYLA\n' +
          'from qiskit.primitives import Sampler',
        solverBlock:
          'sampler = Sampler()\n' +
          'optimizer = COBYLA(maxiter=100)\n' +
          'qaoa = QAOA(sampler=sampler, optimizer=optimizer, reps=2)\n' +
          'solver = MinimumEigenOptimizer(qaoa)',
        warning:
          'Pipeline QUBO per Qiskit 1.x (QAOA con Sampler V1). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'qubo-annealing':
      return {
        imports:
          'import os, json\n' +
          'import numpy as np\n' +
          'import neal\n' +
          'from pyqubo import Array, Constraint',
        solverBlock:
          'sampler = neal.SimulatedAnnealingSampler()\n' +
          'sampleset = sampler.sample_qubo(qubo_dict, num_reads=1000)',
        warning:
          'Pipeline QUBO per annealing (dwave-ocean-sdk + pyqubo, indipendente da Qiskit). Verificare la versione con: python -c "import neal; print(neal.__version__)".',
      };
    case 'qubo-modern':
    default:
      return {
        imports:
          'import os, json\n' +
          'import numpy as np\n' +
          'from qiskit_optimization import QuadraticProgram\n' +
          'from qiskit_optimization.algorithms import MinimumEigenOptimizer\n' +
          'from qiskit_algorithms import QAOA\n' +
          'from qiskit_algorithms.optimizers import COBYLA\n' +
          'from qiskit.primitives import StatevectorSampler',
        solverBlock:
          'sampler = StatevectorSampler()\n' +
          'optimizer = COBYLA(maxiter=100)\n' +
          'qaoa = QAOA(sampler=sampler, optimizer=optimizer, reps=2)\n' +
          'solver = MinimumEigenOptimizer(qaoa)',
        warning:
          'Pipeline QUBO per Qiskit 2.x (QAOA con StatevectorSampler V2). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
  }
}
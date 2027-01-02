// src/lib/discoverySolvers/snippets/vqeSnippet.ts

export interface VqeSnippet {
  imports: string;
  ansatz: string;
  optimizer: string;
  warning: string;
}

export function buildVqeSnippet(comboId: string | undefined): VqeSnippet {
  switch (comboId) {
    case 'vqe-intermediate':
      return {
        imports:
          'from qiskit_nature.second_q.drivers import PySCFDriver\n' +
          'from qiskit_nature.second_q.mappers import JordanWignerMapper\n' +
          'from qiskit_nature.second_q.algorithms import GroundStateEigensolver\n' +
          'from qiskit_algorithms import VQE\n' +
          'from qiskit_algorithms.optimizers import SLSQP\n' +
          'from qiskit.circuit.library import EfficientSU2',
        ansatz:
          'ansatz = EfficientSU2(problem.num_spatial_orbitals * 2, reps=2)',
        optimizer: 'optimizer = SLSQP(maxiter=100)',
        warning:
          'Pipeline VQE per Qiskit 1.x (EfficientSU2, Estimator V1). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'vqe-legacy':
      return {
        imports:
          'from qiskit_nature.second_q.drivers import PySCFDriver\n' +
          'from qiskit_nature.second_q.mappers import JordanWignerMapper\n' +
          'from qiskit_nature.second_q.algorithms import GroundStateEigensolver\n' +
          'from qiskit.algorithms import VQE\n' +
          'from qiskit.algorithms.optimizers import SLSQP\n' +
          'from qiskit.circuit.library import EfficientSU2',
        ansatz:
          'ansatz = EfficientSU2(problem.num_spatial_orbitals * 2, reps=2)',
        optimizer: 'optimizer = SLSQP(maxiter=100)',
        warning:
          'Pipeline VQE per Qiskit 0.4x (qiskit.algorithms). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'vqe-modern':
    default:
      return {
        imports:
          'from qiskit_nature.second_q.drivers import PySCFDriver\n' +
          'from qiskit_nature.second_q.mappers import JordanWignerMapper\n' +
          'from qiskit_nature.second_q.algorithms import GroundStateEigensolver\n' +
          'from qiskit_algorithms import VQE\n' +
          'from qiskit_algorithms.optimizers import SLSQP\n' +
          'from qiskit.circuit.library import efficient_su2',
        ansatz:
          'ansatz = efficient_su2(problem.num_spatial_orbitals * 2, reps=2)',
        optimizer: 'optimizer = SLSQP(maxiter=100)',
        warning:
          'Pipeline VQE per Qiskit 2.x (efficient_su2, StatevectorEstimator V2). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
  }
}
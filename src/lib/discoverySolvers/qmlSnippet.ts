// src/lib/discoverySolvers/snippets/qmlSnippet.ts

export type QmlComboId = 'qml-modern' | 'qml-intermediate' | 'qml-base' | 'qml-legacy';

export interface QmlSnippet {
  imports: string;
  featureMap: string;
  sampler: string;
  requirements: string;
  warning: string;
}

export function buildQmlSnippet(comboId: string | undefined): QmlSnippet {
  switch (comboId) {
    case 'qml-intermediate':
      return {
        imports:
          'from qiskit.circuit.library import ZZFeatureMap\n' +
          'from qiskit.primitives import StatevectorSampler\n' +
          'from qiskit_machine_learning.kernels import FidelityQuantumKernel\n' +
          'from qiskit_machine_learning.state_fidelities import ComputeUncompute\n' +
          'from qiskit_machine_learning.algorithms import QSVC',
        featureMap:
          'feature_map = ZZFeatureMap(\n' +
          '    feature_dimension=feature_dimension,\n' +
          '    reps=reps,\n' +
          '    entanglement=entanglement,\n' +
          ')',
        sampler: 'sampler = StatevectorSampler()',
        requirements: 'qiskit>=1.3,<1.5 qiskit-machine-learning>=0.8,<0.9',
        warning:
          'Pipeline QML per Qiskit 1.3–1.4 (ZZFeatureMap, StatevectorSampler). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'qml-base':
      return {
        imports:
          'from qiskit.circuit.library import ZZFeatureMap\n' +
          'from qiskit.primitives import Sampler\n' +
          'from qiskit_machine_learning.kernels import FidelityQuantumKernel\n' +
          'from qiskit_machine_learning.state_fidelities import ComputeUncompute\n' +
          'from qiskit_machine_learning.algorithms import QSVC',
        featureMap:
          'feature_map = ZZFeatureMap(\n' +
          '    feature_dimension=feature_dimension,\n' +
          '    reps=reps,\n' +
          '    entanglement=entanglement,\n' +
          ')',
        sampler: 'sampler = Sampler()',
        requirements: 'qiskit>=1.0,<1.3 qiskit-machine-learning>=0.7,<0.8',
        warning:
          'Pipeline QML per Qiskit 1.0–1.2 (ZZFeatureMap, Sampler V1). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'qml-legacy':
      return {
        imports:
          'from qiskit.circuit.library import ZZFeatureMap\n' +
          'from qiskit.primitives import Sampler\n' +
          'from qiskit_machine_learning.kernels import FidelityQuantumKernel\n' +
          'from qiskit_machine_learning.state_fidelities import ComputeUncompute\n' +
          'from qiskit_machine_learning.algorithms import QSVC',
        featureMap:
          'feature_map = ZZFeatureMap(\n' +
          '    feature_dimension=feature_dimension,\n' +
          '    reps=reps,\n' +
          '    entanglement=entanglement,\n' +
          ')',
        sampler: 'sampler = Sampler()',
        requirements: 'qiskit>=0.45,<0.47 qiskit-machine-learning>=0.6,<0.7',
        warning:
          'Pipeline QML per Qiskit 0.45–0.46 (ZZFeatureMap, Sampler V1). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'qml-modern':
    default:
      return {
        imports:
          'from qiskit.circuit.library import zz_feature_map\n' +
          'from qiskit.primitives import StatevectorSampler\n' +
          'from qiskit_machine_learning.kernels import FidelityQuantumKernel\n' +
          'from qiskit_machine_learning.state_fidelities import ComputeUncompute\n' +
          'from qiskit_machine_learning.algorithms import QSVC',
        featureMap:
          'feature_map = zz_feature_map(\n' +
          '    feature_dimension=feature_dimension,\n' +
          '    reps=reps,\n' +
          '    entanglement=entanglement,\n' +
          ')',
        sampler: 'sampler = StatevectorSampler()',
        requirements: 'qiskit>=2.0 qiskit-machine-learning>=0.8.2',
        warning:
          'Pipeline QML per Qiskit 2.x (zz_feature_map, StatevectorSampler). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
  }
}
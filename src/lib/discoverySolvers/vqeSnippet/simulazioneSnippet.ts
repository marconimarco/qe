// src/lib/discoverySolvers/snippets/simulazioneSnippet.ts

export interface SimulazioneSnippet {
  imports: string;
  warning: string;
}

export function buildSimulazioneSnippet(comboId: string | undefined): SimulazioneSnippet {
  switch (comboId) {
    case 'sim-intermediate':
      return {
        imports:
          'import json\n' +
          'import numpy as np\n' +
          'from qiskit_aer import AerSimulator\n' +
          'from qiskit_aer.noise import NoiseModel',
        warning:
          'Pipeline simulazione per Qiskit 1.x (qiskit-aer 0.14, CUDA 11.8/12.1). Verificare la versione con: python -c "import qiskit_aer; print(qiskit_aer.__version__)" dopo module load qiskit.',
      };
    case 'sim-statevector':
      return {
        imports:
          'import json\n' +
          'import numpy as np\n' +
          'from qiskit.primitives import StatevectorSampler',
        warning:
          'Pipeline simulazione statevector puro (Qiskit 2.x, senza qiskit-aer). Verificare la versione con: python -c "import qiskit; print(qiskit.__version__)" dopo module load qiskit.',
      };
    case 'sim-modern':
    default:
      return {
        imports:
          'import json\n' +
          'import numpy as np\n' +
          'from qiskit_aer import AerSimulator\n' +
          'from qiskit_aer.noise import NoiseModel',
        warning:
          'Pipeline simulazione per Qiskit 2.x (qiskit-aer 0.15+, CUDA 12.x). Verificare la versione con: python -c "import qiskit_aer; print(qiskit_aer.__version__)" dopo module load qiskit.',
      };
  }
}
// src/lib/discoverySolvers/snippets/mdSnippet.ts

export interface MdSnippet {
  imports: string;
  warning: string;
}

export function buildMdSnippet(comboId: string | undefined): MdSnippet {
  switch (comboId) {
    case 'md-materiali':
      return {
        imports:
          'import json\n' +
          'import numpy as np\n' +
          'from lammps import lammps',
        warning:
          'Pipeline MD materiali (LAMMPS 2023/2024 + KOKKOS GPU A100). Verificare la versione con: python -c "import lammps; print(lammps.__version__)" dopo module load python.',
      };
    case 'md-python':
      return {
        imports:
          'import json\n' +
          'import numpy as np\n' +
          'from openmm import app, unit\n' +
          'import openmm as mm\n' +
          'import mdtraj as md',
        warning:
          'Pipeline MD Python-native (OpenMM 8.1+, mdtraj 1.9+, CUDA 12.x). Verificare la versione con: python -c "import openmm; print(openmm.__version__)" dopo module load python.',
      };
    case 'md-biomol':
    default:
      return {
        imports:
          'import json\n' +
          'import numpy as np\n' +
          'import MDAnalysis as mda',
        warning:
          'Pipeline MD biomolecolare (GROMACS 2023.x/2024.x, MDAnalysis 2.7+, CUDA 12.x). Verificare la versione con: gmx --version dopo module load gromacs.',
      };
  }
}
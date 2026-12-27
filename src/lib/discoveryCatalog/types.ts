import type { CategoryName } from '../cinecaQuantumGenerator';

export type DiscoveryArchetype =
  | 'QUBO'
  | 'QML'
  | 'funnel'
  | 'simulazione'
  | 'ML'
  | 'MILP'
  | 'VQE'
  | 'DFT'
  | 'MD'
  | 'DP';

export type DiscoveryDestination =
  | 'IBM Quantum'
  | 'CINECA SOL'
  | 'CINECA NOX'
  | 'CINECA Leonardo';

export type DiscoveryInputKind =
  | 'csv-single'
  | 'csv-pair'
  | 'geometry'
  | 'lp-text'
  | 'numeric-only';

export interface DiscoveryScenario {
  id: string;
  category: CategoryName;
  title: string;
  description: string;
  archetype: DiscoveryArchetype;
  secondaryArchetypes: DiscoveryArchetype[];
  destination: DiscoveryDestination;
  ambiguo: boolean;
  nota: string;
  inputKind?: DiscoveryInputKind;
}

export interface DiscoveryCatalogIndex {
  byCategory: Record<CategoryName, DiscoveryScenario[]>;
  all: DiscoveryScenario[];
}
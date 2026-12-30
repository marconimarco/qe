import type { CategoryName } from '../cinecaQuantumGenerator';
import type { DiscoveryCatalogIndex, DiscoveryScenario, DiscoveryInputKind } from './types';
import { FINANZA_SCENARIOS } from './finanza';
import { LOGISTICA_SCENARIOS } from './logistica';
import { ENERGIA_SCENARIOS } from './energia';
import { CHIMICA_SCENARIOS } from './chimica';
import { PRODUZIONE_SCENARIOS } from './produzione';
import { SICUREZZA_SCENARIOS } from './sicurezza';
import { SANITA_SCENARIOS } from './sanita';

const DEFAULT_INPUT_KIND: DiscoveryInputKind = 'csv-single';

function withDefaults(s: DiscoveryScenario): DiscoveryScenario {
  return { ...s, inputKind: s.inputKind ?? DEFAULT_INPUT_KIND };
}

function normalizeDestination(s: DiscoveryScenario): DiscoveryScenario {
  if (s.destination === 'IBM Quantum') {
    return { ...s, destination: 'CINECA NOX' };
  }
  return s;
}

const RAW_BY_CATEGORY: Record<CategoryName, DiscoveryScenario[]> = {
  'Finanza e Mercati': FINANZA_SCENARIOS,
  'Logistica e Supply Chain': LOGISTICA_SCENARIOS,
  'Energia e Utilities': ENERGIA_SCENARIOS,
  'Chimica, Farmaceutica e Materiali': CHIMICA_SCENARIOS,
  'Produzione e Manifattura': PRODUZIONE_SCENARIOS,
  'Sicurezza, Telecomunicazioni e Reti': SICUREZZA_SCENARIOS,
  'Sanità e Genomica': SANITA_SCENARIOS,
};

const BY_CATEGORY: Record<CategoryName, DiscoveryScenario[]> = Object.fromEntries(
  Object.entries(RAW_BY_CATEGORY).map(([cat, scenarios]) => [
    cat,
    scenarios.map(withDefaults).map(normalizeDestination),
  ])
) as Record<CategoryName, DiscoveryScenario[]>;

export const DISCOVERY_ALL: DiscoveryScenario[] = Object.values(BY_CATEGORY).flat();

export function getDiscoveryScenario(id: string): DiscoveryScenario | undefined {
  return DISCOVERY_ALL.find((s) => s.id === id);
}

export function getDiscoveryByCategory(category: CategoryName): DiscoveryScenario[] {
  return BY_CATEGORY[category] ?? [];
}

export function getDiscoveryByArchetype(archetype: string): DiscoveryScenario[] {
  return DISCOVERY_ALL.filter((s) => s.archetype === archetype);
}

export const DISCOVERY_INDEX: DiscoveryCatalogIndex = {
  byCategory: BY_CATEGORY,
  all: DISCOVERY_ALL,
};
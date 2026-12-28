import type { CyberHubModule, CyberRegulation, CyberUrgency } from './cyberHubModules';

export type CyberUserProfileId =
  | 'banca-finanza'
  | 'grande-azienda'
  | 'pmi'
  | 'pubblica-amministrazione'
  | 'studio-professionale'
  | 'startup-tech'
  | 'ricercatore-universita'
  | 'privato'
  | 'ciso-it'
  | 'dirigente-non-tecnico';

export type CyberProfileRelevance = 'alta' | 'media' | 'bassa';

export type CyberProfileRelevanceMap = Record<CyberUserProfileId, CyberProfileRelevance>;

export type CyberProfileChoice = CyberUserProfileId | 'skipped' | null;

export interface CyberUserProfileMeta {
  id: CyberUserProfileId;
  icon:
    | 'Landmark'
    | 'Building2'
    | 'Store'
    | 'ShieldCheck'
    | 'Briefcase'
    | 'Rocket'
    | 'GraduationCap'
    | 'User'
    | 'Terminal'
    | 'PieChart';
  accentColor: string;
  primaryRegulations: CyberRegulation[];
  /** Optional tie-break order strictly among `alta` + same-urgency modules */
  priorityCodes: string[];
}

export const CYBER_PROFILE_IDS: readonly CyberUserProfileId[] = [
  'banca-finanza',
  'grande-azienda',
  'pmi',
  'pubblica-amministrazione',
  'studio-professionale',
  'startup-tech',
  'ricercatore-universita',
  'privato',
  'ciso-it',
  'dirigente-non-tecnico',
];

export const CYBER_USER_PROFILES: readonly CyberUserProfileMeta[] = [
  {
    id: 'banca-finanza',
    icon: 'Landmark',
    accentColor: '#F59E0B',
    primaryRegulations: ['DORA & TIBER', 'PSD3 / FIDA', 'NIS2 / ISO 27001'],
    priorityCodes: ['QC-18', 'GRC-01', 'QC-01', 'QC-02', 'QC-20', 'SOC-03', 'SOC-01', 'ID-01'],
  },
  {
    id: 'grande-azienda',
    icon: 'Building2',
    accentColor: '#06B6D4',
    primaryRegulations: ['NIS2 / ISO 27001', 'DORA & TIBER', 'AI Act'],
    priorityCodes: ['SOC-06', 'SOC-02', 'QC-01', 'GRC-01', 'MA-04', 'SOC-07', 'SOC-09', 'SOC-08'],
  },
  {
    id: 'pmi',
    icon: 'Store',
    accentColor: '#10B981',
    primaryRegulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    priorityCodes: ['MA-04', 'SOC-08', 'SOC-07', 'SOC-09', 'MA-05', 'SOC-06', 'ID-01'],
  },
  {
    id: 'pubblica-amministrazione',
    icon: 'ShieldCheck',
    accentColor: '#3B82F6',
    primaryRegulations: ['NIS2 / ISO 27001', 'EUDI Wallet', 'DORA & TIBER'],
    priorityCodes: ['GRC-01', 'SOC-06', 'ID-02', 'MA-04', 'SOC-07', 'QC-01', 'SOC-08', 'SOC-09'],
  },
  {
    id: 'studio-professionale',
    icon: 'Briefcase',
    accentColor: '#A78BFA',
    primaryRegulations: ['NIS2 / ISO 27001', 'DORA & TIBER'],
    priorityCodes: ['SOC-08', 'MA-04', 'SOC-09', 'MA-05', 'SOC-06', 'ID-01', 'SOC-07'],
  },
  {
    id: 'startup-tech',
    icon: 'Rocket',
    accentColor: '#38BDF8',
    primaryRegulations: ['NIS2 / ISO 27001', 'AI Act', 'PSD3 / FIDA'],
    priorityCodes: ['QC-01', 'QC-13', 'SOC-03', 'SOC-07', 'SOC-09', 'ID-01', 'MA-04'],
  },
  {
    id: 'ricercatore-universita',
    icon: 'GraduationCap',
    accentColor: '#C084FC',
    primaryRegulations: ['AI Act', 'NIS2 / ISO 27001'],
    priorityCodes: ['QC-02', 'SOC-02', 'SOC-01', 'QC-01', 'QC-13', 'QC-15'],
  },
  {
    id: 'privato',
    icon: 'User',
    accentColor: '#34D399',
    primaryRegulations: ['EUDI Wallet', 'PSD3 / FIDA', 'NIS2 / ISO 27001'],
    priorityCodes: ['ID-01', 'SOC-08', 'MA-04', 'MA-05', 'SOC-01', 'ID-02', 'SOC-09'],
  },
  {
    id: 'ciso-it',
    icon: 'Terminal',
    accentColor: '#22D3EE',
    primaryRegulations: ['NIS2 / ISO 27001', 'DORA & TIBER', 'AI Act'],
    priorityCodes: ['QC-01', 'SOC-07', 'SOC-09', 'SOC-02', 'SOC-06', 'MA-04', 'QC-02', 'QC-13'],
  },
  {
    id: 'dirigente-non-tecnico',
    icon: 'PieChart',
    accentColor: '#FBBF24',
    primaryRegulations: ['DORA & TIBER', 'NIS2 / ISO 27001', 'AI Act'],
    priorityCodes: ['QC-20', 'GRC-01', 'QC-18', 'SOC-06', 'MA-04', 'MA-05', 'QC-02'],
  },
];

// Compact shorthand strictly for readability in the 49 x 10 matrix:
// Order of columns:
// [banca-finanza, grande-azienda, pmi, pubblica-amministrazione, studio-professionale,
//  startup-tech, ricercatore-universita, privato, ciso-it, dirigente-non-tecnico]
type RCode = 'A' | 'M' | 'B';
const R_MAP: Record<RCode, CyberProfileRelevance> = { A: 'alta', M: 'media', B: 'bassa' };

function row(
  bf: RCode,
  ga: RCode,
  pm: RCode,
  pa: RCode,
  sp: RCode,
  st: RCode,
  ru: RCode,
  pr: RCode,
  ci: RCode,
  dn: RCode
): CyberProfileRelevanceMap {
  return {
    'banca-finanza': R_MAP[bf],
    'grande-azienda': R_MAP[ga],
    pmi: R_MAP[pm],
    'pubblica-amministrazione': R_MAP[pa],
    'studio-professionale': R_MAP[sp],
    'startup-tech': R_MAP[st],
    'ricercatore-universita': R_MAP[ru],
    privato: R_MAP[pr],
    'ciso-it': R_MAP[ci],
    'dirigente-non-tecnico': R_MAP[dn],
  };
}

/**
 * Complete 52 x 10 module-to-profile relevance matrix (keyed by module code).
 * Columns: BF | GA | PMI | PA | Studio | Startup | Ricerca | Privato | CISO/IT | Dirigente
 */
export const CYBER_MODULE_PROFILE_RELEVANCE: Record<string, CyberProfileRelevanceMap> = {
  // Quantum & Crypto (21)
  //                  BF   GA   PMI  PA   SP   ST   RU   PR   CI   DN
  'QC-01': row('A', 'A', 'M', 'A', 'M', 'A', 'A', 'B', 'A', 'M'), // Scanner CBOM & Inventario
  'QC-02': row('A', 'A', 'M', 'A', 'M', 'M', 'A', 'B', 'A', 'A'), // Analisi Rischio HNDL
  'QC-03': row('A', 'A', 'M', 'A', 'B', 'M', 'A', 'B', 'A', 'M'), // Migrazione PQC
  'QC-04': row('A', 'M', 'B', 'M', 'B', 'M', 'A', 'B', 'A', 'B'), // Nuova PKI & Chiavi PQC
  'QC-05': row('A', 'M', 'M', 'M', 'A', 'M', 'M', 'B', 'A', 'M'), // DSPM & Ricifratura Data Lake
  'QC-06': row('A', 'A', 'M', 'M', 'B', 'A', 'M', 'B', 'A', 'M'), // Crypto-Agility as a Service
  'QC-07': row('A', 'B', 'B', 'B', 'B', 'B', 'B', 'B', 'M', 'M'), // Sistemi Legacy & Pagamenti
  'QC-08': row('M', 'M', 'B', 'M', 'B', 'A', 'M', 'B', 'A', 'B'), // Firma Codice & Firmware
  'QC-09': row('M', 'M', 'B', 'M', 'B', 'B', 'A', 'B', 'M', 'B'), // QKD & Reti Quantistiche
  'QC-10': row('M', 'B', 'B', 'B', 'B', 'M', 'A', 'B', 'M', 'B'), // Generatori Quantistici (QRNG)
  'QC-11': row('M', 'M', 'B', 'B', 'M', 'M', 'B', 'B', 'M', 'A'), // Due Diligence Crittografica (M&A)
  'QC-12': row('B', 'B', 'B', 'B', 'B', 'B', 'A', 'B', 'M', 'B'), // Processori Modulari Nighthawk R1
  'QC-13': row('A', 'A', 'A', 'A', 'M', 'A', 'M', 'B', 'A', 'M'), // Certificati HTTPS / Curve 256-bit / Magnolia / Browser 2027
  'QC-14': row('M', 'M', 'M', 'M', 'A', 'M', 'M', 'A', 'A', 'B'), // VPN PQC Dausos
  'QC-15': row('A', 'M', 'B', 'B', 'B', 'M', 'M', 'M', 'A', 'M'), // Chiavi Esposte & Bitcoin
  'QC-16': row('M', 'A', 'M', 'M', 'B', 'A', 'M', 'B', 'A', 'M'), // SBOM & Supply Chain Software
  'QC-17': row('M', 'A', 'M', 'M', 'M', 'A', 'M', 'B', 'A', 'M'), // Sicurezza Cloud & Configurazioni
  'QC-18': row('A', 'M', 'B', 'M', 'B', 'M', 'M', 'B', 'A', 'A'), // Banche & Allarme NSA
  'QC-19': row('B', 'B', 'B', 'B', 'B', 'M', 'A', 'B', 'B', 'M'), // Quantum Farmaceutica Dompé
  'QC-20': row('A', 'A', 'M', 'M', 'B', 'M', 'M', 'B', 'M', 'A'), // Costi Migrazione PQC (BCG)
  'QC-21': row('A', 'A', 'M', 'A', 'M', 'A', 'A', 'M', 'A', 'A'), // Sicurezza PQC: Nota onesta ML-KEM / ML-DSA

  // GRC & Legal (13)
  //                  BF   GA   PMI  PA   SP   ST   RU   PR   CI   DN
  'GRC-01': row('A', 'A', 'M', 'A', 'M', 'M', 'B', 'B', 'A', 'A'), // Conformità DORA, NIS2 & TLPT
  'GRC-02': row('A', 'A', 'M', 'A', 'M', 'M', 'B', 'B', 'A', 'M'), // Adeguamento Fornitori (TPRM)
  'GRC-03': row('M', 'M', 'B', 'M', 'M', 'A', 'A', 'B', 'M', 'A'), // Governance AI (AI Act)
  'GRC-04': row('A', 'M', 'B', 'M', 'B', 'B', 'B', 'B', 'M', 'A'), // Reporting Regolamentare / CDA
  'GRC-05': row('M', 'M', 'M', 'B', 'M', 'B', 'B', 'B', 'M', 'A'), // Cyber Insurance Specializzata
  'GRC-06': row('M', 'A', 'M', 'M', 'A', 'M', 'M', 'B', 'M', 'A'), // Responsabilità Legale & Dati
  'GRC-07': row('A', 'A', 'M', 'A', 'M', 'M', 'B', 'B', 'M', 'A'), // Resilienza & Continuità Operativa
  'GRC-08': row('M', 'M', 'B', 'A', 'B', 'M', 'A', 'B', 'B', 'A'), // Quantum Act Europeo (proposta)
  'GRC-09': row('M', 'M', 'M', 'A', 'M', 'B', 'M', 'B', 'M', 'M'), // Servizi Fiduciari / eIDAS / EUCC
  'GRC-10': row('M', 'A', 'A', 'A', 'A', 'M', 'M', 'A', 'M', 'A'), // Privacy GDPR & Protezione Dati
  'GRC-11': row('M', 'A', 'M', 'A', 'B', 'B', 'M', 'B', 'A', 'A'), // Cyber Solidarity Act
  'GRC-12': row('A', 'A', 'M', 'A', 'M', 'M', 'A', 'B', 'A', 'A'), // Roadmap PQC Europea (2026-2035)
  'GRC-13': row('M', 'A', 'A', 'A', 'M', 'A', 'M', 'B', 'A', 'A'), // Cyber Resilience Act (CRA)

  // SOC & Antifrode (9)
  //                  BF   GA   PMI  PA   SP   ST   RU   PR   CI   DN
  'SOC-01': row('A', 'M', 'M', 'M', 'M', 'M', 'A', 'A', 'A', 'A'), // Difesa Frodi AI & Deepfake
  'SOC-02': row('A', 'A', 'B', 'A', 'B', 'M', 'A', 'B', 'A', 'B'), // Monitoraggio SOC con AI
  'SOC-03': row('A', 'M', 'B', 'M', 'B', 'A', 'B', 'B', 'A', 'B'), // Sicurezza API & Open Banking
  'SOC-04': row('A', 'B', 'B', 'M', 'B', 'M', 'B', 'M', 'M', 'B'), // Sicurezza Mobile Avanzata
  'SOC-05': row('A', 'B', 'B', 'B', 'B', 'B', 'M', 'B', 'B', 'M'), // Antiriciclaggio (AML) con AI
  'SOC-06': row('A', 'A', 'A', 'A', 'A', 'M', 'M', 'B', 'A', 'A'), // Risposta Incidenti & Notifiche
  'SOC-07': row('M', 'A', 'A', 'A', 'A', 'A', 'M', 'B', 'A', 'M'), // Gestione Vulnerabilità & Patch
  'SOC-08': row('M', 'A', 'A', 'A', 'A', 'M', 'M', 'A', 'A', 'M'), // Sicurezza Email & Anti-Phishing
  'SOC-09': row('M', 'A', 'A', 'A', 'A', 'A', 'M', 'A', 'A', 'M'), // Endpoint, EDR & Accessi Privilegiati

  // Identity & Pay (4)
  //                  BF   GA   PMI  PA   SP   ST   RU   PR   CI   DN
  'ID-01': row('A', 'A', 'A', 'A', 'A', 'A', 'M', 'A', 'A', 'M'), // Identità Forte & Passkey
  'ID-02': row('A', 'M', 'B', 'A', 'M', 'M', 'M', 'A', 'M', 'M'), // EUDI Wallet
  'ID-03': row('A', 'B', 'B', 'M', 'B', 'M', 'M', 'M', 'B', 'M'), // Euro Digitale & Nuovi Pagamenti
  'ID-04': row('M', 'M', 'M', 'M', 'A', 'M', 'A', 'A', 'M', 'B'), // Confidential Computing

  // Managed & Academy (5)
  //                  BF   GA   PMI  PA   SP   ST   RU   PR   CI   DN
  'MA-01': row('A', 'B', 'A', 'M', 'M', 'B', 'B', 'B', 'M', 'M'), // Managed PQC Service
  'MA-02': row('A', 'M', 'B', 'M', 'B', 'M', 'A', 'B', 'A', 'M'), // Red Team Quantistico & AI
  'MA-03': row('M', 'M', 'B', 'M', 'B', 'M', 'A', 'B', 'M', 'M'), // Academy & Recruiting
  'MA-04': row('A', 'A', 'A', 'A', 'A', 'A', 'M', 'A', 'A', 'A'), // Backup, Ripristino & Ransomware
  'MA-05': row('M', 'A', 'A', 'A', 'A', 'M', 'M', 'A', 'A', 'A'), // Formazione & Simulazioni Phishing
};

export function getModuleRelevance(
  code: string,
  profileId: CyberUserProfileId | null
): CyberProfileRelevance {
  if (!profileId) return 'media';
  return CYBER_MODULE_PROFILE_RELEVANCE[code]?.[profileId] ?? 'media';
}

export function getModuleRelevanceMap(code: string): CyberProfileRelevanceMap | undefined {
  return CYBER_MODULE_PROFILE_RELEVANCE[code];
}

export function relevanceRank(rel: CyberProfileRelevance): number {
  if (rel === 'alta') return 0;
  if (rel === 'media') return 1;
  return 2;
}

export function urgencyRank(urgency: CyberUrgency): number {
  if (urgency === 'Urgente Adesso') return 0;
  if (urgency === 'Prossimi 2–4 Anni') return 1;
  return 2;
}

export function getProfileMeta(profileId: CyberUserProfileId | null): CyberUserProfileMeta | null {
  if (!profileId) return null;
  return CYBER_USER_PROFILES.find((p) => p.id === profileId) ?? null;
}

export function getOrderedRegulationsForProfile(
  allRegs: readonly CyberRegulation[],
  profileId: CyberUserProfileId | null
): CyberRegulation[] {
  const meta = getProfileMeta(profileId);
  if (!meta) return [...allRegs];
  const prio = meta.primaryRegulations;
  const rank = (r: CyberRegulation) => {
    const idx = prio.indexOf(r);
    return idx === -1 ? 99 : idx;
  };
  return [...allRegs].sort((a, b) => rank(a) - rank(b));
}

export function isRegulationPrimaryForProfile(
  reg: CyberRegulation,
  profileId: CyberUserProfileId | null
): boolean {
  const meta = getProfileMeta(profileId);
  if (!meta) return false;
  return meta.primaryRegulations.includes(reg);
}

/**
 * Returns the 5 highest-relevance (`alta`) and most urgent modules for the selected profile.
 * If no profile is selected, preserves the existing default urgency order.
 */
export function getTop5ActionsForProfile(
  modules: CyberHubModule[],
  profileId: CyberUserProfileId | null
): CyberHubModule[] {
  const meta = getProfileMeta(profileId);
  if (!meta) {
    return [...modules]
      .sort((a, b) => {
        const d = urgencyRank(a.urgency) - urgencyRank(b.urgency);
        if (d !== 0) return d;
        const ai = a.status !== 'ATTIVO' ? 0 : 1;
        const bi = b.status !== 'ATTIVO' ? 0 : 1;
        if (ai !== bi) return ai - bi;
        return a.id - b.id;
      })
      .slice(0, 5);
  }

  const prioIndex = (code: string) => {
    const idx = meta.priorityCodes.indexOf(code);
    return idx === -1 ? 999 : idx;
  };

  return [...modules]
    .sort((a, b) => {
      const rDiff =
        relevanceRank(getModuleRelevance(a.code, profileId)) -
        relevanceRank(getModuleRelevance(b.code, profileId));
      if (rDiff !== 0) return rDiff;

      const uDiff = urgencyRank(a.urgency) - urgencyRank(b.urgency);
      if (uDiff !== 0) return uDiff;

      const pDiff = prioIndex(a.code) - prioIndex(b.code);
      if (pDiff !== 0) return pDiff;

      const aAct = a.status === 'ATTIVO' ? 0 : 1;
      const bAct = b.status === 'ATTIVO' ? 0 : 1;
      if (aAct !== bAct) return aAct - bAct;

      return a.id - b.id;
    })
    .slice(0, 5);
}

export function sortByProfileRelevance(
  modules: CyberHubModule[],
  profileId: CyberUserProfileId | null
): CyberHubModule[] {
  if (!profileId) return modules;
  const meta = getProfileMeta(profileId);
  const prioIndex = (code: string) => {
    if (!meta) return 999;
    const idx = meta.priorityCodes.indexOf(code);
    return idx === -1 ? 999 : idx;
  };
  return [...modules].sort((a, b) => {
    const rDiff =
      relevanceRank(getModuleRelevance(a.code, profileId)) -
      relevanceRank(getModuleRelevance(b.code, profileId));
    if (rDiff !== 0) return rDiff;

    const pDiff = prioIndex(a.code) - prioIndex(b.code);
    if (pDiff !== 0) return pDiff;

    const aAct = a.status === 'ATTIVO' ? 0 : 1;
    const bAct = b.status === 'ATTIVO' ? 0 : 1;
    if (aAct !== bAct) return aAct - bAct;

    return a.id - b.id;
  });
}

export function sortWithinUrgencyBands(
  modules: CyberHubModule[],
  profileId: CyberUserProfileId | null
): CyberHubModule[] {
  const meta = getProfileMeta(profileId);
  const prioIndex = (code: string) => {
    if (!meta) return 999;
    const idx = meta.priorityCodes.indexOf(code);
    return idx === -1 ? 999 : idx;
  };

  return [...modules].sort((a, b) => {
    const uDiff = urgencyRank(a.urgency) - urgencyRank(b.urgency);
    if (uDiff !== 0) return uDiff;

    if (profileId) {
      const rDiff =
        relevanceRank(getModuleRelevance(a.code, profileId)) -
        relevanceRank(getModuleRelevance(b.code, profileId));
      if (rDiff !== 0) return rDiff;

      const pDiff = prioIndex(a.code) - prioIndex(b.code);
      if (pDiff !== 0) return pDiff;
    }

    const aAct = a.status === 'ATTIVO' ? 0 : 1;
    const bAct = b.status === 'ATTIVO' ? 0 : 1;
    if (aAct !== bAct) return aAct - bAct;

    return a.id - b.id;
  });
}

const STORAGE_KEY = 'cyber-hub-user-profile-v1';

export function readStoredCyberProfile(): CyberProfileChoice {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'skipped') return 'skipped';
    if (raw && (CYBER_PROFILE_IDS as readonly string[]).includes(raw)) {
      return raw as CyberUserProfileId;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeStoredCyberProfile(choice: CyberProfileChoice): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (choice === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, choice);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

import type { CyberProfileRelevance, CyberUserProfileId } from '../data/cyberHubProfiles';

export type OpsPackageId = 'controllare' | 'prevedere' | 'prevenire' | 'tutelarsi';

export type OpsServiceId =
  | 'cbom_inventory'
  | 'cert_tls_check'
  | 'vendor_status'
  | 'readiness_trend'
  | 'hndl_simulator'
  | 'regulatory_calendar'
  | 'archive_risk'
  | 'migration_plan'
  | 'vendor_agility'
  | 'antiphishing_ai'
  | 'backup_restore'
  | 'pqc_vault'
  | 'evidence_register'
  | 'incident_nis2_dora';

export interface OpsServiceMeta {
  id: OpsServiceId;
  pkg: OpsPackageId;
  titleIt: string;
  linkedModuleCode: string;
  linkedModuleId: number;
  relevance: Record<CyberUserProfileId, CyberProfileRelevance>;
}

const r = (
  bf: 'A' | 'M' | 'B',
  ga: 'A' | 'M' | 'B',
  pm: 'A' | 'M' | 'B',
  pa: 'A' | 'M' | 'B',
  sp: 'A' | 'M' | 'B',
  st: 'A' | 'M' | 'B',
  ru: 'A' | 'M' | 'B',
  pr: 'A' | 'M' | 'B',
  ci: 'A' | 'M' | 'B',
  dn: 'A' | 'M' | 'B'
): Record<CyberUserProfileId, CyberProfileRelevance> => {
  const m = { A: 'alta', M: 'media', B: 'bassa' } as const;
  return {
    'banca-finanza': m[bf],
    'grande-azienda': m[ga],
    pmi: m[pm],
    'pubblica-amministrazione': m[pa],
    'studio-professionale': m[sp],
    'startup-tech': m[st],
    'ricercatore-universita': m[ru],
    privato: m[pr],
    'ciso-it': m[ci],
    'dirigente-non-tecnico': m[dn],
  };
};

export const OPS_SERVICES_CATALOG: readonly OpsServiceMeta[] = [
  // CONTROLLARE
  {
    id: 'cbom_inventory',
    pkg: 'controllare',
    titleIt: 'Inventario crittografico continuo (Scanner CBOM)',
    linkedModuleCode: 'QC-01',
    linkedModuleId: 1,
    relevance: r('A', 'A', 'M', 'A', 'M', 'A', 'A', 'B', 'A', 'M'),
  },
  {
    id: 'cert_tls_check',
    pkg: 'controllare',
    titleIt: 'Controllo sito / certificati TLS e curve',
    linkedModuleCode: 'QC-13',
    linkedModuleId: 32,
    relevance: r('A', 'A', 'A', 'A', 'M', 'A', 'M', 'M', 'A', 'M'),
  },
  {
    id: 'vendor_status',
    pkg: 'controllare',
    titleIt: 'Stato fornitori e clienti (questionario + punteggio)',
    linkedModuleCode: 'GRC-02',
    linkedModuleId: 13,
    relevance: r('A', 'A', 'M', 'A', 'A', 'M', 'B', 'B', 'A', 'M'),
  },
  {
    id: 'readiness_trend',
    pkg: 'controllare',
    titleIt: 'PQC Readiness nel tempo (grafico andamento)',
    linkedModuleCode: 'QC-20',
    linkedModuleId: 49,
    relevance: r('A', 'A', 'M', 'A', 'M', 'A', 'M', 'B', 'A', 'A'),
  },
  // PREVEDERE
  {
    id: 'hndl_simulator',
    pkg: 'prevedere',
    titleIt: 'Simulatore HNDL (rubati oggi, decifrati domani)',
    linkedModuleCode: 'QC-02',
    linkedModuleId: 2,
    relevance: r('A', 'A', 'M', 'A', 'M', 'M', 'A', 'B', 'A', 'A'),
  },
  {
    id: 'regulatory_calendar',
    pkg: 'prevedere',
    titleIt: 'Scadenze normative per profilo (calendario azioni)',
    linkedModuleCode: 'GRC-12',
    linkedModuleId: 50,
    relevance: r('A', 'A', 'M', 'A', 'A', 'M', 'M', 'B', 'A', 'A'),
  },
  {
    id: 'archive_risk',
    pkg: 'prevedere',
    titleIt: 'Rischio per archivio e priorità migrazione',
    linkedModuleCode: 'QC-05',
    linkedModuleId: 5,
    relevance: r('A', 'A', 'M', 'A', 'A', 'M', 'A', 'M', 'A', 'M'),
  },
  // PREVENIRE
  {
    id: 'migration_plan',
    pkg: 'prevenire',
    titleIt: 'Piano migrazione PQC guidato',
    linkedModuleCode: 'QC-03',
    linkedModuleId: 3,
    relevance: r('A', 'A', 'M', 'A', 'M', 'A', 'M', 'B', 'A', 'A'),
  },
  {
    id: 'vendor_agility',
    pkg: 'prevenire',
    titleIt: 'Test crypto-agility fornitori',
    linkedModuleCode: 'QC-06',
    linkedModuleId: 6,
    relevance: r('A', 'A', 'M', 'M', 'M', 'A', 'M', 'B', 'A', 'M'),
  },
  {
    id: 'antiphishing_ai',
    pkg: 'prevenire',
    titleIt: 'Anti-phishing e frodi AI (verifica testo/fattura)',
    linkedModuleCode: 'SOC-08',
    linkedModuleId: 40,
    relevance: r('A', 'A', 'A', 'A', 'A', 'M', 'M', 'A', 'A', 'A'),
  },
  {
    id: 'backup_restore',
    pkg: 'prevenire',
    titleIt: 'Backup e ripristino guidato (esito prova)',
    linkedModuleCode: 'MA-04',
    linkedModuleId: 38,
    relevance: r('A', 'A', 'A', 'A', 'A', 'A', 'M', 'A', 'A', 'A'),
  },
  // TUTELARSI
  {
    id: 'pqc_vault',
    pkg: 'tutelarsi',
    titleIt: 'Cassaforte documenti PQC (collegamento diretto)',
    linkedModuleCode: 'ID-04',
    linkedModuleId: 27,
    relevance: r('A', 'M', 'M', 'M', 'A', 'M', 'A', 'A', 'A', 'M'),
  },
  {
    id: 'evidence_register',
    pkg: 'tutelarsi',
    titleIt: 'Registro prove per auditor (report, decisioni, scadenze)',
    linkedModuleCode: 'GRC-04',
    linkedModuleId: 15,
    relevance: r('A', 'A', 'M', 'A', 'A', 'M', 'M', 'B', 'A', 'A'),
  },
  {
    id: 'incident_nis2_dora',
    pkg: 'tutelarsi',
    titleIt: 'Piano incidenti e notifiche NIS2/DORA (24/72 ore)',
    linkedModuleCode: 'SOC-06',
    linkedModuleId: 37,
    relevance: r('A', 'A', 'A', 'A', 'A', 'M', 'M', 'B', 'A', 'A'),
  },
];

export interface CbomHistoryEntry {
  id: string;
  dateIso: string;
  label: string;
  totalAssets: number;
  pqcReadinessPercent: number;
  hndlExposedCount: number;
  source: 'real' | 'demo';
}

export interface CertCheckEntry {
  id: string;
  domain: string;
  tlsVersion: string;
  keyCurve: string;
  expiresInDays: number;
  hstsEnabled: boolean;
  score: number;
  verdict: 'ok' | 'attenzione' | 'critico';
  advice: string[];
  checkedAtIso: string;
  source: 'input_utente' | 'demo';
}

export interface VendorAssessmentEntry {
  id: string;
  name: string;
  role: 'fornitore' | 'cliente';
  score: number;
  band: 'basso' | 'medio' | 'alto';
  answers: Record<string, boolean>;
  checkedAtIso: string;
}

export interface ReadinessPoint {
  id: string;
  label: string;
  dateIso: string;
  percent: number;
  source: 'real' | 'demo';
}

export interface HndlSimEntry {
  id: string;
  archiveType: string;
  retentionYears: number;
  sensitivity: 'bassa' | 'media' | 'alta' | 'critica';
  crqcYears: number;
  migrationYears: number;
  riskScore: number;
  level: 'basso' | 'medio' | 'alto' | 'critico';
  moscaViolated: boolean;
  simulatedAtIso: string;
}

export interface ArchiveRiskEntry {
  id: string;
  name: string;
  algorithm: string;
  retentionYears: number;
  criticality: 'bassa' | 'media' | 'alta';
  internetExposed: boolean;
  score: number;
  priority: 'P1' | 'P2' | 'P3';
}

export interface MigrationActionEntry {
  id: string;
  title: string;
  owner: string;
  deadline: string;
  evidence: string;
  status: 'da_avviare' | 'in_corso' | 'completato';
}

export interface AgilityTestEntry {
  id: string;
  vendorName: string;
  score: number;
  band: 'fragile' | 'parziale' | 'agile';
  notes: string;
  testedAtIso: string;
}

export interface AntiPhishingCheckEntry {
  id: string;
  sender: string;
  excerpt: string;
  riskScore: number;
  level: 'basso' | 'medio' | 'alto';
  findings: string[];
  checkedAtIso: string;
}

export interface BackupTestEntry {
  id: string;
  system: string;
  dateIso: string;
  rtoTargetHours: number;
  rtoActualHours: number;
  immutableCopy: boolean;
  outcome: 'superato' | 'parziale' | 'fallito';
  notes: string;
}

export interface VaultLogEntry {
  id: string;
  fileLabel: string;
  category: string;
  storedAtIso: string;
  notes: string;
}

export interface EvidenceEntry {
  id: string;
  title: string;
  category: 'Report' | 'Decisione' | 'Scadenza' | 'Test' | 'Incidente';
  dateIso: string;
  owner: string;
  reference: string;
}

export interface IncidentPlanEntry {
  id: string;
  title: string;
  severity: 'media' | 'alta' | 'critica';
  detectedAtIso: string;
  earlyWarning24hIso: string;
  notification72hIso: string;
  finalReport30dIso: string;
  affectedSystem: string;
  regime: 'NIS2' | 'DORA' | 'NIS2 + DORA';
  stepsDone: string[];
  summary: string;
}

export interface CyberHubOpsState {
  cbomHistory: CbomHistoryEntry[];
  certChecks: CertCheckEntry[];
  vendorAssessments: VendorAssessmentEntry[];
  readinessPoints: ReadinessPoint[];
  hndlSims: HndlSimEntry[];
  completedRegIds: string[];
  archiveRisks: ArchiveRiskEntry[];
  migrationActions: MigrationActionEntry[];
  agilityTests: AgilityTestEntry[];
  antiPhishingChecks: AntiPhishingCheckEntry[];
  backupTests: BackupTestEntry[];
  vaultLogs: VaultLogEntry[];
  evidenceRegister: EvidenceEntry[];
  incidents: IncidentPlanEntry[];
}

export const OPS_STORAGE_KEY = 'qe_cyber_hub_ops_state_v1';

export function createDefaultOpsState(): CyberHubOpsState {
  return {
    cbomHistory: [
      {
        id: 'demo-cbom-1',
        dateIso: '2026-10-15T09:00:00.000Z',
        label: 'Baseline dimostrativa (pre-scansione)',
        totalAssets: 42,
        pqcReadinessPercent: 28,
        hndlExposedCount: 11,
        source: 'demo',
      },
    ],
    certChecks: [],
    vendorAssessments: [],
    readinessPoints: [
      { id: 'demo-rd-1', label: 'Q2 2026 (demo)', dateIso: '2026-06-30', percent: 18, source: 'demo' },
      { id: 'demo-rd-2', label: 'Q3 2026 (demo)', dateIso: '2026-09-30', percent: 24, source: 'demo' },
      { id: 'demo-rd-3', label: 'Q4 2026 (demo)', dateIso: '2026-12-15', percent: 28, source: 'demo' },
    ],
    hndlSims: [],
    completedRegIds: [],
    archiveRisks: [
      {
        id: 'demo-ar-1',
        name: 'Archivio contratti & firme (esempio)',
        algorithm: 'RSA-2048',
        retentionYears: 10,
        criticality: 'alta',
        internetExposed: false,
        score: 80,
        priority: 'P1',
      },
      {
        id: 'demo-ar-2',
        name: 'Backup database clienti (esempio)',
        algorithm: 'AES-256 + RSA-2048',
        retentionYears: 7,
        criticality: 'alta',
        internetExposed: true,
        score: 86,
        priority: 'P1',
      },
    ],
    migrationActions: [
      {
        id: 'demo-mig-1',
        title: 'Avviare inventario CBOM dei servizi esposti',
        owner: 'CISO / IT',
        deadline: '2027-01-31',
        evidence: 'Report CBOM esportato',
        status: 'in_corso',
      },
      {
        id: 'demo-mig-2',
        title: 'Verificare scadenze e curve certificati HTTPS',
        owner: 'IT / Sistemi',
        deadline: '2027-02-28',
        evidence: 'Lista domini e esiti controllo TLS',
        status: 'da_avviare',
      },
      {
        id: 'demo-mig-3',
        title: 'Richiedere roadmap PQC ai fornitori critici',
        owner: 'Procurement / DPO',
        deadline: '2027-04-30',
        evidence: 'Questionari fornitori archiviati',
        status: 'da_avviare',
      },
    ],
    agilityTests: [],
    antiPhishingChecks: [],
    backupTests: [],
    vaultLogs: [],
    evidenceRegister: [
      {
        id: 'demo-ev-1',
        title: 'Valori iniziali dimostrativi caricati nel Hub',
        category: 'Decisione',
        dateIso: '2026-12-30',
        owner: 'Direzione / CISO',
        reference: 'Da sostituire con evidenze reali prima di audit',
      },
    ],
    incidents: [],
  };
}

export function readOpsState(): CyberHubOpsState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultOpsState();
    }
    const raw = window.localStorage.getItem(OPS_STORAGE_KEY);
    if (!raw) return createDefaultOpsState();
    const parsed = JSON.parse(raw) as Partial<CyberHubOpsState>;
    const def = createDefaultOpsState();
    return {
      cbomHistory: Array.isArray(parsed.cbomHistory) ? parsed.cbomHistory : def.cbomHistory,
      certChecks: Array.isArray(parsed.certChecks) ? parsed.certChecks : def.certChecks,
      vendorAssessments: Array.isArray(parsed.vendorAssessments) ? parsed.vendorAssessments : def.vendorAssessments,
      readinessPoints: Array.isArray(parsed.readinessPoints) ? parsed.readinessPoints : def.readinessPoints,
      hndlSims: Array.isArray(parsed.hndlSims) ? parsed.hndlSims : def.hndlSims,
      completedRegIds: Array.isArray(parsed.completedRegIds) ? parsed.completedRegIds : def.completedRegIds,
      archiveRisks: Array.isArray(parsed.archiveRisks) ? parsed.archiveRisks : def.archiveRisks,
      migrationActions: Array.isArray(parsed.migrationActions) ? parsed.migrationActions : def.migrationActions,
      agilityTests: Array.isArray(parsed.agilityTests) ? parsed.agilityTests : def.agilityTests,
      antiPhishingChecks: Array.isArray(parsed.antiPhishingChecks) ? parsed.antiPhishingChecks : def.antiPhishingChecks,
      backupTests: Array.isArray(parsed.backupTests) ? parsed.backupTests : def.backupTests,
      vaultLogs: Array.isArray(parsed.vaultLogs) ? parsed.vaultLogs : def.vaultLogs,
      evidenceRegister: Array.isArray(parsed.evidenceRegister) ? parsed.evidenceRegister : def.evidenceRegister,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : def.incidents,
    };
  } catch {
    return createDefaultOpsState();
  }
}

export function writeOpsState(state: CyberHubOpsState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(OPS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function downloadOpsFile(filename: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function toCsv(headers: string[], rows: Array<Array<string | number | boolean>>): string {
  const esc = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;
  return [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
}

export function sortServicesByProfile(
  services: readonly OpsServiceMeta[],
  profileId: CyberUserProfileId | null
): OpsServiceMeta[] {
  if (!profileId) return [...services];
  const rank = (rel: CyberProfileRelevance) => (rel === 'alta' ? 0 : rel === 'media' ? 1 : 2);
  return [...services].sort((a, b) => rank(a.relevance[profileId]) - rank(b.relevance[profileId]));
}

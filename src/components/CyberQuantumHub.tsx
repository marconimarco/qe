import React, { useEffect, useMemo, useState, Suspense, lazy } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  FileDown,
  Info,
  Layers,
  Radar,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
  Wrench,
  X,
} from 'lucide-react';
import {
  CYBER_HUB_MODULES,
  CYBER_HUB_TABS,
  CYBER_REGULATION_OPTIONS,
  CyberHubModule,
  CyberInternalTarget,
  CyberRegulation,
  CyberTabId,
  CyberUrgency,
} from '../data/cyberHubModules';
import {
  type CyberProfileChoice,
  type CyberUserProfileId,
  getModuleRelevance,
  getOrderedRegulationsForProfile,
  readStoredCyberProfile,
  relevanceRank,
  sortWithinUrgencyBands,
  writeStoredCyberProfile,
} from '../data/cyberHubProfiles';
import { useTranslation } from '../lib/TranslationContext';
import {
  CYBER_HUB_LAST_UPDATED_ISO,
  StoredCbomScanSummary,
  formatCyberHubUpdatedDate,
  getCyberHubUi,
  getLocalizedStatus,
  getLocalizedUrgency,
  localizeCyberModule,
  readStoredCbomSummary,
} from '../lib/cyberHubTranslations';
const CyberModuleSubPageShell = lazy(() => import('./cyberHub/CyberModuleSubPageShell'));
const BitcoinExposedKeysSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.BitcoinExposedKeysSubPage }))
);
const CodeSigningSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.CodeSigningSubPage }))
);
const CryptoAgilitySubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.CryptoAgilitySubPage }))
);
const DausosVpnSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.DausosVpnSubPage }))
);
const HndlRiskAnalyzerSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.HndlRiskAnalyzerSubPage }))
);
const HttpsMagnoliaChrome164SubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.HttpsMagnoliaChrome164SubPage }))
);
const LegacyPaymentsSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.LegacyPaymentsSubPage }))
);
const ModularQuantumProcessorsSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.ModularQuantumProcessorsSubPage }))
);
const QkdNetworkSubPage = lazy(() =>
  import('./cyberHub/QuantumCryptoSubPages').then((m) => ({ default: m.QkdNetworkSubPage }))
);
const AiActGovernanceSubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.AiActGovernanceSubPage }))
);
const CyberInsuranceSubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.CyberInsuranceSubPage }))
);
const DoraNis2TlptSubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.DoraNis2TlptSubPage }))
);
const EuQuantumActProposalSubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.EuQuantumActProposalSubPage }))
);
const ItalianTrustServicesEidasSubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.ItalianTrustServicesEidasSubPage }))
);
const LegalDataLiabilitySubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.LegalDataLiabilitySubPage }))
);
const RegulatoryReportingSubPage = lazy(() =>
  import('./cyberHub/GrcLegalSubPages').then((m) => ({ default: m.RegulatoryReportingSubPage }))
);
const AcademyRecruitingSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.AcademyRecruitingSubPage }))
);
const AiDeepfakeDefenseSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.AiDeepfakeDefenseSubPage }))
);
const ApiOpenBankingSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.ApiOpenBankingSubPage }))
);
const DigitalEuroSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.DigitalEuroSubPage }))
);
const EudiWalletSandboxSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.EudiWalletSandboxSubPage }))
);
const ManagedPqcServiceSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.ManagedPqcServiceSubPage }))
);
const MobileSecuritySubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.MobileSecuritySubPage }))
);
const PasskeyRoiSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.PasskeyRoiSubPage }))
);
const RedTeamQuantumAiSubPage = lazy(() =>
  import('./cyberHub/SocIdentityManagedSubPages').then((m) => ({ default: m.RedTeamQuantumAiSubPage }))
);
const BanksNsaAdvisorySubPage = lazy(() =>
  import('./cyberHub/Dec2026HubSubPages').then((m) => ({ default: m.BanksNsaAdvisorySubPage }))
);
const CyberSolidarityActSubPage = lazy(() =>
  import('./cyberHub/Dec2026HubSubPages').then((m) => ({ default: m.CyberSolidarityActSubPage }))
);
const DompePharmaCaseStudySubPage = lazy(() =>
  import('./cyberHub/Dec2026HubSubPages').then((m) => ({ default: m.DompePharmaCaseStudySubPage }))
);
const CyberResilienceActSubPage = lazy(() =>
  import('./cyberHub/Dec2026cHubSubPages').then((m) => ({ default: m.CyberResilienceActSubPage }))
);
const EuPqcRoadmapSubPage = lazy(() =>
  import('./cyberHub/Dec2026cHubSubPages').then((m) => ({ default: m.EuPqcRoadmapSubPage }))
);
const PqcSecurityHonestNoteSubPage = lazy(() =>
  import('./cyberHub/Dec2026cHubSubPages').then((m) => ({ default: m.PqcSecurityHonestNoteSubPage }))
);
const BcgPqcCostSubPage = lazy(() =>
  import('./cyberHub/BcgPqcCostSubPage').then((m) => ({ default: m.BcgPqcCostSubPage }))
);
const OperationalChecklistSubPage = lazy(() =>
  import('./cyberHub/OperationalChecklistSubPage').then((m) => ({ default: m.OperationalChecklistSubPage }))
);
const ModuleFieldBriefPanel = lazy(() =>
  import('./cyberHub/ModuleFieldBriefPanel').then((m) => ({ default: m.ModuleFieldBriefPanel }))
);
const Nis2ExtraFooter = lazy(() => import('./cyberHub/Nis2ExtraFooter'));

const SubPageLoadingFallback = () => (
  <div className="py-10 flex items-center justify-center gap-2 text-xs font-mono text-cyan-300">
    <span className="h-4 w-4 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
    <span>Loading...</span>
  </div>
);

import { CONSULTING_PATH_I18N, EXPECTED_DATE_I18N } from './cyberHub/subpageStringsMeta';
import { HUB_WIZARD_I18N } from './cyberHub/hubWizardStrings';
import {
  CyberProfileBar,
  CyberProfilePicker,
} from './cyberHub/ProfileSelectorAndTop5';
import { PROFILE_UI_I18N } from './cyberHub/profileStrings';
import { pick10 } from '../lib/cyberHubSubpageI18n';
import DataHandlingNotice from './DataHandlingNotice';
import { QuantumAnimatedBackdrop } from './QuantumParticleCanvas';
import { HUB_ENV_I18N, STEP_6_PHASES_I18N } from '../lib/cyberHubServicesI18n';
import {
  type CyberHubOpsState,
  readOpsState,
  writeOpsState,
} from '../lib/cyberHubServicesStore';
const OperationalServicesView = lazy(() => import('./cyberHub/OperationalServicesView'));
const CbomScanner = lazy(() => import('./pqc/CbomScanner'));
const QuantumLocker = lazy(() => import('./pqc/QuantumLocker'));
const QuantumKeyGen = lazy(() => import('./pqc/QuantumKeyGen'));
const QuantumChat = lazy(() => import('./pqc/QuantumChat'));
const IBMQuantumInterface = lazy(() => import('./IBMQuantumInterface'));
const SendToDamaInterface = lazy(() => import('./SendToDamaInterface'));
const TestPage = lazy(() => import('./TestPage'));
import { CurrentUserSession, isIconAllowedForUser } from '../services/authService';

interface Props {
  onBack: () => void;
  onNavigateToTool: (target: CyberInternalTarget) => void;
  currentUser?: CurrentUserSession | null;
  setSharedQasm?: (code: string) => void;
}

const INLINE_TOOL_LABELS: Record<CyberInternalTarget, string> = {
  pqc_cbom: 'CBOM Scanner & Inventario',
  pqc_locker: 'Quantum Locker (PQC)',
  pqc_keygen: 'Quantum Key-Gen (PQC)',
  pqc_chat: 'PQC E2EE Chat',
  send_to_ibm: 'IBM Quantum Interface',
  send_to_dama: 'CINECA DAMA Quantum',
  agent_ai: 'Agent AI Workspace',
};

type UrgencyFilter = 'all' | CyberUrgency;
type StatusFilter = 'all' | 'active' | 'inactive';

export default function CyberQuantumHub({
  onBack,
  onNavigateToTool,
  currentUser,
  setSharedQasm,
}: Props) {
  const { language } = useTranslation();
  const ui = getCyberHubUi(language);
  const w10 = (key: keyof typeof HUB_WIZARD_I18N) => pick10(HUB_WIZARD_I18N[key], language);
  const p10 = (key: keyof typeof PROFILE_UI_I18N) => pick10(PROFILE_UI_I18N[key], language);
  const updatedAtLine = `${ui.updatedAtPrefix} ${formatCyberHubUpdatedDate(
    language,
    CYBER_HUB_LAST_UPDATED_ISO
  )}`;

  // 4th layer: browser-only preview profile (never overrides admin-assigned account profile)
  const accountAssignedProfile = (currentUser as { cyberProfileId?: CyberUserProfileId } | null)
    ?.cyberProfileId ?? null;
  const [profileChoice, setProfileChoice] = useState<CyberProfileChoice>(
    () => readStoredCyberProfile() ?? accountAssignedProfile
  );
  const [isChangingProfile, setIsChangingProfile] = useState(false);
  const activeProfileId: CyberUserProfileId | null =
    profileChoice && profileChoice !== 'skipped' ? profileChoice : null;

  const isCatalogVisible = profileChoice !== null && !isChangingProfile;
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);
  const [hubEnv, setHubEnv] = useState<'info' | 'ops' | null>(null);
  const [infoViewMode, setInfoViewMode] = useState<'urgency' | 'step' | 'regulation'>('urgency');
  const [opsState, setOpsState] = useState<CyberHubOpsState>(() => readOpsState());

  const handleUpdateOpsState = (updater: (prev: CyberHubOpsState) => CyberHubOpsState) => {
    setOpsState((prev) => {
      const next = updater(prev);
      writeOpsState(next);
      return next;
    });
  };

  const [activeTab, setActiveTab] = useState<CyberTabId>('panoramica');
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [regulationFilter, setRegulationFilter] = useState<'Tutte le normative' | CyberRegulation>(
    'Tutte le normative'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubPageId, setActiveSubPageId] = useState<number | null>(null);
  const [pdfConfirmToast, setPdfConfirmToast] = useState<string | null>(null);
  const [cbomSummary, setCbomSummary] = useState<StoredCbomScanSummary | null>(null);
  const [expandedWizardModuleId, setExpandedWizardModuleId] = useState<number | null>(null);
  const [crossLinkModuleId, setCrossLinkModuleId] = useState<number | null>(null);
  const [isInlineCollapsed, setIsInlineCollapsed] = useState(false);
  const [completedWizardModuleIds, setCompletedWizardModuleIds] = useState<Record<number, boolean>>({});
  const [wizardPathCompleted, setWizardPathCompleted] = useState(false);
  const [inlineToolTarget, setInlineToolTarget] = useState<CyberInternalTarget | null>(null);

  useEffect(() => {
    setCbomSummary(readStoredCbomSummary());
  }, []);

  const catalogCounts = useMemo(() => {
    const active = CYBER_HUB_MODULES.filter((m) => m.status === 'ATTIVO').length;
    const urgentActive = CYBER_HUB_MODULES.filter(
      (m) => m.urgency === 'Urgente Adesso' && m.status === 'ATTIVO'
    ).length;
    const urgentInactive = CYBER_HUB_MODULES.filter(
      (m) => m.urgency === 'Urgente Adesso' && m.status !== 'ATTIVO'
    ).length;
    return { active, urgentActive, urgentInactive };
  }, []);

  const tabModules = useMemo(() => {
    return activeTab === 'panoramica'
      ? CYBER_HUB_MODULES
      : CYBER_HUB_MODULES.filter((m) => m.tab === activeTab);
  }, [activeTab]);

  const matchesNonTabFilters = (
    mod: CyberHubModule,
    uFilter: UrgencyFilter,
    sFilter: StatusFilter,
    rFilter: 'Tutte le normative' | CyberRegulation,
    query: string
  ) => {
    if (uFilter !== 'all' && mod.urgency !== uFilter) return false;
    if (sFilter === 'active' && mod.status !== 'ATTIVO') return false;
    if (sFilter === 'inactive' && mod.status === 'ATTIVO') return false;
    if (rFilter !== 'Tutte le normative' && !mod.regulations.includes(rFilter)) {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (q) {
      const loc = localizeCyberModule(mod, language);
      const haystack = [
        mod.code,
        mod.title,
        mod.description,
        loc.title,
        loc.description,
        mod.node,
        mod.regulations.join(' '),
        ...(mod.acronyms ?? []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  };

  const nonUrgencyFiltered = useMemo(() => {
    return tabModules.filter((mod) =>
      matchesNonTabFilters(mod, 'all', statusFilter, regulationFilter, searchQuery)
    );
  }, [tabModules, statusFilter, regulationFilter, searchQuery, language]);

  const urgencyCounts = useMemo(() => {
    return {
      all: nonUrgencyFiltered.length,
      urgent: nonUrgencyFiltered.filter((m) => m.urgency === 'Urgente Adesso').length,
      medium: nonUrgencyFiltered.filter((m) => m.urgency === 'Prossimi 2–4 Anni').length,
      long: nonUrgencyFiltered.filter((m) => m.urgency === 'Medio-Lungo Termine').length,
    };
  }, [nonUrgencyFiltered]);

  const handleSelectProfile = (id: CyberUserProfileId) => {
    setProfileChoice(id);
    writeStoredCyberProfile(id);
    setIsChangingProfile(false);
    resetInlineSelectionForNewFilter();
  };

  const handleSkipProfile = () => {
    setProfileChoice('skipped');
    writeStoredCyberProfile('skipped');
    setIsChangingProfile(false);
    resetInlineSelectionForNewFilter();
  };

  const handleOpenProfileChanger = () => {
    setIsChangingProfile(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const orderedRegulations = useMemo(() => {
    const onlyRegs = CYBER_REGULATION_OPTIONS.filter(
      (r): r is CyberRegulation => r !== 'Tutte le normative'
    );
    return getOrderedRegulationsForProfile(onlyRegs, activeProfileId);
  }, [activeProfileId]);

  const filteredModules = useMemo(() => {
    const base =
      urgencyFilter === 'all'
        ? nonUrgencyFiltered
        : nonUrgencyFiltered.filter((mod) => mod.urgency === urgencyFilter);
    return sortWithinUrgencyBands(base, activeProfileId);
  }, [nonUrgencyFiltered, urgencyFilter, activeProfileId]);

  const handleSelectTab = (nextTab: CyberTabId) => {
    setActiveTab(nextTab);
    const nextTabModules =
      nextTab === 'panoramica'
        ? CYBER_HUB_MODULES
        : CYBER_HUB_MODULES.filter((m) => m.tab === nextTab);
    const hasMatchWithCurrentFilters = nextTabModules.some((mod) =>
      matchesNonTabFilters(mod, urgencyFilter, statusFilter, regulationFilter, searchQuery)
    );
    if (!hasMatchWithCurrentFilters) {
      setUrgencyFilter('all');
      setStatusFilter('all');
      setRegulationFilter('Tutte le normative');
      setSearchQuery('');
    }
  };

  const scrollToInlineWizardModule = () => {
    window.setTimeout(() => {
      const el = document.getElementById('cyber-wizard-inline-module');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  const resetInlineSelectionForNewFilter = () => {
    setCrossLinkModuleId(null);
    setExpandedWizardModuleId(null);
    setIsInlineCollapsed(false);
    setWizardPathCompleted(false);
    setInlineToolTarget(null);
    setCbomSummary(readStoredCbomSummary());
  };

  const handleOpenTool = (target: CyberInternalTarget) => {
    if (isCatalogVisible) {
      if (currentUser && !isIconAllowedForUser(currentUser, target)) {
        onNavigateToTool(target);
        return;
      }
      setInlineToolTarget(target);
      window.setTimeout(() => {
        const el = document.getElementById('cyber-inline-tool-panel');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
      return;
    }
    onNavigateToTool(target);
  };

  const handleCloseInlineTool = () => {
    setInlineToolTarget(null);
    setCbomSummary(readStoredCbomSummary());
    scrollToInlineWizardModule();
  };

  const handleOpenLinkedModule = (id: number) => {
    if (isCatalogVisible) {
      setHubEnv('info');
      setInfoViewMode('urgency');
      const inCurrentList = filteredModules.some((m) => m.id === id);
      if (inCurrentList) {
        setCrossLinkModuleId(null);
        setExpandedWizardModuleId(id);
      } else {
        setCrossLinkModuleId(id);
      }
      setInlineToolTarget(null);
      setIsInlineCollapsed(false);
      setWizardPathCompleted(false);
      scrollToInlineWizardModule();
      return;
    }
    setActiveSubPageId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportPdf = async () => {
    const exportList = isCatalogVisible ? filteredModules : CYBER_HUB_MODULES;
    const tabLabel = ui.tabs[activeTab] ?? ui.tabs.panoramica;
    const urgencyLabel =
      urgencyFilter === 'all' ? ui.urgencyAll : getLocalizedUrgency(urgencyFilter, ui);
    const regLabel =
      regulationFilter === 'Tutte le normative' ? ui.allRegulationsLabel : regulationFilter;
    const pathLabel = `${tabLabel} · ${urgencyLabel} · ${regLabel}`;
    const { exportCyberHubAuditPdf } = await import('../lib/cyberHubPdfReport');
    const fileName = exportCyberHubAuditPdf({
      modules: exportList,
      totalModules: CYBER_HUB_MODULES.length,
      activeFilterLabel: pathLabel,
      language,
      cbomSummary,
      profileId: activeProfileId,
    });
    setPdfConfirmToast(
      ui.pdfToastMsg
        .replace('{file}', fileName)
        .replace('{count}', String(exportList.length))
    );
    window.setTimeout(() => {
      setPdfConfirmToast((prev) => (prev && prev.includes(fileName) ? null : prev));
    }, 6500);
  };

  const handleExportOpsPdf = async () => {
    const { exportCyberHubOpsPdf } = await import('../lib/cyberHubOpsPdfReport');
    const fileName = exportCyberHubOpsPdf({
      opsState,
      language,
      profileId: activeProfileId,
    });
    setPdfConfirmToast(
      ui.pdfToastMsg.replace('{file}', fileName).replace('{count}', '14')
    );
    window.setTimeout(() => {
      setPdfConfirmToast((prev) => (prev && prev.includes(fileName) ? null : prev));
    }, 6500);
  };

  const getRelevanceBadge = (code: string) => {
    if (!activeProfileId) return null;
    const rel = getModuleRelevance(code, activeProfileId);
    if (rel === 'alta') {
      return {
        label: p10('relevanceHigh'),
        cls: 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300',
      };
    }
    if (rel === 'media') {
      return {
        label: p10('relevanceMedium'),
        cls: 'bg-amber-500/15 border-amber-500/50 text-amber-300',
      };
    }
    return {
      label: p10('relevanceLow'),
      cls: 'bg-slate-800 border-slate-600 text-slate-300',
    };
  };

  const resetAllFilters = () => {
    setActiveTab('panoramica');
    setUrgencyFilter('all');
    setStatusFilter('all');
    setRegulationFilter('Tutte le normative');
    setSearchQuery('');
    resetInlineSelectionForNewFilter();
  };

  const activeInlineModuleId = useMemo(() => {
    if (!isCatalogVisible || isInlineCollapsed) return null;
    if (crossLinkModuleId !== null) return crossLinkModuleId;
    if (
      expandedWizardModuleId !== null &&
      filteredModules.some((m) => m.id === expandedWizardModuleId)
    ) {
      return expandedWizardModuleId;
    }
    return filteredModules[0]?.id ?? null;
  }, [isCatalogVisible, isInlineCollapsed, crossLinkModuleId, expandedWizardModuleId, filteredModules]);

  const activeInlineRawMod = useMemo(() => {
    if (activeInlineModuleId === null) return null;
    return CYBER_HUB_MODULES.find((m) => m.id === activeInlineModuleId) ?? null;
  }, [activeInlineModuleId]);

  const activeInlineIndex = useMemo(() => {
    if (activeInlineModuleId === null) return -1;
    return filteredModules.findIndex((m) => m.id === activeInlineModuleId);
  }, [filteredModules, activeInlineModuleId]);

  const urgencyProgress = useMemo(() => {
    const bands = [
      {
        id: 'Urgente Adesso' as const,
        label: ui.urgencyNow,
        trackClass: 'bg-[#EF4444]/20',
        fillClass: 'bg-[#EF4444]',
        dotClass: 'bg-[#EF4444]',
        textClass: 'text-[#FCA5A5]',
        total: 0,
        done: 0,
      },
      {
        id: 'Prossimi 2–4 Anni' as const,
        label: ui.urgencyMid,
        trackClass: 'bg-[#EAB308]/20',
        fillClass: 'bg-[#EAB308]',
        dotClass: 'bg-[#EAB308]',
        textClass: 'text-[#FDE047]',
        total: 0,
        done: 0,
      },
      {
        id: 'Medio-Lungo Termine' as const,
        label: ui.urgencyLong,
        trackClass: 'bg-[#06B6D4]/20',
        fillClass: 'bg-[#06B6D4]',
        dotClass: 'bg-[#06B6D4]',
        textClass: 'text-[#67E8F9]',
        total: 0,
        done: 0,
      },
    ];
    for (const mod of filteredModules) {
      const band = bands.find((b) => b.id === mod.urgency);
      if (band) {
        band.total += 1;
        if (completedWizardModuleIds[mod.id]) {
          band.done += 1;
        }
      }
    }
    return bands.filter((b) => b.total > 0);
  }, [filteredModules, completedWizardModuleIds, ui.urgencyNow, ui.urgencyMid, ui.urgencyLong]);

  const handlePrevWizardModule = () => {
    if (activeInlineIndex > 0) {
      const prevMod = filteredModules[activeInlineIndex - 1];
      setCrossLinkModuleId(null);
      setExpandedWizardModuleId(prevMod.id);
      setInlineToolTarget(null);
      setCbomSummary(readStoredCbomSummary());
      setIsInlineCollapsed(false);
      setWizardPathCompleted(false);
      scrollToInlineWizardModule();
    }
  };

  const handleCompleteAndNext = () => {
    if (activeInlineModuleId === null) return;
    setCompletedWizardModuleIds((prev) => ({ ...prev, [activeInlineModuleId]: true }));
    setInlineToolTarget(null);
    setCbomSummary(readStoredCbomSummary());

    if (crossLinkModuleId !== null) {
      // Returned from a cross-linked module outside the current filtered queue
      setCrossLinkModuleId(null);
      setIsInlineCollapsed(false);
      scrollToInlineWizardModule();
      return;
    }

    if (activeInlineIndex >= 0 && activeInlineIndex < filteredModules.length - 1) {
      const nextMod = filteredModules[activeInlineIndex + 1];
      setExpandedWizardModuleId(nextMod.id);
      setIsInlineCollapsed(false);
      setWizardPathCompleted(false);
      scrollToInlineWizardModule();
    } else {
      setWizardPathCompleted(true);
      setIsInlineCollapsed(true);
    }
  };

  const handleRestartWizardQueue = () => {
    setCrossLinkModuleId(null);
    setExpandedWizardModuleId(filteredModules[0]?.id ?? null);
    setInlineToolTarget(null);
    setCbomSummary(readStoredCbomSummary());
    setIsInlineCollapsed(false);
    setWizardPathCompleted(false);
    scrollToInlineWizardModule();
  };

  const renderDedicatedSubPage = (mod: CyberHubModule) => {
    const content = (() => {
      switch (mod.id) {
      case 2:
        return <HndlRiskAnalyzerSubPage onNavigateToTool={handleOpenTool} />;
      case 6:
        return <CryptoAgilitySubPage onNavigateToTool={handleOpenTool} />;
      case 7:
        return <LegacyPaymentsSubPage />;
      case 8:
        return <CodeSigningSubPage />;
      case 9:
        return <QkdNetworkSubPage />;
      case 12:
        return <DoraNis2TlptSubPage />;
      case 14:
        return <AiActGovernanceSubPage />;
      case 15:
        return <RegulatoryReportingSubPage />;
      case 16:
        return <CyberInsuranceSubPage />;
      case 17:
        return <LegalDataLiabilitySubPage />;
      case 19:
        return <AiDeepfakeDefenseSubPage />;
      case 21:
        return <ApiOpenBankingSubPage />;
      case 22:
        return <MobileSecuritySubPage />;
      case 24:
        return <PasskeyRoiSubPage />;
      case 25:
        return <EudiWalletSandboxSubPage />;
      case 26:
        return <DigitalEuroSubPage />;
      case 28:
        return <ManagedPqcServiceSubPage />;
      case 29:
        return <RedTeamQuantumAiSubPage />;
      case 30:
        return <AcademyRecruitingSubPage />;
      case 31:
        return <ModularQuantumProcessorsSubPage />;
      case 32:
        return <HttpsMagnoliaChrome164SubPage onNavigateToTool={handleOpenTool} />;
      case 33:
        return <DausosVpnSubPage />;
      case 34:
        return <BitcoinExposedKeysSubPage onNavigateToTool={handleOpenTool} />;
      case 35:
        return <EuQuantumActProposalSubPage />;
      case 36:
        return <ItalianTrustServicesEidasSubPage />;
      case 37:
      case 38:
      case 39:
      case 40:
      case 41:
      case 42:
      case 43:
      case 44:
      case 45: {
        const displayMod = localizeCyberModule(mod, language);
        const extraFooter =
          mod.id === 37 ? (
            <Nis2ExtraFooter onOpenLinkedModule={handleOpenLinkedModule} />
          ) : mod.id === 44 ? (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleOpenTool('pqc_cbom')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                <span>{ui.actionPlanLabels.openLinkedToolBtn} (CBOM)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : undefined;
        return (
          <OperationalChecklistSubPage
            moduleId={mod.id}
            scopeLabel={ui.actionPlanLabels.scopeLabel}
            scopeText={displayMod.technicalScope}
            deliverablesLabel={ui.actionPlanLabels.deliverablesLabel}
            deliverables={displayMod.deliverables}
            extraFooter={extraFooter}
          />
        );
      }
      case 46:
        return <BanksNsaAdvisorySubPage onNavigateToTool={handleOpenTool} />;
      case 47:
        return <DompePharmaCaseStudySubPage />;
      case 48:
        return (
          <CyberSolidarityActSubPage
            onOpenModuleById={(id) => handleOpenLinkedModule(id)}
          />
        );
      case 49:
        return (
          <BcgPqcCostSubPage
            onNavigateToTool={handleOpenTool}
            onOpenModuleById={(id) => handleOpenLinkedModule(id)}
          />
        );
      case 50:
        return <EuPqcRoadmapSubPage onNavigateToTool={handleOpenTool} />;
      case 51:
        return <CyberResilienceActSubPage />;
      case 52:
        return <PqcSecurityHonestNoteSubPage onNavigateToTool={handleOpenTool} />;
      default:
        return null;
      }
    })();
    if (!content) return null;
    return (
      <Suspense fallback={<SubPageLoadingFallback />}>
        <div className="space-y-5">
          {content}
          <ModuleFieldBriefPanel moduleId={mod.id} />
        </div>
      </Suspense>
    );
  };

  if (activeSubPageId !== null) {
    const activeModule = CYBER_HUB_MODULES.find((m) => m.id === activeSubPageId);
    if (activeModule) {
      return (
        <Suspense fallback={<SubPageLoadingFallback />}>
          <CyberModuleSubPageShell
            module={activeModule}
            onBackToHub={() => setActiveSubPageId(null)}
          >
            {renderDedicatedSubPage(activeModule) ?? (
              <ModuleFieldBriefPanel moduleId={activeModule.id} />
            )}
          </CyberModuleSubPageShell>
        </Suspense>
      );
    }
  }

  return (
    <div
      id="cyber-quantum-hub-page"
      className={
        isCatalogVisible
          ? 'relative w-full min-h-screen bg-[#071626] text-slate-200 px-2 sm:px-4 pb-20'
          : 'relative w-full flex-1 min-h-0 bg-[#071626] text-slate-200 px-3 sm:px-5 pb-14 lg:pb-12'
      }
    >
      <QuantumAnimatedBackdrop variant="azure" />
      <div
        className={
          isCatalogVisible
            ? 'relative z-10 w-full max-w-[1480px] mx-auto py-3 sm:py-4 space-y-3.5'
            : 'relative z-10 w-full max-w-[1480px] mx-auto py-2 sm:py-2.5 space-y-2.5'
        }
      >
        {/* Top Action Bar */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/90 ${
            isCatalogVisible ? 'pb-2.5' : 'pb-2'
          }`}
        >
          <button
            id="cyber-hub-back-btn"
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700/80 text-[11px] font-mono font-medium text-slate-200 hover:text-[#06B6D4] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.backToEngine}</span>
          </button>

          <button
            id="cyber-hub-export-pdf-btn"
            type="button"
            onClick={isCatalogVisible && hubEnv === 'ops' ? handleExportOpsPdf : handleExportPdf}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-[11px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
          >
            <FileDown className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isCatalogVisible && hubEnv === 'ops'
                ? pick10(HUB_ENV_I18N.exportOpsPdfBtn, language)
                : pick10(HUB_ENV_I18N.exportInfoPdfBtn, language)}
            </span>
          </button>
        </div>

        {/* PDF Confirmation Banner */}
        {pdfConfirmToast && (
          <div
            id="cyber-hub-pdf-toast"
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[#0E1621] border border-[#10B981]/60 text-xs font-mono text-[#00E676]"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00E676]" />
              <span>{pdfConfirmToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setPdfConfirmToast(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label={ui.closePdfToastLabel}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header Title & Subtitle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0E1621] border border-[#F59E0B]/50 flex items-center justify-center shrink-0">
              <Radar className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-display font-bold tracking-tight text-white uppercase leading-tight">
                CYBER <span className="text-[#F59E0B]">QUANTUM HUB</span>
              </h1>
              <p className="text-xs text-slate-400 max-w-4xl leading-snug truncate">
                {ui.headerSubtitle}
              </p>
            </div>
          </div>

          <div className="text-[11px] font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            <span className="text-[#00E676] font-semibold">
              {catalogCounts.active} {ui.activeBadgeSuffix}
            </span>
            <span className="mx-2 text-slate-600">/</span>
            <span>
              {CYBER_HUB_MODULES.length} {ui.totalModulesSuffix}
            </span>
          </div>
        </div>

        {/* Non-dismissible Informational Guide Box (BEFORE indicators and catalog) */}
        <section
          id="cyber-hub-guida-informativa"
          aria-label={ui.guideBoxTitle}
          className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/55 px-3 py-2 sm:px-3.5 sm:py-2 space-y-0.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div className="flex items-center gap-1.5 text-[#FBBF24]">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider">
                {ui.guideBoxTitle}
              </h2>
            </div>
            <span className="text-[10px] font-mono text-amber-200/90 tabular-nums">
              {updatedAtLine}
            </span>
          </div>
          <p className="text-[11px] text-amber-50/90 leading-snug">
            {ui.guideBoxBody}
          </p>
        </section>

        {/* Always-Visible KPI Block (directly below the yellow Guida informativa box) */}
        <section id="cyber-hub-always-kpi" className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 px-0.5">
            <span
              id="cyber-hub-kpi-source-badge"
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wide ${
                cbomSummary
                  ? 'bg-[#10B981]/10 border-[#10B981]/50 text-[#00E676]'
                  : 'bg-[#F59E0B]/15 border-[#F59E0B]/60 text-[#FBBF24]'
              }`}
            >
              {cbomSummary
                ? `${ui.realScanBadge} ${new Date(cbomSummary.scannedAt).toLocaleDateString(
                    {
                      it: 'it-IT', en: 'en-GB', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR',
                      de: 'de-DE', fr: 'fr-FR', es: 'es-ES', ru: 'ru-RU', uk: 'uk-UA',
                    }[language] ?? 'en-GB'
                  )}`
                : ui.demoValuesBadge}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {ui.kpiDisclaimer}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="bg-[#0E1621] border border-slate-800 rounded-lg px-3 py-2 space-y-0.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate">
                  {ui.kpiTitleCbom}
                </p>
                {!cbomSummary && (
                  <span className="text-[9px] font-mono font-bold uppercase text-[#FBBF24] shrink-0">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-lg sm:text-xl font-mono font-bold text-[#06B6D4] tabular-nums leading-tight">
                {cbomSummary ? `${cbomSummary.pqcReadinessPercent}%` : ui.kpiLabels.cbomDemoValue}
              </p>
              <p className="text-[11px] text-slate-400 leading-tight truncate">
                {cbomSummary
                  ? `${cbomSummary.totalAssets} · ${ui.kpiLabels.cbomRealDesc}`
                  : ui.kpiLabels.cbomDemoDesc}
              </p>
            </div>

            <div className="bg-[#0E1621] border border-slate-800 rounded-lg px-3 py-2 space-y-0.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate">
                  {ui.kpiTitleDora}
                </p>
                <span className="text-[9px] font-mono font-bold uppercase text-[#FBBF24] shrink-0">
                  DEMO
                </span>
              </div>
              <p className="text-lg sm:text-xl font-mono font-bold text-[#00E676] tabular-nums leading-tight">
                {ui.kpiLabels.doraDemoValue}
              </p>
              <p className="text-[11px] text-slate-400 leading-tight truncate">{ui.kpiLabels.doraDemoDesc}</p>
            </div>

            <div className="bg-[#0E1621] border border-slate-800 rounded-lg px-3 py-2 space-y-0.5">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate">
                  {ui.kpiTitleHndl}
                </p>
                {!cbomSummary && (
                  <span className="text-[9px] font-mono font-bold uppercase text-[#FBBF24] shrink-0">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-lg sm:text-xl font-mono font-bold text-[#F59E0B] tabular-nums leading-tight">
                {cbomSummary
                  ? `${cbomSummary.hndlExposedCount}`
                  : ui.kpiLabels.hndlDemoValue}
              </p>
              <p className="text-[11px] text-slate-400 leading-tight truncate">
                {cbomSummary ? ui.kpiLabels.hndlRealDesc : ui.kpiLabels.hndlDemoDesc}
              </p>
            </div>

            <div className="bg-[#0E1621] border border-[#8B5CF6]/40 rounded-lg px-3 py-2 space-y-0.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 truncate">
                {ui.kpiTitleAiQpu}
              </p>
              <p className="text-lg sm:text-xl font-mono font-bold text-[#10B981] leading-tight">
                {ui.kpiLabels.aiQpuValue}
              </p>
              <p className="text-[11px] text-slate-300 leading-tight truncate">
                {ui.kpiLabels.aiQpuDemoDesc}
              </p>
            </div>
          </div>
        </section>

        {/* 4th Layer: Profile Selector -> Persistent Profile Bar + Unified Urgency-by-Profile Catalog */}
        {!isCatalogVisible ? (
          <CyberProfilePicker
            language={language}
            currentChoice={profileChoice}
            onSelectProfile={handleSelectProfile}
            onSkip={handleSkipProfile}
          />
        ) : (
          <div className="space-y-5">
            <CyberProfileBar
              language={language}
              profileId={activeProfileId}
              onChangeProfile={handleOpenProfileChanger}
            />

            {/* Environment Entry Choice Screen OR Entered Environment View */}
            {hubEnv === null ? (
              <div
                id="cyber-hub-env-switcher"
                className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1"
              >
                <button
                  id="cyber-hub-env-info-btn"
                  type="button"
                  onClick={() => {
                    setHubEnv('info');
                    setInlineToolTarget(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-start gap-3.5 p-5 sm:p-6 rounded-2xl border-2 bg-[#0B111A] border-[#06B6D4]/60 hover:border-[#06B6D4] hover:bg-[#0E1E2E] text-white text-left transition-all cursor-pointer shadow-lg shadow-cyan-950/20"
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-[#06B6D4]/20 text-[#06B6D4]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm sm:text-base font-display font-bold tracking-tight uppercase">
                        {pick10(HUB_ENV_I18N.envInfoTitle, language)}
                      </p>
                      <ChevronRight className="w-4 h-4 text-[#06B6D4] shrink-0" />
                    </div>
                    <p className="text-xs text-slate-300 leading-snug">
                      {pick10(HUB_ENV_I18N.envInfoDesc, language)}
                    </p>
                  </div>
                </button>

                <button
                  id="cyber-hub-env-ops-btn"
                  type="button"
                  onClick={() => {
                    setHubEnv('ops');
                    setInlineToolTarget(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-start gap-3.5 p-5 sm:p-6 rounded-2xl border-2 bg-[#0B111A] border-[#10B981]/60 hover:border-[#10B981] hover:bg-[#111E1B] text-white text-left transition-all cursor-pointer shadow-lg shadow-emerald-950/20"
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-[#10B981]/20 text-[#10B981]">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm sm:text-base font-display font-bold tracking-tight uppercase">
                        {pick10(HUB_ENV_I18N.envOpsTitle, language)}
                      </p>
                      <ChevronRight className="w-4 h-4 text-[#10B981] shrink-0" />
                    </div>
                    <p className="text-xs text-slate-300 leading-snug">
                      {pick10(HUB_ENV_I18N.envOpsDesc, language)}
                    </p>
                  </div>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div
                  id="cyber-hub-active-env-bar"
                  className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#0B111A] border border-slate-700/80"
                >
                  <button
                    id="cyber-hub-env-back-btn"
                    type="button"
                    onClick={() => {
                      setHubEnv(null);
                      setInlineToolTarget(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-xs font-mono font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                    <span>{pick10(HUB_ENV_I18N.backToEnvChoices, language)}</span>
                  </button>

                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-mono font-bold uppercase tracking-wide ${
                      hubEnv === 'ops'
                        ? 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
                        : 'bg-[#06B6D4]/15 border-[#06B6D4]/50 text-[#67E8F9]'
                    }`}
                  >
                    {hubEnv === 'ops' ? (
                      <>
                        <Wrench className="w-3.5 h-3.5 shrink-0" />
                        <span>{pick10(HUB_ENV_I18N.envOpsTitle, language)}</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{pick10(HUB_ENV_I18N.envInfoTitle, language)}</span>
                      </>
                    )}
                  </div>
                </div>

                {hubEnv === 'ops' ? (
                  <div className="space-y-4">
                    <DataHandlingNotice noticeKey="cyber_hub" compact />
                <Suspense fallback={<SubPageLoadingFallback />}>
                  <OperationalServicesView
                    profileId={activeProfileId}
                    opsState={opsState}
                    onUpdateState={handleUpdateOpsState}
                    cbomSummary={cbomSummary}
                    onOpenTool={handleOpenTool}
                    onOpenModuleById={handleOpenLinkedModule}
                  />
                </Suspense>

                {inlineToolTarget && (
                  <section
                    id="cyber-inline-tool-panel"
                    className="scroll-mt-4 rounded-xl border-2 border-[#06B6D4]/75 bg-[#06090E] overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0B111A] border-b border-slate-800">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono min-w-0">
                        <span className="px-2 py-0.5 rounded bg-[#06B6D4]/20 border border-[#06B6D4]/60 text-[#06B6D4] font-bold uppercase tracking-wide">
                          {w10('inlineToolBadge')}
                        </span>
                        <span className="text-white font-bold truncate">
                          {INLINE_TOOL_LABELS[inlineToolTarget]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setInlineToolTarget(null);
                          setCbomSummary(readStoredCbomSummary());
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono font-semibold text-slate-200 hover:text-white cursor-pointer transition-colors whitespace-nowrap shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{w10('closeInlineToolBtn')}</span>
                      </button>
                    </div>
                    <div className="p-3 sm:p-5">
                      <Suspense fallback={<SubPageLoadingFallback />}>
                        {inlineToolTarget === 'pqc_cbom' ? (
                          <CbomScanner
                            onBack={() => {
                              setInlineToolTarget(null);
                              setCbomSummary(readStoredCbomSummary());
                            }}
                          />
                        ) : inlineToolTarget === 'pqc_locker' ? (
                          <QuantumLocker onBack={() => setInlineToolTarget(null)} />
                        ) : inlineToolTarget === 'pqc_keygen' ? (
                          <QuantumKeyGen onBack={() => setInlineToolTarget(null)} />
                        ) : inlineToolTarget === 'pqc_chat' ? (
                          <div className="max-h-[78vh] overflow-y-auto">
                            <QuantumChat onBack={() => setInlineToolTarget(null)} />
                          </div>
                        ) : inlineToolTarget === 'send_to_ibm' ? (
                          <div className="max-h-[78vh] overflow-y-auto">
                            <IBMQuantumInterface onBack={() => setInlineToolTarget(null)} />
                          </div>
                        ) : inlineToolTarget === 'send_to_dama' ? (
                          <div className="max-h-[78vh] overflow-y-auto">
                            <SendToDamaInterface onBack={() => setInlineToolTarget(null)} />
                          </div>
                        ) : inlineToolTarget === 'agent_ai' ? (
                          <div className="max-h-[78vh] overflow-y-auto">
                            <TestPage
                              currentUser={currentUser}
                              onBack={() => setInlineToolTarget(null)}
                              onOpenIbm={() => handleOpenTool('send_to_ibm')}
                              setSharedQasm={setSharedQasm}
                            />
                          </div>
                        ) : null}
                      </Suspense>
                    </div>
                  </section>
                )}
              </div>
            ) : (
            <div
              id="cyber-hub-active-wizard"
              className="bg-[#0B111A] border border-slate-700/90 rounded-2xl p-4 sm:p-6 space-y-5"
            >
              <DataHandlingNotice noticeKey="cyber_hub" compact />
              {/* 3 Visible Informational Views: Per Urgenza | Per Step (6 fasi) | Per Normativa */}
              <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-800">
                {(
                  [
                    {
                      id: 'urgency' as const,
                      label: pick10(HUB_ENV_I18N.viewByUrgency, language),
                      icon: <Compass className="w-3.5 h-3.5" />,
                    },
                    {
                      id: 'step' as const,
                      label: pick10(HUB_ENV_I18N.viewByStep, language),
                      icon: <Layers className="w-3.5 h-3.5" />,
                    },
                    {
                      id: 'regulation' as const,
                      label: pick10(HUB_ENV_I18N.viewByRegulation, language),
                      icon: <Scale className="w-3.5 h-3.5" />,
                    },
                  ]
                ).map((v) => (
                  <button
                    key={v.id}
                    id={`cyber-info-view-${v.id}`}
                    type="button"
                    onClick={() => setInfoViewMode(v.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-colors cursor-pointer ${
                      infoViewMode === v.id
                        ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#67E8F9]'
                        : 'bg-[#0E1621] border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {v.icon}
                    <span>{v.label}</span>
                  </button>
                ))}
              </div>

              {infoViewMode === 'step' && (
                <div id="cyber-hub-view-steps" className="space-y-4">
                  {STEP_6_PHASES_I18N.map((phase) => {
                    const phaseMods = phase.codes
                      .map((code) => CYBER_HUB_MODULES.find((m) => m.code === code))
                      .filter((m): m is CyberHubModule => !!m)
                      .sort((a, b) => {
                        if (!activeProfileId) return a.id - b.id;
                        return (
                          relevanceRank(getModuleRelevance(a.code, activeProfileId)) -
                          relevanceRank(getModuleRelevance(b.code, activeProfileId))
                        );
                      });
                    return (
                      <section
                        key={phase.id}
                        className="rounded-xl bg-[#0E1621] border border-slate-800 p-4 space-y-3"
                      >
                        <div>
                          <h3 className="text-sm font-display font-bold text-white">
                            {pick10(phase.title, language)}
                          </h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {pick10(phase.desc, language)}
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {phaseMods.map((raw) => {
                            const loc = localizeCyberModule(raw, language);
                            const rel = getRelevanceBadge(raw.code);
                            const isAct = raw.status === 'ATTIVO';
                            return (
                              <button
                                key={raw.id}
                                type="button"
                                onClick={() => handleOpenLinkedModule(raw.id)}
                                className="flex flex-col gap-1.5 p-3 rounded-lg bg-[#0B111A] hover:bg-slate-800/80 border border-slate-800 hover:border-[#06B6D4]/60 text-left transition-colors cursor-pointer"
                              >
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                                  <span className="font-bold text-[#06B6D4]">{raw.code}</span>
                                  <span className={isAct ? 'text-[#00E676]' : 'text-slate-400'}>
                                    {getLocalizedStatus(raw.status, ui)}
                                  </span>
                                  {rel && (
                                    <span className={`px-1.5 py-0.5 rounded border ${rel.cls}`}>
                                      {rel.label}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-semibold text-white line-clamp-2">
                                  {loc.title}
                                </p>
                                <p className="text-[10px] font-mono text-slate-400">
                                  {ui.tabs[raw.tab] ?? raw.tab} · {getLocalizedUrgency(raw.urgency, ui)}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}

              {infoViewMode === 'regulation' && (
                <div id="cyber-hub-view-regulations" className="space-y-4">
                  {orderedRegulations.map((reg) => {
                    const regMods = CYBER_HUB_MODULES.filter((m) =>
                      m.regulations.includes(reg)
                    ).sort((a, b) => {
                      if (!activeProfileId) return a.id - b.id;
                      return (
                        relevanceRank(getModuleRelevance(a.code, activeProfileId)) -
                        relevanceRank(getModuleRelevance(b.code, activeProfileId))
                      );
                    });
                    if (regMods.length === 0) return null;
                    return (
                      <section
                        key={reg}
                        className="rounded-xl bg-[#0E1621] border border-slate-800 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-display font-bold text-[#FBBF24]">{reg}</h3>
                          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                            {regMods.length}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {regMods.map((raw) => {
                            const loc = localizeCyberModule(raw, language);
                            const rel = getRelevanceBadge(raw.code);
                            const isAct = raw.status === 'ATTIVO';
                            return (
                              <button
                                key={`${reg}-${raw.id}`}
                                type="button"
                                onClick={() => handleOpenLinkedModule(raw.id)}
                                className="flex flex-col gap-1.5 p-3 rounded-lg bg-[#0B111A] hover:bg-slate-800/80 border border-slate-800 hover:border-[#F59E0B]/60 text-left transition-colors cursor-pointer"
                              >
                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                                  <span className="font-bold text-[#06B6D4]">{raw.code}</span>
                                  <span className={isAct ? 'text-[#00E676]' : 'text-slate-400'}>
                                    {getLocalizedStatus(raw.status, ui)}
                                  </span>
                                  {rel && (
                                    <span className={`px-1.5 py-0.5 rounded border ${rel.cls}`}>
                                      {rel.label}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-semibold text-white line-clamp-2">
                                  {loc.title}
                                </p>
                                <p className="text-[10px] font-mono text-slate-400">
                                  {ui.tabs[raw.tab] ?? raw.tab} · {getLocalizedUrgency(raw.urgency, ui)}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}

              {infoViewMode === 'urgency' && (
              <>
              {/* Compact Urgency-by-Profile Navigation Bar */}
              <section className="space-y-3 pb-4 border-b border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <Compass className="w-4 h-4 text-[#06B6D4] shrink-0" />
                    <span className="text-white font-bold">{w10('choiceUrgencyT')}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAdvancedControls((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono text-slate-200 cursor-pointer transition-colors"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#06B6D4]" />
                    <span>
                      {showAdvancedControls ? w10('hideFiltersBtn') : w10('showFiltersBtn')}
                    </span>
                  </button>
                </div>

                {/* Urgency subcategory pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all' as UrgencyFilter, label: `${ui.urgencyAll} (${urgencyCounts.all})` },
                      { id: 'Urgente Adesso' as UrgencyFilter, label: `${ui.urgencyNow} (${urgencyCounts.urgent})` },
                      { id: 'Prossimi 2–4 Anni' as UrgencyFilter, label: `${ui.urgencyMid} (${urgencyCounts.medium})` },
                      { id: 'Medio-Lungo Termine' as UrgencyFilter, label: `${ui.urgencyLong} (${urgencyCounts.long})` },
                    ]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setUrgencyFilter(opt.id);
                        resetInlineSelectionForNewFilter();
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                        urgencyFilter === opt.id
                          ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]'
                          : 'bg-[#0E1621] border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

            {/* Optional Advanced Search, Status & Tabs */}
            {showAdvancedControls && (
              <div className="space-y-3">
                <section
                  aria-label={ui.searchPlaceholder}
                  className="bg-[#0B111A] border border-slate-800 rounded-xl p-3.5 space-y-3"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                    <div className="lg:col-span-8 relative">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="cyber-hub-search-input"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={ui.searchPlaceholder}
                        className="w-full bg-[#06090E] border border-slate-700/80 focus:border-[#06B6D4] rounded-lg pl-10 pr-9 py-2 min-h-[40px] text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label={ui.clearSearchLabel}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="lg:col-span-4">
                      <select
                        id="cyber-hub-regulation-select"
                        value={regulationFilter}
                        onChange={(e) =>
                          setRegulationFilter(e.target.value as 'Tutte le normative' | CyberRegulation)
                        }
                        className="w-full bg-[#06090E] border border-slate-700/80 focus:border-[#06B6D4] rounded-lg px-3 py-2 text-sm font-mono text-slate-200 outline-none cursor-pointer"
                      >
                        {(['Tutte le normative', ...orderedRegulations] as Array<'Tutte le normative' | CyberRegulation>).map((reg) => (
                          <option key={reg} value={reg} className="bg-[#0B111A] text-white">
                            {reg === 'Tutte le normative' ? ui.allRegulationsLabel : reg}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                        {ui.statusFilterLabel}
                      </span>
                      {(
                        [
                          { id: 'all', label: ui.statusAll },
                          { id: 'active', label: ui.statusActiveOnly },
                          { id: 'inactive', label: ui.statusInactiveOnly },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStatusFilter(opt.id)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-medium border cursor-pointer ${
                            statusFilter === opt.id
                              ? 'bg-[#10B981]/15 border-[#10B981]/70 text-[#00E676]'
                              : 'bg-[#0E1621] border-slate-700/80 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                <nav
                  aria-label="Cyber Quantum Hub"
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800"
                >
                  {CYBER_HUB_TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const localizedTab = ui.tabs[tab.id] ?? tab.label;
                    const label =
                      tab.count !== undefined ? `${localizedTab} (${tab.count})` : localizedTab;
                    return (
                      <button
                        key={tab.id}
                        id={`cyber-hub-tab-${tab.id}`}
                        type="button"
                        onClick={() => handleSelectTab(tab.id)}
                        className={`px-3 py-2 rounded-t-lg text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border-b-2 ${
                          isActive
                            ? 'bg-[#0E1621] border-[#06B6D4] text-[#06B6D4]'
                            : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-[#0B111A]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}

            {/* Single Unified 3-Color Completion Bar (Urgente Adesso / Prossimi 2–4 Anni / Medio-Lungo Termine) */}
            {filteredModules.length > 0 && (
              <section
                id="cyber-wizard-tricolor-progress"
                aria-label={w10('queueHeading')}
                className="space-y-2 rounded-xl bg-[#0E1621] border border-slate-800 px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex flex-wrap items-center gap-3 tabular-nums">
                    {activeInlineIndex >= 0 && (
                      <span className="font-bold text-[#06B6D4]">
                        {w10('moduleOfLabel')} {activeInlineIndex + 1} {w10('ofWord')}{' '}
                        {filteredModules.length}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono">
                    {urgencyProgress.map((seg) => (
                      <span key={seg.id} className={`inline-flex items-center gap-1.5 ${seg.textClass}`}>
                        <span className={`w-2 h-2 rounded-full shrink-0 ${seg.dotClass}`} />
                        <span>{seg.label}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={filteredModules.length}
                  aria-valuenow={urgencyProgress.reduce((sum, s) => sum + s.done, 0)}
                  className="w-full h-3 rounded-full overflow-hidden flex bg-slate-900 border border-slate-700/80"
                >
                  {urgencyProgress.map((seg, idx) => {
                    const segWidthPct = (seg.total / filteredModules.length) * 100;
                    const fillPct = seg.total > 0 ? (seg.done / seg.total) * 100 : 0;
                    return (
                      <div
                        key={seg.id}
                        style={{ width: `${segWidthPct}%` }}
                        title={`${seg.label}: ${seg.done}/${seg.total}`}
                        className={`relative h-full ${seg.trackClass} ${
                          idx < urgencyProgress.length - 1 ? 'border-r border-[#06090E]' : ''
                        }`}
                      >
                        <div
                          style={{ width: `${fillPct}%` }}
                          className={`h-full ${seg.fillClass} transition-all duration-300`}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Path Completion Banner inside the Wizard */}
            {wizardPathCompleted && filteredModules.length > 0 && (
              <section
                id="cyber-wizard-completed-banner"
                role="status"
                className="rounded-xl bg-[#072119] border border-[#10B981]/65 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#00E676] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-base font-display font-bold text-white">
                      {w10('pathCompletedT')}
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                      {w10('pathCompletedB')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRestartWizardQueue}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-[#10B981]/60 text-xs font-mono font-bold text-[#00E676] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{w10('restartQueueBtn')}</span>
                  </button>
                </div>
              </section>
            )}

            {/* Expanded Inline Module Panel INSIDE the same Wizard */}
            {activeInlineRawMod && (() => {
              const expandedMod = localizeCyberModule(activeInlineRawMod, language);
              const isExpandedActive = expandedMod.status === 'ATTIVO';
              const isExpandedUrgentInactive =
                expandedMod.urgency === 'Urgente Adesso' && !isExpandedActive;
              const isExpandedDone = !!completedWizardModuleIds[expandedMod.id];
              const isLastInQueue =
                activeInlineIndex >= 0 && activeInlineIndex === filteredModules.length - 1;
              const nextModPreview =
                activeInlineIndex >= 0 && activeInlineIndex < filteredModules.length - 1
                  ? localizeCyberModule(filteredModules[activeInlineIndex + 1], language)
                  : null;
              const dedicatedContent = renderDedicatedSubPage(activeInlineRawMod);
              const urgencyColor =
                expandedMod.urgency === 'Urgente Adesso'
                  ? 'text-[#F59E0B]'
                  : expandedMod.urgency === 'Prossimi 2–4 Anni'
                  ? 'text-yellow-300'
                  : 'text-[#06B6D4]';

              return (
                <section
                  id="cyber-wizard-inline-module"
                  aria-label={expandedMod.title}
                  className="scroll-mt-4 rounded-2xl bg-[#0E1621] border-2 border-[#06B6D4]/70 p-4 sm:p-6 space-y-5"
                >
                  {/* Inline Module Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800">
                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono">
                        {activeInlineIndex >= 0 ? (
                          <span className="px-2 py-0.5 rounded bg-[#06B6D4]/20 border border-[#06B6D4]/60 text-[#06B6D4] font-bold tabular-nums">
                            {w10('moduleOfLabel')} {activeInlineIndex + 1} {w10('ofWord')}{' '}
                            {filteredModules.length}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#06B6D4]/20 border border-[#06B6D4]/60 text-[#06B6D4] font-bold tabular-nums">
                            {expandedMod.code}
                          </span>
                        )}
                        <span className={`font-bold ${urgencyColor}`}>
                          {getLocalizedUrgency(expandedMod.urgency, ui)}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span
                          className={`font-bold ${
                            isExpandedActive ? 'text-[#00E676]' : 'text-slate-400'
                          }`}
                        >
                          {getLocalizedStatus(expandedMod.status, ui)}
                        </span>
                        {isExpandedDone && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#10B981]/20 border border-[#10B981]/60 text-[#00E676] font-bold">
                            <Check className="w-3 h-3" />
                            <span>{w10('doneBadge')}</span>
                          </span>
                        )}
                        {(() => {
                          const rel = getRelevanceBadge(expandedMod.code);
                          return rel ? (
                            <span className={`px-2 py-0.5 rounded border font-semibold ${rel.cls}`}>
                              {rel.label}
                            </span>
                          ) : null;
                        })()}
                        <span className="text-slate-500 tabular-nums">{expandedMod.code}</span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-display font-bold uppercase tracking-tight text-white">
                        {expandedMod.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed max-w-4xl">
                        {expandedMod.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-400">
                        {expandedMod.regulations.length > 0 && (
                          <span>{expandedMod.regulations.join(' · ')}</span>
                        )}
                        <span>
                          {ui.linkedNodeLabel}:{' '}
                          <strong className="text-slate-200">{expandedMod.node}</strong>
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Urgent-but-not-active disclosure */}
                  {isExpandedUrgentInactive && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/50 p-4 text-xs text-amber-100 leading-relaxed">
                      <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-semibold text-[#FBBF24]">
                          {ui.urgentInactiveBanner}
                        </p>
                        {expandedMod.expectedDate && (
                          <p>
                            {ui.expectedDateLabel}:{' '}
                            <strong>
                              {EXPECTED_DATE_I18N[expandedMod.expectedDate]
                                ? pick10(EXPECTED_DATE_I18N[expandedMod.expectedDate], language)
                                : expandedMod.expectedDate}
                            </strong>
                          </p>
                        )}
                        {expandedMod.consultingPath && (
                          <p className="text-amber-50/90">
                            {CONSULTING_PATH_I18N[expandedMod.consultingPath]
                              ? pick10(CONSULTING_PATH_I18N[expandedMod.consultingPath], language)
                              : expandedMod.consultingPath}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Full 4+1 Action Plan inside the expanded module */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl bg-[#0B111A] border border-slate-800 p-4 text-xs leading-relaxed">
                    <div className="space-y-1">
                      <p className="font-mono uppercase tracking-wider text-[#10B981] font-bold">
                        {ui.actionPlanLabels.whatToDo}
                      </p>
                      <p className="text-slate-200">{expandedMod.actionPlan.whatToDo}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono uppercase tracking-wider text-[#F59E0B] font-bold">
                        {ui.actionPlanLabels.deadline}
                      </p>
                      <p className="text-slate-200">{expandedMod.actionPlan.deadline}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono uppercase tracking-wider text-[#06B6D4] font-bold">
                        {ui.actionPlanLabels.owner}
                      </p>
                      <p className="text-slate-200">{expandedMod.actionPlan.owner}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono uppercase tracking-wider text-[#8B5CF6] font-bold">
                        {ui.actionPlanLabels.evidence}
                      </p>
                      <p className="text-slate-200">{expandedMod.actionPlan.evidence}</p>
                    </div>
                    {expandedMod.actionPlan.riskIfSkipped && (
                      <div className="md:col-span-2 lg:col-span-4 pt-2 border-t border-slate-800">
                        <span className="font-mono uppercase tracking-wider text-red-400 font-bold">
                          {ui.actionPlanLabels.riskIfSkipped}:{' '}
                        </span>
                        <span className="text-red-100/90">
                          {expandedMod.actionPlan.riskIfSkipped}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Interactive Dedicated SubPage OR Inline Technical Scope/Deliverables */}
                  <div className="space-y-4">
                    {dedicatedContent ?? (
                      <div className="space-y-4">
                        <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 space-y-2">
                          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
                            {ui.actionPlanLabels.scopeLabel}
                          </h4>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {expandedMod.technicalScope}
                          </p>
                        </section>

                        <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 space-y-3">
                          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#10B981]">
                            {ui.actionPlanLabels.deliverablesLabel}
                          </h4>
                          <ul className="space-y-2">
                            {expandedMod.deliverables.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                              >
                                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                          {expandedMod.routeKind === 'existing' &&
                            expandedMod.targetSectorId &&
                            inlineToolTarget !== expandedMod.targetSectorId && (
                              <div className="pt-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenTool(expandedMod.targetSectorId!)}
                                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 border border-[#06B6D4] text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
                                >
                                  <span>{w10('launchExternalToolBtn')}</span>
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                        </section>
                        <Suspense fallback={<SubPageLoadingFallback />}>
                          <ModuleFieldBriefPanel moduleId={activeInlineRawMod.id} />
                        </Suspense>
                      </div>
                    )}

                    {/* Embedded Operational Tool Panel (stays INSIDE the same wizard module) */}
                    {inlineToolTarget && (
                      <section
                        id="cyber-inline-tool-panel"
                        className="scroll-mt-4 rounded-xl border-2 border-[#06B6D4]/75 bg-[#06090E] overflow-hidden"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0B111A] border-b border-slate-800">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono min-w-0">
                            <span className="px-2 py-0.5 rounded bg-[#06B6D4]/20 border border-[#06B6D4]/60 text-[#06B6D4] font-bold uppercase tracking-wide">
                              {w10('inlineToolBadge')}
                            </span>
                            <span className="text-white font-bold truncate">
                              {INLINE_TOOL_LABELS[inlineToolTarget]}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCloseInlineTool}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono font-semibold text-slate-200 hover:text-white cursor-pointer transition-colors whitespace-nowrap shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>{w10('closeInlineToolBtn')}</span>
                          </button>
                        </div>

                        <div className="p-3 sm:p-5">
                          <Suspense
                            fallback={
                              <div className="py-12 flex items-center justify-center gap-2 text-xs font-mono text-cyan-300">
                                <span className="h-4 w-4 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
                                <span>Loading...</span>
                              </div>
                            }
                          >
                          {inlineToolTarget === 'pqc_cbom' ? (
                            <CbomScanner onBack={handleCloseInlineTool} />
                          ) : inlineToolTarget === 'pqc_locker' ? (
                            <QuantumLocker onBack={handleCloseInlineTool} />
                          ) : inlineToolTarget === 'pqc_keygen' ? (
                            <QuantumKeyGen onBack={handleCloseInlineTool} />
                          ) : inlineToolTarget === 'pqc_chat' ? (
                            <div className="max-h-[78vh] overflow-y-auto">
                              <QuantumChat onBack={handleCloseInlineTool} />
                            </div>
                          ) : inlineToolTarget === 'send_to_ibm' ? (
                            <div className="max-h-[78vh] overflow-y-auto">
                              <IBMQuantumInterface onBack={handleCloseInlineTool} />
                            </div>
                          ) : inlineToolTarget === 'send_to_dama' ? (
                            <div className="max-h-[78vh] overflow-y-auto">
                              <SendToDamaInterface onBack={handleCloseInlineTool} />
                            </div>
                          ) : inlineToolTarget === 'agent_ai' ? (
                            <div className="max-h-[78vh] overflow-y-auto">
                              <TestPage
                                currentUser={currentUser}
                                onBack={handleCloseInlineTool}
                                onOpenIbm={() => handleOpenTool('send_to_ibm')}
                                setSharedQasm={setSharedQasm}
                              />
                            </div>
                          ) : null}
                          </Suspense>
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Bottom Inline Step Navigation */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <div>
                      {activeInlineIndex > 0 ? (
                        <button
                          type="button"
                          onClick={handlePrevWizardModule}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B111A] hover:bg-slate-800 border border-slate-700 text-xs font-mono font-semibold text-slate-200 cursor-pointer transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>{w10('prevModuleBtn')}</span>
                        </button>
                      ) : crossLinkModuleId !== null ? (
                        <button
                          type="button"
                          onClick={() => {
                            setCrossLinkModuleId(null);
                            scrollToInlineWizardModule();
                          }}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B111A] hover:bg-slate-800 border border-slate-700 text-xs font-mono font-semibold text-slate-200 cursor-pointer transition-colors"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>{w10('backBtn')}</span>
                        </button>
                      ) : null}
                    </div>

                    {nextModPreview && (
                      <p className="text-[11px] font-mono text-slate-400 truncate max-w-md hidden lg:block">
                        {w10('nextModulePreview')}:{' '}
                        <span className="text-slate-200 font-semibold">
                          {nextModPreview.code} — {nextModPreview.title}
                        </span>
                      </p>
                    )}

                    <button
                      id="cyber-wizard-complete-next-btn"
                      type="button"
                      onClick={handleCompleteAndNext}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {crossLinkModuleId !== null
                          ? w10('backBtn')
                          : isLastInQueue
                          ? w10('completePathBtn')
                          : w10('completeAndNextBtn')}
                      </span>
                      {!isLastInQueue && crossLinkModuleId === null && (
                        <ChevronRight className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                  </div>
                </section>
              );
            })()}



            {/* Empty state when filters return zero modules */}
            {filteredModules.length === 0 && (
              <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-10 text-center space-y-3">
                <p className="text-base font-display font-semibold text-white">{ui.emptyTitle}</p>
                <p className="text-sm text-slate-400 max-w-md mx-auto">{ui.emptyDesc}</p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-4 py-2 rounded-lg bg-[#06B6D4] text-[#06090E] text-xs font-mono font-bold cursor-pointer"
                >
                  {ui.emptyBtn} ({CYBER_HUB_MODULES.length})
                </button>
              </div>
            )}
              </>
              )}
            </div>
            )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

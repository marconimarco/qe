import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Compass,
  ExternalLink,
  FileDown,
  Info,
  ListOrdered,
  Radar,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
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
import { exportCyberHubAuditPdf } from '../lib/cyberHubPdfReport';
import { useTranslation } from '../lib/TranslationContext';
import {
  CYBER_HUB_LAST_UPDATED_ISO,
  StoredCbomScanSummary,
  formatCyberHubUpdatedDate,
  getCyberHubUi,
  getLocalizedStatus,
  getLocalizedUrgency,
  getLocalizedUrgencyShort,
  localizeCyberModule,
  readStoredCbomSummary,
} from '../lib/cyberHubTranslations';
import CyberModuleSubPageShell from './cyberHub/CyberModuleSubPageShell';
import {
  BitcoinExposedKeysSubPage,
  CodeSigningSubPage,
  CryptoAgilitySubPage,
  DausosVpnSubPage,
  HndlRiskAnalyzerSubPage,
  HttpsMagnoliaChrome164SubPage,
  LegacyPaymentsSubPage,
  ModularQuantumProcessorsSubPage,
  QkdNetworkSubPage,
} from './cyberHub/QuantumCryptoSubPages';
import {
  AiActGovernanceSubPage,
  CyberInsuranceSubPage,
  DoraNis2TlptSubPage,
  EuQuantumActProposalSubPage,
  ItalianTrustServicesEidasSubPage,
  LegalDataLiabilitySubPage,
  RegulatoryReportingSubPage,
} from './cyberHub/GrcLegalSubPages';
import {
  AcademyRecruitingSubPage,
  AiDeepfakeDefenseSubPage,
  ApiOpenBankingSubPage,
  DigitalEuroSubPage,
  EudiWalletSandboxSubPage,
  ManagedPqcServiceSubPage,
  MobileSecuritySubPage,
  PasskeyRoiSubPage,
  RedTeamQuantumAiSubPage,
} from './cyberHub/SocIdentityManagedSubPages';
import {
  BanksNsaAdvisorySubPage,
  CyberSolidarityActSubPage,
  DompePharmaCaseStudySubPage,
} from './cyberHub/Dec2026HubSubPages';
import { BcgPqcCostSubPage } from './cyberHub/BcgPqcCostSubPage';
import { OperationalChecklistSubPage } from './cyberHub/OperationalChecklistSubPage';
import { D26B } from './cyberHub/subpageStringsDec2026b';
import { CONSULTING_PATH_I18N, EXPECTED_DATE_I18N } from './cyberHub/subpageStringsMeta';
import { HUB_WIZARD_I18N } from './cyberHub/hubWizardStrings';
import { pick10 } from '../lib/cyberHubSubpageI18n';

interface Props {
  onBack: () => void;
  onNavigateToTool: (target: CyberInternalTarget) => void;
}

type UrgencyFilter = 'all' | CyberUrgency;
type StatusFilter = 'all' | 'active' | 'inactive';
type WizardMode = 'urgency' | 'steps' | 'regulation';
type GuidedStepChoice = 'all' | 1 | 2 | 3;

const GUIDED_STEP_MODULE_IDS: Record<1 | 2 | 3, number[]> = {
  1: [1, 44, 45, 49, 46], // CBOM Scanner, SBOM, Cloud, BCG Budget, NSA Banks
  2: [2, 32, 33, 34, 12, 14, 15, 48], // HNDL, HTTPS/Chrome 164, VPN, Bitcoin, DORA/NIS2, AI Act, Reporting, CSA
  3: [3, 4, 5, 6, 7, 8, 9, 10], // PQC Migration, PKI/Locker, DSPM, Crypto-Agility, Legacy, Code Signing, QKD, QRNG
};

export default function CyberQuantumHub({ onBack, onNavigateToTool }: Props) {
  const { language } = useTranslation();
  const ui = getCyberHubUi(language);
  const w10 = (key: keyof typeof HUB_WIZARD_I18N) => pick10(HUB_WIZARD_I18N[key], language);
  const updatedAtLine = `${ui.updatedAtPrefix} ${formatCyberHubUpdatedDate(
    language,
    CYBER_HUB_LAST_UPDATED_ISO
  )}`;

  const [wizardMode, setWizardMode] = useState<WizardMode | null>(null);
  const [wizardReady, setWizardReady] = useState(false);
  const [guidedStepChoice, setGuidedStepChoice] = useState<GuidedStepChoice>('all');
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);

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
  const [expandedPlanIds, setExpandedPlanIds] = useState<Record<number, boolean>>({});
  const [expandedWizardModuleId, setExpandedWizardModuleId] = useState<number | null>(null);
  const [crossLinkModuleId, setCrossLinkModuleId] = useState<number | null>(null);
  const [isInlineCollapsed, setIsInlineCollapsed] = useState(false);
  const [completedWizardModuleIds, setCompletedWizardModuleIds] = useState<Record<number, boolean>>({});
  const [wizardPathCompleted, setWizardPathCompleted] = useState(false);

  useEffect(() => {
    setCbomSummary(readStoredCbomSummary());
  }, []);

  const toggleActionPlan = (id: number) => {
    setExpandedPlanIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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

  const urgencyCounts = useMemo(() => {
    return {
      all: tabModules.length,
      urgent: tabModules.filter((m) => m.urgency === 'Urgente Adesso').length,
      medium: tabModules.filter((m) => m.urgency === 'Prossimi 2–4 Anni').length,
      long: tabModules.filter((m) => m.urgency === 'Medio-Lungo Termine').length,
    };
  }, [tabModules]);

  const topNextActions = useMemo(() => {
    const rank = (u: CyberUrgency) => (u === 'Urgente Adesso' ? 0 : u === 'Prossimi 2–4 Anni' ? 1 : 2);
    return [...CYBER_HUB_MODULES]
      .sort((a, b) => {
        const d = rank(a.urgency) - rank(b.urgency);
        if (d !== 0) return d;
        const ai = a.status !== 'ATTIVO' ? 0 : 1;
        const bi = b.status !== 'ATTIVO' ? 0 : 1;
        if (ai !== bi) return ai - bi;
        return a.id - b.id;
      })
      .slice(0, 5)
      .map((m) => localizeCyberModule(m, language));
  }, [language]);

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

  const filteredModules = useMemo(() => {
    const urgencyRank = (u: CyberUrgency) =>
      u === 'Urgente Adesso' ? 0 : u === 'Prossimi 2–4 Anni' ? 1 : 2;

    let base = tabModules.filter((mod) =>
      matchesNonTabFilters(mod, urgencyFilter, statusFilter, regulationFilter, searchQuery)
    );

    if (wizardMode === 'steps' && wizardReady) {
      const orderedStepIds =
        guidedStepChoice === 'all'
          ? [
              ...GUIDED_STEP_MODULE_IDS[1],
              ...GUIDED_STEP_MODULE_IDS[2],
              ...GUIDED_STEP_MODULE_IDS[3],
            ]
          : GUIDED_STEP_MODULE_IDS[guidedStepChoice];
      const rankMap = new Map<number, number>(orderedStepIds.map((id, idx) => [id, idx]));
      base = base
        .filter((m) => rankMap.has(m.id))
        .sort((a, b) => (rankMap.get(a.id) ?? 999) - (rankMap.get(b.id) ?? 999));
      return base;
    }

    if (wizardMode === 'urgency' || wizardMode === 'regulation') {
      return [...base].sort((a, b) => {
        const urDiff = urgencyRank(a.urgency) - urgencyRank(b.urgency);
        if (urDiff !== 0) return urDiff;
        const aAct = a.status === 'ATTIVO' ? 0 : 1;
        const bAct = b.status === 'ATTIVO' ? 0 : 1;
        if (aAct !== bAct) return aAct - bAct;
        return a.id - b.id;
      });
    }

    return base;
  }, [
    tabModules,
    urgencyFilter,
    statusFilter,
    regulationFilter,
    searchQuery,
    language,
    wizardMode,
    wizardReady,
    guidedStepChoice,
  ]);

  const regulationCounts = useMemo(() => {
    const map: Record<string, number> = {
      'Tutte le normative': CYBER_HUB_MODULES.length,
    };
    for (const reg of CYBER_REGULATION_OPTIONS) {
      if (reg === 'Tutte le normative') continue;
      map[reg] = CYBER_HUB_MODULES.filter((m) => m.regulations.includes(reg)).length;
    }
    return map;
  }, []);

  const allUrgencyCounts = useMemo(() => {
    return {
      all: CYBER_HUB_MODULES.length,
      urgent: CYBER_HUB_MODULES.filter((m) => m.urgency === 'Urgente Adesso').length,
      medium: CYBER_HUB_MODULES.filter((m) => m.urgency === 'Prossimi 2–4 Anni').length,
      long: CYBER_HUB_MODULES.filter((m) => m.urgency === 'Medio-Lungo Termine').length,
    };
  }, []);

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
  };

  const handleOpenLinkedModule = (id: number) => {
    if (wizardReady) {
      const inCurrentList = filteredModules.some((m) => m.id === id);
      if (inCurrentList) {
        setCrossLinkModuleId(null);
        setExpandedWizardModuleId(id);
      } else {
        setCrossLinkModuleId(id);
      }
      setIsInlineCollapsed(false);
      setWizardPathCompleted(false);
      scrollToInlineWizardModule();
      return;
    }
    setActiveSubPageId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (mod: CyberHubModule) => {
    if (wizardReady) {
      setCrossLinkModuleId(null);
      setExpandedWizardModuleId(mod.id);
      setIsInlineCollapsed(false);
      setWizardPathCompleted(false);
      scrollToInlineWizardModule();
      return;
    }
    if (mod.routeKind === 'existing' && mod.targetSectorId) {
      onNavigateToTool(mod.targetSectorId);
      return;
    }
    setActiveSubPageId(mod.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportPdf = () => {
    const exportList = wizardReady ? filteredModules : CYBER_HUB_MODULES;
    const tabLabel = ui.tabs[activeTab] ?? ui.tabs.panoramica;
    const urgencyLabel =
      urgencyFilter === 'all' ? ui.urgencyAll : getLocalizedUrgency(urgencyFilter, ui);
    const regLabel =
      regulationFilter === 'Tutte le normative' ? ui.allRegulationsLabel : regulationFilter;
    const pathLabel =
      wizardReady && wizardMode === 'steps'
        ? `Step ${guidedStepChoice === 'all' ? '1-2-3' : guidedStepChoice}`
        : `${tabLabel} · ${urgencyLabel} · ${regLabel}`;
    const fileName = exportCyberHubAuditPdf({
      modules: exportList,
      totalModules: CYBER_HUB_MODULES.length,
      activeFilterLabel: pathLabel,
      language,
      cbomSummary,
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

  const resetAllFilters = () => {
    setActiveTab('panoramica');
    setUrgencyFilter('all');
    setStatusFilter('all');
    setRegulationFilter('Tutte le normative');
    setSearchQuery('');
    if (wizardMode === 'steps') {
      setGuidedStepChoice('all');
    }
    resetInlineSelectionForNewFilter();
  };

  const resetWizard = () => {
    setWizardMode(null);
    setWizardReady(false);
    setGuidedStepChoice('all');
    setShowAdvancedControls(false);
    setActiveTab('panoramica');
    setUrgencyFilter('all');
    setStatusFilter('all');
    setRegulationFilter('Tutte le normative');
    setSearchQuery('');
    setExpandedWizardModuleId(null);
    setCrossLinkModuleId(null);
    setIsInlineCollapsed(false);
    setCompletedWizardModuleIds({});
    setWizardPathCompleted(false);
  };

  const activeInlineModuleId = useMemo(() => {
    if (!wizardReady || isInlineCollapsed) return null;
    if (crossLinkModuleId !== null) return crossLinkModuleId;
    if (
      expandedWizardModuleId !== null &&
      filteredModules.some((m) => m.id === expandedWizardModuleId)
    ) {
      return expandedWizardModuleId;
    }
    return filteredModules[0]?.id ?? null;
  }, [wizardReady, isInlineCollapsed, crossLinkModuleId, expandedWizardModuleId, filteredModules]);

  const activeInlineRawMod = useMemo(() => {
    if (activeInlineModuleId === null) return null;
    return CYBER_HUB_MODULES.find((m) => m.id === activeInlineModuleId) ?? null;
  }, [activeInlineModuleId]);

  const activeInlineIndex = useMemo(() => {
    if (activeInlineModuleId === null) return -1;
    return filteredModules.findIndex((m) => m.id === activeInlineModuleId);
  }, [filteredModules, activeInlineModuleId]);

  const completedInPathCount = useMemo(() => {
    return filteredModules.filter((m) => !!completedWizardModuleIds[m.id]).length;
  }, [filteredModules, completedWizardModuleIds]);

  const handlePrevWizardModule = () => {
    if (activeInlineIndex > 0) {
      const prevMod = filteredModules[activeInlineIndex - 1];
      setCrossLinkModuleId(null);
      setExpandedWizardModuleId(prevMod.id);
      setIsInlineCollapsed(false);
      setWizardPathCompleted(false);
      scrollToInlineWizardModule();
    }
  };

  const handleCompleteAndNext = () => {
    if (activeInlineModuleId === null) return;
    setCompletedWizardModuleIds((prev) => ({ ...prev, [activeInlineModuleId]: true }));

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
    setIsInlineCollapsed(false);
    setWizardPathCompleted(false);
    scrollToInlineWizardModule();
  };

  const renderDedicatedSubPage = (mod: CyberHubModule) => {
    switch (mod.id) {
      case 2:
        return <HndlRiskAnalyzerSubPage onNavigateToTool={onNavigateToTool} />;
      case 6:
        return <CryptoAgilitySubPage onNavigateToTool={onNavigateToTool} />;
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
        return <HttpsMagnoliaChrome164SubPage onNavigateToTool={onNavigateToTool} />;
      case 33:
        return <DausosVpnSubPage />;
      case 34:
        return <BitcoinExposedKeysSubPage onNavigateToTool={onNavigateToTool} />;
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
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleOpenLinkedModule(48)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
              >
                <span>{pick10(D26B.soc_openCsa, language)}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : mod.id === 44 ? (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigateToTool('pqc_cbom')}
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
        return <BanksNsaAdvisorySubPage onNavigateToTool={onNavigateToTool} />;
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
            onNavigateToTool={onNavigateToTool}
            onOpenModuleById={(id) => handleOpenLinkedModule(id)}
          />
        );
      default:
        return null;
    }
  };

  if (activeSubPageId !== null) {
    const activeModule = CYBER_HUB_MODULES.find((m) => m.id === activeSubPageId);
    if (activeModule) {
      return (
        <CyberModuleSubPageShell
          module={activeModule}
          onBackToHub={() => setActiveSubPageId(null)}
        >
          {renderDedicatedSubPage(activeModule)}
        </CyberModuleSubPageShell>
      );
    }
  }

  return (
    <div
      id="cyber-quantum-hub-page"
      className="w-full min-h-screen bg-[#06090E] text-slate-200 px-2 sm:px-4 pb-20"
    >
      <div className="w-full max-w-[1480px] mx-auto py-5 sm:py-7 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b border-slate-800/90">
          <button
            id="cyber-hub-back-btn"
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700/80 text-xs font-mono font-medium text-slate-200 hover:text-[#06B6D4] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{ui.backToEngine}</span>
          </button>

          <button
            id="cyber-hub-export-pdf-btn"
            type="button"
            onClick={handleExportPdf}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>{ui.exportPdfBtn}</span>
          </button>
        </div>

        {/* PDF Confirmation Banner */}
        {pdfConfirmToast && (
          <div
            id="cyber-hub-pdf-toast"
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0E1621] border border-[#10B981]/60 text-xs font-mono text-[#00E676]"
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
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#0E1621] border border-[#F59E0B]/50 flex items-center justify-center shrink-0">
                <Radar className="w-5 h-5 text-[#F59E0B]" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white uppercase">
                CYBER IN <span className="text-[#F59E0B]">QUANTUM HUB</span>
              </h1>
            </div>
            <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
              {ui.headerSubtitle}
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap">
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
          className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/55 p-4 sm:p-5 space-y-2"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div className="flex items-center gap-2 text-[#FBBF24]">
              <Info className="w-4 h-4 shrink-0" />
              <h2 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider">
                {ui.guideBoxTitle}
              </h2>
            </div>
            <span className="text-[11px] font-mono text-amber-200/90 tabular-nums">
              {updatedAtLine}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-amber-50/90 leading-relaxed">
            {ui.guideBoxBody}
          </p>
        </section>

        {/* Always-Visible KPI Block (directly below the yellow Guida informativa box) */}
        <section id="cyber-hub-always-kpi" className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                id="cyber-hub-kpi-source-badge"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-mono font-bold uppercase tracking-wide ${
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
              <span className="text-[11px] font-mono text-slate-400">
                {ui.kpiDisclaimer}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="flex items-start justify-between gap-1.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {ui.kpiTitleCbom}
                </p>
                {!cbomSummary && (
                  <span className="text-[9px] font-mono font-bold uppercase text-[#FBBF24] shrink-0">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-2xl font-mono font-bold text-[#06B6D4] tabular-nums">
                {cbomSummary ? `${cbomSummary.pqcReadinessPercent}%` : ui.kpiLabels.cbomDemoValue}
              </p>
              <p className="text-xs text-slate-400">
                {cbomSummary
                  ? `${cbomSummary.totalAssets} · ${ui.kpiLabels.cbomRealDesc}`
                  : ui.kpiLabels.cbomDemoDesc}
              </p>
            </div>

            <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="flex items-start justify-between gap-1.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {ui.kpiTitleDora}
                </p>
                <span className="text-[9px] font-mono font-bold uppercase text-[#FBBF24] shrink-0">
                  DEMO
                </span>
              </div>
              <p className="text-2xl font-mono font-bold text-[#00E676] tabular-nums">
                {ui.kpiLabels.doraDemoValue}
              </p>
              <p className="text-xs text-slate-400">{ui.kpiLabels.doraDemoDesc}</p>
            </div>

            <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-1">
              <div className="flex items-start justify-between gap-1.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {ui.kpiTitleHndl}
                </p>
                {!cbomSummary && (
                  <span className="text-[9px] font-mono font-bold uppercase text-[#FBBF24] shrink-0">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-2xl font-mono font-bold text-[#F59E0B] tabular-nums">
                {cbomSummary
                  ? `${cbomSummary.hndlExposedCount}`
                  : ui.kpiLabels.hndlDemoValue}
              </p>
              <p className="text-xs text-slate-400">
                {cbomSummary ? ui.kpiLabels.hndlRealDesc : ui.kpiLabels.hndlDemoDesc}
              </p>
            </div>

            <div className="bg-[#0E1621] border border-[#8B5CF6]/40 rounded-xl p-4 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                {ui.kpiTitleAiQpu}
              </p>
              <p className="text-2xl font-mono font-bold text-[#10B981]">
                {ui.kpiLabels.aiQpuValue}
              </p>
              <p className="text-xs text-slate-300">
                {ui.kpiLabels.aiQpuDemoDesc}
              </p>
            </div>
          </div>
        </section>

        {/* Guided Entry Wizard */}
        {!wizardReady ? (
          <section
            id="cyber-hub-entry-wizard"
            className="bg-[#0B111A] border border-slate-700/90 rounded-2xl p-5 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
                  {wizardMode === null ? w10('step1Badge') : w10('step2Badge')}
                </span>
                <h2 className="text-lg sm:text-2xl font-display font-bold text-white">
                  {wizardMode === null
                    ? w10('title')
                    : wizardMode === 'urgency'
                    ? w10('step2UrgencyT')
                    : wizardMode === 'steps'
                    ? w10('step2StepsT')
                    : w10('step2RegT')}
                </h2>
                {wizardMode === null && (
                  <p className="text-sm text-slate-400 max-w-2xl">{w10('subtitle')}</p>
                )}
              </div>

              {wizardMode !== null && (
                <button
                  type="button"
                  onClick={() => setWizardMode(null)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{w10('backBtn')}</span>
                </button>
              )}
            </div>

            {wizardMode === null && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  id="cyber-wizard-choice-urgency"
                  type="button"
                  onClick={() => setWizardMode('urgency')}
                  className="group text-left bg-[#0E1621] hover:bg-[#131E2E] border border-slate-700 hover:border-[#F59E0B] rounded-xl p-5 sm:p-6 space-y-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center text-[#F59E0B]">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-display font-bold text-white group-hover:text-[#FBBF24] transition-colors">
                    {w10('choiceUrgencyT')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {w10('choiceUrgencyD')}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#F59E0B]">
                    <span>{allUrgencyCounts.urgent} / {allUrgencyCounts.medium} / {allUrgencyCounts.long}</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </button>

                <button
                  id="cyber-wizard-choice-steps"
                  type="button"
                  onClick={() => setWizardMode('steps')}
                  className="group text-left bg-[#0E1621] hover:bg-[#131E2E] border border-slate-700 hover:border-[#06B6D4] rounded-xl p-5 sm:p-6 space-y-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#06B6D4]/15 border border-[#06B6D4]/40 flex items-center justify-center text-[#06B6D4]">
                    <ListOrdered className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-display font-bold text-white group-hover:text-[#06B6D4] transition-colors">
                    {w10('choiceStepsT')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {w10('choiceStepsD')}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#06B6D4]">
                    <span>STEP 1 → 2 → 3</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </button>

                <button
                  id="cyber-wizard-choice-regulation"
                  type="button"
                  onClick={() => setWizardMode('regulation')}
                  className="group text-left bg-[#0E1621] hover:bg-[#131E2E] border border-slate-700 hover:border-[#10B981] rounded-xl p-5 sm:p-6 space-y-3 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center text-[#00E676]">
                    <Scale className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-display font-bold text-white group-hover:text-[#00E676] transition-colors">
                    {w10('choiceRegT')}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {w10('choiceRegD')}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#00E676]">
                    <span>5+ · {CYBER_HUB_MODULES.length} {w10('modulesCountWord')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </button>
              </div>
            )}

            {wizardMode === 'urgency' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    id: 'Urgente Adesso' as CyberUrgency,
                    label: ui.urgencyNow,
                    count: allUrgencyCounts.urgent,
                    dot: 'bg-red-500',
                    border: 'hover:border-[#F59E0B]',
                    text: 'text-[#F59E0B]',
                  },
                  {
                    id: 'Prossimi 2–4 Anni' as CyberUrgency,
                    label: ui.urgencyMid,
                    count: allUrgencyCounts.medium,
                    dot: 'bg-yellow-400',
                    border: 'hover:border-yellow-400',
                    text: 'text-yellow-300',
                  },
                  {
                    id: 'Medio-Lungo Termine' as CyberUrgency,
                    label: ui.urgencyLong,
                    count: allUrgencyCounts.long,
                    dot: 'bg-[#06B6D4]',
                    border: 'hover:border-[#06B6D4]',
                    text: 'text-[#06B6D4]',
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setActiveTab('panoramica');
                      setRegulationFilter('Tutte le normative');
                      setUrgencyFilter(opt.id);
                      resetInlineSelectionForNewFilter();
                      setWizardReady(true);
                    }}
                    className={`text-left bg-[#0E1621] hover:bg-[#131E2E] border border-slate-700 ${opt.border} rounded-xl p-5 space-y-2.5 transition-colors cursor-pointer`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-mono font-bold text-white">
                        <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                        {opt.label}
                      </span>
                      <span className={`text-xs font-mono font-bold tabular-nums ${opt.text}`}>
                        {opt.count} {w10('modulesCountWord')}
                      </span>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('panoramica');
                    setRegulationFilter('Tutte le normative');
                    setUrgencyFilter('all');
                    resetInlineSelectionForNewFilter();
                    setWizardReady(true);
                  }}
                  className="md:col-span-3 text-center py-2.5 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer transition-colors"
                >
                  {w10('showAllUrgenciesBtn')} ({CYBER_HUB_MODULES.length})
                </button>
              </div>
            )}

            {wizardMode === 'steps' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(
                  [
                    {
                      step: 1 as const,
                      title: w10('step1Title'),
                      hint: w10('step1Hint'),
                      border: 'hover:border-[#06B6D4]',
                      accent: 'text-[#06B6D4]',
                      count: GUIDED_STEP_MODULE_IDS[1].length,
                    },
                    {
                      step: 2 as const,
                      title: w10('step2Title'),
                      hint: w10('step2Hint'),
                      border: 'hover:border-[#F59E0B]',
                      accent: 'text-[#F59E0B]',
                      count: GUIDED_STEP_MODULE_IDS[2].length,
                    },
                    {
                      step: 3 as const,
                      title: w10('step3Title'),
                      hint: w10('step3Hint'),
                      border: 'hover:border-[#10B981]',
                      accent: 'text-[#00E676]',
                      count: GUIDED_STEP_MODULE_IDS[3].length,
                    },
                  ]
                ).map((item) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      setActiveTab('panoramica');
                      setUrgencyFilter('all');
                      setRegulationFilter('Tutte le normative');
                      setGuidedStepChoice(item.step);
                      resetInlineSelectionForNewFilter();
                      setWizardReady(true);
                    }}
                    className={`text-left bg-[#0E1621] hover:bg-[#131E2E] border border-slate-700 ${item.border} rounded-xl p-5 space-y-2.5 transition-colors cursor-pointer`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
                      <span className={item.accent}>STEP {item.step}</span>
                      <span className="text-slate-400 tabular-nums">
                        {item.count} {w10('modulesCountWord')}
                      </span>
                    </div>
                    <h3 className="text-base font-display font-bold text-white">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.hint}</p>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('panoramica');
                    setUrgencyFilter('all');
                    setRegulationFilter('Tutte le normative');
                    setGuidedStepChoice('all');
                    resetInlineSelectionForNewFilter();
                    setWizardReady(true);
                  }}
                  className="md:col-span-3 text-center py-2.5 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer transition-colors"
                >
                  {w10('showAllStepsModules')}
                </button>
              </div>
            )}

            {wizardMode === 'regulation' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {CYBER_REGULATION_OPTIONS.map((reg) => {
                  const label = reg === 'Tutte le normative' ? ui.allRegulationsLabel : reg;
                  const count = regulationCounts[reg] ?? 0;
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => {
                        setActiveTab('panoramica');
                        setUrgencyFilter('all');
                        setRegulationFilter(reg as 'Tutte le normative' | CyberRegulation);
                        resetInlineSelectionForNewFilter();
                        setWizardReady(true);
                      }}
                      className="flex items-center justify-between gap-3 bg-[#0E1621] hover:bg-[#131E2E] border border-slate-700 hover:border-[#10B981] rounded-xl p-4 text-left transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-mono font-bold text-white">{label}</span>
                      <span className="text-xs font-mono font-bold text-[#00E676] tabular-nums shrink-0">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <div
            id="cyber-hub-active-wizard"
            className="bg-[#0B111A] border border-slate-700/90 rounded-2xl p-4 sm:p-6 space-y-5"
          >
            {/* Compact Wizard Navigation Bar once a path is selected */}
            <section className="space-y-3 pb-4 border-b border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <Compass className="w-4 h-4 text-[#06B6D4] shrink-0" />
                  <span className="text-white font-bold">
                    {wizardMode === 'urgency'
                      ? w10('choiceUrgencyT')
                      : wizardMode === 'steps'
                      ? w10('choiceStepsT')
                      : w10('choiceRegT')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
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
                  <button
                    type="button"
                    onClick={resetWizard}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06B6D4]/15 hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[11px] font-mono font-bold text-[#06B6D4] hover:text-[#06090E] cursor-pointer transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{w10('changePathBtn')}</span>
                  </button>
                </div>
              </div>

              {/* Quick switchers matching chosen categorization */}
              {wizardMode === 'urgency' && (
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all' as UrgencyFilter, label: `${ui.urgencyAll} (${allUrgencyCounts.all})` },
                      { id: 'Urgente Adesso' as UrgencyFilter, label: `${ui.urgencyNow} (${allUrgencyCounts.urgent})` },
                      { id: 'Prossimi 2–4 Anni' as UrgencyFilter, label: `${ui.urgencyMid} (${allUrgencyCounts.medium})` },
                      { id: 'Medio-Lungo Termine' as UrgencyFilter, label: `${ui.urgencyLong} (${allUrgencyCounts.long})` },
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
              )}

              {wizardMode === 'steps' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 1 as GuidedStepChoice, label: `STEP 1: ${ui.step1Label}` },
                        { id: 2 as GuidedStepChoice, label: `STEP 2: ${ui.step2Label}` },
                        { id: 3 as GuidedStepChoice, label: `STEP 3: ${ui.step3Label}` },
                        { id: 'all' as GuidedStepChoice, label: w10('showAllStepsModules') },
                      ]
                    ).map((opt) => (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => {
                          setGuidedStepChoice(opt.id);
                          resetInlineSelectionForNewFilter();
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                          guidedStepChoice === opt.id
                            ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                            : 'bg-[#0E1621] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {guidedStepChoice !== 'all' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#0E1621] border border-slate-700/80 px-4 py-3">
                      <div className="space-y-0.5">
                        <p className="text-xs font-mono font-bold text-white">
                          STEP {guidedStepChoice}:{' '}
                          {guidedStepChoice === 1
                            ? w10('step1Title')
                            : guidedStepChoice === 2
                            ? w10('step2Title')
                            : w10('step3Title')}
                        </p>
                        <p className="text-xs text-slate-400">
                          {guidedStepChoice === 1
                            ? w10('step1Hint')
                            : guidedStepChoice === 2
                            ? w10('step2Hint')
                            : w10('step3Hint')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (guidedStepChoice === 1) onNavigateToTool('pqc_cbom');
                          else if (guidedStepChoice === 2) handleOpenLinkedModule(2);
                          else onNavigateToTool('pqc_locker');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{w10('openStepToolBtn')}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {wizardMode === 'regulation' && (
                <div className="flex flex-wrap items-center gap-2">
                  {CYBER_REGULATION_OPTIONS.map((reg) => {
                    const label = reg === 'Tutte le normative' ? ui.allRegulationsLabel : reg;
                    const count = regulationCounts[reg] ?? 0;
                    return (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => {
                          setRegulationFilter(reg as 'Tutte le normative' | CyberRegulation);
                          resetInlineSelectionForNewFilter();
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                          regulationFilter === reg
                            ? 'bg-[#10B981]/20 border-[#10B981] text-[#00E676]'
                            : 'bg-[#0E1621] border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {label} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Progress Bar & Clickable Sequence Strip inside the Wizard */}
            {filteredModules.length > 0 && (
              <section className="space-y-3 rounded-xl bg-[#0E1621] border border-slate-800 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex flex-wrap items-center gap-3 text-slate-300 tabular-nums">
                    {activeInlineIndex >= 0 && (
                      <span className="font-bold text-[#06B6D4]">
                        {w10('moduleOfLabel')} {activeInlineIndex + 1} {w10('ofWord')}{' '}
                        {filteredModules.length}
                      </span>
                    )}
                    <span className="text-slate-400">
                      {w10('completedCountLabel')}:{' '}
                      <strong className="text-[#00E676]">
                        {completedInPathCount} / {filteredModules.length}
                      </strong>
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 uppercase tracking-wider">
                    {w10('queueHeading')}
                  </span>
                </div>

                <progress
                  value={completedInPathCount}
                  max={filteredModules.length}
                  aria-label={`${w10('completedCountLabel')} ${completedInPathCount}/${filteredModules.length}`}
                  className="w-full h-2 rounded-full overflow-hidden accent-[#10B981] bg-slate-800 [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-[#10B981] [&::-webkit-progress-value]:transition-all [&::-moz-progress-bar]:bg-[#10B981]"
                />

                <div className="flex flex-wrap items-center gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {filteredModules.map((rawMod, idx) => {
                    const isDone = !!completedWizardModuleIds[rawMod.id];
                    const isCurrent = activeInlineModuleId === rawMod.id && crossLinkModuleId === null;
                    return (
                      <button
                        key={rawMod.id}
                        type="button"
                        onClick={() => {
                          setCrossLinkModuleId(null);
                          setExpandedWizardModuleId(rawMod.id);
                          setIsInlineCollapsed(false);
                          setWizardPathCompleted(false);
                          scrollToInlineWizardModule();
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono border cursor-pointer transition-colors tabular-nums ${
                          isCurrent
                            ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-white font-bold'
                            : isDone
                            ? 'bg-[#10B981]/15 border-[#10B981]/60 text-[#00E676]'
                            : 'bg-[#0B111A] border-slate-700/80 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-3 h-3 shrink-0" />
                        ) : (
                          <span className="text-[10px] opacity-75">{idx + 1}.</span>
                        )}
                        <span>{rawMod.code}</span>
                      </button>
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
                  <button
                    type="button"
                    onClick={resetWizard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
                  >
                    <span>{w10('changePathBtn')}</span>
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

                    <button
                      type="button"
                      onClick={() => setIsInlineCollapsed(true)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B111A] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono text-slate-300 hover:text-white cursor-pointer whitespace-nowrap shrink-0 self-start"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>{w10('collapseInlineBtn')}</span>
                    </button>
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
                          {expandedMod.routeKind === 'existing' && expandedMod.targetSectorId && (
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={() => onNavigateToTool(expandedMod.targetSectorId!)}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/70 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>{w10('launchExternalToolBtn')}</span>
                              </button>
                            </div>
                          )}
                        </section>
                      </div>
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

            {/* Optional Advanced Search, Status & Tabs */}
            {showAdvancedControls && (
              <div className="space-y-4">
                <section
                  aria-label={ui.searchPlaceholder}
                  className="bg-[#0B111A] border border-slate-800 rounded-xl p-4 space-y-3.5"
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
                        className="w-full bg-[#06090E] border border-slate-700/80 focus:border-[#06B6D4] rounded-lg pl-10 pr-9 py-2.5 min-h-[44px] text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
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
                        className="w-full bg-[#06090E] border border-slate-700/80 focus:border-[#06B6D4] rounded-lg px-3.5 py-2.5 text-sm font-mono text-slate-200 outline-none cursor-pointer"
                      >
                        {CYBER_REGULATION_OPTIONS.map((reg) => (
                          <option key={reg} value={reg} className="bg-[#0B111A] text-white">
                            {reg === 'Tutte le normative' ? ui.allRegulationsLabel : reg}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1">
                        {ui.urgencyLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setUrgencyFilter('all')}
                        className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                          urgencyFilter === 'all'
                            ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                            : 'bg-[#0E1621] border-slate-700 text-slate-300'
                        }`}
                      >
                        {ui.urgencyAll} ({urgencyCounts.all})
                      </button>
                      <button
                        type="button"
                        onClick={() => setUrgencyFilter('Urgente Adesso')}
                        className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                          urgencyFilter === 'Urgente Adesso'
                            ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]'
                            : 'bg-[#0E1621] border-slate-700 text-slate-300'
                        }`}
                      >
                        {ui.urgencyNow} ({urgencyCounts.urgent})
                      </button>
                      <button
                        type="button"
                        onClick={() => setUrgencyFilter('Prossimi 2–4 Anni')}
                        className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                          urgencyFilter === 'Prossimi 2–4 Anni'
                            ? 'bg-yellow-500/20 border-yellow-400 text-yellow-300'
                            : 'bg-[#0E1621] border-slate-700 text-slate-300'
                        }`}
                      >
                        {ui.urgencyMid} ({urgencyCounts.medium})
                      </button>
                      <button
                        type="button"
                        onClick={() => setUrgencyFilter('Medio-Lungo Termine')}
                        className={`px-3 py-1 rounded-full text-xs font-mono border cursor-pointer ${
                          urgencyFilter === 'Medio-Lungo Termine'
                            ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                            : 'bg-[#0E1621] border-slate-700 text-slate-300'
                        }`}
                      >
                        {ui.urgencyLong} ({urgencyCounts.long})
                      </button>
                    </div>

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
                  aria-label="CYBER IN QUANTUM HUB"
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
                        className={`px-3.5 py-2.5 rounded-t-lg text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border-b-2 ${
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

            {/* Active Filter Summary + Active / Urgent Counts */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
                <span>
                  {ui.shownModulesPrefix} <strong className="text-white">{filteredModules.length}</strong>{' '}
                  {ui.shownModulesOf} {CYBER_HUB_MODULES.length}
                </span>
                <span className="text-slate-600" aria-hidden="true">|</span>
                <span>
                  {ui.summaryLabels.activeModules}:{' '}
                  <strong className="text-[#00E676]">{catalogCounts.active}</strong>
                </span>
                <span>
                  {ui.summaryLabels.urgentActive}:{' '}
                  <strong className="text-[#06B6D4]">{catalogCounts.urgentActive}</strong>
                </span>
                <span>
                  {ui.summaryLabels.urgentInactive}:{' '}
                  <strong className="text-[#FBBF24]">{catalogCounts.urgentInactive}</strong>
                </span>
              </div>
              {(activeTab !== 'panoramica' ||
                urgencyFilter !== 'all' ||
                statusFilter !== 'all' ||
                regulationFilter !== 'Tutte le normative' ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[#06B6D4] hover:underline cursor-pointer"
                >
                  {ui.resetFiltersBtn}
                </button>
              )}
            </div>

        {/* 3-Column Module Grid */}
        {filteredModules.length === 0 ? (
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
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModules.map((rawMod) => {
              const mod = localizeCyberModule(rawMod, language);
              const isActive = mod.status === 'ATTIVO';
              const isCineca =
                mod.node.includes('CINECA') ||
                mod.node.includes('DAMA') ||
                mod.description.includes('CINECA');

              const urgencyColor =
                mod.urgency === 'Urgente Adesso'
                  ? 'text-[#F59E0B]'
                  : mod.urgency === 'Prossimi 2–4 Anni'
                  ? 'text-yellow-300'
                  : 'text-[#06B6D4]';

              const statusColor = isActive ? 'text-[#00E676]' : 'text-[#64748B]';

              const isUrgentInactive = mod.urgency === 'Urgente Adesso' && !isActive;
              const isPlanOpen = !!expandedPlanIds[mod.id];
              const isCardExpanded = activeInlineModuleId === mod.id && crossLinkModuleId === null;
              const isCardDone = !!completedWizardModuleIds[mod.id];

              return (
                <article
                  key={mod.id}
                  data-testid={`cyber-module-card-${mod.id}`}
                  onClick={() => {
                    if (isCardExpanded) {
                      setIsInlineCollapsed(true);
                    } else {
                      handleOpenModule(mod);
                    }
                  }}
                  className={`bg-[#0E1621] rounded-xl p-5 flex flex-col justify-between gap-4 border transition-colors cursor-pointer ${
                    isCardExpanded
                      ? 'border-[#06B6D4] ring-1 ring-[#06B6D4]/60'
                      : isCardDone
                      ? 'border-[#10B981]/75 hover:border-[#00E676]'
                      : isActive
                      ? 'border-[#10B981]/45 hover:border-[#00E676]/80'
                      : isUrgentInactive
                      ? 'border-[#F59E0B]/55 hover:border-[#FBBF24]'
                      : 'border-[#334155]/80 hover:border-[#06B6D4]/60'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Metadata Row */}
                    <div className="flex items-start justify-between gap-2 text-[11px] font-mono">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                        <span className={`font-bold ${urgencyColor}`}>
                          {getLocalizedUrgencyShort(mod.urgency, ui)}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className={`font-bold ${statusColor}`}>
                          {getLocalizedStatus(mod.status, ui)}
                        </span>
                        {mod.regulations.length > 0 && (
                          <>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-400 truncate">
                              {mod.regulations.join(' / ')}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isCardDone && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#10B981]/20 border border-[#10B981]/50 text-[9px] font-mono font-bold text-[#00E676]">
                            <Check className="w-2.5 h-2.5" />
                            <span>{w10('doneBadge')}</span>
                          </span>
                        )}
                        <span className="text-slate-500 tabular-nums">{mod.code}</span>
                      </div>
                    </div>

                    {/* Uppercase Title */}
                    <h2 className="text-sm font-mono font-bold uppercase tracking-wide text-white leading-snug">
                      {mod.title}
                    </h2>

                    {/* Technical Description (max 2-3 lines) */}
                    <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed line-clamp-3">
                      {mod.description}
                    </p>

                    {/* Urgent-but-not-active disclosure */}
                    {isUrgentInactive && (
                      <div
                        className="flex items-start gap-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/45 px-2.5 py-2 text-[11px] text-amber-100 leading-snug"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#FBBF24]">
                            {ui.urgentInactiveBanner}
                          </p>
                          {mod.expectedDate && (
                            <p className="text-amber-100/85">
                              {ui.expectedDateLabel}:{' '}
                              {EXPECTED_DATE_I18N[mod.expectedDate]
                                ? pick10(EXPECTED_DATE_I18N[mod.expectedDate], language)
                                : mod.expectedDate}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Expandable 4+1 Field Action Plan */}
                    {isPlanOpen && (
                      <div
                        className="rounded-lg bg-[#0B111A] border border-slate-700/90 p-3 space-y-2 text-[11px] leading-relaxed"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <span className="font-mono uppercase tracking-wider text-[#10B981] font-bold">
                            {ui.actionPlanLabels.whatToDo}:{' '}
                          </span>
                          <span className="text-slate-200">{mod.actionPlan.whatToDo}</span>
                        </div>
                        <div>
                          <span className="font-mono uppercase tracking-wider text-[#F59E0B] font-bold">
                            {ui.actionPlanLabels.deadline}:{' '}
                          </span>
                          <span className="text-slate-200">{mod.actionPlan.deadline}</span>
                        </div>
                        <div>
                          <span className="font-mono uppercase tracking-wider text-[#06B6D4] font-bold">
                            {ui.actionPlanLabels.owner}:{' '}
                          </span>
                          <span className="text-slate-200">{mod.actionPlan.owner}</span>
                        </div>
                        <div>
                          <span className="font-mono uppercase tracking-wider text-[#8B5CF6] font-bold">
                            {ui.actionPlanLabels.evidence}:{' '}
                          </span>
                          <span className="text-slate-200">{mod.actionPlan.evidence}</span>
                        </div>
                        {mod.actionPlan.riskIfSkipped && (
                          <div className="pt-1 border-t border-slate-800">
                            <span className="font-mono uppercase tracking-wider text-red-400 font-bold">
                              {ui.actionPlanLabels.riskIfSkipped}:{' '}
                            </span>
                            <span className="text-red-100/90">
                              {mod.actionPlan.riskIfSkipped}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Linked Node + Plan Toggle + Action Button */}
                  <div className="pt-3 border-t border-slate-800/90 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">
                          {ui.linkedNodeLabel}
                        </span>
                        <span
                          className={`block text-[11px] font-mono truncate ${
                            isCineca ? 'text-[#8B5CF6] font-semibold' : 'text-slate-300'
                          }`}
                          title={mod.node}
                        >
                          {mod.node}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleActionPlan(mod.id);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700/80 bg-[#0B111A] hover:border-[#06B6D4] text-[10px] font-mono text-slate-300 hover:text-[#06B6D4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        aria-expanded={isPlanOpen}
                      >
                        <ClipboardList className="w-3 h-3 shrink-0" />
                        <span>
                          {isPlanOpen
                            ? ui.actionPlanLabels.closePlanBtn
                            : ui.actionPlanLabels.openPlanBtn}
                        </span>
                        {isPlanOpen ? (
                          <ChevronUp className="w-3 h-3 shrink-0" />
                        ) : (
                          <ChevronDown className="w-3 h-3 shrink-0" />
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isCardExpanded) {
                          setIsInlineCollapsed(true);
                        } else {
                          handleOpenModule(mod);
                        }
                      }}
                      className={`w-full px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isCardExpanded
                          ? 'bg-[#06B6D4] text-[#06090E] border border-[#06B6D4]'
                          : isCardDone
                          ? 'bg-[#10B981]/20 hover:bg-[#06B6D4] text-[#00E676] hover:text-[#06090E] border border-[#10B981]/60'
                          : isActive
                          ? 'bg-[#10B981]/15 hover:bg-[#06B6D4] text-[#00E676] hover:text-[#06090E] border border-[#10B981]/50 hover:border-[#06B6D4]'
                          : 'bg-slate-800/80 hover:bg-[#06B6D4]/20 text-slate-200 hover:text-[#06B6D4] border border-[#334155] hover:border-[#06B6D4]'
                      }`}
                    >
                      {isCardExpanded
                        ? w10('collapseInlineBtn')
                        : w10('expandInlineBtn')}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
          </div>
        )}
      </div>
    </div>
  );
}

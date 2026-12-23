import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  FileDown,
  Info,
  Radar,
  Search,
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
import { D26B } from './cyberHub/subpageStringsDec2026b';
import { EXPECTED_DATE_I18N } from './cyberHub/subpageStringsMeta';
import { pick10 } from '../lib/cyberHubSubpageI18n';

interface Props {
  onBack: () => void;
  onNavigateToTool: (target: CyberInternalTarget) => void;
}

type UrgencyFilter = 'all' | CyberUrgency;
type StatusFilter = 'all' | 'active' | 'inactive';

export default function CyberQuantumHub({ onBack, onNavigateToTool }: Props) {
  const { language } = useTranslation();
  const ui = getCyberHubUi(language);
  const updatedAtLine = `${ui.updatedAtPrefix} ${formatCyberHubUpdatedDate(
    language,
    CYBER_HUB_LAST_UPDATED_ISO
  )}`;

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
    return tabModules.filter((mod) =>
      matchesNonTabFilters(mod, urgencyFilter, statusFilter, regulationFilter, searchQuery)
    );
  }, [tabModules, urgencyFilter, statusFilter, regulationFilter, searchQuery, language]);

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

  const handleOpenModule = (mod: CyberHubModule) => {
    if (mod.routeKind === 'existing' && mod.targetSectorId) {
      onNavigateToTool(mod.targetSectorId);
      return;
    }
    setActiveSubPageId(mod.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportPdf = () => {
    const tabLabel = ui.tabs[activeTab] ?? ui.tabs.panoramica;
    const urgencyLabel =
      urgencyFilter === 'all' ? ui.urgencyAll : getLocalizedUrgency(urgencyFilter, ui);
    const regLabel =
      regulationFilter === 'Tutte le normative' ? ui.allRegulationsLabel : regulationFilter;
    const fileName = exportCyberHubAuditPdf({
      modules: filteredModules,
      totalModules: CYBER_HUB_MODULES.length,
      activeFilterLabel: `${tabLabel} · ${urgencyLabel} · ${regLabel}`,
      language,
      cbomSummary,
    });
    setPdfConfirmToast(
      ui.pdfToastMsg
        .replace('{file}', fileName)
        .replace('{count}', String(filteredModules.length))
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
        return (
          <div className="space-y-4">
            <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-2">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
                {ui.actionPlanLabels.scopeLabel}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{displayMod.technicalScope}</p>
            </section>

            <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#10B981]">
                {ui.actionPlanLabels.deliverablesLabel}
              </h3>
              <ul className="space-y-2">
                {displayMod.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {mod.id === 37 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSubPageId(48);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
                  >
                    <span>{pick10(D26B.soc_openCsa, language)}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              {mod.id === 44 && (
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
              )}
            </section>
          </div>
        );
      }
      case 46:
        return <BanksNsaAdvisorySubPage onNavigateToTool={onNavigateToTool} />;
      case 47:
        return <DompePharmaCaseStudySubPage />;
      case 48:
        return (
          <CyberSolidarityActSubPage
            onOpenModuleById={(id) => {
              setActiveSubPageId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        );
      case 49:
        return (
          <BcgPqcCostSubPage
            onNavigateToTool={onNavigateToTool}
            onOpenModuleById={(id) => {
              setActiveSubPageId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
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
      className="w-full min-h-screen bg-[#06090E] text-slate-200 pb-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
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

        {/* Control Bar: Instant Search + Urgency Pills + Regulation Dropdown */}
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
              <label htmlFor="cyber-hub-regulation-select" className="sr-only">
                {ui.allRegulationsLabel}
              </label>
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

          {/* Interactive Urgency & Status Filter Pills */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 pt-0.5">
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1 shrink-0">
                {ui.urgencyLabel}
              </span>

              <button
                type="button"
                onClick={() => setUrgencyFilter('all')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border ${
                  urgencyFilter === 'all'
                    ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                    : 'bg-[#0E1621] border-slate-700/80 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span>
                  {ui.urgencyAll} ({urgencyCounts.all})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setUrgencyFilter('Urgente Adesso')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border ${
                  urgencyFilter === 'Urgente Adesso'
                    ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]'
                    : 'bg-[#0E1621] border-slate-700/80 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" aria-hidden="true" />
                <span>
                  {ui.urgencyNow} ({urgencyCounts.urgent})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setUrgencyFilter('Prossimi 2–4 Anni')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border ${
                  urgencyFilter === 'Prossimi 2–4 Anni'
                    ? 'bg-yellow-500/20 border-yellow-400 text-yellow-300'
                    : 'bg-[#0E1621] border-slate-700/80 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" aria-hidden="true" />
                <span>
                  {ui.urgencyMid} ({urgencyCounts.medium})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setUrgencyFilter('Medio-Lungo Termine')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border ${
                  urgencyFilter === 'Medio-Lungo Termine'
                    ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                    : 'bg-[#0E1621] border-slate-700/80 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#06B6D4] shrink-0" aria-hidden="true" />
                <span>
                  {ui.urgencyLong} ({urgencyCounts.long})
                </span>
              </button>
            </div>

            {/* Compact Status Filter (Active vs Not yet active) */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5 shrink-0">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-0.5 shrink-0">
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
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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

        {/* 6 Horizontal Navigation Tabs */}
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

        {/* Overview-Only KPI Row & Quantum Guided Stepper */}
        {activeTab === 'panoramica' && (
          <div className="space-y-4">
            {/* Transparency Header for Indicators */}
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

            {/* 4 KPI Cards */}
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

            {/* Interactive Quantum Guided Stepper */}
            <div className="bg-[#0B111A] border border-slate-800 rounded-xl p-3.5">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateToTool('pqc_cbom')}
                  className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0E1621] hover:border-[#06B6D4] border border-slate-700/80 text-left transition-colors cursor-pointer"
                >
                  <span className="text-xs font-mono font-semibold text-white">
                    <span className="text-[#06B6D4]">STEP 1:</span> {ui.step1Label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#06B6D4] shrink-0" />
                </button>

                <span className="hidden md:inline text-slate-600 font-mono text-sm px-1">➔</span>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSubPageId(2);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0E1621] hover:border-[#F59E0B] border border-slate-700/80 text-left transition-colors cursor-pointer"
                >
                  <span className="text-xs font-mono font-semibold text-white">
                    <span className="text-[#F59E0B]">STEP 2:</span> {ui.step2Label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#F59E0B] shrink-0" />
                </button>

                <span className="hidden md:inline text-slate-600 font-mono text-sm px-1">➔</span>

                <button
                  type="button"
                  onClick={() => onNavigateToTool('pqc_locker')}
                  className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0E1621] hover:border-[#10B981] border border-slate-700/80 text-left transition-colors cursor-pointer"
                >
                  <span className="text-xs font-mono font-semibold text-white">
                    <span className="text-[#10B981]">STEP 3:</span> {ui.step3Label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#10B981] shrink-0" />
                </button>
              </div>
            </div>

            {/* Scannable Top 5 Recommended Next Actions (matches Report CDA PDF) */}
            <section
              aria-label={ui.nextActionsTitle}
              className="bg-[#0B111A] border border-slate-800 rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FBBF24]">
                  {ui.nextActionsTitle}
                </h2>
                <span className="text-[11px] font-mono text-slate-400">
                  {ui.nextActionsSubtitle}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
                {topNextActions.map((act, idx) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleOpenModule(act)}
                    className="flex flex-col justify-between gap-1.5 text-left p-2.5 rounded-lg bg-[#0E1621] hover:border-[#F59E0B]/70 border border-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-1.5 text-[10px] font-mono">
                      <span className="font-bold text-[#F59E0B]">#{idx + 1} · {act.code}</span>
                      <span className="text-slate-400 truncate">
                        {getLocalizedStatus(act.status, ui)}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-white line-clamp-2 leading-snug">
                      {act.title}
                    </p>
                  </button>
                ))}
              </div>
            </section>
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

              return (
                <article
                  key={mod.id}
                  data-testid={`cyber-module-card-${mod.id}`}
                  onClick={() => handleOpenModule(mod)}
                  className={`bg-[#0E1621] rounded-xl p-5 flex flex-col justify-between gap-4 border transition-colors cursor-pointer ${
                    isActive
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
                      <span className="text-slate-500 shrink-0 tabular-nums">{mod.code}</span>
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
                        handleOpenModule(mod);
                      }}
                      className={`w-full px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#10B981]/15 hover:bg-[#06B6D4] text-[#00E676] hover:text-[#06090E] border border-[#10B981]/50 hover:border-[#06B6D4]'
                          : 'bg-slate-800/80 hover:bg-[#06B6D4]/20 text-slate-200 hover:text-[#06B6D4] border border-[#334155] hover:border-[#06B6D4]'
                      }`}
                    >
                      {isActive
                        ? ui.openToolBtn
                        : mod.status === 'SU RICHIESTA'
                        ? ui.requestActivationBtn
                        : ui.detailsBtn}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  FileDown,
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

interface Props {
  onBack: () => void;
  onNavigateToTool: (target: CyberInternalTarget) => void;
}

type UrgencyFilter = 'all' | CyberUrgency;

function getUrgencyShortBadge(urgency: CyberUrgency): string {
  if (urgency === 'Urgente Adesso') return 'URGENTE';
  if (urgency === 'Prossimi 2–4 Anni') return '2–4 ANNI';
  return 'LUNGO TERMINE';
}

export default function CyberQuantumHub({ onBack, onNavigateToTool }: Props) {
  const [activeTab, setActiveTab] = useState<CyberTabId>('panoramica');
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>('all');
  const [regulationFilter, setRegulationFilter] = useState<'Tutte le normative' | CyberRegulation>(
    'Tutte le normative'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubPageId, setActiveSubPageId] = useState<number | null>(null);
  const [pdfConfirmToast, setPdfConfirmToast] = useState<string | null>(null);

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

  const matchesNonTabFilters = (
    mod: CyberHubModule,
    uFilter: UrgencyFilter,
    rFilter: 'Tutte le normative' | CyberRegulation,
    query: string
  ) => {
    if (uFilter !== 'all' && mod.urgency !== uFilter) return false;
    if (rFilter !== 'Tutte le normative' && !mod.regulations.includes(rFilter)) {
      return false;
    }
    const q = query.trim().toLowerCase();
    if (q) {
      const haystack = [
        mod.code,
        mod.title,
        mod.description,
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
      matchesNonTabFilters(mod, urgencyFilter, regulationFilter, searchQuery)
    );
  }, [tabModules, urgencyFilter, regulationFilter, searchQuery]);

  const handleSelectTab = (nextTab: CyberTabId) => {
    setActiveTab(nextTab);
    const nextTabModules =
      nextTab === 'panoramica'
        ? CYBER_HUB_MODULES
        : CYBER_HUB_MODULES.filter((m) => m.tab === nextTab);
    const hasMatchWithCurrentFilters = nextTabModules.some((mod) =>
      matchesNonTabFilters(mod, urgencyFilter, regulationFilter, searchQuery)
    );
    if (!hasMatchWithCurrentFilters) {
      setUrgencyFilter('all');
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
    const tabLabel = CYBER_HUB_TABS.find((t) => t.id === activeTab)?.label ?? 'Panoramica';
    const fileName = exportCyberHubAuditPdf({
      modules: filteredModules,
      totalModules: CYBER_HUB_MODULES.length,
      activeFilterLabel: `${tabLabel} · ${urgencyFilter === 'all' ? 'Tutte le urgenze' : urgencyFilter} · ${regulationFilter}`,
    });
    setPdfConfirmToast(
      `Report CDA / Audit generato e scaricato (${fileName}) con ${filteredModules.length} moduli inclusi.`
    );
    window.setTimeout(() => {
      setPdfConfirmToast((prev) => (prev && prev.includes(fileName) ? null : prev));
    }, 6500);
  };

  const resetAllFilters = () => {
    setActiveTab('panoramica');
    setUrgencyFilter('all');
    setRegulationFilter('Tutte le normative');
    setSearchQuery('');
  };

  const renderDedicatedSubPage = (mod: CyberHubModule) => {
    switch (mod.id) {
      case 2:
        return <HndlRiskAnalyzerSubPage onNavigateToTool={onNavigateToTool} />;
      case 6:
        return <CryptoAgilitySubPage />;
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
            <span>Torna a Quantum Engine</span>
          </button>

          <button
            id="cyber-hub-export-pdf-btn"
            type="button"
            onClick={handleExportPdf}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
          >
            <FileDown className="w-4 h-4 shrink-0" />
            <span>Esporta Report CDA / Audit (PDF)</span>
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
              aria-label="Chiudi notifica PDF"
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
              Control room integrata per resilienza operativa, difesa AI e transizione post-quantistica.
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap">
            <span className="text-[#00E676] font-semibold">
              {CYBER_HUB_MODULES.filter((m) => m.status === 'ATTIVO').length} ATTIVI
            </span>
            <span className="mx-2 text-slate-600">/</span>
            <span>{CYBER_HUB_MODULES.length} MODULI TOTALI</span>
          </div>
        </div>

        {/* Control Bar: Instant Search + Urgency Pills + Regulation Dropdown */}
        <section
          aria-label="Filtri e ricerca moduli"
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
                placeholder="Cerca per titolo, descrizione, acronimo o normativa (es. DORA, CBOM, Deepfake, IBM, CINECA)..."
                className="w-full bg-[#06090E] border border-slate-700/80 focus:border-[#06B6D4] rounded-lg pl-10 pr-9 py-2.5 min-h-[44px] text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Cancella ricerca"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="lg:col-span-4">
              <label htmlFor="cyber-hub-regulation-select" className="sr-only">
                Filtro rapido per Normativa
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
                    {reg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Urgency Filter Pills */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 pt-0.5 overflow-x-auto scrollbar-hide pb-0.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1 shrink-0">
              Urgenza:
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
              <span>Tutti ({urgencyCounts.all})</span>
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
              <span>Urgente Adesso ({urgencyCounts.urgent})</span>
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
              <span>Prossimi 2–4 Anni ({urgencyCounts.medium})</span>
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
              <span>Medio-Lungo Termine ({urgencyCounts.long})</span>
            </button>
          </div>
        </section>

        {/* 6 Horizontal Navigation Tabs */}
        <nav
          aria-label="Sezioni CYBER IN QUANTUM HUB"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-800"
        >
          {CYBER_HUB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const label =
              tab.count !== undefined ? `${tab.label} (${tab.count})` : tab.label;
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
            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
              <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  INVENTARIO CBOM
                </p>
                <p className="text-2xl font-mono font-bold text-[#06B6D4] tabular-nums">34%</p>
                <p className="text-xs text-slate-400">Asset crittografici mappati</p>
              </div>

              <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  CONFORMITÀ DORA / NIS2
                </p>
                <p className="text-2xl font-mono font-bold text-[#00E676] tabular-nums">82%</p>
                <p className="text-xs text-slate-400">Requisiti tecnici soddisfatti</p>
              </div>

              <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  RISCHIO HNDL
                </p>
                <p className="text-2xl font-mono font-bold text-[#F59E0B] tabular-nums">14 DB</p>
                <p className="text-xs text-slate-400">Archivi a lunga conservazione esposti</p>
              </div>

              <div className="bg-[#0E1621] border border-[#8B5CF6]/40 rounded-xl p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  DIFESA AI &amp; QPU
                </p>
                <p className="text-2xl font-mono font-bold text-[#10B981]">ATTIVA</p>
                <p className="text-xs text-slate-300">
                  Motori <span className="text-[#06B6D4] font-medium">IBM QPU</span> &amp;{' '}
                  <span className="text-[#8B5CF6] font-medium">CINECA NOx/Soul</span> collegati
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
                    <span className="text-[#06B6D4]">STEP 1:</span> Inventario CBOM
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
                    <span className="text-[#F59E0B]">STEP 2:</span> Valutazione Rischio HNDL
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
                    <span className="text-[#10B981]">STEP 3:</span> Migrazione &amp; Cassaforte PQC
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#10B981] shrink-0" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <span className="tabular-nums">
            Moduli visualizzati: <strong className="text-white">{filteredModules.length}</strong> su{' '}
            {CYBER_HUB_MODULES.length}
          </span>
          {(activeTab !== 'panoramica' ||
            urgencyFilter !== 'all' ||
            regulationFilter !== 'Tutte le normative' ||
            searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[#06B6D4] hover:underline cursor-pointer"
            >
              Reimposta filtri
            </button>
          )}
        </div>

        {/* 3-Column Module Grid */}
        {filteredModules.length === 0 ? (
          <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-display font-semibold text-white">
              Nessun modulo corrisponde ai filtri selezionati
            </p>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Modifica la ricerca testuale, cambia normativa o torna alla vista completa dei {CYBER_HUB_MODULES.length} moduli.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-4 py-2 rounded-lg bg-[#06B6D4] text-[#06090E] text-xs font-mono font-bold cursor-pointer"
            >
              Mostra tutti i {CYBER_HUB_MODULES.length} moduli
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredModules.map((mod) => {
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

              return (
                <article
                  key={mod.id}
                  data-testid={`cyber-module-card-${mod.id}`}
                  onClick={() => handleOpenModule(mod)}
                  className={`bg-[#0E1621] rounded-xl p-5 flex flex-col justify-between gap-4 border transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#10B981]/45 hover:border-[#00E676]/80'
                      : 'border-[#334155]/80 hover:border-[#06B6D4]/60'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Metadata Row */}
                    <div className="flex items-start justify-between gap-2 text-[11px] font-mono">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                        <span className={`font-bold ${urgencyColor}`}>
                          {getUrgencyShortBadge(mod.urgency)}
                        </span>
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className={`font-bold ${statusColor}`}>{mod.status}</span>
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
                  </div>

                  {/* Card Footer: Linked Node + Action Button */}
                  <div className="pt-3 border-t border-slate-800/90 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">
                        Nodo Collegato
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
                        handleOpenModule(mod);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#10B981]/15 hover:bg-[#06B6D4] text-[#00E676] hover:text-[#06090E] border border-[#10B981]/50 hover:border-[#06B6D4]'
                          : 'bg-slate-800/80 hover:bg-[#06B6D4]/20 text-slate-200 hover:text-[#06B6D4] border border-[#334155] hover:border-[#06B6D4]'
                      }`}
                    >
                      {isActive
                        ? 'Apri Strumento →'
                        : mod.status === 'SU RICHIESTA'
                        ? 'Richiedi Attivazione →'
                        : 'Dettagli →'}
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

import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { CyberHubModule } from '../../data/cyberHubModules';
import { useTranslation } from '../../lib/TranslationContext';
import {
  getCyberHubUi,
  getLocalizedStatus,
  getLocalizedUrgency,
  localizeCyberModule,
} from '../../lib/cyberHubTranslations';
import { pick10 } from '../../lib/cyberHubSubpageI18n';
import { CONSULTING_PATH_I18N, EXPECTED_DATE_I18N } from './subpageStringsMeta';
import { QuantumAnimatedBackdrop } from '../QuantumParticleCanvas';

interface ShellProps {
  module: CyberHubModule;
  onBackToHub: () => void;
  children: React.ReactNode;
}

export default function CyberModuleSubPageShell({
  module,
  onBackToHub,
  children,
}: ShellProps) {
  const { language } = useTranslation();
  const ui = getCyberHubUi(language);
  const displayModule = localizeCyberModule(module, language);

  const urgencyColor =
    module.urgency === 'Urgente Adesso'
      ? 'text-[#F59E0B]'
      : module.urgency === 'Prossimi 2–4 Anni'
      ? 'text-yellow-300'
      : 'text-[#06B6D4]';

  const statusColor =
    module.status === 'ATTIVO' ? 'text-[#00E676]' : 'text-slate-400';

  const isUrgentInactive = module.urgency === 'Urgente Adesso' && module.status !== 'ATTIVO';

  return (
    <div
      id={`cyber-subpage-${module.id}`}
      className="relative w-full min-h-screen bg-[#071626] text-slate-200 px-2 sm:px-4 pb-20"
    >
      <QuantumAnimatedBackdrop variant="azure" />
      <div className="relative z-10 w-full max-w-[1480px] mx-auto py-5 sm:py-7 space-y-6">
        {/* Top Bar with Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/90">
          <button
            id="cyber-subpage-back-btn"
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700/80 text-xs font-mono font-medium text-slate-200 hover:text-[#06B6D4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{ui.backToHub}</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-mono text-slate-400 min-w-0"
          >
            <button
              type="button"
              onClick={onBackToHub}
              className="hover:text-[#06B6D4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Cyber in Quantum Hub
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="text-white font-semibold truncate max-w-[260px] sm:max-w-md">
              {displayModule.title}
            </span>
          </nav>
        </div>

        {/* Module Header */}
        <header className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="text-slate-400 tabular-nums">{displayModule.code}</span>
            <span className="text-slate-600">·</span>
            <span className={`font-bold ${urgencyColor}`}>
              {getLocalizedUrgency(displayModule.urgency, ui)}
            </span>
            <span className="text-slate-600">·</span>
            <span className={`font-bold ${statusColor}`}>
              {getLocalizedStatus(displayModule.status, ui)}
            </span>
            {displayModule.regulations.length > 0 && (
              <>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">{displayModule.regulations.join(' · ')}</span>
              </>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold uppercase tracking-tight text-white">
            {displayModule.title}
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            {displayModule.description}
          </p>

          {isUrgentInactive && (
            <div
              role="note"
              className="mt-3 flex flex-col sm:flex-row sm:items-start gap-2.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/50 p-3.5 text-xs text-amber-100"
            >
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-[#FBBF24]">{ui.urgentInactiveBanner}</p>
                {module.expectedDate && (
                  <p className="text-amber-100/90">
                    <span className="font-mono text-amber-300">{ui.expectedDateLabel}:</span>{' '}
                    {EXPECTED_DATE_I18N[module.expectedDate]
                      ? pick10(EXPECTED_DATE_I18N[module.expectedDate], language)
                      : module.expectedDate}
                  </p>
                )}
                <p className="text-amber-100/90">
                  <span className="font-mono text-amber-300">{ui.consultingPathLabel}:</span>{' '}
                  {module.consultingPath
                    ? CONSULTING_PATH_I18N[module.consultingPath]
                      ? pick10(CONSULTING_PATH_I18N[module.consultingPath], language)
                      : module.consultingPath
                    : ui.consultingPathDefault}
                </p>
              </div>
            </div>
          )}
        </header>

        {/* Action Plan Section (4+1 fields) */}
        <section
          aria-label={ui.actionPlanLabels.heading}
          className="bg-[#0E1621] border border-slate-700/80 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-4 h-4 text-[#06B6D4] shrink-0" />
            <h2 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
              {ui.actionPlanLabels.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-lg bg-[#0B111A] border border-slate-800 p-3.5 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                <span>{ui.actionPlanLabels.whatToDo}</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {displayModule.actionPlan.whatToDo}
              </p>
            </div>

            <div className="rounded-lg bg-[#0B111A] border border-slate-800 p-3.5 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                <span>{ui.actionPlanLabels.deadline}</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {displayModule.actionPlan.deadline}
              </p>
            </div>

            <div className="rounded-lg bg-[#0B111A] border border-slate-800 p-3.5 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#06B6D4] shrink-0" />
                <span>{ui.actionPlanLabels.owner}</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {displayModule.actionPlan.owner}
              </p>
            </div>

            <div className="rounded-lg bg-[#0B111A] border border-slate-800 p-3.5 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                <span>{ui.actionPlanLabels.evidence}</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {displayModule.actionPlan.evidence}
              </p>
            </div>
          </div>

          {displayModule.actionPlan.riskIfSkipped && (
            <div className="rounded-lg bg-red-950/30 border border-red-500/40 p-3.5 space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-red-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>{ui.actionPlanLabels.riskIfSkipped}</span>
              </p>
              <p className="text-xs sm:text-sm text-red-100/90 leading-relaxed">
                {displayModule.actionPlan.riskIfSkipped}
              </p>
            </div>
          )}
        </section>

        {/* Interactive Workspace */}
        <div>{children}</div>
      </div>
    </div>
  );
}

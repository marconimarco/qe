import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { CyberHubModule } from '../../data/cyberHubModules';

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
  const urgencyColor =
    module.urgency === 'Urgente Adesso'
      ? 'text-[#F59E0B]'
      : module.urgency === 'Prossimi 2–4 Anni'
      ? 'text-yellow-300'
      : 'text-[#06B6D4]';

  const statusColor =
    module.status === 'ATTIVO' ? 'text-[#00E676]' : 'text-slate-400';

  return (
    <div
      id={`cyber-subpage-${module.id}`}
      className="w-full min-h-screen bg-[#06090E] text-slate-200 pb-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-6">
        {/* Top Bar with Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/90">
          <button
            id="cyber-subpage-back-btn"
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700/80 text-xs font-mono font-medium text-slate-200 hover:text-[#06B6D4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Torna a Cyber in Quantum Hub</span>
          </button>

          <nav
            aria-label="Breadcrumb modulo"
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
              {module.title}
            </span>
          </nav>
        </div>

        {/* Module Header */}
        <header className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="text-slate-400 tabular-nums">{module.code}</span>
            <span className="text-slate-600">·</span>
            <span className={`font-bold ${urgencyColor}`}>{module.urgency}</span>
            <span className="text-slate-600">·</span>
            <span className={`font-bold ${statusColor}`}>{module.status}</span>
            {module.regulations.length > 0 && (
              <>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">{module.regulations.join(' · ')}</span>
              </>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold uppercase tracking-tight text-white">
            {module.title}
          </h1>
          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            {module.description}
          </p>
        </header>

        {/* Interactive Workspace */}
        <div>{children}</div>
      </div>
    </div>
  );
}

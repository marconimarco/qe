import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from '../../../lib/TranslationContext';
import { pick10 } from '../../../lib/cyberHubSubpageI18n';
import { HUB_ENV_I18N } from '../../../lib/cyberHubServicesI18n';

interface Props {
  id: string;
  title: string;
  linkedModuleCode: string;
  linkedModuleId: number;
  relevance: { text: string; cls: string } | null;
  onOpenModuleById: (id: number) => void;
  notice?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const ServiceCardFrame: React.FC<Props> = ({
  id,
  title,
  linkedModuleCode,
  linkedModuleId,
  relevance,
  onOpenModuleById,
  notice,
  actions,
  children,
}) => {
  const { language } = useTranslation();
  return (
    <article
      id={id}
      className="rounded-xl border border-slate-800 bg-[#0E1621] p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 pb-3 border-b border-slate-800/80">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono">
            <span className="text-slate-400 font-bold">{linkedModuleCode}</span>
            {relevance && (
              <span className={`px-2 py-0.5 rounded border font-bold ${relevance.cls}`}>
                {relevance.text}
              </span>
            )}
          </div>
          <h3 className="text-sm sm:text-base font-display font-bold text-white leading-snug">
            {title}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => onOpenModuleById(linkedModuleId)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B111A] hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/60 text-[11px] font-mono text-cyan-300 cursor-pointer whitespace-nowrap shrink-0 self-start"
        >
          <span>{pick10(HUB_ENV_I18N.openLinkedModuleBtn, language)}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {notice}

      <div className="space-y-3">{children}</div>

      {actions && <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">{actions}</div>}
    </article>
  );
}

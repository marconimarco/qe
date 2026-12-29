import React from 'react';
import { BookOpen, CheckCircle2, Info } from 'lucide-react';
import { useSubpageLang } from '../../lib/cyberHubSubpageI18n';
import { FIELD_BRIEF_DISCLAIMER, MODULE_FIELD_BRIEFS } from './moduleFieldBriefsData';
import { MODULE_FIELD_BRIEFS_EXTRA_A } from './moduleFieldBriefsExtraA';
import { MODULE_FIELD_BRIEFS_EXTRA_B } from './moduleFieldBriefsExtraB';

const ALL_FIELD_BRIEFS = {
  ...MODULE_FIELD_BRIEFS,
  ...MODULE_FIELD_BRIEFS_EXTRA_A,
  ...MODULE_FIELD_BRIEFS_EXTRA_B,
};

export function ModuleFieldBriefPanel({ moduleId }: { moduleId: number }) {
  const { t10 } = useSubpageLang();
  const brief = ALL_FIELD_BRIEFS[moduleId];
  if (!brief) return null;

  return (
    <section
      id={`cyber-hub-field-brief-${moduleId}`}
      className="mt-4 space-y-4"
    >
      <div className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-3.5">
        <div className="flex items-center gap-2 text-[#06B6D4]">
          <BookOpen className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(brief.title)}
          </h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {t10(brief.intro)}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {brief.cards.map((card, idx) => (
            <div
              key={`${moduleId}-card-${idx}`}
              className="rounded-lg bg-[#0E1621] border border-slate-800 p-3.5 space-y-1.5"
            >
              <h4 className="text-xs font-mono font-bold text-[#06B6D4]">
                {t10(card.label)}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t10(card.detail)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#00E676] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{t10(brief.questionsTitle)}</span>
        </h3>
        <ul className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed list-disc pl-5">
          {brief.questions.map((q, idx) => (
            <li key={`${moduleId}-q-${idx}`}>{t10(q)}</li>
          ))}
        </ul>
        <p className="text-[11px] text-slate-400 flex items-start gap-1.5 pt-1">
          <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
          <span>{t10(brief.note ?? FIELD_BRIEF_DISCLAIMER)}</span>
        </p>
      </div>
    </section>
  );
}

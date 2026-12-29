import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from '../../lib/TranslationContext';
import { pick10 } from '../../lib/cyberHubSubpageI18n';
import { D26B } from './subpageStringsDec2026b';
import { D26C } from './subpageStringsDec2026c';

interface Props {
  onOpenLinkedModule: (id: number) => void;
}

export default function Nis2ExtraFooter({ onOpenLinkedModule }: Props) {
  const { language } = useTranslation();

  return (
    <div className="space-y-3 pt-2">
      <div className="rounded-xl bg-[#0B111A] border border-[#06B6D4]/40 p-4 space-y-2">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
          {pick10(D26C.dec22_title, language)}
        </h4>
        <p className="text-xs text-slate-200 leading-relaxed">
          {pick10(D26C.dec22_body, language)}
        </p>
      </div>
      <div className="rounded-xl bg-[#0B111A] border border-[#F59E0B]/40 p-4 space-y-2">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F59E0B]">
          {pick10(D26C.nis2inc_t, language)}
        </h4>
        <ul className="list-disc pl-4 space-y-1 text-xs text-slate-200 leading-relaxed">
          <li>{pick10(D26C.nis2inc_b1, language)}</li>
          <li>{pick10(D26C.nis2inc_b2, language)}</li>
          <li>{pick10(D26C.nis2inc_b3, language)}</li>
          <li>{pick10(D26C.nis2inc_b4, language)}</li>
        </ul>
      </div>
      <button
        type="button"
        onClick={() => onOpenLinkedModule(48)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
      >
        <span>{pick10(D26B.soc_openCsa, language)}</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

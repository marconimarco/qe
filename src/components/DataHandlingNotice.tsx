import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from '../lib/TranslationContext';
import { pick10 } from '../lib/cyberHubSubpageI18n';
import {
  DATA_HANDLING_TEXT_I18N,
  DATA_HANDLING_TITLE_I18N,
  type DataHandlingNoticeKey,
} from '../lib/dataHandlingStrings';

interface DataHandlingNoticeProps {
  noticeKey: DataHandlingNoticeKey;
  className?: string;
  compact?: boolean;
}

export default function DataHandlingNotice({
  noticeKey,
  className = '',
  compact = false,
}: DataHandlingNoticeProps) {
  const { language } = useTranslation();
  const title = pick10(DATA_HANDLING_TITLE_I18N, language);
  const body = pick10(DATA_HANDLING_TEXT_I18N[noticeKey], language);

  return (
    <aside
      data-testid={`data-handling-notice-${noticeKey}`}
      aria-label={title}
      className={`rounded-xl border border-cyan-500/35 bg-[#08131d] text-slate-200 ${
        compact ? 'px-3 py-2 space-y-0.5' : 'px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1'
      } ${className}`}
    >
      <div className="flex items-center gap-1.5 text-cyan-300">
        <ShieldCheck className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
        <span
          className={`font-mono font-bold uppercase tracking-wider ${
            compact ? 'text-[10px]' : 'text-[11px]'
          }`}
        >
          {title}
        </span>
      </div>
      <p
        className={`text-slate-200/95 leading-relaxed ${
          compact ? 'text-[11px]' : 'text-xs sm:text-[13px]'
        }`}
      >
        {body}
      </p>
    </aside>
  );
}

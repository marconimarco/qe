import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  Info,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { CyberInternalTarget } from '../../data/cyberHubModules';
import { getIntlLocale, useSubpageLang } from '../../lib/cyberHubSubpageI18n';
import { BCG_I18N } from './subpageStringsBcg';

export function computeBcgPqcBudget(annualItSpendEur: number) {
  if (!Number.isFinite(annualItSpendEur) || annualItSpendEur <= 0) {
    return null;
  }
  return {
    annualLow: annualItSpendEur * 0.025,
    annualHigh: annualItSpendEur * 0.05,
    fiveYearLow: annualItSpendEur * 0.025 * 5,
    fiveYearHigh: annualItSpendEur * 0.05 * 5,
  };
}

export function BcgPqcCostSubPage({
  onNavigateToTool,
  onOpenModuleById,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
  onOpenModuleById: (id: number) => void;
}) {
  const { language, t10 } = useSubpageLang();
  const [itSpendInput, setItSpendInput] = useState<string>('100000');

  const locale = getIntlLocale(language);

  const fmtEur = useMemo(() => {
    const nf = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    });
    return (v: number) => nf.format(v);
  }, [locale]);

  const parsedAmount = useMemo(() => {
    const normalized = itSpendInput.replace(/\s+/g, '').replace(',', '.');
    const num = Number(normalized);
    return Number.isFinite(num) && num > 0 ? num : NaN;
  }, [itSpendInput]);

  const estimate = useMemo(() => computeBcgPqcBudget(parsedAmount), [parsedAmount]);

  const sectors = [
    { label: t10(BCG_I18N.secFin), pct: 92, color: 'bg-[#10B981]', widthClass: 'w-[92%]' },
    { label: t10(BCG_I18N.secHealth), pct: 56, color: 'bg-[#06B6D4]', widthClass: 'w-[56%]' },
    { label: t10(BCG_I18N.secInd), pct: 52, color: 'bg-[#F59E0B]', widthClass: 'w-[52%]' },
  ];

  return (
    <div className="space-y-4">
      {/* Honest source banner */}
      <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/55 p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#FBBF24]">
          <Info className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(BCG_I18N.sourceNoteT)}
          </h3>
        </div>
        <p className="text-sm text-amber-50/90 leading-relaxed">{t10(BCG_I18N.sourceNoteB)}</p>
      </section>

      {/* Market size estimates */}
      <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-[#06B6D4]">
          <TrendingUp className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(BCG_I18N.marketT)}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-lg bg-[#06090E] border border-slate-800 p-4 space-y-1">
            <p className="text-[11px] font-mono uppercase text-slate-400">{t10(BCG_I18N.m2025)}</p>
            <p className="text-xl font-mono font-bold text-white tabular-nums">
              {t10(BCG_I18N.m2025v)}
            </p>
          </div>
          <div className="rounded-lg bg-[#06090E] border border-slate-800 p-4 space-y-1">
            <p className="text-[11px] font-mono uppercase text-slate-400">{t10(BCG_I18N.m2030)}</p>
            <p className="text-xl font-mono font-bold text-[#06B6D4] tabular-nums">
              {t10(BCG_I18N.m2030v)}
            </p>
            <p className="text-xs text-slate-400">{t10(BCG_I18N.m2030sub)}</p>
          </div>
          <div className="rounded-lg bg-[#06090E] border border-slate-800 p-4 space-y-1">
            <p className="text-[11px] font-mono uppercase text-slate-400">{t10(BCG_I18N.m2040)}</p>
            <p className="text-xl font-mono font-bold text-[#FBBF24] tabular-nums">
              {t10(BCG_I18N.m2040v)}
            </p>
            <p className="text-xs text-slate-400">{t10(BCG_I18N.m2040sub)}</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {t10(BCG_I18N.swShare)}
        </p>

        {/* Sector adoption bars */}
        <div className="space-y-2.5 pt-1">
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
            {t10(BCG_I18N.sectorsT)}
          </h4>
          {sectors.map((s) => (
            <div key={s.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-200">{s.label}</span>
                <span className="text-white font-bold tabular-nums">{s.pct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#06090E] overflow-hidden border border-slate-800">
                <div className={`h-full ${s.color} ${s.widthClass}`} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Migration costs & recommendation */}
      <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#00E676]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(BCG_I18N.costT)}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg bg-[#0E1621] border border-slate-800 p-4 text-sm font-mono font-bold text-[#00E676]">
            {t10(BCG_I18N.costPct)}
          </div>
          <div className="rounded-lg bg-[#0E1621] border border-slate-800 p-4 text-sm font-mono font-bold text-[#06B6D4]">
            {t10(BCG_I18N.costItaly)}
          </div>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">{t10(BCG_I18N.recT)}</p>
      </section>

      {/* Browser-only budget calculator */}
      <section
        id="bcg-pqc-budget-calculator"
        className="bg-[#0E1621] border border-[#06B6D4]/50 rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#06B6D4]">
            <Calculator className="w-4 h-4 shrink-0" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
              {t10(BCG_I18N.calcT)}
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#00E676]">{t10(BCG_I18N.calcZero)}</span>
        </div>

        <div className="space-y-1.5 max-w-md">
          <label
            htmlFor="bcg-annual-it-spend-input"
            className="block text-xs font-mono text-slate-300"
          >
            {t10(BCG_I18N.calcInputL)}
          </label>
          <input
            id="bcg-annual-it-spend-input"
            type="number"
            min="0"
            step="1000"
            inputMode="decimal"
            value={itSpendInput}
            onChange={(e) => setItSpendInput(e.target.value)}
            placeholder="100000"
            className="w-full bg-[#06090E] border border-slate-700 focus:border-[#06B6D4] rounded-lg px-3.5 py-2.5 text-sm font-mono text-white outline-none transition-colors tabular-nums"
          />
        </div>

        {estimate ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg bg-[#06090E] border border-slate-800 p-4 space-y-1">
              <p className="text-[11px] font-mono uppercase text-slate-400">
                {t10(BCG_I18N.calcAnnualL)}
              </p>
              <p
                id="bcg-calc-annual-output"
                className="text-lg sm:text-xl font-mono font-bold text-[#00E676] tabular-nums"
              >
                {fmtEur(estimate.annualLow)} – {fmtEur(estimate.annualHigh)}
              </p>
            </div>
            <div className="rounded-lg bg-[#06090E] border border-slate-800 p-4 space-y-1">
              <p className="text-[11px] font-mono uppercase text-slate-400">
                {t10(BCG_I18N.calcFiveL)}
              </p>
              <p
                id="bcg-calc-5y-output"
                className="text-lg sm:text-xl font-mono font-bold text-[#06B6D4] tabular-nums"
              >
                {fmtEur(estimate.fiveYearLow)} – {fmtEur(estimate.fiveYearHigh)}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs font-mono text-amber-300">{t10(BCG_I18N.calcInvalid)}</p>
        )}

        <div className="rounded-lg bg-[#1A160B] border border-[#F59E0B]/45 p-3 text-xs text-amber-100 leading-relaxed">
          {t10(BCG_I18N.calcDisc)}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigateToTool('pqc_cbom')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <span>{t10(BCG_I18N.btnCbom)}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenModuleById(6)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <span>{t10(BCG_I18N.btnCa)}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

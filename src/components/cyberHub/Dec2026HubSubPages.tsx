import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Cpu,
  FlaskConical,
  Info,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { CyberInternalTarget } from '../../data/cyberHubModules';
import { useSubpageLang } from '../../lib/cyberHubSubpageI18n';
import { D26B } from './subpageStringsDec2026b';

/* ============================================================================
 * 46. BANCHE & MIGRAZIONE POST-QUANTISTICA: L'ALLARME NSA (QC-18)
 * ========================================================================== */
export function BanksNsaAdvisorySubPage({
  onNavigateToTool,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
}) {
  const { t10 } = useSubpageLang();
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const items = [
    { id: 'a1', text: t10(D26B.nsa_a1) },
    { id: 'a2', text: t10(D26B.nsa_a2) },
    { id: 'a3', text: t10(D26B.nsa_a3) },
    { id: 'a4', text: t10(D26B.nsa_a4) },
    { id: 'a5', text: t10(D26B.nsa_a5) },
    { id: 'a6', text: t10(D26B.nsa_a6) },
  ];

  const doneCount = items.filter((item) => checked[item.id]).length;

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/55 p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-[#FBBF24]">
          <Info className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26B.nsa_hdr)}
          </h3>
        </div>
        <p className="text-sm text-amber-50/90 leading-relaxed">{t10(D26B.nsa_clarify)}</p>
      </section>

      <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#06B6D4] shrink-0" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              {t10(D26B.nsa_actT)}
            </h3>
          </div>
          <span className="text-xs font-mono text-[#00E676] tabular-nums">
            {doneCount} / {items.length}
          </span>
        </div>

        <ul className="space-y-2">
          {items.map((item) => {
            const isChecked = !!checked[item.id];
            return (
              <li key={item.id}>
                <label
                  className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-[#10B981]/10 border-[#10B981]/50 text-[#00E676]'
                      : 'bg-[#06090E] border-slate-800 hover:border-slate-600 text-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() =>
                      setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className="mt-0.5 accent-[#10B981] shrink-0"
                  />
                  <span className="text-sm leading-relaxed">{item.text}</span>
                </label>
              </li>
            );
          })}
        </ul>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateToTool('pqc_cbom')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <span>{t10(D26B.ca_openCbom)}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 flex items-start gap-3">
        <Building2 className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
        <p className="text-sm text-slate-300 leading-relaxed">{t10(D26B.nsa_itNote)}</p>
      </section>
    </div>
  );
}

/* ============================================================================
 * 47. QUANTUM NELLA FARMACEUTICA ITALIANA: IL CASO DOMPÉ (QC-19)
 * ========================================================================== */
export function DompePharmaCaseStudySubPage() {
  const { t10 } = useSubpageLang();

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/60 p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#FBBF24]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26B.dp_honestT)}
          </h3>
        </div>
        <p className="text-sm text-amber-50/90 leading-relaxed">{t10(D26B.dp_honestB)}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#8B5CF6]">
            <FlaskConical className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
              {t10(D26B.dp_k1T)}
            </h4>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{t10(D26B.dp_k1B)}</p>
        </section>

        <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#06B6D4]">
            <Cpu className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
              {t10(D26B.dp_k2T)}
            </h4>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{t10(D26B.dp_k2B)}</p>
        </section>

        <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#F59E0B]">
            <Info className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
              {t10(D26B.dp_k3T)}
            </h4>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{t10(D26B.dp_k3B)}</p>
        </section>
      </div>

      <section className="bg-[#0B111A] border border-[#10B981]/40 rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#00E676]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26B.dp_lessonT)}
          </h3>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{t10(D26B.dp_lessonB)}</p>
      </section>
    </div>
  );
}

/* ============================================================================
 * 48. CYBER SOLIDARITY ACT: AIUTI EUROPEI IN CASO DI INCIDENTE GRAVE (GRC-11)
 * ========================================================================== */
export function CyberSolidarityActSubPage({
  onOpenModuleById,
}: {
  onOpenModuleById: (id: number) => void;
}) {
  const { t10 } = useSubpageLang();

  return (
    <div className="space-y-4">
      <section className="bg-[#0E1621] border border-[#06B6D4]/45 rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#06B6D4]">
          <Scale className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26B.csa_statusT)}
          </h3>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{t10(D26B.csa_statusB)}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[t10(D26B.csa_p1), t10(D26B.csa_p2), t10(D26B.csa_p3)].map((pillar) => (
          <div
            key={pillar}
            className="bg-[#0B111A] border border-slate-800 rounded-xl p-4 flex items-center gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
            <span className="text-xs font-mono font-semibold text-white leading-snug">
              {pillar}
            </span>
          </div>
        ))}
      </div>

      <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5">
        <p className="text-sm text-slate-200 leading-relaxed">{t10(D26B.csa_itRole)}</p>
      </section>

      <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/60 p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
        <p className="text-sm text-amber-50/90 leading-relaxed">{t10(D26B.csa_warn)}</p>
      </section>

      <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
          {t10(D26B.csa_cmpT)}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <tbody>
              <tr className="border-b border-slate-800">
                <th className="py-2.5 pr-4 font-mono text-xs text-[#F59E0B] whitespace-nowrap">
                  NIS2
                </th>
                <td className="py-2.5 text-slate-200">{t10(D26B.csa_c1)}</td>
              </tr>
              <tr className="border-b border-slate-800">
                <th className="py-2.5 pr-4 font-mono text-xs text-[#8B5CF6] whitespace-nowrap">
                  CRA
                </th>
                <td className="py-2.5 text-slate-200">{t10(D26B.csa_c2)}</td>
              </tr>
              <tr>
                <th className="py-2.5 pr-4 font-mono text-xs text-[#00E676] whitespace-nowrap">
                  CSA (EU 2025/38)
                </th>
                <td className="py-2.5 text-slate-200">{t10(D26B.csa_c3)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => onOpenModuleById(37)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
          >
            <span>{t10(D26B.csa_openSoc)}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

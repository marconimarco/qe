import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Info,
  Landmark,
  Link2,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import type { CyberInternalTarget } from '../../data/cyberHubModules';
import { useSubpageLang } from '../../lib/cyberHubSubpageI18n';
import { D26C } from './subpageStringsDec2026c';

/* ============================================================================
 * 50. ROADMAP PQC EUROPEA (2026–2035) (GRC-12)
 * ========================================================================== */
export function EuPqcRoadmapSubPage({
  onNavigateToTool,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
}) {
  const { t10 } = useSubpageLang();

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/60 p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#FBBF24]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26C.pqcrm_discT)}
          </h3>
        </div>
        <p className="text-sm text-amber-50/90 leading-relaxed">{t10(D26C.pqcrm_discB)}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { title: t10(D26C.pqcrm_m1t), desc: t10(D26C.pqcrm_m1d), accent: 'text-[#F59E0B] border-[#F59E0B]/45' },
          { title: t10(D26C.pqcrm_m2t), desc: t10(D26C.pqcrm_m2d), accent: 'text-[#06B6D4] border-[#06B6D4]/45' },
          { title: t10(D26C.pqcrm_m3t), desc: t10(D26C.pqcrm_m3d), accent: 'text-[#00E676] border-[#10B981]/45' },
        ].map((item) => (
          <div
            key={item.title}
            className={`bg-[#0E1621] border rounded-xl p-4 space-y-2 ${item.accent}`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 shrink-0" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                {item.title}
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
          {t10(D26C.pqcrm_itT)}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-white text-xs font-mono font-bold">
              <Building2 className="w-3.5 h-3.5 text-[#06B6D4] shrink-0" />
              <span>{t10(D26C.pqcrm_s1t)}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{t10(D26C.pqcrm_s1d)}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-white text-xs font-mono font-bold">
              <Landmark className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
              <span>{t10(D26C.pqcrm_s2t)}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{t10(D26C.pqcrm_s2d)}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-white text-xs font-mono font-bold">
              <Scale className="w-3.5 h-3.5 text-[#00E676] shrink-0" />
              <span>{t10(D26C.pqcrm_s3t)}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{t10(D26C.pqcrm_s3d)}</p>
          </div>
        </div>
      </section>

      <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#00E676] shrink-0" />
          <span>{t10(D26C.pqcrm_nowT)}</span>
        </h3>
        <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
          <li>{t10(D26C.pqcrm_n1)}</li>
          <li>{t10(D26C.pqcrm_n2)}</li>
          <li>{t10(D26C.pqcrm_n3)}</li>
        </ul>
        <button
          type="button"
          onClick={() => onNavigateToTool('pqc_cbom')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t10(D26C.pqcrm_openCbom)}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </section>
    </div>
  );
}

/* ============================================================================
 * 51. CYBER RESILIENCE ACT (CRA) & PRODOTTI DIGITALI (GRC-13)
 * ========================================================================== */
export function CyberResilienceActSubPage() {
  const { t10 } = useSubpageLang();

  return (
    <div className="space-y-4">
      <section className="bg-[#0E1621] border border-[#06B6D4]/45 rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#06B6D4]">
          <Scale className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26C.cra_hdrT)}
          </h3>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{t10(D26C.cra_hdrB)}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { title: t10(D26C.cra_r1t), desc: t10(D26C.cra_r1d) },
          { title: t10(D26C.cra_r2t), desc: t10(D26C.cra_r2d) },
          { title: t10(D26C.cra_r3t), desc: t10(D26C.cra_r3d) },
        ].map((card) => (
          <section
            key={card.title}
            className="bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-2"
          >
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
              {card.title}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">{card.desc}</p>
          </section>
        ))}
      </div>

      <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/60 p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#FBBF24]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26C.cra_riskT)}
          </h3>
        </div>
        <p className="text-sm text-amber-50/90 leading-relaxed">{t10(D26C.cra_riskB)}</p>
      </section>
    </div>
  );
}

/* ============================================================================
 * 52. SICUREZZA PQC: NOTA ONESTA SU ML-KEM & ML-DSA (QC-21)
 * ========================================================================== */
export function PqcSecurityHonestNoteSubPage({
  onNavigateToTool,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
}) {
  const { t10 } = useSubpageLang();

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-[#0B1F19] border border-[#10B981]/50 p-5 space-y-2">
        <div className="flex items-center gap-2 text-[#00E676]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26C.honest_t)}
          </h3>
        </div>
        <p className="text-sm text-emerald-50/90 leading-relaxed">{t10(D26C.honest_b)}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#06B6D4]">
            <Info className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
              {t10(D26C.honest_c1t)}
            </h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{t10(D26C.honest_c1d)}</p>
        </section>

        <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#F59E0B]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
              {t10(D26C.honest_c2t)}
            </h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{t10(D26C.honest_c2d)}</p>
        </section>
      </div>

      <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#06B6D4] shrink-0" />
          <span>{t10(D26C.honest_linksT)}</span>
        </h3>
        <div className="flex flex-wrap gap-2.5">
          {[
            { target: 'pqc_cbom' as const, label: t10(D26C.honest_btnCbom), primary: true },
            { target: 'pqc_keygen' as const, label: t10(D26C.honest_btnKeys), primary: false },
            { target: 'pqc_locker' as const, label: t10(D26C.honest_btnLocker), primary: false },
            { target: 'pqc_chat' as const, label: t10(D26C.honest_btnChat), primary: false },
          ].map((btn) => (
            <button
              key={btn.target}
              type="button"
              onClick={() => onNavigateToTool(btn.target)}
              className={
                btn.primary
                  ? 'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer'
                  : 'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-[#06B6D4]/50 text-[#06B6D4] text-xs font-mono font-bold transition-colors cursor-pointer'
              }
            >
              <span>{btn.label}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Info } from 'lucide-react';
import { useSubpageLang, type L10 } from '../../lib/cyberHubSubpageI18n';
import type { ModuleFieldBrief } from './moduleFieldBriefsData';

const DEFAULT_DISCLAIMER: L10 = [
  'Approfondimento operativo a scopo informativo non ufficiale: verificare requisiti, date e obblighi con i propri referenti legali, compliance e IT.',
  'Unofficial informational operational brief: verify requirements, dates, and obligations with your legal, compliance, and IT advisors.',
  '非官方信息性实务补充：请结合法务、合规与 IT 顾问核实具体要求、日期与义务。',
  '非公式の情報提供用実務メモです。要件・期限・義務は法務・コンプライアンス・IT担当にご確認ください。',
  '비공식 정보성 실무 보강 안내입니다. 세부 요건·기한·의무는 법무·컴플라이언스·IT 담당자와 확인하세요.',
  'Inoffizielle Praxis-Ergänzung zu Informationszwecken: Anforderungen, Fristen und Pflichten mit Recht, Compliance und IT prüfen.',
  'Complément opérationnel non officiel à titre informatif : validez exigences, dates et obligations avec vos conseils juridiques, conformité et IT.',
  'Nota práctica no oficial con fines informativos: verifica requisitos, fechas y obligaciones con asesoría legal, cumplimiento y TI.',
  'Неофициальная практическая справка: уточняйте требования, сроки и обязательства у юридических, комплаенс- и ИТ-специалистов.',
  'Неофіційна практична довідка: уточнюйте вимоги, строки та зобов’язання у юридичних, комплаєнс- та ІТ-фахівців.',
];

const DATA_IDS = new Set([21, 26, 29, 30, 31, 33, 35, 36, 51]);
const EXTRA_A_IDS = new Set([1, 3, 4, 5, 10, 11, 13, 18, 20, 23, 27]);
const EXTRA_B_IDS = new Set([16, 17, 22, 24, 28, 34, 46, 47, 48, 52]);

const briefCache: Record<number, ModuleFieldBrief | null> = {};

async function loadBriefForModule(moduleId: number): Promise<ModuleFieldBrief | null> {
  if (Object.prototype.hasOwnProperty.call(briefCache, moduleId)) {
    return briefCache[moduleId];
  }
  let entry: ModuleFieldBrief | null = null;
  if (DATA_IDS.has(moduleId)) {
    const mod = await import('./moduleFieldBriefsData');
    entry = mod.MODULE_FIELD_BRIEFS[moduleId] ?? null;
  } else if (EXTRA_A_IDS.has(moduleId)) {
    const mod = await import('./moduleFieldBriefsExtraA');
    entry = mod.MODULE_FIELD_BRIEFS_EXTRA_A[moduleId] ?? null;
  } else if (EXTRA_B_IDS.has(moduleId)) {
    const mod = await import('./moduleFieldBriefsExtraB');
    entry = mod.MODULE_FIELD_BRIEFS_EXTRA_B[moduleId] ?? null;
  }
  briefCache[moduleId] = entry;
  return entry;
}

export function ModuleFieldBriefPanel({ moduleId }: { moduleId: number }) {
  const { t10 } = useSubpageLang();
  const hasBrief = DATA_IDS.has(moduleId) || EXTRA_A_IDS.has(moduleId) || EXTRA_B_IDS.has(moduleId);
  const [brief, setBrief] = useState<ModuleFieldBrief | null>(() =>
    hasBrief && Object.prototype.hasOwnProperty.call(briefCache, moduleId)
      ? briefCache[moduleId]
      : null
  );

  useEffect(() => {
    if (!hasBrief) {
      setBrief(null);
      return;
    }
    if (Object.prototype.hasOwnProperty.call(briefCache, moduleId)) {
      setBrief(briefCache[moduleId]);
      return;
    }
    let cancelled = false;
    setBrief(null);
    loadBriefForModule(moduleId)
      .then((loaded) => {
        if (!cancelled) setBrief(loaded);
      })
      .catch(() => {
        if (!cancelled) setBrief(null);
      });
    return () => {
      cancelled = true;
    };
  }, [moduleId, hasBrief]);

  if (!hasBrief || !brief) return null;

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
          <span>{t10(brief.note ?? DEFAULT_DISCLAIMER)}</span>
        </p>
      </div>
    </section>
  );
}

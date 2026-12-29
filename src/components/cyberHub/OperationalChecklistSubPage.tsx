import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FolderCheck,
  RotateCcw,
  Target,
} from 'lucide-react';
import type { L10 } from '../../lib/cyberHubSubpageI18n';
import { pick10 } from '../../lib/cyberHubSubpageI18n';
import { useTranslation } from '../../lib/TranslationContext';
import { PLAYBOOK_LABELS } from './operationalPlaybooksTypes';
import { PLAYBOOKS_PART_A } from './operationalPlaybooksPartA';
import { PLAYBOOKS_PART_B } from './operationalPlaybooksPartB';

const ALL_PLAYBOOKS = {
  ...PLAYBOOKS_PART_A,
  ...PLAYBOOKS_PART_B,
};

interface Props {
  moduleId: number;
  scopeLabel: string;
  scopeText: string;
  deliverablesLabel: string;
  deliverables: string[];
  extraFooter?: React.ReactNode;
}

const CHECKLIST_UI: Record<string, L10> = {
  readinessTitle: [
    'Autovalutazione operativa rapida (solo locale nel browser)',
    'Quick operational self-assessment (local browser only)',
    '快速运维自评（仅浏览器本地）',
    'クイック運用セルフチェック（ブラウザ内のみ）',
    '빠른 운영 자가 점검(브라우저 로컬 전용)',
    'Schnelle Betriebs-Selbsteinschätzung (nur lokal im Browser)',
    'Auto-évaluation opérationnelle rapide (locale dans le navigateur)',
    'Autoevaluación operativa rápida (solo local en el navegador)',
    'Быстрая операционная самооценка (только локально в браузере)',
    'Швидка операційна самооцінка (лише локально в браузері)',
  ],
  completedLabel: [
    'Controlli confermati',
    'Confirmed controls',
    '已确认项',
    '確認済み項目',
    '확인된 항목',
    'Bestätigte Kontrollen',
    'Contrôles confirmés',
    'Controles confirmados',
    'Подтверждённые меры',
    'Підтверджені заходи',
  ],
  resetBtn: [
    'Azzera checklist',
    'Reset checklist',
    '重置清单',
    'チェックをリセット',
    '체크리스트 초기화',
    'Checkliste zurücksetzen',
    'Réinitialiser',
    'Reiniciar lista',
    'Сбросить список',
    'Скинути список',
  ],
  statusCritical: [
    'Priorità alta: avvia le verifiche principali.',
    'High priority: start the core checks.',
    '高优先级：立即启动核心核查。',
    '高優先度：主要確認を開始してください。',
    '높음: 핵심 점검부터 시작하세요.',
    'Hohe Priorität: Kernprüfungen starten.',
    'Priorité haute : lancez les vérifications clés.',
    'Prioridad alta: inicia los controles clave.',
    'Высокий приоритет: начните базовые проверки.',
    'Високий пріоритет: почніть базові перевірки.',
  ],
  statusProgress: [
    'In corso: completa i punti residui.',
    'In progress: complete the remaining items.',
    '进行中：请补全剩余事项。',
    '進行中：残りの項目を完了してください。',
    '진행 중: 남은 항목을 완료하세요.',
    'In Bearbeitung: offene Punkte abschließen.',
    'En cours : complétez les points restants.',
    'En curso: completa los puntos pendientes.',
    'В процессе: закройте оставшиеся пункты.',
    'У процесі: закрийте решту пунктів.',
  ],
  statusReady: [
    'Ottimo: tutti i controlli della scheda sono confermati.',
    'Ready: all controls in this card are confirmed.',
    '完成：本卡片所有控制项已确认。',
    '完了：このカードの全項目が確認済みです。',
    '완료: 이 카드의 모든 점검이 확인되었습니다.',
    'Bereit: alle Kontrollen dieser Karte bestätigt.',
    'Prêt : tous les contrôles de cette fiche sont confirmés.',
    'Listo: todos los controles de esta ficha están confirmados.',
    'Готово: все меры этой карточки подтверждены.',
    'Готово: усі заходи цієї картки підтверджено.',
  ],
  hintLocal: [
    'Nessun dato viene inviato o salvato su server esterni: spunta i requisiti già presidiati per stimare la copertura della tua organizzazione.',
    'No data is sent or stored on external servers: check off controls already in place to estimate your organization’s coverage.',
    '不会向外部服务器发送或存储任何数据：勾选已落实的要求以估算覆盖度。',
    '外部サーバーへ送信・保存はされません。実施済みの項目にチェックを入れて充足度を確認できます。',
    '외부 서버로 전송되거나 저장되지 않습니다. 이미 갖춰진 항목을 체크해 대응 수준을 확인하세요.',
    'Es werden keine Daten an externe Server gesendet: Haken Sie umgesetzte Kontrollen ab, um die Abdeckung einzuschätzen.',
    'Aucune donnée n’est envoyée vers un serveur externe : cochez les contrôles déjà en place pour estimer votre couverture.',
    'No se envía ni almacena nada en servidores externos: marca los controles ya implementados para estimar tu cobertura.',
    'Данные не отправляются на внешние серверы: отметьте уже выполненные меры для оценки покрытия.',
    'Дані не надсилаються на зовнішні сервери: позначте виконані заходи для оцінки покриття.',
  ],
};

export function OperationalChecklistSubPage({
  moduleId,
  scopeLabel,
  scopeText,
  deliverablesLabel,
  deliverables,
  extraFooter,
}: Props) {
  const { language } = useTranslation();
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const playbook = ALL_PLAYBOOKS[moduleId];

  useEffect(() => {
    setChecked({});
  }, [moduleId]);

  const allChecks = playbook
    ? [...deliverables, ...playbook.extraChecks.map((entry) => pick10(entry, language))]
    : deliverables;

  const toggle = (idx: number) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const reset = () => setChecked({});

  const total = allChecks.length;
  const doneCount = allChecks.reduce((acc, _, i) => acc + (checked[i] ? 1 : 0), 0);
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const statusTone =
    pct === 100
      ? 'text-[#00E676] border-[#10B981]/50 bg-[#072119]'
      : pct >= 50
      ? 'text-[#FBBF24] border-[#F59E0B]/50 bg-[#1A160B]'
      : 'text-[#06B6D4] border-[#06B6D4]/40 bg-[#0B111A]';

  const statusMsg =
    pct === 100
      ? pick10(CHECKLIST_UI.statusReady, language)
      : pct >= 50
      ? pick10(CHECKLIST_UI.statusProgress, language)
      : pick10(CHECKLIST_UI.statusCritical, language);

  return (
    <div className="space-y-4">
      <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-2.5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
          {scopeLabel}
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">{scopeText}</p>
        {playbook && (
          <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
            <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#06B6D4] shrink-0" />
              <span>{pick10(PLAYBOOK_LABELS.overviewTitle, language)}</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {pick10(playbook.overview, language)}
            </p>
          </div>
        )}
      </section>

      {playbook && (
        <>
          {/* 3-phase operational playbook */}
          <section className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#06B6D4] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>{pick10(PLAYBOOK_LABELS.phasesTitle, language)}</span>
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
              {playbook.phases.map((phase, pIdx) => (
                <div
                  key={`${moduleId}-phase-${pIdx}`}
                  className="rounded-lg bg-[#0B111A] border border-slate-800 p-4 space-y-2.5 flex flex-col"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#F59E0B]">
                      {pick10(phase.horizon, language)}
                    </span>
                    <h4 className="text-xs sm:text-sm font-mono font-bold text-white leading-snug">
                      {pick10(phase.title, language)}
                    </h4>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                    {phase.steps.map((step, sIdx) => (
                      <li key={`${moduleId}-p${pIdx}-s${sIdx}`}>{pick10(step, language)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Reference KPIs */}
          <section className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#00E676] flex items-center gap-2">
                <Target className="w-4 h-4 shrink-0" />
                <span>{pick10(PLAYBOOK_LABELS.kpiTitle, language)}</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {playbook.kpis.map((kpi, kIdx) => (
                <div
                  key={`${moduleId}-kpi-${kIdx}`}
                  className="rounded-lg bg-[#0E1621] border border-slate-800 p-3.5 space-y-1"
                >
                  <span className="text-[11px] font-mono text-slate-400 block">
                    {pick10(kpi.metric, language)}
                  </span>
                  <span className="text-lg font-mono font-bold text-[#00E676] tabular-nums block">
                    {kpi.target}
                  </span>
                  <span className="text-[11px] text-slate-400 block">
                    {pick10(kpi.note, language)}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              {pick10(PLAYBOOK_LABELS.illustrativeNote, language)}
            </p>
          </section>

          {/* Pitfalls + Artifacts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl bg-[#1A160B] border border-[#F59E0B]/45 p-5 space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FBBF24] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{pick10(PLAYBOOK_LABELS.pitfallsTitle, language)}</span>
              </h3>
              <ul className="space-y-2 text-xs text-amber-50/90 leading-relaxed list-disc pl-4">
                {playbook.pitfalls.map((pitfall, idx) => (
                  <li key={`${moduleId}-pit-${idx}`}>{pick10(pitfall, language)}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl bg-[#0E1621] border border-slate-800 p-5 space-y-2.5">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#8B5CF6] flex items-center gap-2">
                <FolderCheck className="w-4 h-4 shrink-0" />
                <span>{pick10(PLAYBOOK_LABELS.artifactsTitle, language)}</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-200 leading-relaxed list-disc pl-4">
                {playbook.artifacts.map((art, idx) => (
                  <li key={`${moduleId}-art-${idx}`}>{pick10(art, language)}</li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}

      {/* Interactive local self-assessment checklist */}
      <section
        id={`cyber-hub-checklist-${moduleId}`}
        className="bg-[#0B111A] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#10B981]">
              {deliverablesLabel}
              {playbook ? ` · ${pick10(PLAYBOOK_LABELS.deepCheckTitle, language)}` : ''}
            </h3>
            <p className="text-xs text-slate-400">
              {pick10(CHECKLIST_UI.readinessTitle, language)}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-bold text-white tabular-nums">
              {pick10(CHECKLIST_UI.completedLabel, language)}: {doneCount}/{total} ({pct}%)
            </span>
            {doneCount > 0 && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0E1621] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{pick10(CHECKLIST_UI.resetBtn, language)}</span>
              </button>
            )}
          </div>
        </div>

        <progress
          value={doneCount}
          max={Math.max(1, total)}
          aria-label={`${pick10(CHECKLIST_UI.completedLabel, language)} ${doneCount}/${total}`}
          className="w-full h-2 rounded-full overflow-hidden accent-[#10B981] bg-slate-800 [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-[#10B981] [&::-webkit-progress-value]:transition-all [&::-moz-progress-bar]:bg-[#10B981]"
        />

        <div className={`rounded-lg border px-3.5 py-2 text-xs font-mono ${statusTone}`}>
          {statusMsg}
        </div>

        <ul className="space-y-2">
          {allChecks.map((item, idx) => {
            const isChecked = !!checked[idx];
            return (
              <li key={`${moduleId}-${idx}`}>
                <label
                  className={`flex items-start gap-3 rounded-lg border p-3 text-sm leading-relaxed cursor-pointer transition-colors ${
                    isChecked
                      ? 'bg-[#072119]/70 border-[#10B981]/55 text-emerald-50'
                      : 'bg-[#0E1621] border-slate-800 hover:border-slate-600 text-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggle(idx)}
                    className="mt-1 h-4 w-4 accent-[#10B981] shrink-0 cursor-pointer"
                  />
                  <span className="flex-1">{item}</span>
                  {isChecked && (
                    <CheckCircle2 className="w-4 h-4 text-[#00E676] shrink-0 mt-0.5" />
                  )}
                </label>
              </li>
            );
          })}
        </ul>

        <p className="text-[11px] text-slate-400">
          {pick10(CHECKLIST_UI.hintLocal, language)}
        </p>

        {extraFooter}
      </section>
    </div>
  );
}

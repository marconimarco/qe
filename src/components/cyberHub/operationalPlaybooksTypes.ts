import type { L10 } from '../../lib/cyberHubSubpageI18n';

export interface PlaybookPhase {
  horizon: L10;
  title: L10;
  steps: readonly L10[];
}

export interface PlaybookKpi {
  metric: L10;
  target: string;
  note: L10;
}

export interface OperationalPlaybook {
  overview: L10;
  phases: readonly [PlaybookPhase, PlaybookPhase, PlaybookPhase];
  kpis: readonly [PlaybookKpi, PlaybookKpi, PlaybookKpi];
  pitfalls: readonly L10[];
  extraChecks: readonly L10[];
  artifacts: readonly L10[];
}

export const PLAYBOOK_LABELS: Record<string, L10> = {
  overviewTitle: [
    'Inquadramento pratico',
    'Practical overview',
    '实务概述',
    '実務概要',
    '실무 개요',
    'Praxisüberblick',
    'Aperçu pratique',
    'Enfoque práctico',
    'Практический обзор',
    'Практичний огляд',
  ],
  phasesTitle: [
    'Piano operativo in 3 fasi',
    '3-phase operational playbook',
    '三阶段操作手册',
    '3フェーズ運用プレイブック',
    '3단계 운영 플레이북',
    '3-Phasen-Betriebsplan',
    'Plan opérationnel en 3 phases',
    'Plan operativo en 3 fases',
    'План действий в 3 фазы',
    'Операційний план у 3 фази',
  ],
  kpiTitle: [
    'Indicatori guida (valori indicativi / dimostrativi)',
    'Reference KPIs (illustrative / target values)',
    '参考指标（示例/目标值）',
    '参考指標（例示・目標値）',
    '참고 지표(예시/목표값)',
    'Richt-KPIs (demonstrative Zielwerte)',
    'Indicateurs repères (valeurs indicatives)',
    'Indicadores guía (valores ilustrativos)',
    'Ориентировочные KPI (демонстрационные значения)',
    'Орієнтовні KPI (демонстраційні значення)',
  ],
  pitfallsTitle: [
    'Errori frequenti da evitare',
    'Common pitfalls to avoid',
    '常见误区与避坑',
    '避けるべき典型的な落とし穴',
    '피해야 할 흔한 실수',
    'Häufige Fehler vermeiden',
    'Erreurs fréquentes à éviter',
    'Errores frecuentes a evitar',
    'Частые ошибки, которых стоит избегать',
    'Часті помилки, яких варто уникати',
  ],
  artifactsTitle: [
    'Documenti e prove consigliate',
    'Recommended records & evidence',
    '建议留存文档与证据',
    '推奨ドキュメント・証跡',
    '권장 문서 및 증빙',
    'Empfohlene Nachweise & Unterlagen',
    'Documents et preuves recommandés',
    'Documentos y evidencias recomendados',
    'Рекомендуемые документы и доказательства',
    'Рекомендовані документи та докази',
  ],
  deepCheckTitle: [
    'Controlli operativi aggiuntivi',
    'Additional operational checks',
    '补充运维检查项',
    '追加の運用チェック項目',
    '추가 운영 점검 항목',
    'Zusätzliche Betriebskontrollen',
    'Contrôles opérationnels complémentaires',
    'Controles operativos adicionales',
    'Дополнительные операционные проверки',
    'Додаткові операційні перевірки',
  ],
  illustrativeNote: [
    'Valori di riferimento dimostrativi: adattare soglie e frequenze alla dimensione, al settore e al profilo di rischio reale.',
    'Illustrative reference targets: tailor thresholds and cadence to your actual size, sector, and risk profile.',
    '以下为示例参考目标：请结合组织规模、行业与真实风险画像调整阈值与频率。',
    '例示用の参考目標です。組織規模・業種・リスクプロファイルに合わせて調整してください。',
    '예시 참고 목표입니다. 조직 규모, 업종, 실제 위험 수준에 맞춰 조정하세요.',
    'Demonstrative Zielwerte: Schwellen und Intervalle an Größe, Branche und Risikoprofil anpassen.',
    'Valeurs repères indicatives : adaptez seuils et fréquences à votre taille, secteur et profil de risque.',
    'Objetivos ilustrativos de referencia: adapta umbrales y frecuencias a tu tamaño, sector y riesgo real.',
    'Демонстрационные ориентиры: адаптируйте пороги и периодичность под размер, отрасль и профиль риска.',
    'Демонстраційні орієнтири: адаптуйте пороги та періодичність під розмір, галузь і профіль ризику.',
  ],
};

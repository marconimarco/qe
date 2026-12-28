import { LanguageCode } from '../types';
import { CyberHubModule, CyberModuleStatus, CyberTabId, CyberUrgency } from '../data/cyberHubModules';
import { CyberModuleTranslationMap } from '../data/cyberHubModuleTranslationTypes';
import { CYBER_HUB_MODULES_DE, CYBER_HUB_MODULES_EN } from '../data/cyberHubModuleTranslationsEnDe';
import { CYBER_HUB_MODULES_ES, CYBER_HUB_MODULES_FR } from '../data/cyberHubModuleTranslationsFrEs';
import {
  CYBER_HUB_MODULES_JA,
  CYBER_HUB_MODULES_KO,
  CYBER_HUB_MODULES_ZH,
} from '../data/cyberHubModuleTranslationsZhJaKo';
import { CYBER_HUB_MODULES_RU, CYBER_HUB_MODULES_UK } from '../data/cyberHubModuleTranslationsRuUk';
import { CYBER_HUB_MODULES_DEC2026B } from '../data/cyberHubModuleTranslationsDec2026b';
import { CYBER_HUB_MODULES_BCG } from '../data/cyberHubModuleTranslationsBcg';
import { CYBER_HUB_MODULES_DEC2026C } from '../data/cyberHubModuleTranslationsDec2026c';

const MODULE_TRANSLATIONS_BY_LANG: Partial<Record<LanguageCode, CyberModuleTranslationMap>> = {
  en: CYBER_HUB_MODULES_EN,
  de: CYBER_HUB_MODULES_DE,
  fr: CYBER_HUB_MODULES_FR,
  es: CYBER_HUB_MODULES_ES,
  zh: CYBER_HUB_MODULES_ZH,
  ja: CYBER_HUB_MODULES_JA,
  ko: CYBER_HUB_MODULES_KO,
  ru: CYBER_HUB_MODULES_RU,
  uk: CYBER_HUB_MODULES_UK,
};

export const CYBER_HUB_LAST_UPDATED_ISO = '2026-12-28';
export const CBOM_LAST_SUMMARY_KEY = 'qe_last_cbom_scan_summary';

export interface StoredCbomScanSummary {
  totalAssets: number;
  totalFilesScanned: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  safeCount: number;
  hndlExposedCount: number;
  pqcReadinessPercent: number;
  scannedAt: string;
}

export function readStoredCbomSummary(): StoredCbomScanSummary | null {
  try {
    if (typeof globalThis === 'undefined' || !globalThis.localStorage) return null;
    const raw = globalThis.localStorage.getItem(CBOM_LAST_SUMMARY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredCbomScanSummary>;
    if (
      typeof parsed.totalAssets !== 'number' ||
      typeof parsed.pqcReadinessPercent !== 'number' ||
      typeof parsed.hndlExposedCount !== 'number' ||
      typeof parsed.scannedAt !== 'string'
    ) {
      return null;
    }
    return {
      totalAssets: parsed.totalAssets,
      totalFilesScanned: typeof parsed.totalFilesScanned === 'number' ? parsed.totalFilesScanned : 0,
      criticalCount: typeof parsed.criticalCount === 'number' ? parsed.criticalCount : 0,
      highCount: typeof parsed.highCount === 'number' ? parsed.highCount : 0,
      mediumCount: typeof parsed.mediumCount === 'number' ? parsed.mediumCount : 0,
      safeCount: typeof parsed.safeCount === 'number' ? parsed.safeCount : 0,
      hndlExposedCount: parsed.hndlExposedCount,
      pqcReadinessPercent: parsed.pqcReadinessPercent,
      scannedAt: parsed.scannedAt,
    };
  } catch {
    return null;
  }
}

export function formatCyberHubUpdatedDate(
  language: LanguageCode,
  isoDate: string = CYBER_HUB_LAST_UPDATED_ISO
): string {
  const localeMap: Record<LanguageCode, string> = {
    it: 'it-IT',
    en: 'en-GB',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    de: 'de-DE',
    fr: 'fr-FR',
    es: 'es-ES',
    ru: 'ru-RU',
    uk: 'uk-UA',
  };
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat(localeMap[language] ?? 'it-IT', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export interface CyberHubUiStrings {
  backToEngine: string;
  backToHub: string;
  exportPdfBtn: string;
  headerSubtitle: string;
  activeBadgeSuffix: string;
  totalModulesSuffix: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  allRegulationsLabel: string;
  urgencyLabel: string;
  urgencyAll: string;
  urgencyNow: string;
  urgencyMid: string;
  urgencyLong: string;
  urgencyShortNow: string;
  urgencyShortMid: string;
  urgencyShortLong: string;
  statusFilterLabel: string;
  statusAll: string;
  statusActiveOnly: string;
  statusInactiveOnly: string;
  statusActiveLabel: string;
  statusOnRequestLabel: string;
  statusRoadmapLabel: string;
  tabs: Record<CyberTabId, string>;
  kpiTitleCbom: string;
  kpiTitleDora: string;
  kpiTitleHndl: string;
  kpiTitleAiQpu: string;
  step1Label: string;
  step2Label: string;
  step3Label: string;
  shownModulesPrefix: string;
  shownModulesOf: string;
  resetFiltersBtn: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyBtn: string;
  linkedNodeLabel: string;
  openToolBtn: string;
  requestActivationBtn: string;
  detailsBtn: string;
  pdfToastMsg: string;
  closePdfToastLabel: string;
  guideBoxTitle: string;
  guideBoxBody: string;
  updatedAtPrefix: string;
  demoValuesBadge: string;
  realScanBadge: string;
  kpiDisclaimer: string;
  urgentInactiveBanner: string;
  expectedDateLabel: string;
  consultingPathLabel: string;
  consultingPathDefault: string;
  nextActionsTitle: string;
  nextActionsSubtitle: string;
  summaryLabels: {
    activeModules: string;
    urgentActive: string;
    urgentInactive: string;
  };
  actionPlanLabels: {
    heading: string;
    whatToDo: string;
    deadline: string;
    owner: string;
    evidence: string;
    riskIfSkipped: string;
    openPlanBtn: string;
    closePlanBtn: string;
    scopeLabel: string;
    deliverablesLabel: string;
    openLinkedToolBtn: string;
  };
  kpiLabels: {
    cbomRealDesc: string;
    hndlRealDesc: string;
    cbomDemoValue: string;
    doraDemoValue: string;
    hndlDemoValue: string;
    aiQpuValue: string;
    cbomDemoDesc: string;
    doraDemoDesc: string;
    hndlDemoDesc: string;
    aiQpuDemoDesc: string;
  };
}

const CYBER_HUB_UI: Record<LanguageCode, CyberHubUiStrings> = {
  it: {
    backToEngine: 'Torna a Quantum Engine',
    backToHub: 'Torna a Cyber in Quantum Hub',
    exportPdfBtn: 'Esporta Report CDA / Audit (PDF)',
    headerSubtitle:
      'Control room integrata per resilienza operativa, difesa AI e transizione post-quantistica.',
    activeBadgeSuffix: 'ATTIVI',
    totalModulesSuffix: 'MODULI TOTALI',
    searchPlaceholder:
      'Cerca per titolo, descrizione, acronimo o normativa (es. DORA, CBOM, Deepfake, IBM, CINECA)...',
    clearSearchLabel: 'Cancella ricerca',
    allRegulationsLabel: 'Tutte le normative',
    urgencyLabel: 'Urgenza:',
    urgencyAll: 'Tutti',
    urgencyNow: 'Urgente Adesso',
    urgencyMid: 'Prossimi 2–4 Anni',
    urgencyLong: 'Medio-Lungo Termine',
    urgencyShortNow: 'URGENTE',
    urgencyShortMid: '2–4 ANNI',
    urgencyShortLong: 'LUNGO TERMINE',
    statusFilterLabel: 'Stato:',
    statusAll: 'Tutti',
    statusActiveOnly: 'Attivi',
    statusInactiveOnly: 'Non ancora attivi',
    statusActiveLabel: 'ATTIVO',
    statusOnRequestLabel: 'SU RICHIESTA',
    statusRoadmapLabel: 'ROADMAP',
    tabs: {
      panoramica: 'Panoramica',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC & Legal',
      soc_antifrode: 'SOC & Antifrode',
      identity_pay: 'Identity & Pay',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'INVENTARIO CBOM',
    kpiTitleDora: 'CONFORMITÀ DORA / NIS2',
    kpiTitleHndl: 'RISCHIO HNDL',
    kpiTitleAiQpu: 'DIFESA AI & QPU',
    step1Label: 'Inventario CBOM',
    step2Label: 'Valutazione Rischio HNDL',
    step3Label: 'Migrazione & Cassaforte PQC',
    shownModulesPrefix: 'Moduli visualizzati:',
    shownModulesOf: 'su',
    resetFiltersBtn: 'Reimposta filtri',
    emptyTitle: 'Nessun modulo corrisponde ai filtri selezionati',
    emptyDesc:
      'Modifica la ricerca testuale, cambia normativa o torna alla vista completa di tutti i moduli.',
    emptyBtn: 'Mostra tutti i moduli',
    linkedNodeLabel: 'Nodo Collegato',
    openToolBtn: 'Apri Strumento →',
    requestActivationBtn: 'Richiedi Attivazione →',
    detailsBtn: 'Dettagli →',
    pdfToastMsg: 'Report CDA / Audit generato e scaricato ({file}) con {count} moduli inclusi.',
    closePdfToastLabel: 'Chiudi notifica PDF',
    guideBoxTitle: 'Guida informativa',
    guideBoxBody:
      'Guida informativa. I contenuti di questa pagina hanno scopo esclusivamente informativo e divulgativo: non sono documenti ufficiali, non costituiscono certificazione, audit o parere legale/tecnico, e non garantiscono conformità a normative o standard. Norme, scadenze e tecnologie cambiano nel tempo: prima di prendere decisioni, verifica sempre sulle fonti ufficiali e con professionisti qualificati. Gli indicatori mostrati, se non derivano da tue misurazioni, sono valori dimostrativi.',
    updatedAtPrefix: 'Contenuti aggiornati al',
    demoValuesBadge: 'Valori dimostrativi',
    realScanBadge: 'Da scansione CBOM locale del',
    kpiDisclaimer: 'Indicatore orientativo, non sostituisce audit e parere legale',
    urgentInactiveBanner: 'Intervento urgente consigliato, modulo non ancora attivo in piattaforma',
    expectedDateLabel: 'Previsione rilascio',
    consultingPathLabel: 'Percorso consigliato',
    consultingPathDefault: 'Avvia valutazione con consulente cyber/legale o team interno IT',
    nextActionsTitle: 'Prossime azioni consigliate',
    nextActionsSubtitle: 'Priorità ordinate per urgenza per chiudere subito i gap principali',
    summaryLabels: {
      activeModules: 'Moduli attivi',
      urgentActive: 'Urgenti attivi',
      urgentInactive: 'Urgenti non ancora attivi',
    },
    actionPlanLabels: {
      heading: "Piano d'azione operativo",
      whatToDo: 'Cosa fare',
      deadline: 'Entro quando',
      owner: 'Responsabile',
      evidence: 'Prova da conservare',
      riskIfSkipped: 'Cosa succede se non si fa',
      openPlanBtn: "Piano d'azione",
      closePlanBtn: 'Chiudi piano',
      scopeLabel: 'Perimetro operativo',
      deliverablesLabel: 'Output e evidenze attese',
      openLinkedToolBtn: 'Apri strumento collegato',
    },
    kpiLabels: {
      cbomRealDesc: 'Prontezza PQC rilevata da scansione CBOM locale',
      hndlRealDesc: 'Asset esposti a rischio HNDL nella scansione locale',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'ATTIVA',
      cbomDemoDesc: 'Asset crittografici mappati (esempio)',
      doraDemoDesc: 'Requisiti tecnici soddisfatti (esempio)',
      hndlDemoDesc: 'Archivi a lunga conservazione esposti (esempio)',
      aiQpuDemoDesc: 'Connessione configurabile verso IBM QPU & CINECA NOx/Soul',
    },
  },
  en: {
    backToEngine: 'Back to Quantum Engine',
    backToHub: 'Back to Cyber in Quantum Hub',
    exportPdfBtn: 'Export Board / Audit Report (PDF)',
    headerSubtitle:
      'Integrated control room for operational resilience, AI defense, and post-quantum transition.',
    activeBadgeSuffix: 'ACTIVE',
    totalModulesSuffix: 'TOTAL MODULES',
    searchPlaceholder:
      'Search by title, description, acronym or regulation (e.g. DORA, CBOM, Deepfake, IBM, CINECA)...',
    clearSearchLabel: 'Clear search',
    allRegulationsLabel: 'All regulations',
    urgencyLabel: 'Urgency:',
    urgencyAll: 'All',
    urgencyNow: 'Urgent Now',
    urgencyMid: 'Next 2–4 Years',
    urgencyLong: 'Medium-Long Term',
    urgencyShortNow: 'URGENT',
    urgencyShortMid: '2–4 YEARS',
    urgencyShortLong: 'LONG TERM',
    statusFilterLabel: 'Status:',
    statusAll: 'All',
    statusActiveOnly: 'Active',
    statusInactiveOnly: 'Not yet active',
    statusActiveLabel: 'ACTIVE',
    statusOnRequestLabel: 'ON REQUEST',
    statusRoadmapLabel: 'ROADMAP',
    tabs: {
      panoramica: 'Overview',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC & Legal',
      soc_antifrode: 'SOC & Anti-Fraud',
      identity_pay: 'Identity & Pay',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'CBOM INVENTORY',
    kpiTitleDora: 'DORA / NIS2 COMPLIANCE',
    kpiTitleHndl: 'HNDL RISK',
    kpiTitleAiQpu: 'AI & QPU DEFENSE',
    step1Label: 'CBOM Inventory',
    step2Label: 'HNDL Risk Assessment',
    step3Label: 'Migration & PQC Locker',
    shownModulesPrefix: 'Modules shown:',
    shownModulesOf: 'of',
    resetFiltersBtn: 'Reset filters',
    emptyTitle: 'No module matches the selected filters',
    emptyDesc: 'Adjust your search text, change regulation, or return to the full module catalog.',
    emptyBtn: 'Show all modules',
    linkedNodeLabel: 'Linked Node',
    openToolBtn: 'Open Tool →',
    requestActivationBtn: 'Request Activation →',
    detailsBtn: 'Details →',
    pdfToastMsg: 'Board / Audit PDF report generated and downloaded ({file}) with {count} modules.',
    closePdfToastLabel: 'Close PDF notification',
    guideBoxTitle: 'Informational Guide',
    guideBoxBody:
      'Informational guide. The contents of this page are strictly for informational and educational purposes: they are not official documents, do not constitute certification, audit, or legal/technical advice, and do not guarantee compliance with regulations or standards. Rules, deadlines, and technologies evolve over time: before making decisions, always verify official sources and consult qualified professionals. Unless derived from your own measurements, displayed indicators are illustrative demo values.',
    updatedAtPrefix: 'Content updated on',
    demoValuesBadge: 'Demo values',
    realScanBadge: 'From local CBOM scan on',
    kpiDisclaimer: 'Indicative metric only, does not replace an audit or legal advice',
    urgentInactiveBanner: 'Urgent action recommended, module not yet active on the platform',
    expectedDateLabel: 'Expected availability',
    consultingPathLabel: 'Recommended path',
    consultingPathDefault: 'Start an assessment with a cyber/legal advisor or internal IT team',
    nextActionsTitle: 'Recommended next actions',
    nextActionsSubtitle: 'Top priorities ordered by urgency to close immediate gaps first',
    summaryLabels: {
      activeModules: 'Active modules',
      urgentActive: 'Active urgent',
      urgentInactive: 'Urgent not yet active',
    },
    actionPlanLabels: {
      heading: 'Operational action plan',
      whatToDo: 'What to do',
      deadline: 'By when',
      owner: 'Owner',
      evidence: 'Evidence to keep',
      riskIfSkipped: 'What happens if skipped',
      openPlanBtn: 'Action plan',
      closePlanBtn: 'Hide plan',
      scopeLabel: 'Operational scope',
      deliverablesLabel: 'Expected outputs & evidence',
      openLinkedToolBtn: 'Open linked tool',
    },
    kpiLabels: {
      cbomRealDesc: 'PQC readiness from local CBOM scan',
      hndlRealDesc: 'Assets exposed to HNDL risk in local scan',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'ACTIVE',
      cbomDemoDesc: 'Mapped cryptographic assets (sample)',
      doraDemoDesc: 'Technical requirements met (sample)',
      hndlDemoDesc: 'Exposed long-retention archives (sample)',
      aiQpuDemoDesc: 'Configurable link to IBM QPU & CINECA NOx/Soul',
    },
  },
  zh: {
    backToEngine: '返回 Quantum Engine',
    backToHub: '返回 Cyber in Quantum Hub',
    exportPdfBtn: '导出董事会 / 审计报告 (PDF)',
    headerSubtitle: '面向运营韧性、AI 防御与后量子迁移的一体化控制中心。',
    activeBadgeSuffix: '已启用',
    totalModulesSuffix: '模块总数',
    searchPlaceholder: '按标题、描述、缩写或法规搜索（如 DORA、CBOM、Deepfake、IBM、CINECA）...',
    clearSearchLabel: '清除搜索',
    allRegulationsLabel: '所有法规',
    urgencyLabel: '紧急程度：',
    urgencyAll: '全部',
    urgencyNow: '立即处理',
    urgencyMid: '未来 2–4 年',
    urgencyLong: '中长期',
    urgencyShortNow: '紧急',
    urgencyShortMid: '2–4 年',
    urgencyShortLong: '长期',
    statusFilterLabel: '状态：',
    statusAll: '全部',
    statusActiveOnly: '已启用',
    statusInactiveOnly: '尚未启用',
    statusActiveLabel: '已启用',
    statusOnRequestLabel: '按需开通',
    statusRoadmapLabel: '路线图',
    tabs: {
      panoramica: '概览',
      quantum_crypto: '量子与密码',
      grc_legal: '合规与法务',
      soc_antifrode: 'SOC 与反欺诈',
      identity_pay: '身份与支付',
      managed_academy: '托管与学院',
    },
    kpiTitleCbom: 'CBOM 资产清单',
    kpiTitleDora: 'DORA / NIS2 合规',
    kpiTitleHndl: 'HNDL 风险',
    kpiTitleAiQpu: 'AI 与 QPU 防御',
    step1Label: 'CBOM 清单',
    step2Label: 'HNDL 风险评估',
    step3Label: '迁移与 PQC 保险箱',
    shownModulesPrefix: '当前显示：',
    shownModulesOf: '/',
    resetFiltersBtn: '重置筛选',
    emptyTitle: '没有符合所选条件的模块',
    emptyDesc: '请调整搜索关键词、法规筛选或返回查看全部模块。',
    emptyBtn: '显示全部模块',
    linkedNodeLabel: '关联节点',
    openToolBtn: '打开工具 →',
    requestActivationBtn: '申请启用 →',
    detailsBtn: '查看详情 →',
    pdfToastMsg: '已生成并下载董事会 / 审计 PDF 报告（{file}），包含 {count} 个模块。',
    closePdfToastLabel: '关闭 PDF 提示',
    guideBoxTitle: '参考指南',
    guideBoxBody:
      '参考指南。本页面内容仅用于信息参考与科普说明：并非官方文件，不构成认证、审计或法律/技术意见，亦不保证符合任何法规或标准。法规、期限与技术会随时间变化：在做出决策前，请务必核查官方来源并咨询专业人士。除非来自您的实际测量，否则所展示指标均为演示值。',
    updatedAtPrefix: '内容更新于',
    demoValuesBadge: '演示数值',
    realScanBadge: '来自本地 CBOM 扫描：',
    kpiDisclaimer: '仅供参考指标，不能替代审计或法律意见',
    urgentInactiveBanner: '建议紧急处理，该模块尚未在平台启用',
    expectedDateLabel: '预计上线时间',
    consultingPathLabel: '建议路径',
    consultingPathDefault: '请联系网络安全/法律顾问或内部 IT 团队启动评估',
    nextActionsTitle: '建议的下一步行动',
    nextActionsSubtitle: '按紧急程度排序的首要行动项',
    summaryLabels: {
      activeModules: '已启用模块',
      urgentActive: '紧急且已启用',
      urgentInactive: '紧急但尚未启用',
    },
    actionPlanLabels: {
      heading: '操作行动计划',
      whatToDo: '需要做什么',
      deadline: '完成期限',
      owner: '负责人',
      evidence: '需留存的证据',
      riskIfSkipped: '未执行的风险',
      openPlanBtn: '行动计划',
      closePlanBtn: '收起计划',
      scopeLabel: '适用范围',
      deliverablesLabel: '预期产出与证据',
      openLinkedToolBtn: '打开关联工具',
    },
    kpiLabels: {
      cbomRealDesc: '基于本地 CBOM 扫描的 PQC 就绪度',
      hndlRealDesc: '本地扫描中暴露于 HNDL 风险的资产',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: '已启用',
      cbomDemoDesc: '已映射加密资产（示例）',
      doraDemoDesc: '满足的技术要求（示例）',
      hndlDemoDesc: '长期保存的暴露归档（示例）',
      aiQpuDemoDesc: '可配置连接至 IBM QPU 与 CINECA NOx/Soul',
    },
  },
  ja: {
    backToEngine: 'Quantum Engine に戻る',
    backToHub: 'Cyber in Quantum Hub に戻る',
    exportPdfBtn: '取締役会 / 監査レポート出力 (PDF)',
    headerSubtitle: '運用レジリエンス、AI 防御、耐量子暗号移行のための統合コントロールルーム。',
    activeBadgeSuffix: '有効',
    totalModulesSuffix: '総モジュール数',
    searchPlaceholder: 'タイトル、説明、略語、規制で検索（例: DORA, CBOM, Deepfake, IBM, CINECA）...',
    clearSearchLabel: '検索をクリア',
    allRegulationsLabel: 'すべての規制',
    urgencyLabel: '緊急度:',
    urgencyAll: 'すべて',
    urgencyNow: '今すぐ対応',
    urgencyMid: '今後 2〜4 年',
    urgencyLong: '中長期',
    urgencyShortNow: '緊急',
    urgencyShortMid: '2〜4年',
    urgencyShortLong: '長期',
    statusFilterLabel: '状態:',
    statusAll: 'すべて',
    statusActiveOnly: '有効',
    statusInactiveOnly: '未有効',
    statusActiveLabel: '有効',
    statusOnRequestLabel: '要相談',
    statusRoadmapLabel: 'ロードマップ',
    tabs: {
      panoramica: '概要',
      quantum_crypto: '量子・暗号',
      grc_legal: 'GRC・法務',
      soc_antifrode: 'SOC・不正対策',
      identity_pay: 'ID・決済',
      managed_academy: 'マネージド・育成',
    },
    kpiTitleCbom: 'CBOM インベントリ',
    kpiTitleDora: 'DORA / NIS2 準拠',
    kpiTitleHndl: 'HNDL リスク',
    kpiTitleAiQpu: 'AI・QPU 防御',
    step1Label: 'CBOM インベントリ',
    step2Label: 'HNDL リスク評価',
    step3Label: '移行・PQC 金庫',
    shownModulesPrefix: '表示モジュール:',
    shownModulesOf: '/',
    resetFiltersBtn: 'フィルタをリセット',
    emptyTitle: '条件に一致するモジュールがありません',
    emptyDesc: '検索語や規制フィルタを変更するか、全モジュール表示に戻ってください。',
    emptyBtn: '全モジュールを表示',
    linkedNodeLabel: '連携ノード',
    openToolBtn: 'ツールを開く →',
    requestActivationBtn: '有効化を依頼 →',
    detailsBtn: '詳細 →',
    pdfToastMsg: '取締役会 / 監査レポート ({file}) を生成・保存しました（{count} モジュール）。',
    closePdfToastLabel: 'PDF 通知を閉じる',
    guideBoxTitle: '情報ガイド',
    guideBoxBody:
      '情報ガイド。本ページの内容は情報提供および啓発のみを目的としており、公式文書ではなく、認証・監査・法的/技術的助言を構成せず、規制や標準への準拠を保証するものでもありません。規制・期限・技術は変化します。意思決定の前には必ず公式情報源および有資格の専門家にご確認ください。ご自身の測定値に基づく場合を除き、表示されている指標はデモ値です。',
    updatedAtPrefix: 'コンテンツ更新日',
    demoValuesBadge: 'デモ値',
    realScanBadge: 'ローカル CBOM スキャン結果：',
    kpiDisclaimer: '参考指標であり、監査や法的助言の代替にはなりません',
    urgentInactiveBanner: '緊急対応を推奨（本モジュールはプラットフォームで未提供）',
    expectedDateLabel: '提供予定時期',
    consultingPathLabel: '推奨ルート',
    consultingPathDefault: 'セキュリティ/法務アドバイザーまたは社内 IT チームと評価を開始してください',
    nextActionsTitle: '推奨される次のアクション',
    nextActionsSubtitle: '優先的に取り組むべき緊急アクション上位 5 件',
    summaryLabels: {
      activeModules: '有効モジュール',
      urgentActive: '緊急・有効',
      urgentInactive: '緊急・未有効',
    },
    actionPlanLabels: {
      heading: '運用アクションプラン',
      whatToDo: '実施内容',
      deadline: '期限',
      owner: '担当者',
      evidence: '保管すべき証跡',
      riskIfSkipped: '未実施時の影響',
      openPlanBtn: 'アクションプラン',
      closePlanBtn: '閉じる',
      scopeLabel: '運用範囲',
      deliverablesLabel: '想定成果物と証跡',
      openLinkedToolBtn: '連携ツールを開く',
    },
    kpiLabels: {
      cbomRealDesc: 'ローカル CBOM スキャンによる PQC 準備率',
      hndlRealDesc: 'ローカルスキャンで HNDL リスクのある資産',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: '有効',
      cbomDemoDesc: 'マッピング済み暗号資産（サンプル）',
      doraDemoDesc: '充足済み技術要件（サンプル）',
      hndlDemoDesc: '長期保存リスクのあるアーカイブ（サンプル）',
      aiQpuDemoDesc: 'IBM QPU / CINECA NOx & Soul への設定可能リンク',
    },
  },
  ko: {
    backToEngine: 'Quantum Engine으로 돌아가기',
    backToHub: 'Cyber in Quantum Hub로 돌아가기',
    exportPdfBtn: '이사회 / 감사 보고서 내보내기 (PDF)',
    headerSubtitle: '운영 복원력, AI 방어 및 양자내성암호 전환을 위한 통합 컨트롤 룸.',
    activeBadgeSuffix: '활성',
    totalModulesSuffix: '전체 모듈',
    searchPlaceholder: '제목, 설명, 약어, 규정 검색 (예: DORA, CBOM, Deepfake, IBM, CINECA)...',
    clearSearchLabel: '검색 지우기',
    allRegulationsLabel: '모든 규정',
    urgencyLabel: '긴급도:',
    urgencyAll: '전체',
    urgencyNow: '즉시 조치',
    urgencyMid: '향후 2–4년',
    urgencyLong: '중장기',
    urgencyShortNow: '긴급',
    urgencyShortMid: '2–4년',
    urgencyShortLong: '장기',
    statusFilterLabel: '상태:',
    statusAll: '전체',
    statusActiveOnly: '활성',
    statusInactiveOnly: '미활성',
    statusActiveLabel: '활성',
    statusOnRequestLabel: '요청 시',
    statusRoadmapLabel: '로드맵',
    tabs: {
      panoramica: '개요',
      quantum_crypto: '양자 & 암호',
      grc_legal: 'GRC & 법무',
      soc_antifrode: 'SOC & 사기 방지',
      identity_pay: '신원 & 결제',
      managed_academy: '매니지드 & 아카데미',
    },
    kpiTitleCbom: 'CBOM 인벤토리',
    kpiTitleDora: 'DORA / NIS2 준수',
    kpiTitleHndl: 'HNDL 위험',
    kpiTitleAiQpu: 'AI & QPU 방어',
    step1Label: 'CBOM 인벤토리',
    step2Label: 'HNDL 위험 평가',
    step3Label: '전환 & PQC 금고',
    shownModulesPrefix: '표시된 모듈:',
    shownModulesOf: '/',
    resetFiltersBtn: '필터 초기화',
    emptyTitle: '선택한 필터와 일치하는 모듈이 없습니다',
    emptyDesc: '검색어를 수정하거나 규정을 변경하거나 전체 모듈 보기로 돌아가세요.',
    emptyBtn: '모든 모듈 보기',
    linkedNodeLabel: '연결된 노드',
    openToolBtn: '도구 열기 →',
    requestActivationBtn: '활성화 요청 →',
    detailsBtn: '상세 보기 →',
    pdfToastMsg: '이사회 / 감사 PDF 보고서({file})가 생성되었습니다 ({count}개 모듈 포함).',
    closePdfToastLabel: 'PDF 알림 닫기',
    guideBoxTitle: '정보 안내',
    guideBoxBody:
      '정보 안내입니다. 이 페이지의 콘텐츠는 순수 정보 제공 및 안내 목적이며 공식 문서가 아닙니다. 인증, 감사 또는 법률/기술 자문에 해당하지 않으며 규정 및 표준 준수를 보장하지 않습니다. 규정, 기한, 기술은 시간이 지나며 변경되므로 의사결정 전 반드시 공식 출처와 전문가에게 확인하세요. 직접 측정한 데이터가 아닌 경우 표시된 지표는 데모 값입니다.',
    updatedAtPrefix: '콘텐츠 업데이트 날짜',
    demoValuesBadge: '데모 값',
    realScanBadge: '로컬 CBOM 스캔 기준:',
    kpiDisclaimer: '참고용 지표이며 감사 및 법률 자문을 대체하지 않습니다',
    urgentInactiveBanner: '긴급 조치 권장, 플랫폼에서 아직 활성화되지 않은 모듈',
    expectedDateLabel: '예상 출시 시기',
    consultingPathLabel: '권장 경로',
    consultingPathDefault: '보안/법률 자문 또는 내부 IT 팀과 평가를 시작하세요',
    nextActionsTitle: '권장 다음 조치',
    nextActionsSubtitle: '시급한 격차 해소를 위한 우선 조치 5가지',
    summaryLabels: {
      activeModules: '활성 모듈',
      urgentActive: '긴급 활성',
      urgentInactive: '긴급 미활성',
    },
    actionPlanLabels: {
      heading: '실행 계획',
      whatToDo: '해야 할 일',
      deadline: '기한',
      owner: '담당자',
      evidence: '보관할 증빙',
      riskIfSkipped: '미이행 시 위험',
      openPlanBtn: '실행 계획',
      closePlanBtn: '닫기',
      scopeLabel: '운영 범위',
      deliverablesLabel: '예상 산출물 및 증빙',
      openLinkedToolBtn: '연결된 도구 열기',
    },
    kpiLabels: {
      cbomRealDesc: '로컬 CBOM 스캔 기반 PQC 준비도',
      hndlRealDesc: '로컬 스캔에서 HNDL 위험에 노출된 자산',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: '활성',
      cbomDemoDesc: '매핑된 암호 자산(예시)',
      doraDemoDesc: '충족된 기술 요구사항(예시)',
      hndlDemoDesc: '장기 보관 노출 아카이브(예시)',
      aiQpuDemoDesc: 'IBM QPU 및 CINECA NOx/Soul 연동 구성 가능',
    },
  },
  de: {
    backToEngine: 'Zurück zu Quantum Engine',
    backToHub: 'Zurück zum Cyber in Quantum Hub',
    exportPdfBtn: 'Vorstands- / Audit-Bericht (PDF)',
    headerSubtitle:
      'Integrierter Kontrollraum für operationale Resilienz, KI-Abwehr und Post-Quanten-Transition.',
    activeBadgeSuffix: 'AKTIV',
    totalModulesSuffix: 'MODULE GESAMT',
    searchPlaceholder:
      'Nach Titel, Beschreibung, Akronym oder Regulierung suchen (z. B. DORA, CBOM, Deepfake)...',
    clearSearchLabel: 'Suche löschen',
    allRegulationsLabel: 'Alle Regulierungen',
    urgencyLabel: 'Dringlichkeit:',
    urgencyAll: 'Alle',
    urgencyNow: 'Sofort dringend',
    urgencyMid: 'Nächste 2–4 Jahre',
    urgencyLong: 'Mittel-/Langfristig',
    urgencyShortNow: 'DRINGEND',
    urgencyShortMid: '2–4 JAHRE',
    urgencyShortLong: 'LANGFRISTIG',
    statusFilterLabel: 'Status:',
    statusAll: 'Alle',
    statusActiveOnly: 'Aktiv',
    statusInactiveOnly: 'Noch nicht aktiv',
    statusActiveLabel: 'AKTIV',
    statusOnRequestLabel: 'AUF ANFRAGE',
    statusRoadmapLabel: 'ROADMAP',
    tabs: {
      panoramica: 'Übersicht',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC & Recht',
      soc_antifrode: 'SOC & Betrugsschutz',
      identity_pay: 'Identität & Zahlung',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'CBOM-INVENTAR',
    kpiTitleDora: 'DORA / NIS2 KONFORMITÄT',
    kpiTitleHndl: 'HNDL-RISIKO',
    kpiTitleAiQpu: 'KI- & QPU-ABWEHR',
    step1Label: 'CBOM-Inventar',
    step2Label: 'HNDL-Risikobewertung',
    step3Label: 'Migration & PQC-Tresor',
    shownModulesPrefix: 'Angezeigte Module:',
    shownModulesOf: 'von',
    resetFiltersBtn: 'Filter zurücksetzen',
    emptyTitle: 'Kein Modul entspricht den gewählten Filtern',
    emptyDesc: 'Passen Sie die Suche oder Regulierung an oder zeigen Sie alle Module an.',
    emptyBtn: 'Alle Module anzeigen',
    linkedNodeLabel: 'Verknüpfter Knoten',
    openToolBtn: 'Tool öffnen →',
    requestActivationBtn: 'Aktivierung anfragen →',
    detailsBtn: 'Details →',
    pdfToastMsg: 'PDF-Bericht ({file}) erstellt und heruntergeladen ({count} Module).',
    closePdfToastLabel: 'PDF-Meldung schließen',
    guideBoxTitle: 'Informationshinweis',
    guideBoxBody:
      'Informationshinweis. Die Inhalte dieser Seite dienen ausschließlich Informations- und Aufklärungszwecken: Sie sind keine amtlichen Dokumente, stellen keine Zertifizierung, Prüfung oder Rechts-/Fachberatung dar und garantieren keine Konformität mit Gesetzen oder Standards. Vorschriften, Fristen und Technologien ändern sich im Laufe der Zeit: Prüfen Sie vor Entscheidungen stets offizielle Quellen und qualifizierte Fachleute. Sofern nicht aus Ihren eigenen Messungen abgeleitet, sind die angezeigten Kennzahlen Demonstrationswerte.',
    updatedAtPrefix: 'Inhalte aktualisiert am',
    demoValuesBadge: 'Demonstrationswerte',
    realScanBadge: 'Aus lokalem CBOM-Scan vom',
    kpiDisclaimer: 'Orientierungswert, ersetzt kein Audit und keine Rechtsberatung',
    urgentInactiveBanner: 'Dringende Maßnahme empfohlen, Modul auf der Plattform noch nicht aktiv',
    expectedDateLabel: 'Voraussichtliche Verfügbarkeit',
    consultingPathLabel: 'Empfohlener Weg',
    consultingPathDefault: 'Bewertung mit Cyber-/Rechtsberatung oder internem IT-Team starten',
    nextActionsTitle: 'Empfohlene nächste Schritte',
    nextActionsSubtitle: 'Dringendste Maßnahmen in priorisierter Reihenfolge',
    summaryLabels: {
      activeModules: 'Aktive Module',
      urgentActive: 'Dringend & aktiv',
      urgentInactive: 'Dringend & noch nicht aktiv',
    },
    actionPlanLabels: {
      heading: 'Operativer Maßnahmenplan',
      whatToDo: 'Was zu tun ist',
      deadline: 'Bis wann',
      owner: 'Verantwortlich',
      evidence: 'Aufzubewahrender Nachweis',
      riskIfSkipped: 'Folgen bei Unterlassung',
      openPlanBtn: 'Maßnahmenplan',
      closePlanBtn: 'Plan schließen',
      scopeLabel: 'Operativer Umfang',
      deliverablesLabel: 'Erwartete Ergebnisse & Nachweise',
      openLinkedToolBtn: 'Verknüpftes Tool öffnen',
    },
    kpiLabels: {
      cbomRealDesc: 'PQC-Bereitschaft laut lokalem CBOM-Scan',
      hndlRealDesc: 'HNDL-exponierte Assets im lokalen Scan',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'AKTIV',
      cbomDemoDesc: 'Erfasste Krypto-Assets (Beispiel)',
      doraDemoDesc: 'Erfüllte technische Anforderungen (Beispiel)',
      hndlDemoDesc: 'Exponierte Langzeitarchive (Beispiel)',
      aiQpuDemoDesc: 'Konfigurierbare Anbindung an IBM QPU & CINECA NOx/Soul',
    },
  },
  fr: {
    backToEngine: 'Retour à Quantum Engine',
    backToHub: 'Retour au Cyber in Quantum Hub',
    exportPdfBtn: 'Exporter le rapport Conseil / Audit (PDF)',
    headerSubtitle:
      'Tour de contrôle intégrée pour la résilience opérationnelle, la défense IA et la transition post-quantique.',
    activeBadgeSuffix: 'ACTIFS',
    totalModulesSuffix: 'MODULES AU TOTAL',
    searchPlaceholder:
      'Rechercher par titre, description, acronyme ou réglementation (ex. DORA, CBOM, Deepfake)...',
    clearSearchLabel: 'Effacer la recherche',
    allRegulationsLabel: 'Toutes les réglementations',
    urgencyLabel: 'Urgence :',
    urgencyAll: 'Tous',
    urgencyNow: 'Urgent maintenant',
    urgencyMid: 'Prochains 2–4 ans',
    urgencyLong: 'Moyen/long terme',
    urgencyShortNow: 'URGENT',
    urgencyShortMid: '2–4 ANS',
    urgencyShortLong: 'LONG TERME',
    statusFilterLabel: 'Statut :',
    statusAll: 'Tous',
    statusActiveOnly: 'Actifs',
    statusInactiveOnly: 'Pas encore actifs',
    statusActiveLabel: 'ACTIF',
    statusOnRequestLabel: 'SUR DEMANDE',
    statusRoadmapLabel: 'ROADMAP',
    tabs: {
      panoramica: 'Vue d’ensemble',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC & Juridique',
      soc_antifrode: 'SOC & Antifraude',
      identity_pay: 'Identité & Paiement',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'INVENTAIRE CBOM',
    kpiTitleDora: 'CONFORMITÉ DORA / NIS2',
    kpiTitleHndl: 'RISQUE HNDL',
    kpiTitleAiQpu: 'DÉFENSE IA & QPU',
    step1Label: 'Inventaire CBOM',
    step2Label: 'Évaluation risque HNDL',
    step3Label: 'Migration & Coffre PQC',
    shownModulesPrefix: 'Modules affichés :',
    shownModulesOf: 'sur',
    resetFiltersBtn: 'Réinitialiser les filtres',
    emptyTitle: 'Aucun module ne correspond aux filtres sélectionnés',
    emptyDesc: 'Modifiez la recherche ou la réglementation, ou revenez à tous les modules.',
    emptyBtn: 'Afficher tous les modules',
    linkedNodeLabel: 'Nœud lié',
    openToolBtn: 'Ouvrir l’outil →',
    requestActivationBtn: 'Demander l’activation →',
    detailsBtn: 'Détails →',
    pdfToastMsg: 'Rapport PDF ({file}) généré et téléchargé avec {count} modules.',
    closePdfToastLabel: 'Fermer la notification PDF',
    guideBoxTitle: 'Guide informatif',
    guideBoxBody:
      "Guide informatif. Les contenus de cette page ont une vocation exclusivement informative et pédagogique : ils ne sont pas des documents officiels, ne constituent ni une certification, ni un audit, ni un avis juridique ou technique, et ne garantissent pas la conformité aux réglementations ou normes. Les règles, échéances et technologies évoluent : avant toute décision, vérifiez toujours les sources officielles et consultez des professionnels qualifiés. Sauf s'ils proviennent de vos propres mesures, les indicateurs affichés sont des valeurs de démonstration.",
    updatedAtPrefix: 'Contenus mis à jour le',
    demoValuesBadge: 'Valeurs de démonstration',
    realScanBadge: 'Issu du scan CBOM local du',
    kpiDisclaimer: 'Indicateur indicatif, ne remplace pas un audit ni un avis juridique',
    urgentInactiveBanner: 'Action urgente recommandée, module pas encore actif sur la plateforme',
    expectedDateLabel: 'Disponibilité prévue',
    consultingPathLabel: 'Parcours recommandé',
    consultingPathDefault:
      'Lancer une évaluation avec un conseiller cyber/juridique ou l’équipe IT interne',
    nextActionsTitle: 'Prochaines actions recommandées',
    nextActionsSubtitle: 'Priorités ordonnées par urgence pour combler les écarts critiques',
    summaryLabels: {
      activeModules: 'Modules actifs',
      urgentActive: 'Urgents actifs',
      urgentInactive: 'Urgents pas encore actifs',
    },
    actionPlanLabels: {
      heading: "Plan d'action opérationnel",
      whatToDo: 'Ce qu’il faut faire',
      deadline: 'Échéance',
      owner: 'Responsable',
      evidence: 'Preuve à conserver',
      riskIfSkipped: 'Risque en cas d’inaction',
      openPlanBtn: "Plan d'action",
      closePlanBtn: 'Masquer le plan',
      scopeLabel: 'Périmètre opérationnel',
      deliverablesLabel: 'Livrables et preuves attendus',
      openLinkedToolBtn: 'Ouvrir l’outil lié',
    },
    kpiLabels: {
      cbomRealDesc: 'Maturation PQC mesurée par scan CBOM local',
      hndlRealDesc: 'Actifs exposés au risque HNDL dans le scan local',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'ACTIF',
      cbomDemoDesc: 'Actifs cryptographiques cartographiés (exemple)',
      doraDemoDesc: 'Exigences techniques couvertes (exemple)',
      hndlDemoDesc: 'Archives longue conservation exposées (exemple)',
      aiQpuDemoDesc: 'Liaison configurable vers IBM QPU & CINECA NOx/Soul',
    },
  },
  es: {
    backToEngine: 'Volver a Quantum Engine',
    backToHub: 'Volver a Cyber in Quantum Hub',
    exportPdfBtn: 'Exportar Informe Consejo / Auditoría (PDF)',
    headerSubtitle:
      'Sala de control integrada para resiliencia operativa, defensa IA y transición postcuántica.',
    activeBadgeSuffix: 'ACTIVOS',
    totalModulesSuffix: 'MÓDULOS TOTALES',
    searchPlaceholder:
      'Buscar por título, descripción, acrónimo o normativa (ej. DORA, CBOM, Deepfake)...',
    clearSearchLabel: 'Limpiar búsqueda',
    allRegulationsLabel: 'Todas las normativas',
    urgencyLabel: 'Urgencia:',
    urgencyAll: 'Todos',
    urgencyNow: 'Urgente ahora',
    urgencyMid: 'Próximos 2–4 años',
    urgencyLong: 'Medio/largo plazo',
    urgencyShortNow: 'URGENTE',
    urgencyShortMid: '2–4 AÑOS',
    urgencyShortLong: 'LARGO PLAZO',
    statusFilterLabel: 'Estado:',
    statusAll: 'Todos',
    statusActiveOnly: 'Activos',
    statusInactiveOnly: 'Aún no activos',
    statusActiveLabel: 'ACTIVO',
    statusOnRequestLabel: 'BAJO PEDIDO',
    statusRoadmapLabel: 'HOJA DE RUTA',
    tabs: {
      panoramica: 'Resumen',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC & Legal',
      soc_antifrode: 'SOC & Antifraude',
      identity_pay: 'Identidad & Pagos',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'INVENTARIO CBOM',
    kpiTitleDora: 'CUMPLIMIENTO DORA / NIS2',
    kpiTitleHndl: 'RIESGO HNDL',
    kpiTitleAiQpu: 'DEFENSA IA & QPU',
    step1Label: 'Inventario CBOM',
    step2Label: 'Evaluación riesgo HNDL',
    step3Label: 'Migración & Caja fuerte PQC',
    shownModulesPrefix: 'Módulos mostrados:',
    shownModulesOf: 'de',
    resetFiltersBtn: 'Restablecer filtros',
    emptyTitle: 'Ningún módulo coincide con los filtros seleccionados',
    emptyDesc: 'Ajusta la búsqueda o la normativa o vuelve a mostrar todos los módulos.',
    emptyBtn: 'Mostrar todos los módulos',
    linkedNodeLabel: 'Nodo vinculado',
    openToolBtn: 'Abrir herramienta →',
    requestActivationBtn: 'Solicitar activación →',
    detailsBtn: 'Detalles →',
    pdfToastMsg: 'Informe PDF ({file}) generado y descargado con {count} módulos.',
    closePdfToastLabel: 'Cerrar notificación PDF',
    guideBoxTitle: 'Guía informativa',
    guideBoxBody:
      'Guía informativa. Los contenidos de esta página tienen fines exclusivamente informativos y divulgativos: no son documentos oficiales, no constituyen certificación, auditoría ni asesoramiento legal o técnico, y no garantizan el cumplimiento de normativas o estándares. Las normas, plazos y tecnologías cambian con el tiempo: antes de tomar decisiones, verifica siempre las fuentes oficiales y consulta a profesionales cualificados. Salvo que provengan de tus propias mediciones, los indicadores mostrados son valores demostrativos.',
    updatedAtPrefix: 'Contenidos actualizados el',
    demoValuesBadge: 'Valores demostrativos',
    realScanBadge: 'Desde escaneo CBOM local del',
    kpiDisclaimer: 'Indicador orientativo, no sustituye auditoría ni asesoramiento legal',
    urgentInactiveBanner: 'Intervención urgente recomendada, módulo aún no activo en la plataforma',
    expectedDateLabel: 'Fecha prevista',
    consultingPathLabel: 'Ruta recomendada',
    consultingPathDefault: 'Inicia una evaluación con un asesor cyber/legal o el equipo interno de TI',
    nextActionsTitle: 'Próximas acciones recomendadas',
    nextActionsSubtitle: 'Prioridades ordenadas por urgencia para cerrar brechas inmediatas',
    summaryLabels: {
      activeModules: 'Módulos activos',
      urgentActive: 'Urgentes activos',
      urgentInactive: 'Urgentes aún no activos',
    },
    actionPlanLabels: {
      heading: 'Plan de acción operativo',
      whatToDo: 'Qué hacer',
      deadline: 'Para cuándo',
      owner: 'Responsable',
      evidence: 'Evidencia a conservar',
      riskIfSkipped: 'Qué ocurre si no se hace',
      openPlanBtn: 'Plan de acción',
      closePlanBtn: 'Ocultar plan',
      scopeLabel: 'Alcance operativo',
      deliverablesLabel: 'Resultados y evidencias esperadas',
      openLinkedToolBtn: 'Abrir herramienta vinculada',
    },
    kpiLabels: {
      cbomRealDesc: 'Preparación PQC del escaneo CBOM local',
      hndlRealDesc: 'Activos expuestos a HNDL en el escaneo local',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'ACTIVA',
      cbomDemoDesc: 'Activos criptográficos mapeados (ejemplo)',
      doraDemoDesc: 'Requisitos técnicos cumplidos (ejemplo)',
      hndlDemoDesc: 'Archivos de larga conservación expuestos (ejemplo)',
      aiQpuDemoDesc: 'Conexión configurable con IBM QPU y CINECA NOx/Soul',
    },
  },
  ru: {
    backToEngine: 'Назад в Quantum Engine',
    backToHub: 'Назад в Cyber in Quantum Hub',
    exportPdfBtn: 'Экспорт отчета для совета / аудита (PDF)',
    headerSubtitle:
      'Единый центр управления операционной устойчивостью, защитой ИИ и постквантовым переходом.',
    activeBadgeSuffix: 'АКТИВНО',
    totalModulesSuffix: 'ВСЕГО МОДУЛЕЙ',
    searchPlaceholder:
      'Поиск по названию, описанию, аббревиатуре или норме (напр. DORA, CBOM, Deepfake)...',
    clearSearchLabel: 'Очистить поиск',
    allRegulationsLabel: 'Все нормы',
    urgencyLabel: 'Срочность:',
    urgencyAll: 'Все',
    urgencyNow: 'Срочно сейчас',
    urgencyMid: 'Ближайшие 2–4 года',
    urgencyLong: 'Средне-/долгосрочно',
    urgencyShortNow: 'СРОЧНО',
    urgencyShortMid: '2–4 ГОДА',
    urgencyShortLong: 'ДОЛГОСРОЧНО',
    statusFilterLabel: 'Статус:',
    statusAll: 'Все',
    statusActiveOnly: 'Активные',
    statusInactiveOnly: 'Еще не активны',
    statusActiveLabel: 'АКТИВНО',
    statusOnRequestLabel: 'ПО ЗАПРОСУ',
    statusRoadmapLabel: 'ПЛАН',
    tabs: {
      panoramica: 'Обзор',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC и право',
      soc_antifrode: 'SOC и антифрод',
      identity_pay: 'Идентичность и платежи',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'ИНВЕНТАРИЗАЦИЯ CBOM',
    kpiTitleDora: 'СООТВЕТСТВИЕ DORA / NIS2',
    kpiTitleHndl: 'РИСК HNDL',
    kpiTitleAiQpu: 'ЗАЩИТА ИИ И QPU',
    step1Label: 'Инвентаризация CBOM',
    step2Label: 'Оценка риска HNDL',
    step3Label: 'Миграция и сейф PQC',
    shownModulesPrefix: 'Показано модулей:',
    shownModulesOf: 'из',
    resetFiltersBtn: 'Сбросить фильтры',
    emptyTitle: 'Нет модулей, соответствующих выбранным фильтрам',
    emptyDesc: 'Измените поисковый запрос или норму, либо вернитесь ко всему каталогу.',
    emptyBtn: 'Показать все модули',
    linkedNodeLabel: 'Связанный узел',
    openToolBtn: 'Открыть инструмент →',
    requestActivationBtn: 'Запросить активацию →',
    detailsBtn: 'Подробнее →',
    pdfToastMsg: 'PDF-отчет ({file}) создан и скачан ({count} модулей).',
    closePdfToastLabel: 'Закрыть уведомление PDF',
    guideBoxTitle: 'Информационная справка',
    guideBoxBody:
      'Информационная справка. Материалы на этой странице носят исключительно информационный и просветительский характер: они не являются официальными документами, не представляют собой сертификацию, аудит или юридическую/техническую консультацию и не гарантируют соответствие нормам или стандартам. Правила, сроки и технологии меняются: перед принятием решений всегда проверяйте официальные источники и консультируйтесь с квалифицированными специалистами. Если показатели не получены из ваших измерений, они являются демонстрационными значениями.',
    updatedAtPrefix: 'Материалы обновлены',
    demoValuesBadge: 'Демонстрационные значения',
    realScanBadge: 'По данным локального CBOM-скана от',
    kpiDisclaimer: 'Ориентировочный показатель, не заменяет аудит и юридическую консультацию',
    urgentInactiveBanner: 'Рекомендуются срочные меры, модуль еще не активен на платформе',
    expectedDateLabel: 'Ожидаемый запуск',
    consultingPathLabel: 'Рекомендуемый путь',
    consultingPathDefault: 'Начните оценку с консультантом по ИБ/праву или внутренней ИТ-командой',
    nextActionsTitle: 'Рекомендуемые следующие шаги',
    nextActionsSubtitle: 'Приоритетные меры по срочности',
    summaryLabels: {
      activeModules: 'Активные модули',
      urgentActive: 'Срочные активные',
      urgentInactive: 'Срочные неактивные',
    },
    actionPlanLabels: {
      heading: 'Операционный план действий',
      whatToDo: 'Что сделать',
      deadline: 'Срок',
      owner: 'Ответственный',
      evidence: 'Какое подтверждение хранить',
      riskIfSkipped: 'Что произойдет без действий',
      openPlanBtn: 'План действий',
      closePlanBtn: 'Скрыть план',
      scopeLabel: 'Область охвата',
      deliverablesLabel: 'Ожидаемые результаты и доказательства',
      openLinkedToolBtn: 'Открыть связанный инструмент',
    },
    kpiLabels: {
      cbomRealDesc: 'Готовность к PQC по локальному CBOM-скану',
      hndlRealDesc: 'Активы с риском HNDL в локальном скане',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'АКТИВНО',
      cbomDemoDesc: 'Описанные криптографические активы (пример)',
      doraDemoDesc: 'Выполненные техтребования (пример)',
      hndlDemoDesc: 'Архивы длительного хранения под риском (пример)',
      aiQpuDemoDesc: 'Настраиваемое подключение к IBM QPU и CINECA NOx/Soul',
    },
  },
  uk: {
    backToEngine: 'Назад до Quantum Engine',
    backToHub: 'Назад до Cyber in Quantum Hub',
    exportPdfBtn: 'Експорт звіту для ради / аудиту (PDF)',
    headerSubtitle:
      'Інтегрований центр управління операційною стійкістю, захистом ШІ та постквантовим переходом.',
    activeBadgeSuffix: 'АКТИВНО',
    totalModulesSuffix: 'УСЬОГО МОДУЛІВ',
    searchPlaceholder:
      'Пошук за назвою, описом, абревіатурою або нормою (напр. DORA, CBOM, Deepfake)...',
    clearSearchLabel: 'Очистити пошук',
    allRegulationsLabel: 'Усі норми',
    urgencyLabel: 'Терміновість:',
    urgencyAll: 'Усі',
    urgencyNow: 'Терміново зараз',
    urgencyMid: 'Найближчі 2–4 роки',
    urgencyLong: 'Середньо-/довгостроково',
    urgencyShortNow: 'ТЕРМІНОВО',
    urgencyShortMid: '2–4 РОКИ',
    urgencyShortLong: 'ДОВГОСТРОКОВО',
    statusFilterLabel: 'Статус:',
    statusAll: 'Усі',
    statusActiveOnly: 'Активні',
    statusInactiveOnly: 'Ще не активні',
    statusActiveLabel: 'АКТИВНО',
    statusOnRequestLabel: 'ЗА ЗАПИТОМ',
    statusRoadmapLabel: 'ПЛАН',
    tabs: {
      panoramica: 'Огляд',
      quantum_crypto: 'Quantum & Crypto',
      grc_legal: 'GRC і право',
      soc_antifrode: 'SOC і антифрод',
      identity_pay: 'Ідентичність і платежі',
      managed_academy: 'Managed & Academy',
    },
    kpiTitleCbom: 'ІНВЕНТАРИЗАЦІЯ CBOM',
    kpiTitleDora: 'ВІДПОВІДНІСТЬ DORA / NIS2',
    kpiTitleHndl: 'РИЗИК HNDL',
    kpiTitleAiQpu: 'ЗАХИСТ ШІ ТА QPU',
    step1Label: 'Інвентаризація CBOM',
    step2Label: 'Оцінка ризику HNDL',
    step3Label: 'Міграція та сейф PQC',
    shownModulesPrefix: 'Показано модулів:',
    shownModulesOf: 'з',
    resetFiltersBtn: 'Скинути фільтри',
    emptyTitle: 'Жоден модуль не відповідає вибраним фільтрам',
    emptyDesc: 'Змініть пошуковий запит або норму, або поверніться до повного каталогу.',
    emptyBtn: 'Показати всі модулі',
    linkedNodeLabel: 'Пов’язаний вузол',
    openToolBtn: 'Відкрити інструмент →',
    requestActivationBtn: 'Запитати активацію →',
    detailsBtn: 'Детальніше →',
    pdfToastMsg: 'PDF-звіт ({file}) створено та завантажено ({count} модулів).',
    closePdfToastLabel: 'Закрити сповіщення PDF',
    guideBoxTitle: 'Інформаційна довідка',
    guideBoxBody:
      'Інформаційна довідка. Матеріали на цій сторінці мають виключно інформаційний і просвітницький характер: вони не є офіційними документами, не становлять сертифікацію, аудит чи юридичну/технічну консультацію та не гарантують відповідність нормам або стандартам. Правила, строки та технології змінюються: перед ухваленням рішень завжди перевіряйте офіційні джерела та консультуйтеся з кваліфікованими фахівцями. Якщо показники не отримані з ваших власних вимірювань, вони є демонстраційними значеннями.',
    updatedAtPrefix: 'Матеріали оновлено',
    demoValuesBadge: 'Демонстраційні значення',
    realScanBadge: 'За даними локального CBOM-скану від',
    kpiDisclaimer: 'Орієнтовний показник, не замінює аудит і юридичну консультацію',
    urgentInactiveBanner: 'Рекомендовано термінові дії, модуль ще не активний на платформі',
    expectedDateLabel: 'Очікуваний запуск',
    consultingPathLabel: 'Рекомендований шлях',
    consultingPathDefault:
      'Розпочніть оцінку з консультантом із кібербезпеки/права або внутрішньою ІТ-командою',
    nextActionsTitle: 'Рекомендовані наступні дії',
    nextActionsSubtitle: 'Пріоритетні заходи за терміновістю',
    summaryLabels: {
      activeModules: 'Активні модулі',
      urgentActive: 'Термінові активні',
      urgentInactive: 'Термінові ще не активні',
    },
    actionPlanLabels: {
      heading: 'Операційний план дій',
      whatToDo: 'Що зробити',
      deadline: 'До коли',
      owner: 'Відповідальний',
      evidence: 'Який доказ зберігати',
      riskIfSkipped: 'Що станеться, якщо не зробити',
      openPlanBtn: 'План дій',
      closePlanBtn: 'Сховати план',
      scopeLabel: 'Операційний контур',
      deliverablesLabel: 'Очікувані результати та докази',
      openLinkedToolBtn: 'Відкрити пов’язаний інструмент',
    },
    kpiLabels: {
      cbomRealDesc: 'Готовність до PQC за локальним CBOM-сканом',
      hndlRealDesc: 'Активи з ризиком HNDL у локальному скані',
      cbomDemoValue: '34%',
      doraDemoValue: '82%',
      hndlDemoValue: '14 DB',
      aiQpuValue: 'АКТИВНО',
      cbomDemoDesc: 'Описані криптографічні активи (приклад)',
      doraDemoDesc: 'Виконані техвимоги (приклад)',
      hndlDemoDesc: 'Архіви тривалого зберігання під ризиком (приклад)',
      aiQpuDemoDesc: 'Налаштовуване підключення до IBM QPU та CINECA NOx/Soul',
    },
  },
};

export function getCyberHubUi(language: LanguageCode): CyberHubUiStrings {
  return CYBER_HUB_UI[language] ?? CYBER_HUB_UI.it;
}

export function getLocalizedUrgencyShort(urgency: CyberUrgency, ui: CyberHubUiStrings): string {
  if (urgency === 'Urgente Adesso') return ui.urgencyShortNow;
  if (urgency === 'Prossimi 2–4 Anni') return ui.urgencyShortMid;
  return ui.urgencyShortLong;
}

export function getLocalizedUrgency(urgency: CyberUrgency, ui: CyberHubUiStrings): string {
  if (urgency === 'Urgente Adesso') return ui.urgencyNow;
  if (urgency === 'Prossimi 2–4 Anni') return ui.urgencyMid;
  return ui.urgencyLong;
}

export function getLocalizedStatus(status: CyberModuleStatus, ui: CyberHubUiStrings): string {
  if (status === 'ATTIVO') return ui.statusActiveLabel;
  if (status === 'SU RICHIESTA') return ui.statusOnRequestLabel;
  return ui.statusRoadmapLabel;
}

export function localizeCyberModule(mod: CyberHubModule, language: LanguageCode): CyberHubModule {
  if (language === 'it') return mod;
  const map = MODULE_TRANSLATIONS_BY_LANG[language] ?? CYBER_HUB_MODULES_EN;
  const localized =
    CYBER_HUB_MODULES_DEC2026C[language]?.[mod.id] ??
    CYBER_HUB_MODULES_DEC2026C.en?.[mod.id] ??
    CYBER_HUB_MODULES_BCG[language]?.[mod.id] ??
    CYBER_HUB_MODULES_BCG.en?.[mod.id] ??
    CYBER_HUB_MODULES_DEC2026B[language]?.[mod.id] ??
    CYBER_HUB_MODULES_DEC2026B.en?.[mod.id] ??
    map[mod.id] ??
    CYBER_HUB_MODULES_EN[mod.id];
  if (!localized) return mod;
  return {
    ...mod,
    title: localized.title,
    description: localized.description,
    node: localized.node ?? mod.node,
    technicalScope: localized.technicalScope,
    deliverables: localized.deliverables,
    actionPlan: {
      whatToDo: localized.actionPlan.whatToDo,
      deadline: localized.actionPlan.deadline,
      owner: localized.actionPlan.owner,
      evidence: localized.actionPlan.evidence,
      riskIfSkipped: localized.actionPlan.riskIfSkipped ?? mod.actionPlan.riskIfSkipped,
    },
  };
}

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CyberHubModule } from '../data/cyberHubModules';
import { LanguageCode } from '../types';
import {
  CYBER_HUB_LAST_UPDATED_ISO,
  StoredCbomScanSummary,
  formatCyberHubUpdatedDate,
  getCyberHubUi,
  getLocalizedStatus,
  getLocalizedUrgency,
  localizeCyberModule,
} from './cyberHubTranslations';
import {
  NON_LATIN_PDF_LANGUAGES,
  getCyberHubPdfStrings,
} from './cyberHubPdfTranslations';
import { pick10 } from './cyberHubSubpageI18n';
import {
  CONSULTING_PATH_I18N,
  EXPECTED_DATE_I18N,
} from '../components/cyberHub/subpageStringsMeta';
import {
  type CyberUserProfileId,
  getTop5ActionsForProfile,
} from '../data/cyberHubProfiles';
import {
  PROFILE_LABELS_I18N,
  PROFILE_UI_I18N,
} from '../components/cyberHub/profileStrings';

export const NEW_DECEMBER_2026_MODULE_IDS: ReadonlySet<number> = new Set([
  31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
]);

export function sanitizeForPdf(text: string): string {
  // jsPDF built-in Helvetica handles Windows-1252 poorly when fed Unicode outside ASCII.
  // Transliterate accented Latin letters & typography first so prose stays readable in all Latin languages.
  const map: Record<string, string> = {
    à: "a'",
    á: "a'",
    â: 'a',
    ä: 'ae',
    ã: 'a',
    À: "A'",
    Á: "A'",
    Â: 'A',
    Ä: 'Ae',
    è: "e'",
    é: "e'",
    ê: 'e',
    ë: 'e',
    È: "E'",
    É: "E'",
    Ê: 'E',
    Ë: 'E',
    ì: "i'",
    í: "i'",
    î: 'i',
    ï: 'i',
    Ì: "I'",
    Í: "I'",
    Î: 'I',
    Ï: 'I',
    ò: "o'",
    ó: "o'",
    ô: 'o',
    ö: 'oe',
    õ: 'o',
    Ò: "O'",
    Ó: "O'",
    Ô: 'O',
    Ö: 'Oe',
    ù: "u'",
    ú: "u'",
    û: 'u',
    ü: 'ue',
    Ù: "U'",
    Ú: "U'",
    Û: 'U',
    Ü: 'Ue',
    ß: 'ss',
    ñ: 'n',
    Ñ: 'N',
    ç: 'c',
    Ç: 'C',
    œ: 'oe',
    Œ: 'OE',
    '→': '->',
    '➔': '->',
    '←': '<-',
    '—': '-',
    '–': '-',
    '·': '|',
    '’': "'",
    '‘': "'",
    '“': '"',
    '”': '"',
    '≥': '>=',
    '≤': '<=',
    '€': 'EUR',
  };

  return text
    .split('')
    .map((ch) => (ch in map ? map[ch] : ch))
    .join('')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface CyberHubPdfParams {
  modules: CyberHubModule[];
  totalModules: number;
  activeFilterLabel: string;
  language?: LanguageCode;
  cbomSummary?: StoredCbomScanSummary | null;
  now?: Date;
  profileId?: CyberUserProfileId | null;
}

export interface CyberHubReportModel {
  fileName: string;
  language: LanguageCode;
  profileId: CyberUserProfileId | null;
  profileHeading: string;
  profileLabel: string;
  profileDesc: string;
  generatedAtLabel: string;
  updatedAtIso: string;
  updatedAtLine: string;
  guideBoxTitle: string;
  guideBoxBody: string;
  isDemoValues: boolean;
  kpiSourceBadge: string;
  kpiDisclaimer: string;
  kpis: Array<{ label: string; value: string; detail: string; isDemo: boolean }>;
  counts: {
    total: number;
    included: number;
    active: number;
    urgentActive: number;
    urgentInactive: number;
    newModulesIncluded: number;
  };
  summaryLine: string;
  urgentInactiveBanner: string;
  flaggedUrgentInactive: Array<{
    code: string;
    title: string;
    status: string;
    note: string;
    expectedDate?: string;
    consultingPath?: string;
  }>;
  newModulesHighlight: Array<{
    code: string;
    title: string;
    routeLabel: string;
    urgency: string;
    status: string;
    regulations: string;
  }>;
  catalogRows: Array<{
    code: string;
    title: string;
    areaLabel: string;
    urgencyRaw: CyberHubModule['urgency'];
    urgencyLabel: string;
    statusRaw: CyberHubModule['status'];
    statusLabel: string;
    regulations: string;
    noteText: string;
    isUrgentInactive: boolean;
  }>;
  nextActionsTitle: string;
  nextActions: Array<{
    rank: number;
    code: string;
    title: string;
    urgency: string;
    status: string;
    whatToDo: string;
    deadline: string;
    owner: string;
  }>;
}

const LOCALE_MAP: Record<LanguageCode, string> = {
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

function formatDateByLang(isoOrDate: string | Date, language: LanguageCode, withTime = false): string {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  const locale = LOCALE_MAP[language] ?? 'it-IT';
  try {
    return withTime ? d.toLocaleString(locale) : d.toLocaleDateString(locale);
  } catch {
    return d.toISOString().slice(0, withTime ? 16 : 10);
  }
}

export function buildCyberHubReportModel(params: CyberHubPdfParams): CyberHubReportModel {
  const {
    modules,
    totalModules,
    language = 'it',
    cbomSummary = null,
    now = new Date(),
    profileId = null,
  } = params;

  const profileHeading = pick10(PROFILE_UI_I18N.pdfProfileHeading, language);
  const profileLabel = profileId
    ? pick10(PROFILE_LABELS_I18N[profileId].label, language)
    : pick10(PROFILE_UI_I18N.noProfileLabel, language);
  const profileDesc = profileId
    ? pick10(PROFILE_LABELS_I18N[profileId].desc, language)
    : pick10(PROFILE_UI_I18N.browserOnlyNote, language);

  const ui = getCyberHubUi(language);
  const pdf = getCyberHubPdfStrings(language);
  const updatedAtFormatted = formatCyberHubUpdatedDate(language, CYBER_HUB_LAST_UPDATED_ISO);
  const generatedAtLabel = formatDateByLang(now, language, true);
  const fileName = `CYBER_QUANTUM_HUB_Report_Moduli_Informativi_${language.toUpperCase()}_${now.toISOString().slice(0, 10)}.pdf`;
  const isDemoValues = !cbomSummary;

  const kpiSourceBadge = cbomSummary
    ? `${ui.realScanBadge} ${formatDateByLang(cbomSummary.scannedAt, language)}`
    : ui.demoValuesBadge;

  const kpis: CyberHubReportModel['kpis'] = [
    cbomSummary
      ? {
          label: pdf.kpiCbom,
          value: `${cbomSummary.pqcReadinessPercent}%`,
          detail: `${cbomSummary.totalAssets} ${pdf.assetsWord} ${pdf.assetsDetectedSuffix}`,
          isDemo: false,
        }
      : {
          label: pdf.kpiCbom,
          value: ui.kpiLabels.cbomDemoValue,
          detail: `${ui.demoValuesBadge} - ${ui.kpiLabels.cbomDemoDesc}`,
          isDemo: true,
        },
    {
      label: pdf.kpiDora,
      value: ui.kpiLabels.doraDemoValue,
      detail: `${ui.demoValuesBadge} - ${ui.kpiLabels.doraDemoDesc}`,
      isDemo: true,
    },
    cbomSummary
      ? {
          label: pdf.kpiHndl,
          value: `${cbomSummary.hndlExposedCount} ${pdf.assetsWord}`,
          detail: ui.kpiLabels.hndlRealDesc,
          isDemo: false,
        }
      : {
          label: pdf.kpiHndl,
          value: ui.kpiLabels.hndlDemoValue,
          detail: `${ui.demoValuesBadge} - ${ui.kpiLabels.hndlDemoDesc}`,
          isDemo: true,
        },
    {
      label: pdf.kpiAiQpu,
      value: ui.kpiLabels.aiQpuValue,
      detail: ui.kpiLabels.aiQpuDemoDesc,
      isDemo: false,
    },
  ];

  const localizedModules = modules.map((m) => localizeCyberModule(m, language));

  const active = modules.filter((m) => m.status === 'ATTIVO').length;
  const urgentActive = modules.filter(
    (m) => m.urgency === 'Urgente Adesso' && m.status === 'ATTIVO'
  ).length;
  const urgentInactiveModules = localizedModules.filter(
    (m) => m.urgency === 'Urgente Adesso' && m.status !== 'ATTIVO'
  );
  const urgentInactive = urgentInactiveModules.length;

  const newModulesHighlight = localizedModules
    .filter((m) => NEW_DECEMBER_2026_MODULE_IDS.has(m.id))
    .sort((a, b) => a.id - b.id)
    .map((m) => ({
      code: m.code,
      title: m.title,
      routeLabel: m.routeKind === 'subpage' ? pdf.subpageTag : pdf.toolTag,
      urgency: getLocalizedUrgency(m.urgency, ui),
      status: getLocalizedStatus(m.status, ui),
      regulations: m.regulations.join(', '),
    }));

  const summaryLine = `${ui.summaryLabels.activeModules}: ${active} | ${ui.summaryLabels.urgentActive}: ${urgentActive} | ${ui.summaryLabels.urgentInactive}: ${urgentInactive}`;

  const localizeExpectedDate = (raw?: string) =>
    raw ? (EXPECTED_DATE_I18N[raw] ? pick10(EXPECTED_DATE_I18N[raw], language) : raw) : undefined;
  const localizeConsultingPath = (raw?: string) =>
    raw
      ? CONSULTING_PATH_I18N[raw]
        ? pick10(CONSULTING_PATH_I18N[raw], language)
        : raw
      : ui.consultingPathDefault;

  const flaggedUrgentInactive = urgentInactiveModules.map((m) => ({
    code: m.code,
    title: m.title,
    status: getLocalizedStatus(m.status, ui),
    note: ui.urgentInactiveBanner,
    expectedDate: localizeExpectedDate(m.expectedDate),
    consultingPath: localizeConsultingPath(m.consultingPath),
  }));

  const catalogRows = localizedModules.map((m) => {
    const isUrgentInactive = m.urgency === 'Urgente Adesso' && m.status !== 'ATTIVO';
    const expDate = localizeExpectedDate(m.expectedDate);
    const noteText = isUrgentInactive
      ? `${ui.urgentInactiveBanner}${expDate ? ` (${expDate})` : ''}`
      : m.node;
    return {
      code: m.code,
      title: m.title,
      areaLabel: ui.tabs[m.tab] ?? m.tab,
      urgencyRaw: m.urgency,
      urgencyLabel: getLocalizedUrgency(m.urgency, ui),
      statusRaw: m.status,
      statusLabel: getLocalizedStatus(m.status, ui),
      regulations: m.regulations.join(', '),
      noteText,
      isUrgentInactive,
    };
  });

  const prioritized = getTop5ActionsForProfile(modules, profileId).map((m) =>
    localizeCyberModule(m, language)
  );

  const nextActions = prioritized.map((m, idx) => ({
    rank: idx + 1,
    code: m.code,
    title: m.title,
    urgency: getLocalizedUrgency(m.urgency, ui),
    status: getLocalizedStatus(m.status, ui),
    whatToDo: m.actionPlan.whatToDo,
    deadline: m.actionPlan.deadline,
    owner: m.actionPlan.owner,
  }));

  return {
    fileName,
    language,
    profileId,
    profileHeading,
    profileLabel,
    profileDesc,
    generatedAtLabel,
    updatedAtIso: CYBER_HUB_LAST_UPDATED_ISO,
    updatedAtLine: `${ui.updatedAtPrefix} ${updatedAtFormatted}`,
    guideBoxTitle: ui.guideBoxTitle,
    guideBoxBody: ui.guideBoxBody,
    isDemoValues,
    kpiSourceBadge,
    kpiDisclaimer: ui.kpiDisclaimer,
    kpis,
    counts: {
      total: totalModules,
      included: modules.length,
      active,
      urgentActive,
      urgentInactive,
      newModulesIncluded: newModulesHighlight.length,
    },
    summaryLine,
    urgentInactiveBanner: ui.urgentInactiveBanner,
    flaggedUrgentInactive,
    newModulesHighlight,
    catalogRows,
    nextActionsTitle: ui.nextActionsTitle,
    nextActions,
  };
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  const isCjk = /[\u3000-\u9FFF\uAC00-\uD7AF]/.test(text);

  if (isCjk) {
    for (const ch of text) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * High-DPI Canvas-to-PDF renderer for non-Latin scripts (zh, ja, ko, ru, uk)
 * so native browser system fonts render crisp Unicode glyphs offline with zero extra font bundles.
 */
function exportUnicodeCanvasPdf(
  doc: jsPDF,
  model: CyberHubReportModel,
  activeFilterLabel: string
): void {
  const pdf = getCyberHubPdfStrings(model.language);
  const pageW = 1240;
  const pageH = 1754; // A4 @ ~150dpi
  const marginX = 76;
  const usableW = pageW - marginX * 2;
  const fontStack =
    '"Noto Sans CJK SC", "Noto Sans JP", "Noto Sans KR", "Hiragino Sans", "Microsoft YaHei", "Malgun Gothic", "Segoe UI", system-ui, sans-serif';

  const pages: HTMLCanvasElement[] = [];
  let canvas = document.createElement('canvas');
  canvas.width = pageW;
  canvas.height = pageH;
  let ctx = canvas.getContext('2d')!;
  let y = 0;

  const newPage = () => {
    canvas = document.createElement('canvas');
    canvas.width = pageW;
    canvas.height = pageH;
    ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pageW, pageH);
    pages.push(canvas);
    y = 70;
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 90) newPage();
  };

  // Page 1 header
  newPage();
  ctx.fillStyle = '#06090E';
  ctx.fillRect(0, 0, pageW, 185);
  ctx.fillStyle = '#06B6D4';
  ctx.fillRect(0, 185, pageW, 9);

  ctx.fillStyle = '#06B6D4';
  ctx.font = `bold 34px ${fontStack}`;
  ctx.fillText(pdf.title, marginX, 78);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `20px ${fontStack}`;
  ctx.fillText(
    `${pdf.generatedLabel} ${model.generatedAtLabel} | ${pdf.viewLabel} ${activeFilterLabel}`,
    marginX,
    118
  );
  ctx.fillText(pdf.subtitle, marginX, 152);
  y = 220;

  // Guide box
  ctx.font = `18px ${fontStack}`;
  const guideLines = wrapCanvasText(ctx, model.guideBoxBody, usableW - 44);
  const boxH = 56 + guideLines.length * 26;
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3;
  ctx.fillRect(marginX, y, usableW, boxH);
  ctx.strokeRect(marginX, y, usableW, boxH);
  ctx.fillStyle = '#92400E';
  ctx.font = `bold 20px ${fontStack}`;
  ctx.fillText(model.guideBoxTitle, marginX + 22, y + 32);
  ctx.font = `17px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText(model.updatedAtLine, marginX + usableW - 22, y + 32);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#451A03';
  guideLines.forEach((line, i) => ctx.fillText(line, marginX + 22, y + 62 + i * 26));
  y += boxH + 20;

  // Page 1: Selected Profile Box
  ctx.fillStyle = '#F0F9FF';
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2;
  ctx.fillRect(marginX, y, usableW, 68);
  ctx.strokeRect(marginX, y, usableW, 68);
  ctx.fillStyle = '#0369A1';
  ctx.font = `bold 18px ${fontStack}`;
  ctx.fillText(`${model.profileHeading}: ${model.profileLabel}`, marginX + 18, y + 28);
  ctx.fillStyle = '#334155';
  ctx.font = `15px ${fontStack}`;
  ctx.fillText(model.profileDesc.slice(0, 96), marginX + 18, y + 52);
  y += 92;

  // KPIs
  ctx.fillStyle = '#0F172A';
  ctx.font = `bold 25px ${fontStack}`;
  ctx.fillText(pdf.kpiHeading, marginX, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = model.isDemoValues ? '#B45309' : '#059669';
  ctx.font = `bold 18px ${fontStack}`;
  ctx.fillText(model.kpiSourceBadge, marginX + usableW, y);
  ctx.textAlign = 'left';
  y += 28;
  ctx.fillStyle = '#475569';
  ctx.font = `17px ${fontStack}`;
  ctx.fillText(model.kpiDisclaimer, marginX, y);
  y += 18;

  const kpiW = (usableW - 24) / 4;
  model.kpis.forEach((kpi, idx) => {
    const x = marginX + idx * (kpiW + 8);
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, kpiW, 126);
    ctx.strokeRect(x, y, kpiW, 126);
    ctx.fillStyle = '#0E1621';
    ctx.fillRect(x, y, kpiW, 38);
    ctx.fillStyle = '#06B6D4';
    ctx.font = `bold 14px ${fontStack}`;
    ctx.fillText(kpi.label.slice(0, 22), x + 10, y + 25);
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 24px ${fontStack}`;
    ctx.fillText(kpi.value, x + 12, y + 72);
    ctx.fillStyle = '#475569';
    ctx.font = `13px ${fontStack}`;
    wrapCanvasText(ctx, kpi.detail, kpiW - 20)
      .slice(0, 2)
      .forEach((l, li) => ctx.fillText(l, x + 10, y + 96 + li * 18));
  });
  y += 162;

  // Page 1: Profile-prioritized Top 5 Actions
  if (model.nextActions.length > 0) {
    ensureSpace(120);
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 22px ${fontStack}`;
    ctx.fillText(model.nextActionsTitle, marginX, y);
    y += 20;
    for (const act of model.nextActions) {
      ctx.font = `14px ${fontStack}`;
      const doLines = wrapCanvasText(ctx, `${act.whatToDo} (${act.deadline} — ${act.owner})`, usableW - 44);
      const rh = 30 + Math.min(doLines.length, 2) * 20;
      ensureSpace(rh + 6);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(marginX, y, usableW, rh);
      ctx.strokeStyle = '#CBD5E1';
      ctx.strokeRect(marginX, y, usableW, rh);
      ctx.fillStyle = '#0F172A';
      ctx.font = `bold 15px ${fontStack}`;
      ctx.fillText(`#${act.rank} ${act.code} — ${act.title.slice(0, 56)}`, marginX + 12, y + 21);
      ctx.fillStyle = '#334155';
      ctx.font = `14px ${fontStack}`;
      doLines.slice(0, 2).forEach((l, li) => ctx.fillText(l, marginX + 22, y + 41 + li * 20));
      y += rh + 6;
    }
    y += 20;
  }

  // New December 2026 modules section
  if (model.newModulesHighlight.length > 0) {
    ensureSpace(120);
    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 23px ${fontStack}`;
    ctx.fillText(`${pdf.newModulesHeading} (${model.newModulesHighlight.length})`, marginX, y);
    y += 24;
    ctx.fillStyle = '#475569';
    ctx.font = `16px ${fontStack}`;
    ctx.fillText(pdf.newModulesSubtitle, marginX, y);
    y += 20;

    for (const item of model.newModulesHighlight) {
      ensureSpace(46);
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(marginX, y, usableW, 38);
      ctx.strokeStyle = '#CBD5E1';
      ctx.strokeRect(marginX, y, usableW, 38);
      ctx.fillStyle = '#0F172A';
      ctx.font = `bold 16px ${fontStack}`;
      ctx.fillText(`${item.code}  ${item.title.slice(0, 48)}`, marginX + 12, y + 24);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#334155';
      ctx.font = `14px ${fontStack}`;
      ctx.fillText(`${item.routeLabel} | ${item.status}`, marginX + usableW - 12, y + 24);
      ctx.textAlign = 'left';
      y += 40;
    }
    y += 24;
  }

  // Catalog table
  ensureSpace(110);
  ctx.fillStyle = '#0F172A';
  ctx.font = `bold 23px ${fontStack}`;
  ctx.fillText(
    `${pdf.catalogHeading} (${model.counts.included} ${pdf.ofWord} ${model.counts.total})`,
    marginX,
    y
  );
  y += 26;
  ctx.fillStyle = '#334155';
  ctx.font = `17px ${fontStack}`;
  ctx.fillText(model.summaryLine, marginX, y);
  y += 22;

  for (const row of model.catalogRows) {
    ctx.font = `15px ${fontStack}`;
    const titleLines = wrapCanvasText(ctx, row.title, 440);
    const noteLines = wrapCanvasText(ctx, row.noteText, 300);
    const rowH = Math.max(40, Math.max(titleLines.length, noteLines.length) * 20 + 16);
    ensureSpace(rowH + 6);

    ctx.fillStyle = row.isUrgentInactive ? '#FFFBEB' : '#FFFFFF';
    ctx.fillRect(marginX, y, usableW, rowH);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(marginX, y, usableW, rowH);

    ctx.fillStyle = '#0F172A';
    ctx.font = `bold 15px ${fontStack}`;
    ctx.fillText(row.code, marginX + 10, y + 24);
    ctx.font = `15px ${fontStack}`;
    titleLines.forEach((l, li) => ctx.fillText(l, marginX + 86, y + 24 + li * 20));
    ctx.fillStyle = '#475569';
    ctx.font = `13px ${fontStack}`;
    ctx.fillText(row.areaLabel.slice(0, 18), marginX + 530, y + 24);
    ctx.font = `14px ${fontStack}`;
    ctx.fillStyle =
      row.urgencyRaw === 'Urgente Adesso'
        ? '#DC2626'
        : row.urgencyRaw === 'Prossimi 2–4 Anni'
        ? '#B45309'
        : '#0284C7';
    ctx.fillText(row.urgencyLabel.slice(0, 12), marginX + 670, y + 24);
    ctx.fillStyle = row.statusRaw === 'ATTIVO' ? '#059669' : '#64748B';
    ctx.fillText(row.statusLabel.slice(0, 12), marginX + 785, y + 24);
    ctx.fillStyle = '#334155';
    noteLines.forEach((l, li) => ctx.fillText(l, marginX + 895, y + 24 + li * 20));
    y += rowH;
  }

  // Footers & embed into jsPDF
  pages.forEach((pg, idx) => {
    const pctx = pg.getContext('2d')!;
    pctx.fillStyle = '#64748B';
    pctx.font = `16px ${fontStack}`;
    pctx.fillText(
      `${pdf.footerBrand} | ${model.updatedAtLine} | ${pdf.footerGenerated} ${model.generatedAtLabel}`,
      marginX,
      pageH - 36
    );
    pctx.textAlign = 'right';
    pctx.fillText(`${pdf.pageLabel} ${idx + 1} ${pdf.pageOfLabel} ${pages.length}`, pageW - marginX, pageH - 36);
    pctx.textAlign = 'left';

    if (idx > 0) doc.addPage();
    doc.addImage(pg.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
  });
}

export function exportCyberHubAuditPdf(params: CyberHubPdfParams): string {
  const { activeFilterLabel, language = 'it' } = params;
  const model = buildCyberHubReportModel(params);
  const pdf = getCyberHubPdfStrings(language);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Use native-font Canvas renderer in browsers for CJK/Cyrillic languages
  if (NON_LATIN_PDF_LANGUAGES.has(language) && typeof document !== 'undefined') {
    exportUnicodeCanvasPdf(doc, model, activeFilterLabel);
    doc.save(model.fileName);
    return model.fileName;
  }

  // --- VECTOR PDF (Latin languages: it, en, de, fr, es + headless fallback) ---
  doc.setFillColor(6, 9, 14);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setFillColor(6, 182, 212);
  doc.rect(0, 32, 210, 1.5, 'F');

  doc.setTextColor(6, 182, 212);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(sanitizeForPdf(pdf.title), 14, 14);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8.2);
  doc.setFont('helvetica', 'normal');
  doc.text(
    sanitizeForPdf(`${pdf.generatedLabel} ${model.generatedAtLabel} | ${pdf.viewLabel} ${activeFilterLabel}`),
    14,
    21
  );
  doc.text(sanitizeForPdf(pdf.subtitle), 14, 27);

  // --- GUIDE BOX ---
  const boxY = 38;
  const guideBodyAscii = sanitizeForPdf(model.guideBoxBody);
  const guideLines = doc.splitTextToSize(guideBodyAscii, 174);
  const boxHeight = Math.max(24, 12 + guideLines.length * 3.5);

  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(217, 119, 6);
  doc.setLineWidth(0.45);
  doc.roundedRect(14, boxY, 182, boxHeight, 2, 2, 'FD');

  doc.setTextColor(146, 64, 14);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(sanitizeForPdf(model.guideBoxTitle.toUpperCase()), 18, boxY + 5.5);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.text(sanitizeForPdf(model.updatedAtLine), 192, boxY + 5.5, { align: 'right' });

  doc.setTextColor(69, 26, 3);
  doc.setFontSize(7.2);
  doc.text(guideLines, 18, boxY + 10.5);

  // --- SELECTED PROFILE BOX (PAGE 1) ---
  let cursorY = boxY + boxHeight + 5;
  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(0.35);
  doc.roundedRect(14, cursorY, 182, 13, 1.5, 1.5, 'FD');
  doc.setTextColor(3, 105, 161);
  doc.setFontSize(7.8);
  doc.setFont('helvetica', 'bold');
  doc.text(
    sanitizeForPdf(`${model.profileHeading.toUpperCase()}: ${model.profileLabel}`),
    18,
    cursorY + 5
  );
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(6.9);
  doc.setFont('helvetica', 'normal');
  doc.text(sanitizeForPdf(model.profileDesc), 18, cursorY + 9.8);

  // --- KPI SECTION ---
  cursorY += 19;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.text(sanitizeForPdf(pdf.kpiHeading), 14, cursorY);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  if (model.isDemoValues) {
    doc.setTextColor(180, 83, 9);
  } else {
    doc.setTextColor(5, 150, 105);
  }
  doc.text(sanitizeForPdf(model.kpiSourceBadge.toUpperCase()), 196, cursorY, { align: 'right' });

  cursorY += 4;
  doc.setFontSize(7.2);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(71, 85, 105);
  doc.text(sanitizeForPdf(model.kpiDisclaimer), 14, cursorY);

  autoTable(doc, {
    startY: cursorY + 3,
    head: [model.kpis.map((k) => sanitizeForPdf(k.label))],
    body: [model.kpis.map((k) => sanitizeForPdf(`${k.value}\n${k.detail}`))],
    theme: 'grid',
    headStyles: {
      fillColor: [14, 22, 33],
      textColor: [6, 182, 212],
      fontSize: 7.2,
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: { fontSize: 7.2, textColor: [15, 23, 42], halign: 'center' },
    styles: { cellPadding: 2.4, lineColor: [203, 213, 225], lineWidth: 0.2 },
    margin: { left: 14, right: 14 },
  });

  // --- PAGE 1: TOP 5 PRIORITY ACTIONS FOR SELECTED PROFILE ---
  let nextCursorY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 100;

  if (model.nextActions.length > 0) {
    doc.setFontSize(9.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(
      sanitizeForPdf(
        model.profileId
          ? `${model.nextActionsTitle} - ${model.profileLabel}`
          : model.nextActionsTitle
      ),
      14,
      nextCursorY + 7
    );

    autoTable(doc, {
      startY: nextCursorY + 10,
      head: [
        [
          '#',
          sanitizeForPdf(pdf.colModule),
          sanitizeForPdf(pdf.colAction),
          sanitizeForPdf(pdf.colDeadline),
          sanitizeForPdf(pdf.colOwner),
        ],
      ],
      body: model.nextActions.map((a) => [
        String(a.rank),
        sanitizeForPdf(`${a.code} - ${a.title} (${a.urgency}, ${a.status})`),
        sanitizeForPdf(a.whatToDo),
        sanitizeForPdf(a.deadline),
        sanitizeForPdf(a.owner),
      ]),
      theme: 'grid',
      headStyles: {
        fillColor: [14, 22, 33],
        textColor: [6, 182, 212],
        fontSize: 7.0,
        fontStyle: 'bold',
      },
      bodyStyles: { fontSize: 6.6, textColor: [15, 23, 42], valign: 'top' },
      styles: {
        cellPadding: 1.7,
        lineColor: [203, 213, 225],
        lineWidth: 0.15,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center', fontStyle: 'bold' },
        1: { cellWidth: 42 },
        2: { cellWidth: 66 },
        3: { cellWidth: 36 },
        4: { cellWidth: 30 },
      },
      margin: { left: 14, right: 14 },
    });

    nextCursorY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? nextCursorY + 48;
  }

  if (model.newModulesHighlight.length > 0) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(
      sanitizeForPdf(`${pdf.newModulesHeading} (${model.newModulesHighlight.length})`),
      14,
      nextCursorY + 8
    );

    doc.setFontSize(7.4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(sanitizeForPdf(pdf.newModulesSubtitle), 14, nextCursorY + 12.5);

    autoTable(doc, {
      startY: nextCursorY + 15,
      head: [
        [
          sanitizeForPdf(pdf.colCode),
          sanitizeForPdf(pdf.colModule),
          sanitizeForPdf(pdf.colUrgency),
          sanitizeForPdf(pdf.colStatus),
          sanitizeForPdf(pdf.colNotes),
        ],
      ],
      body: model.newModulesHighlight.map((nm) => [
        nm.code,
        sanitizeForPdf(nm.title),
        sanitizeForPdf(nm.urgency),
        sanitizeForPdf(nm.status),
        sanitizeForPdf(nm.routeLabel),
      ]),
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [6, 182, 212],
        fontSize: 7.0,
        fontStyle: 'bold',
      },
      bodyStyles: { fontSize: 6.7, textColor: [15, 23, 42], valign: 'middle' },
      styles: {
        cellPadding: 1.6,
        lineColor: [203, 213, 225],
        lineWidth: 0.15,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { cellWidth: 14, fontStyle: 'bold' },
        1: { cellWidth: 82 },
        2: { cellWidth: 28, halign: 'center' },
        3: { cellWidth: 24, halign: 'center' },
        4: { cellWidth: 34, halign: 'center' },
      },
      margin: { left: 14, right: 14 },
    });

    nextCursorY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? nextCursorY + 40;
  }

  // --- FULL CATALOG TABLE ---
  if (nextCursorY > 235) {
    doc.addPage();
    nextCursorY = 16;
  } else {
    nextCursorY += 8;
  }

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(
    sanitizeForPdf(`${pdf.catalogHeading} (${model.counts.included} ${pdf.ofWord} ${model.counts.total})`),
    14,
    nextCursorY
  );

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(sanitizeForPdf(model.summaryLine), 14, nextCursorY + 5);

  autoTable(doc, {
    startY: nextCursorY + 8,
    head: [
      [
        sanitizeForPdf(pdf.colCode),
        sanitizeForPdf(pdf.colModule),
        'Area',
        sanitizeForPdf(pdf.colUrgency),
        sanitizeForPdf(pdf.colStatus),
        sanitizeForPdf(pdf.colRegulations),
        sanitizeForPdf(pdf.colNotes),
      ],
    ],
    body: model.catalogRows.map((row) => [
      row.code,
      sanitizeForPdf(row.title),
      sanitizeForPdf(row.areaLabel),
      sanitizeForPdf(row.urgencyLabel),
      sanitizeForPdf(row.statusLabel),
      sanitizeForPdf(row.regulations),
      sanitizeForPdf(row.noteText),
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: [14, 22, 33],
      textColor: [245, 158, 11],
      fontSize: 6.9,
      fontStyle: 'bold',
    },
    bodyStyles: { fontSize: 6.4, textColor: [15, 23, 42], valign: 'middle' },
    styles: {
      cellPadding: 1.6,
      lineColor: [203, 213, 225],
      lineWidth: 0.15,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 13, fontStyle: 'bold' },
      1: { cellWidth: 38 },
      2: { cellWidth: 25 },
      3: { cellWidth: 20, halign: 'center' },
      4: { cellWidth: 19, halign: 'center' },
      5: { cellWidth: 29 },
      6: { cellWidth: 38 },
    },
    margin: { left: 14, right: 14 },
    didParseCell: (data) => {
      if (data.section === 'body') {
        const row = model.catalogRows[data.row.index];
        if (!row) return;
        if (data.column.index === 3) {
          if (row.urgencyRaw === 'Urgente Adesso') {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fontStyle = 'bold';
          } else if (row.urgencyRaw === 'Prossimi 2–4 Anni') {
            data.cell.styles.textColor = [180, 83, 9];
          } else {
            data.cell.styles.textColor = [6, 182, 212];
          }
        }
        if (data.column.index === 4) {
          if (row.statusRaw === 'ATTIVO') {
            data.cell.styles.textColor = [5, 150, 105];
            data.cell.styles.fontStyle = 'bold';
          } else if (row.statusRaw === 'SU RICHIESTA') {
            data.cell.styles.textColor = [180, 83, 9];
          } else {
            data.cell.styles.textColor = [100, 116, 139];
          }
        }
        if (data.column.index === 6 && row.isUrgentInactive) {
          data.cell.styles.textColor = [146, 64, 14];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  // --- FOOTER ---
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(6.8);
    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.text(
      sanitizeForPdf(
        `${pdf.footerBrand} | ${model.updatedAtLine} | ${pdf.footerGenerated} ${model.generatedAtLabel}`
      ),
      14,
      290
    );
    doc.text(
      sanitizeForPdf(`${pdf.pageLabel} ${i} ${pdf.pageOfLabel} ${pageCount}`),
      196,
      290,
      { align: 'right' }
    );
  }

  doc.save(model.fileName);
  return model.fileName;
}
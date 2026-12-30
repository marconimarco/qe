import test from 'node:test';
import assert from 'node:assert/strict';
import { CYBER_HUB_MODULES, CYBER_HUB_TABS } from '../cyberHubModules';
import { getCyberHubUi } from '../../lib/cyberHubTranslations';
import { buildCyberHubReportModel, sanitizeForPdf } from '../../lib/cyberHubPdfReport';
import { LanguageCode } from '../../types';
import { computeBcgPqcBudget } from '../../components/cyberHub/BcgPqcCostSubPage';

test('CYBER QUANTUM HUB dataset matches exact 52-module counts, zero duplicates, action plans, and tab totals', () => {
  assert.equal(CYBER_HUB_MODULES.length, 52);

  const uniqueIds = new Set(CYBER_HUB_MODULES.map((m) => m.id));
  const uniqueCodes = new Set(CYBER_HUB_MODULES.map((m) => m.code));
  assert.equal(uniqueIds.size, CYBER_HUB_MODULES.length, 'Duplicate module ID detected');
  assert.equal(uniqueCodes.size, CYBER_HUB_MODULES.length, 'Duplicate module code detected');

  const urgent = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Urgente Adesso');
  const mid = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Prossimi 2–4 Anni');
  const longTerm = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Medio-Lungo Termine');

  assert.equal(urgent.length, 21);
  assert.equal(mid.length, 20);
  assert.equal(longTerm.length, 11);

  const countByTab = (tab: string) => CYBER_HUB_MODULES.filter((m) => m.tab === tab).length;
  assert.equal(countByTab('quantum_crypto'), 21);
  assert.equal(countByTab('grc_legal'), 13);
  assert.equal(countByTab('soc_antifrode'), 9);
  assert.equal(countByTab('identity_pay'), 4);
  assert.equal(countByTab('managed_academy'), 5);
  assert.equal(CYBER_HUB_TABS.length, 6);

  for (const tab of CYBER_HUB_TABS) {
    if (tab.count !== undefined) {
      assert.equal(tab.count, countByTab(tab.id), `Tab count mismatch for ${tab.id}`);
    }
  }

  const existingIds = CYBER_HUB_MODULES.filter((m) => m.routeKind === 'existing')
    .map((m) => m.id)
    .sort((a, b) => a - b);
  const subpageIds = CYBER_HUB_MODULES.filter((m) => m.routeKind === 'subpage')
    .map((m) => m.id)
    .sort((a, b) => a - b);
  assert.deepEqual(existingIds, [1, 3, 4, 5, 10, 11, 13, 18, 20, 23, 27]);
  assert.deepEqual(
    subpageIds,
    [2, 6, 7, 8, 9, 12, 14, 15, 16, 17, 19, 21, 22, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52]
  );

  // Verify the targeted cards (QC-06 active; QC-18..21, GRC-11..13)
  const qc06 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-06');
  const qc18 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-18');
  const qc19 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-19');
  const grc11 = CYBER_HUB_MODULES.find((m) => m.code === 'GRC-11');
  const qc20 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-20');
  const grc12 = CYBER_HUB_MODULES.find((m) => m.code === 'GRC-12');
  const grc13 = CYBER_HUB_MODULES.find((m) => m.code === 'GRC-13');
  const qc21 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-21');
  assert.equal(qc06?.status, 'ATTIVO');
  assert.equal(qc18?.urgency, 'Urgente Adesso');
  assert.equal(qc18?.status, 'ATTIVO');
  assert.equal(qc19?.urgency, 'Medio-Lungo Termine');
  assert.equal(qc19?.status, 'ATTIVO');
  assert.equal(grc11?.urgency, 'Prossimi 2–4 Anni');
  assert.equal(grc11?.status, 'ATTIVO');
  assert.equal(qc20?.urgency, 'Urgente Adesso');
  assert.equal(qc20?.status, 'ATTIVO');
  assert.deepEqual(qc20?.regulations, ['DORA & TIBER', 'NIS2 / ISO 27001']);
  assert.equal(grc12?.id, 50);
  assert.equal(grc12?.urgency, 'Urgente Adesso');
  assert.equal(grc12?.status, 'ATTIVO');
  assert.equal(grc13?.id, 51);
  assert.equal(grc13?.urgency, 'Urgente Adesso');
  assert.equal(grc13?.status, 'ATTIVO');
  assert.equal(qc21?.id, 52);
  assert.equal(qc21?.urgency, 'Urgente Adesso');
  assert.equal(qc21?.status, 'ATTIVO');

  // Verify updated existing cards keep their original IDs/codes and include Dec 2026 updates
  const grc01 = CYBER_HUB_MODULES.find((m) => m.code === 'GRC-01');
  const soc06 = CYBER_HUB_MODULES.find((m) => m.code === 'SOC-06');
  const qc13 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-13');
  assert.equal(grc01?.id, 12);
  assert.ok(grc01?.actionPlan.deadline.includes('22 dic 2026') || grc01?.description.includes('22 dicembre 2026'));
  assert.equal(grc11?.id, 48);
  assert.ok(grc11?.description.includes('22 dicembre 2026'));
  assert.equal(soc06?.id, 37);
  assert.ok(soc06?.description.includes('22 dicembre 2026'));
  assert.equal(qc13?.id, 32);
  assert.ok(qc13?.description.includes('23 febbraio 2027') && qc13?.description.includes('15 marzo 2027'));

  // Verify budget calculator math for €100,000 IT spend
  const calc = computeBcgPqcBudget(100000);
  assert.deepEqual(calc, {
    annualLow: 2500,
    annualHigh: 5000,
    fiveYearLow: 12500,
    fiveYearHigh: 25000,
  });
  assert.equal(computeBcgPqcBudget(0), null);
  assert.equal(computeBcgPqcBudget(-100), null);

  // Every module has a complete 4-field action plan; new cards 37-49 and QC-06 also explain riskIfSkipped
  for (const mod of CYBER_HUB_MODULES) {
    assert.ok(mod.actionPlan.whatToDo.trim().length > 0, `Missing whatToDo on ${mod.code}`);
    assert.ok(mod.actionPlan.deadline.trim().length > 0, `Missing deadline on ${mod.code}`);
    assert.ok(mod.actionPlan.owner.trim().length > 0, `Missing owner on ${mod.code}`);
    assert.ok(mod.actionPlan.evidence.trim().length > 0, `Missing evidence on ${mod.code}`);
    if (mod.id >= 37 || mod.id === 6) {
      assert.ok(
        (mod.actionPlan.riskIfSkipped ?? '').trim().length > 0,
        `Missing riskIfSkipped on module ${mod.code}`
      );
    }
  }
});

test('Cyber Hub UI translations cover all 10 languages and PDF report model exposes required disclosures', () => {
  const langs: LanguageCode[] = ['it', 'en', 'zh', 'ja', 'ko', 'de', 'fr', 'es', 'ru', 'uk'];
  for (const lang of langs) {
    const ui = getCyberHubUi(lang);
    assert.ok(ui.guideBoxBody.trim().length > 40, `Missing guideBoxBody for ${lang}`);
    assert.ok(ui.demoValuesBadge.trim().length > 0, `Missing demoValuesBadge for ${lang}`);
    assert.ok(ui.urgentInactiveBanner.trim().length > 0, `Missing urgentInactiveBanner for ${lang}`);
    assert.ok(ui.nextActionsTitle.trim().length > 0, `Missing nextActionsTitle for ${lang}`);
  }

  // Italian accent transliteration keeps words readable in Helvetica ASCII PDF
  assert.equal(sanitizeForPdf('conformità e continuità — più sicurezza'), "conformita' e continuita' - piu' sicurezza");

  const model = buildCyberHubReportModel({
    modules: CYBER_HUB_MODULES,
    totalModules: CYBER_HUB_MODULES.length,
    activeFilterLabel: 'Panoramica',
    language: 'it',
    cbomSummary: null,
    now: new Date('2026-12-23T10:00:00Z'),
  });

  assert.equal(model.isDemoValues, true);
  assert.equal(model.kpiSourceBadge, 'Valori dimostrativi');
  assert.equal(model.counts.total, 52);
  assert.equal(model.counts.active, 25);
  assert.equal(model.counts.urgentActive, 11);
  assert.equal(model.counts.urgentInactive, 10);
  assert.equal(model.counts.newModulesIncluded, 22);
  assert.equal(model.nextActions.length, 5);
  assert.ok(model.guideBoxBody.startsWith('Guida informativa.'));
});

test('10-profile layer covers all 52 modules, all 10 languages, reorders without hiding, and feeds Report CDA', async () => {
  const {
    CYBER_PROFILE_IDS,
    CYBER_MODULE_PROFILE_RELEVANCE,
    getOrderedRegulationsForProfile,
    getTop5ActionsForProfile,
    sortWithinUrgencyBands,
  } = await import('../cyberHubProfiles');
  const { PROFILE_LABELS_I18N, PROFILE_UI_I18N } = await import(
    '../../components/cyberHub/profileStrings'
  );

  // Every module has all 10 profiles with valid alta/media/bassa values
  assert.equal(Object.keys(CYBER_MODULE_PROFILE_RELEVANCE).length, 52);
  for (const mod of CYBER_HUB_MODULES) {
    assert.ok(mod.profileRelevance, `Missing profileRelevance on ${mod.code}`);
    for (const pid of CYBER_PROFILE_IDS) {
      const val = mod.profileRelevance?.[pid];
      assert.ok(
        val === 'alta' || val === 'media' || val === 'bassa',
        `Invalid relevance on ${mod.code} for ${pid}: ${String(val)}`
      );
    }
  }

  // All 10 languages populated for every profile UI string and label/desc
  const ok10 = (arr: readonly string[]) =>
    arr.length === 10 && arr.every((s) => typeof s === 'string' && s.trim().length > 0);
  for (const [k, v] of Object.entries(PROFILE_UI_I18N)) {
    assert.ok(ok10(v), `Missing translation in PROFILE_UI_I18N.${k}`);
  }
  for (const pid of CYBER_PROFILE_IDS) {
    assert.ok(ok10(PROFILE_LABELS_I18N[pid].label), `Missing label for ${pid}`);
    assert.ok(ok10(PROFILE_LABELS_I18N[pid].desc), `Missing desc for ${pid}`);
  }

  // Banca vs PMI produce distinct Top 5, urgency order, and regulation order without hiding any module
  const bankTop5 = getTop5ActionsForProfile(CYBER_HUB_MODULES, 'banca-finanza').map((m) => m.code);
  const pmiTop5 = getTop5ActionsForProfile(CYBER_HUB_MODULES, 'pmi').map((m) => m.code);
  assert.equal(bankTop5.length, 5);
  assert.equal(pmiTop5.length, 5);
  assert.notDeepEqual(bankTop5, pmiTop5);

  const bankSorted = sortWithinUrgencyBands(CYBER_HUB_MODULES, 'banca-finanza');
  const pmiSorted = sortWithinUrgencyBands(CYBER_HUB_MODULES, 'pmi');
  assert.equal(bankSorted.length, 52);
  assert.equal(pmiSorted.length, 52);
  assert.notDeepEqual(
    bankSorted.map((m) => m.code),
    pmiSorted.map((m) => m.code)
  );

  const allRegs = ['DORA & TIBER', 'AI Act', 'PSD3 / FIDA', 'EUDI Wallet', 'NIS2 / ISO 27001'] as const;
  const bankRegs = getOrderedRegulationsForProfile(allRegs, 'banca-finanza');
  const pmiRegs = getOrderedRegulationsForProfile(allRegs, 'pmi');
  assert.equal(bankRegs.length, 5);
  assert.equal(pmiRegs.length, 5);
  assert.notDeepEqual(bankRegs, pmiRegs);

  // Report CDA model exposes chosen profile & profile-specific Top 5
  const bankReport = buildCyberHubReportModel({
    modules: CYBER_HUB_MODULES,
    totalModules: CYBER_HUB_MODULES.length,
    activeFilterLabel: 'Panoramica',
    language: 'it',
    profileId: 'banca-finanza',
    now: new Date('2026-12-25T10:00:00Z'),
  });
  assert.equal(bankReport.profileId, 'banca-finanza');
  assert.equal(bankReport.profileLabel, 'Banca-finanza (CISO, Risk, Pagamenti, Quantum Lead)');
  assert.equal(bankReport.fileName, 'CYBER_QUANTUM_HUB_Report_Moduli_Informativi_IT_2026-12-25.pdf');
  assert.deepEqual(
    bankReport.nextActions.map((a) => a.code),
    bankTop5
  );
  assert.equal(bankReport.counts.total, 52);
  assert.equal(bankReport.counts.active, 25);
});


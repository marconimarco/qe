import test from 'node:test';
import assert from 'node:assert/strict';
import { CYBER_HUB_MODULES, CYBER_HUB_TABS } from '../cyberHubModules';
import { getCyberHubUi } from '../../lib/cyberHubTranslations';
import { buildCyberHubReportModel, sanitizeForPdf } from '../../lib/cyberHubPdfReport';
import { LanguageCode } from '../../types';
import { computeBcgPqcBudget } from '../../components/cyberHub/BcgPqcCostSubPage';

test('CYBER IN QUANTUM HUB dataset matches exact 49-module counts, zero duplicates, action plans, and tab totals', () => {
  assert.equal(CYBER_HUB_MODULES.length, 49);

  const uniqueIds = new Set(CYBER_HUB_MODULES.map((m) => m.id));
  const uniqueCodes = new Set(CYBER_HUB_MODULES.map((m) => m.code));
  assert.equal(uniqueIds.size, CYBER_HUB_MODULES.length, 'Duplicate module ID detected');
  assert.equal(uniqueCodes.size, CYBER_HUB_MODULES.length, 'Duplicate module code detected');

  const urgent = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Urgente Adesso');
  const mid = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Prossimi 2–4 Anni');
  const longTerm = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Medio-Lungo Termine');

  assert.equal(urgent.length, 18);
  assert.equal(mid.length, 20);
  assert.equal(longTerm.length, 11);

  const countByTab = (tab: string) => CYBER_HUB_MODULES.filter((m) => m.tab === tab).length;
  assert.equal(countByTab('quantum_crypto'), 20);
  assert.equal(countByTab('grc_legal'), 11);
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
    [2, 6, 7, 8, 9, 12, 14, 15, 16, 17, 19, 21, 22, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49]
  );

  // Verify the targeted cards (QC-06 active; QC-18, QC-19, GRC-11, QC-20 created)
  const qc06 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-06');
  const qc18 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-18');
  const qc19 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-19');
  const grc11 = CYBER_HUB_MODULES.find((m) => m.code === 'GRC-11');
  const qc20 = CYBER_HUB_MODULES.find((m) => m.code === 'QC-20');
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
  assert.equal(model.counts.total, 49);
  assert.equal(model.counts.active, 22);
  assert.equal(model.counts.urgentActive, 8);
  assert.equal(model.counts.urgentInactive, 10);
  assert.equal(model.counts.newModulesIncluded, 19);
  assert.equal(model.nextActions.length, 5);
  assert.ok(model.guideBoxBody.startsWith('Guida informativa.'));
});

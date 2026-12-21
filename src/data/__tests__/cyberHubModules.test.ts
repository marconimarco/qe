import test from 'node:test';
import assert from 'node:assert/strict';
import { CYBER_HUB_MODULES, CYBER_HUB_TABS } from '../cyberHubModules';

test('CYBER IN QUANTUM HUB dataset matches exact 36-module counts, 11 existing links, and 25 sub-pages', () => {
  assert.equal(CYBER_HUB_MODULES.length, 36);

  const urgent = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Urgente Adesso');
  const mid = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Prossimi 2–4 Anni');
  const longTerm = CYBER_HUB_MODULES.filter((m) => m.urgency === 'Medio-Lungo Termine');

  assert.equal(urgent.length, 10);
  assert.equal(mid.length, 16);
  assert.equal(longTerm.length, 10);

  const countByTab = (tab: string) => CYBER_HUB_MODULES.filter((m) => m.tab === tab).length;
  assert.equal(countByTab('quantum_crypto'), 15);
  assert.equal(countByTab('grc_legal'), 9);
  assert.equal(countByTab('soc_antifrode'), 5);
  assert.equal(countByTab('identity_pay'), 4);
  assert.equal(countByTab('managed_academy'), 3);
  assert.equal(CYBER_HUB_TABS.length, 6);

  const existingIds = CYBER_HUB_MODULES.filter((m) => m.routeKind === 'existing')
    .map((m) => m.id)
    .sort((a, b) => a - b);
  const subpageIds = CYBER_HUB_MODULES.filter((m) => m.routeKind === 'subpage')
    .map((m) => m.id)
    .sort((a, b) => a - b);
  assert.deepEqual(existingIds, [1, 3, 4, 5, 10, 11, 13, 18, 20, 23, 27]);
  assert.deepEqual(subpageIds, [2, 6, 7, 8, 9, 12, 14, 15, 16, 17, 19, 21, 22, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36]);
});

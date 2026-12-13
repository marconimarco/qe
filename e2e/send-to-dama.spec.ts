import { expect, test, type Page } from '@playwright/test';

const SEEDED_ADMIN_USER = {
  id: 'usr_e2e_admin',
  username: 'e2e_admin',
  password: '',
  passwordHash: 'pbkdf2_sha512$e2e_dummy_hash',
  passwordSalt: 'e2e_dummy_salt',
  hasCloudPassword: true,
  name: 'E2E Admin',
  email: 'e2e-admin@example.invalid',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastLogin: '2026-01-01T00:00:00.000Z',
  hasAcceptedAgreements: true,
  allowedIcons: ['send_to_dama'],
  allowLocalApp: true,
};

async function openCinecaQuantumPage(page: Page): Promise<void> {
  await page.addInitScript((adminUser) => {
    window.localStorage.setItem(
      'spark_quantum_users_db_v1',
      JSON.stringify([adminUser])
    );
    window.localStorage.setItem(
      'spark_quantum_auth_session_v1',
      JSON.stringify(adminUser)
    );
    window.localStorage.removeItem('cineca-wizard-state');
    window.localStorage.removeItem('cineca-quantum-wizard-state-v1');
  }, SEEDED_ADMIN_USER);

  await page.goto('/');
  const damaLauncher = page.getByRole('button', { name: /Cineca DAMA/i });
  await expect(damaLauncher).toBeVisible();
  await damaLauncher.dispatchEvent('click');

  await expect(
    page.getByRole('heading', { name: /CINECA Quantum/i }).first()
  ).toBeVisible();
  await expect(page.getByTestId('wizard-step1')).toBeVisible();
}

async function navigateToCategoryStep2(page: Page, categorySlug: string): Promise<void> {
  await page.getByTestId(`category-card-${categorySlug}`).click();
  await expect(page.getByTestId('wizard-step2')).toBeVisible();
}

test.describe('CINECA Quantum — Wizard 4 step, avanzamento automatico e sezioni contestuali', () => {
  test.beforeEach(async ({ context, page }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openCinecaQuantumPage(page);
  });

  test('1. Step 1→4 con avanzamento automatico su scenario bimodale "Hedging Multilivello"', async ({
    page,
  }) => {
    // In Step 1 (home DAMA) sono visibili le opportunità CINECA ma non diagnostica/errori comuni
    await expect(page.locator('#cineca-access-opportunities')).toBeVisible();
    await expect(page.locator('#error-diagnostics-section')).toHaveCount(0);

    await navigateToCategoryStep2(page, 'finanza-e-mercati');

    const hedgingCard = page.locator('#scenario-card-fin-hedging');
    await expect(hedgingCard).toBeVisible();
    await expect(hedgingCard).toContainText('⚛️ QUANTISTICO (SOL)');
    await expect(hedgingCard).toContainText('🧪 SIMULABILE HPC');

    // Click sulla card scenario avanza automaticamente allo Step 3
    await hedgingCard.click();
    await expect(page.getByTestId('wizard-step3')).toBeVisible();

    // In Step 3 diagnostica ed errori comuni non ingombrano il fondo pagina
    await expect(page.locator('#error-diagnostics-section')).toHaveCount(0);
    await expect(page.locator('#common-errors-accordion')).toHaveCount(0);

    const qpuOption = page.locator('#execution-mode-qpu');
    const emulatorOption = page.locator('#execution-mode-emulator');

    await expect(qpuOption).toHaveAttribute('aria-checked', 'true');
    await expect(emulatorOption).toHaveAttribute('aria-checked', 'false');

    await emulatorOption.click();
    await expect(emulatorOption).toHaveAttribute('aria-checked', 'true');

    await page.locator('#wizard-next-btn').click();
    await expect(page.getByTestId('wizard-step4')).toBeVisible();

    // In Step 4 il riepilogo non ripete "🧪 SIMULABILE HPC"
    const summaryBox = page.locator('#wizard-summary-box');
    await expect(summaryBox).toContainText('Hedging Multilivello');
    await expect(summaryBox).not.toContainText('🧪 SIMULABILE HPC');

    await page.locator('#generate-code-btn').click();
    const banner = page.locator('#generated-machine-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText('CODICE PER EMULATORE HPC (Leonardo)');

    // Verifiche automatiche di sola lettura (nessuna checkbox da flaggare)
    const checklist = page.locator('#pre-submit-checklist');
    await expect(checklist).toBeVisible();
    await expect(checklist.locator('input[type="checkbox"]')).toHaveCount(0);

    // Alla fine della preparazione del codice compaiono errori comuni e diagnostica post-esecuzione
    await expect(page.locator('#common-errors-accordion')).toBeVisible();
    await expect(page.locator('#error-diagnostics-section')).toBeVisible();

    await page.locator('#wizard-back-btn').click();
    await expect(page.getByTestId('wizard-step3')).toBeVisible();
    await qpuOption.click();
    await page.locator('#wizard-next-btn').click();
    await page.locator('#generate-code-btn').click();

    await expect(banner).toContainText('CODICE PER QPU SOL');
  });

  test('2. Scenario solo-QPU ("Simulazione Molecolare con VQE su Hardware Reale") senza toggle emulatore', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'chimica-farmaceutica-e-materiali');

    const soloQpuCard = page.locator('#scenario-card-chem-vqe-iqm');
    await expect(soloQpuCard).toBeVisible();
    await expect(soloQpuCard).toContainText('⚛️ QUANTISTICO (NOX)');
    await expect(soloQpuCard).not.toContainText('🧪 SIMULABILE HPC');

    await soloQpuCard.click();
    await expect(page.getByTestId('wizard-step3')).toBeVisible();

    const modeSelector = page.locator('#execution-mode-selector');
    await expect(modeSelector).toContainText('Esecuzione su QPU reale NOX');
    await expect(page.locator('#execution-mode-qpu')).toHaveCount(0);
    await expect(page.locator('#execution-mode-emulator')).toHaveCount(0);

    await page.locator('#wizard-next-btn').click();
    await page.locator('#generate-code-btn').click();
    await expect(page.locator('#generated-machine-banner')).toContainText('CODICE PER QPU NOX');
  });

  test('3. Scenario solo-HPC ("scRNA-seq") mostra solo emulazione su CPU di Leonardo', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'sanita-e-genomica');

    const soloHpcCard = page.locator('#scenario-card-san-scrna');
    await expect(soloHpcCard).toBeVisible();
    await expect(soloHpcCard).toContainText('🧪 SIMULABILE HPC');

    await soloHpcCard.click();
    await expect(page.getByTestId('wizard-step3')).toBeVisible();

    const modeSelector = page.locator('#execution-mode-selector');
    await expect(modeSelector).toContainText('Emulazione su CPU di Leonardo (nessuna QPU)');
    await expect(page.locator('#execution-mode-qpu')).toHaveCount(0);
    await expect(page.locator('#execution-mode-emulator')).toHaveCount(0);

    await page.locator('#wizard-next-btn').click();
    await page.locator('#generate-code-btn').click();
    await expect(page.locator('#generated-machine-banner')).toContainText(
      'CODICE PER EMULATORE HPC (Leonardo)'
    );
  });

  test('4. Scenario solo-classico ("Black-Scholes Analitico") senza scelte QPU/HPC', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');

    const classicalCard = page.locator('#scenario-card-fin-black-scholes');
    await expect(classicalCard).toBeVisible();
    await expect(classicalCard).toContainText('🟦 CLASSICO');
    await expect(classicalCard).not.toContainText('🧪 SIMULABILE HPC');

    await classicalCard.click();
    await expect(page.getByTestId('wizard-step3')).toBeVisible();

    const modeSelector = page.locator('#execution-mode-selector');
    await expect(modeSelector).toContainText('Metodo classico');
    await expect(page.locator('#execution-mode-qpu')).toHaveCount(0);
    await expect(page.locator('#execution-mode-emulator')).toHaveCount(0);

    await page.locator('#wizard-next-btn').click();
    await page.locator('#generate-code-btn').click();
    await expect(page.locator('#generated-machine-banner')).toContainText(
      'CODICE METODO CLASSICO'
    );
  });

  test('5. Legenda #machine-legend visibile nello Step 2 con distinzione chiara tra Classico e Simulabile HPC', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');

    const legend = page.locator('#machine-legend');
    await expect(legend).toBeVisible();
    await expect(legend).toContainText('🟦 CLASSICO — Algoritmo tradizionale');
    await expect(legend).toContainText('⚛️ QUANTISTICO (SOL)');
    await expect(legend).toContainText('⚛️ QUANTISTICO (NOX)');
    await expect(legend).toContainText(
      '🧪 SIMULABILE HPC — Emulazione su CPU di Leonardo, senza QPU. Non è una terza macchina: è la modalità di test/debug dello stesso codice.'
    );
  });

  test('6. Popover ? su parametro numerico mostra intervallo, esempio pratico e prima/dopo', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');
    await page.locator('#scenario-card-fin-hedging').click();
    await expect(page.getByTestId('wizard-step3')).toBeVisible();

    await page.getByTestId('param-help-pulseDurationNs').click();
    const popover = page.getByTestId('param-popover-pulseDurationNs');
    await expect(popover).toBeVisible();
    await expect(popover).toContainText('Intervallo consigliato:');
    await expect(popover).toContainText('Esempio in Hedging Multilivello:');
    await expect(popover).toContainText('Prima:');
    await expect(popover).toContainText('Dopo:');
  });

  test('7. Preset "Debug veloce" aggiorna i campi e compare nel riepilogo Step 4', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');
    await page.locator('#scenario-card-fin-hedging').click();

    await page.getByTestId('preset-debug-veloce').click();
    await expect(page.locator('#sol-graph-num-nodes')).toHaveValue('4');
    await expect(page.locator('#sol-pulse-duration')).toHaveValue('2000');
    await expect(page.locator('#sol-shots')).toHaveValue('250');
    await expect(page.locator('#sol-max-iter')).toHaveValue('10');

    await page.locator('#wizard-next-btn').click();
    await expect(page.locator('#wizard-summary-box')).toContainText('Debug veloce');
  });

  test('8. Validazione guidata in tempo reale blocca Avanti e mostra suggerimento contestuale', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');
    await page.locator('#scenario-card-fin-hedging').click();

    const shotsInput = page.locator('#sol-shots');
    const nextBtn = page.locator('#wizard-next-btn');

    await shotsInput.fill('999999');
    await expect(page.getByTestId('param-error-shots')).toContainText(
      /per questo scenario.*il valore consigliato è tra/i
    );
    await expect(nextBtn).toBeDisabled();

    await shotsInput.fill('1024');
    await expect(page.getByTestId('param-error-shots')).toHaveCount(0);
    await expect(nextBtn).toBeEnabled();
  });

  test('9. Pulsante "Spiega questo scenario" e sezione collassabile "Come scegliere i valori"', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');
    await page.locator('#scenario-card-fin-hedging').click();

    await page.getByTestId('explain-scenario-btn').click();
    const panel = page.locator('#scenario-explanation-panel');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Problema risolto:');
    await expect(panel).toContainText('Output atteso:');

    const guideCollapsible = page.getByTestId('guide-collapsible');
    await guideCollapsible.getByRole('button', { name: /Come scegliere i valori/i }).click();
    await expect(guideCollapsible).toContainText('Debug veloce');
  });

  test('10. Assenza totale banner sessione, pulsante cancella sessione e toggle globali in cima', async ({
    page,
  }) => {
    await expect(page.locator('#resume-session-banner')).toHaveCount(0);
    await expect(page.locator('#clear-saved-session-btn')).toHaveCount(0);
    await expect(page.locator('#toggle-quantum-only')).toHaveCount(0);
    await expect(page.locator('#toggle-hpc-simulable')).toHaveCount(0);

    await expect(page.getByText(/sessione precedente/i)).toHaveCount(0);
    await expect(page.getByText('Cancella sessione salvata')).toHaveCount(0);
    await expect(page.getByText('Mostra solo scenari quantistici')).toHaveCount(0);
    await expect(page.getByText('Mostra anche scenari simulabili su HPC')).toHaveCount(0);
  });

  test('11. W16: Modal "Come ottenere l\'accesso?" su card quantistica nello Step 2', async ({
    page,
  }) => {
    await navigateToCategoryStep2(page, 'finanza-e-mercati');

    const solCardContainer = page.locator('#scenario-card-fin-hedging').locator('..');
    const accessButton = solCardContainer.getByRole('button', {
      name: "Come ottenere l'accesso?",
    });

    await accessButton.click();

    const modal = page.locator('#access-info-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute('role', 'dialog');
    await expect(modal).toContainText('ISCRA-C');
    await expect(modal).toContainText(/accordo commerciale/i);

    await page.locator('#access-modal-goto-footer-btn').click();
    await expect(modal).toBeHidden();
    const footerOpportunities = page.locator('#cineca-access-opportunities');
    await expect(footerOpportunities).toBeVisible();
    await expect(footerOpportunities).toBeInViewport();

    await accessButton.click();
    await modal.getByRole('button', { name: 'Chiudi', exact: true }).click();
    await expect(modal).toBeHidden();
  });

  test('12. W01/W06: Apertura diagnostica dal menu e analisi errore SOL senza link Qiskit', async ({
    page,
  }) => {
    const diagnosticsAnchor = page.locator('#nav-diagnostics-link');
    await expect(diagnosticsAnchor).toBeVisible();
    await diagnosticsAnchor.click();

    await expect(page.locator('#error-diagnostics-section')).toBeVisible();

    await page
      .locator('#diagnostics-error-input')
      .fill('validate_sequence failed: atom coordinates out of bounds');
    await page.locator('#analyze-error-btn').click();

    const resultBox = page.locator('#diagnostics-result-box');
    await expect(resultBox).toBeVisible();
    await expect(resultBox).toContainText('Validazione sequenza Pulser fallita (SOL)');

    const copyBtn = page.locator('#copy-diagnosis-btn');
    await copyBtn.click();
    await expect(copyBtn).toContainText('Diagnosi copiata');

    await expect(resultBox.locator('a[href*="pulser.readthedocs.io"]')).toBeVisible();
    await expect(resultBox.locator('a[href*="docs.quantum.ibm.com"]')).toHaveCount(0);
  });
});

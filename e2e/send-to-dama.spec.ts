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
    window.localStorage.removeItem('cineca-quantum-wizard-state-v1');
  }, SEEDED_ADMIN_USER);

  await page.goto('/');
  const damaLauncher = page.getByRole('button', { name: /Invia a Dama/i });
  await expect(damaLauncher).toBeVisible();
  await damaLauncher.dispatchEvent('click');

  await expect(
    page.getByRole('heading', { name: /CINECA Quantum/i }).first()
  ).toBeVisible();
  await expect(page.locator('#scenario-card-fin-hedging')).toBeVisible();
}

test.describe('CINECA Quantum — Cosa vuoi calcolare? (Aggiunte 8-11)', () => {
  test.beforeEach(async ({ context, page }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openCinecaQuantumPage(page);
  });

  test('W07: Toggle "Mostra anche scenari simulabili su HPC" mostra/nasconde il badge solo sugli scenari non classical', async ({
    page,
  }) => {
    const hpcToggleInput = page.locator('#toggle-hpc-simulable');
    const hpcToggleLabel = page.locator('label[for="toggle-hpc-simulable"]');
    const quantumOnlyInput = page.locator('#toggle-quantum-only');
    const quantumOnlyLabel = page.locator('label[for="toggle-quantum-only"]');
    const solCard = page.locator('#scenario-card-fin-hedging');

    await expect(hpcToggleInput).toBeChecked();
    await expect(solCard).toContainText('🧪 SIMULABILE SU HPC');

    await hpcToggleLabel.click();
    await expect(hpcToggleInput).not.toBeChecked();
    await expect(page.getByText('🧪 SIMULABILE SU HPC')).toHaveCount(0);

    await hpcToggleLabel.click();
    await expect(hpcToggleInput).toBeChecked();
    await expect(solCard).toContainText('🧪 SIMULABILE SU HPC');

    // Disattiva "Mostra solo scenari quantistici" per verificare anche le card classical
    if (await quantumOnlyInput.isChecked()) {
      await quantumOnlyLabel.click();
    }
    await expect(quantumOnlyInput).not.toBeChecked();

    const classicalCard = page.locator('#scenario-card-fin-black-scholes');
    await expect(classicalCard).toBeVisible();
    await expect(classicalCard).toContainText('💻 CLASSICO (HPC)');
    await expect(classicalCard).not.toContainText('🧪 SIMULABILE SU HPC');
  });

  test('W16: Modal "Come ottenere l\'accesso?" mostra ISCRA-C / accordo commerciale e raggiunge il footer', async ({
    page,
  }) => {
    const solCardContainer = page
      .locator('#scenario-card-fin-hedging')
      .locator('..');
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

    // Verifica anche la chiusura tramite pulsante "Chiudi"
    await accessButton.click();
    await expect(modal).toBeVisible();
    await modal.getByRole('button', { name: 'Chiudi', exact: true }).click();
    await expect(modal).toBeHidden();
  });

  test('W01/W06: Smoke diagnostica errori per pattern SOL (Pulser) senza link Qiskit', async ({
    page,
  }) => {
    const diagnosticsAnchor = page.locator('a[href="#error-diagnostics-section"]');
    await expect(diagnosticsAnchor).toBeVisible();
    await diagnosticsAnchor.click();

    const diagnosticsSection = page.locator('#error-diagnostics-section');
    await expect(diagnosticsSection).toBeVisible();

    await page
      .locator('#diagnostics-error-input')
      .fill('validate_sequence failed: atom coordinates out of bounds');
    await page.locator('#analyze-error-btn').click();

    const resultBox = page.locator('#diagnostics-result-box');
    await expect(resultBox).toBeVisible();
    await expect(resultBox).toContainText('SOL');
    await expect(resultBox).toContainText(
      'Validazione sequenza Pulser fallita (SOL)'
    );

    const copyBtn = page.locator('#copy-diagnosis-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('Diagnosi copiata');

    const pulserLink = resultBox.locator('a[href*="pulser.readthedocs.io"]');
    await expect(pulserLink).toBeVisible();
    await expect(
      resultBox.locator('a[href*="docs.quantum.ibm.com"]')
    ).toHaveCount(0);
  });

  test('W08: Selettore modalità esecuzione commuta tra QPU reale e Emulatore HPC Leonardo', async ({
    page,
  }) => {
    await page.locator('#scenario-card-fin-hedging').click();
    await page.locator('#wizard-next-btn').click();

    const qpuOption = page.locator('#execution-mode-qpu');
    const emulatorOption = page.locator('#execution-mode-emulator');

    await expect(qpuOption).toHaveAttribute('aria-checked', 'true');
    await expect(emulatorOption).toHaveAttribute('aria-checked', 'false');

    await emulatorOption.click();
    await expect(emulatorOption).toHaveAttribute('aria-checked', 'true');

    await page.locator('#wizard-next-btn').click();

    const banner = page.locator('#generated-machine-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText('CODICE PER EMULATORE HPC (Leonardo)');

    await page.locator('#wizard-back-btn').click();
    await qpuOption.click();
    await expect(qpuOption).toHaveAttribute('aria-checked', 'true');
  });
});

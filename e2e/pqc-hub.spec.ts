import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const SYSTEM_HEADLESS_SHELL = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(SYSTEM_HEADLESS_SHELL)) {
  test.use({ launchOptions: { executablePath: SYSTEM_HEADLESS_SHELL } });
}

const SEEDED_PQC_USER = {
  id: 'usr_e2e_pqc',
  username: 'e2e_pqc_admin',
  password: '',
  passwordHash: 'pbkdf2_sha512$e2e_dummy_hash',
  passwordSalt: 'e2e_dummy_salt',
  hasCloudPassword: true,
  name: 'E2E PQC Admin',
  email: 'e2e-pqc@example.invalid',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastLogin: '2026-01-01T00:00:00.000Z',
  hasAcceptedAgreements: true,
  allowedIcons: ['pqc_group', 'pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'],
  allowLocalApp: true,
};

async function openPqcHub(page: Page): Promise<void> {
  await page.addInitScript((user) => {
    window.localStorage.setItem('spark_quantum_users_db_v1', JSON.stringify([user]));
    window.localStorage.setItem('spark_quantum_auth_session_v1', JSON.stringify(user));
    window.localStorage.setItem('spark_quantum_lang_v1', 'it');
  }, SEEDED_PQC_USER);

  await page.goto('/');
  const pqcHubBtn = page.getByRole('button', { name: /Crittografia PQC/i }).first();
  await expect(pqcHubBtn).toBeVisible();
  await pqcHubBtn.dispatchEvent('click');

  await expect(page.getByText(/Cassaforte PQC/i).first()).toBeVisible();
  await expect(page.getByText(/Chiavi PQC/i).first()).toBeVisible();
  await expect(page.getByText(/Chat PQC/i).first()).toBeVisible();
  await expect(page.getByText(/Scanner CBOM/i).first()).toBeVisible();
}

test.describe('Crittografia PQC — Hub e 4 riquadri potenziati', () => {
  test('1. Hub mostra le 4 descrizioni aggiornate (HNDL/Fornitori, Archivi/Confidential Computing, Seed QPU/PKI, Protocollo Ibrido)', async ({
    page,
  }) => {
    await openPqcHub(page);
    await expect(page.getByText(/Confidential Computing.*archivi storici/i)).toBeVisible();
    await expect(page.getByText(/opzione seed da QPU \(IBM \/ CINECA\).*Certificato \/ PKI/i)).toBeVisible();
    await expect(page.getByText(/Protocollo Ibrido e modello dimostrativo per la migrazione PQC/i)).toBeVisible();
    await expect(page.getByText(/stima rischio HNDL.*verifica fornitori \/ M&A/i)).toBeVisible();
  });

  test('2. Scanner CBOM mostra rischio HNDL su certificati/fornitori e preset Verifica Fornitore / M&A', async ({
    page,
  }) => {
    await openPqcHub(page);
    await page.getByRole('button', { name: /Scanner CBOM/i }).first().click();

    await expect(page.getByText(/pacchetti fornitori \/ M&A per stimare il rischio HNDL/i)).toBeVisible();
    await page.getByRole('button', { name: /Verifica Fornitore \/ M&A/i }).click();

    await expect(page.getByText(/esposti HNDL/i)).toBeVisible();
    await expect(
      page.getByText(/Rischio HNDL: Dati a lunga vita esposti a decifratura futura/i).first()
    ).toBeVisible();
  });

  test('3. Cassaforte PQC e Chat PQC mostrano i nuovi dettagli senza affollamento', async ({
    page,
  }) => {
    await openPqcHub(page);
    await page.getByRole('button', { name: /Cassaforte PQC/i }).first().click();
    await expect(
      page.getByText(/Confidential Computing in RAM locale · Ideale per ricifratura archivi storici, Data Lake e backup a lunga conservazione\./i)
    ).toBeVisible();

    await openPqcHub(page);
    await page.getByRole('button', { name: /Chat PQC/i }).first().click();
    await expect(
      page.getByText(/Protocollo Ibrido · Modello Migrazione PQC · ML-KEM-768 \+ ML-DSA-65/i).first()
    ).toBeVisible();
  });

  test('4. Chiavi PQC: estrazione seed da conteggi QPU, generazione chiavi ed esportazione Certificato / PKI (.pem)', async ({
    page,
  }) => {
    await openPqcHub(page);
    await page.getByRole('button', { name: /Chiavi PQC/i }).first().click();

    await page.locator('#keygen-qpu-seed-toggle-btn').click();
    await expect(page.locator('#keygen-qpu-seed-panel')).toBeVisible();

    await page
      .locator('#keygen-qpu-seed-panel input[placeholder*="conteggi reali"]')
      .fill('{"01011010": 512, "10100101": 512}');
    await page.getByRole('button', { name: /Estrai Seed SHA-512/i }).click();
    await expect(page.locator('#keygen-qpu-seed-toggle-btn')).toContainText('Seed QPU Attivo');

    await page.getByRole('button', { name: /Genera Coppie NIST/i }).click();
    await expect(page.locator('#keygen-export-pki-btn')).toBeVisible({ timeout: 15000 });
  });
});

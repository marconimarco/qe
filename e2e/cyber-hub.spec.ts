import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const SYSTEM_HEADLESS_SHELL = '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(SYSTEM_HEADLESS_SHELL)) {
  test.use({ launchOptions: { executablePath: SYSTEM_HEADLESS_SHELL } });
}

const SEEDED_CYBER_USER = {
  id: 'usr_e2e_cyber',
  username: 'e2e_cyber_admin',
  password: '',
  passwordHash: 'pbkdf2_sha512$e2e_dummy_hash',
  passwordSalt: 'e2e_dummy_salt',
  hasCloudPassword: true,
  name: 'E2E Cyber Admin',
  email: 'e2e-cyber@example.invalid',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  lastLogin: '2026-01-01T00:00:00.000Z',
  hasAcceptedAgreements: true,
  allowedIcons: ['cyber_hub', 'pqc_group', 'pqc_cbom', 'pqc_locker', 'pqc_keygen', 'pqc_chat', 'send_to_dama', 'agent_ai'],
  allowLocalApp: true,
};

async function openCyberHub(page: Page): Promise<void> {
  await page.addInitScript((user) => {
    window.localStorage.setItem('spark_quantum_users_db_v1', JSON.stringify([user]));
    window.localStorage.setItem('spark_quantum_auth_session_v1', JSON.stringify(user));
    window.localStorage.setItem('quantum_language', 'it');
  }, SEEDED_CYBER_USER);

  await page.goto('/');
  const cyberIconBtn = page.getByRole('button', { name: /CYBER QUANTUM HUB/i }).first();
  await expect(cyberIconBtn).toBeVisible();
  await cyberIconBtn.dispatchEvent('click');

  await expect(page.locator('#cyber-quantum-hub-page')).toBeVisible();
  await expect(page.getByRole('heading', { name: /CYBER IN QUANTUM HUB/i })).toBeVisible();
}

test.describe('CYBER QUANTUM HUB — Check completo 30 moduli e controlli hub', () => {
  test('1. Controlli generali Hub: KPI, stepper, tab, filtri urgenza/normativa, ricerca e Export PDF', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await openCyberHub(page);

    // 4 KPI Cards
    await expect(page.getByText('INVENTARIO CBOM', { exact: true })).toBeVisible();
    await expect(page.getByText('34%')).toBeVisible();
    await expect(page.getByText('82%')).toBeVisible();
    await expect(page.getByText('14 DB')).toBeVisible();
    await expect(page.getByText('CINECA NOx/Soul', { exact: true })).toBeVisible();

    // 30 Cards total
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(30);

    // Tabs counts (11, 7, 5, 4, 3)
    await page.locator('#cyber-hub-tab-quantum_crypto').click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(11);
    await page.locator('#cyber-hub-tab-grc_legal').click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(7);
    await page.locator('#cyber-hub-tab-soc_antifrode').click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(5);
    await page.locator('#cyber-hub-tab-identity_pay').click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(4);
    await expect(page.getByRole('button', { name: /Tutti \(4\)/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Urgente Adesso \(2\)/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Prossimi 2–4 Anni \(2\)/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Medio-Lungo Termine \(0\)/i })).toBeVisible();
    await page.locator('#cyber-hub-tab-managed_academy').click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(3);
    await page.locator('#cyber-hub-tab-panoramica').click();

    // Switching from an incompatible filter (e.g. Medio-Lungo Termine) to Identity & Pay auto-clears conflicting filters
    await page.getByRole('button', { name: /Medio-Lungo Termine \(9\)/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(9);
    await page.locator('#cyber-hub-tab-identity_pay').click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(4);
    await page.locator('#cyber-hub-tab-panoramica').click();

    // Urgency filter pills (8, 13, 9)
    await page.getByRole('button', { name: /Urgente Adesso \(8\)/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(8);
    await page.getByRole('button', { name: /Prossimi 2–4 Anni \(13\)/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(13);
    await page.getByRole('button', { name: /Medio-Lungo Termine \(9\)/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(9);
    await page.getByRole('button', { name: /Tutti \(30\)/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(30);

    // Regulation dropdown filter
    await page.locator('#cyber-hub-regulation-select').selectOption('AI Act');
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(6);
    await page.getByRole('button', { name: /Reimposta filtri/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(30);

    // Instant Search
    await page.locator('#cyber-hub-search-input').fill('EUDI');
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(1);
    await expect(page.getByText('IDENTITÀ DIGITALE (EUDI WALLET)')).toBeVisible();
    await page.getByRole('button', { name: /Cancella ricerca/i }).click();
    await expect(page.locator('[data-testid^="cyber-module-card-"]')).toHaveCount(30);

    // PDF Export button triggers confirmation toast without crashing
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#cyber-hub-export-pdf-btn').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('CYBER_IN_QUANTUM_HUB_Report_CDA_');
    await expect(page.locator('#cyber-hub-pdf-toast')).toBeVisible();

    // Guided Stepper Step 2 -> HNDL subpage -> back
    await page.getByRole('button', { name: /STEP 2: Valutazione Rischio HNDL/i }).click();
    await expect(page.locator('#cyber-subpage-2')).toBeVisible();
    await page.locator('#cyber-subpage-back-btn').click();

    // Back to Quantum Engine button returns to home wheel
    await page.locator('#cyber-hub-back-btn').click();
    await expect(page.locator('#cyber-quantum-hub-page')).toBeHidden();

    expect(errors).toEqual([]);
  });

  test('2. Verifica interattiva di TUTTE le 19 sotto-pagine dedicate', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await openCyberHub(page);

    const openSubpage = async (id: number) => {
      await page.getByTestId(`cyber-module-card-${id}`).click();
      await expect(page.locator(`#cyber-subpage-${id}`)).toBeVisible();
    };
    const backToHub = async () => {
      await page.locator('#cyber-subpage-back-btn').click();
      await expect(page.locator('#cyber-quantum-hub-page')).toBeVisible();
    };

    // #2 HNDL
    await openSubpage(2);
    await expect(page.locator('#hndl-risk-result')).toContainText('RISCHIO');
    await page.getByRole('button', { name: 'AES-128' }).click();
    await expect(page.locator('#hndl-risk-result')).toContainText(/MEDIO|ALTO/);
    await backToHub();

    // #6 Crypto-Agility
    await openSubpage(6);
    await page.getByRole('button', { name: 'yaml', exact: true }).click();
    await expect(page.locator('pre')).toContainText('keyEncapsulation: X25519-MLKEM768');
    await page.getByRole('button', { name: 'Alta Sicurezza PQC' }).click();
    await expect(page.locator('pre')).toContainText('keyEncapsulation: ML-KEM-768');
    await backToHub();

    // #7 Sistemi Legacy & Pagamenti (per-infra state)
    await openSubpage(7);
    await expect(page.getByText('2/4 verificati')).toBeVisible();
    await page.getByRole('button', { name: /Sportelli ATM/i }).click();
    await expect(page.getByText('0/4 verificati')).toBeVisible();
    await page.getByRole('checkbox').first().click();
    await expect(page.getByText('1/4 verificati')).toBeVisible();
    await backToHub();

    // #8 Firma Codice & Firmware ML-DSA-65
    await openSubpage(8);
    await page.getByRole('button', { name: /Genera Firma ML-DSA-65/i }).click();
    await expect(page.getByText(/FIRMA VALIDA/i)).toBeVisible();
    await page.locator('textarea').fill('tampered-firmware-v4.2.2');
    await page.getByRole('button', { name: /Verifica Integrità Pacchetto/i }).click();
    await expect(page.getByText(/MANOMISSIONE RILEVATA/i)).toBeVisible();
    await backToHub();

    // #9 QKD & Reti Quantistiche
    await openSubpage(9);
    await page.locator('#qkd-km-slider').fill('150');
    await expect(page.getByText('Fuori range link diretto')).toBeVisible();
    await page.getByRole('button', { name: /Nodo Fidato Intermedio/i }).click();
    await expect(page.getByText(/kbps/i)).toBeVisible();
    await backToHub();

    // #12 DORA, NIS2 & TLPT
    await openSubpage(12);
    await expect(page.getByText('67%')).toBeVisible();
    await page.getByRole('checkbox').nth(4).click();
    await expect(page.getByText('83%')).toBeVisible();
    await backToHub();

    // #14 Governance AI (AI Act)
    await openSubpage(14);
    await page.getByPlaceholder('es. FraudVoice Guard').fill('QuantumAML v2');
    await page.getByPlaceholder('es. Antifrode onboarding video').fill('Antiriciclaggio');
    await page.getByRole('button', { name: /Aggiungi/i }).click();
    await expect(page.getByText('QuantumAML v2')).toBeVisible();
    await backToHub();

    // #15 Reporting Regolamentare (contenuti differenziati)
    await openSubpage(15);
    await expect(page.locator('pre')).toContainText('CIRCOLARE 285');
    await page.getByRole('button', { name: 'BCE (SSM)' }).click();
    await expect(page.locator('pre')).toContainText('SREP & TIBER-EU');
    await page.getByRole('button', { name: 'CDA / Comitato Rischi' }).click();
    await expect(page.locator('pre')).toContainText('INFORMATIVA STRATEGICA');
    await backToHub();

    // #16 Cyber Insurance (score lineare 0..100)
    await openSubpage(16);
    await expect(page.getByText('70 / 100')).toBeVisible();
    await page.getByRole('checkbox').nth(1).click();
    await expect(page.getByText('100 / 100')).toBeVisible();
    await backToHub();

    // #17 Responsabilità Legale & Dati
    await openSubpage(17);
    await expect(page.getByText(/firmware tramite schema post-quantistico/i)).toBeVisible();
    await page.getByRole('button', { name: 'Cloud Provider' }).click();
    await expect(page.getByText(/BYOK\/HYOK/i)).toBeVisible();
    await backToHub();

    // #19 Difesa Frodi AI & Deepfake (threshold-aware)
    await openSubpage(19);
    await page.getByRole('button', { name: /Simula Tentativo Deepfake/i }).click();
    await expect(page.getByText(/Telemetria Alert Antifrode \(3\)/i)).toBeVisible();
    await backToHub();

    // #21 Sicurezza API & Open Banking
    await openSubpage(21);
    await expect(page.getByText('60%')).toBeVisible();
    await page.getByRole('checkbox').nth(2).click();
    await expect(page.getByText('80%')).toBeVisible();
    await backToHub();

    // #22 Sicurezza Mobile Avanzata
    await openSubpage(22);
    await expect(page.getByText('3/4 protezioni attive')).toBeVisible();
    await page.getByRole('button', { name: 'DISATTIVO' }).click();
    await expect(page.getByText('4/4 protezioni attive')).toBeVisible();
    await backToHub();

    // #24 Passkey / FIDO2 ROI
    await openSubpage(24);
    await expect(page.getByText(/€ 131\.625 \/ anno/i)).toBeVisible();
    await backToHub();

    // #25 EUDI Wallet Sandbox
    await openSubpage(25);
    await page.getByRole('button', { name: 'KYC Completo' }).click();
    await page.getByRole('button', { name: /Simula Onboarding Wallet/i }).click();
    await expect(page.getByText(/Verifica Crittografica OK/i).first()).toBeVisible();
    await backToHub();

    // #26 Euro Digitale
    await openSubpage(26);
    await expect(page.getByText('4/4 moduli inclusi')).toBeVisible();
    await page.getByRole('button', { name: /Pagamenti Offline Sicuri/i }).click();
    await expect(page.getByText('3/4 moduli inclusi')).toBeVisible();
    await backToHub();

    // #28 Managed PQC Service
    await openSubpage(28);
    await page.getByRole('button', { name: 'Gruppo Bancario' }).click();
    await expect(page.getByText('Squadra PQC Dedicata')).toBeVisible();
    await backToHub();

    // #29 Red Team Quantistico & AI
    await openSubpage(29);
    await page.getByRole('button', { name: /Genera Piano d'Ingaggio/i }).click();
    await expect(page.getByText(/PIANO D'INGAGGIO RED TEAM PRONTO/i)).toBeVisible();
    await backToHub();

    // #30 Academy & Recruiting Specialistico
    await openSubpage(30);
    await page.getByRole('button', { name: 'PQC Engineer' }).click();
    await expect(page.getByText(/Crittografia su reticoli/i)).toBeVisible();
    await backToHub();

    expect(errors).toEqual([]);
  });

  test('3. Verifica tutti gli 11 collegamenti diretti esistenti (inclusi non-PQC #20 e #23)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const existingTargets: Array<{ id: number; matcher: RegExp }> = [
      { id: 20, matcher: /CINECA Quantum — Cosa vuoi calcolare\?/i },
      { id: 23, matcher: /FINANZA & MERCATI|Scenari/i },
      { id: 1, matcher: /Scanner & Inventario CBOM/i },
      { id: 11, matcher: /Scanner & Inventario CBOM/i },
      { id: 13, matcher: /Scanner & Inventario CBOM/i },
      { id: 3, matcher: /Quantum Chat/i },
      { id: 4, matcher: /ML-KEM-768|Chiavi/i },
      { id: 10, matcher: /ML-KEM-768|QRNG|Chiavi/i },
      { id: 5, matcher: /Confidential Computing in RAM locale/i },
      { id: 18, matcher: /Confidential Computing in RAM locale/i },
      { id: 27, matcher: /Confidential Computing in RAM locale/i },
    ];

    for (const target of existingTargets) {
      await openCyberHub(page);
      await page.getByTestId(`cyber-module-card-${target.id}`).click();
      await expect(page.getByText(target.matcher).first()).toBeVisible({ timeout: 10000 });
    }

    expect(errors).toEqual([]);
  });
});

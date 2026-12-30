import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { LanguageCode } from '../types';
import type { CyberUserProfileId } from '../data/cyberHubProfiles';
import { OPS_SERVICES_CATALOG, type CyberHubOpsState, type OpsServiceId } from './cyberHubServicesStore';
import { PROFILE_LABELS_I18N, PROFILE_UI_I18N } from '../components/cyberHub/profileStrings';
import { DATA_HANDLING_TEXT_I18N } from './dataHandlingStrings';
import { pick10 } from './cyberHubSubpageI18n';
import { sanitizeForPdf } from './cyberHubPdfReport';

export interface OpsPdfParams {
  opsState: CyberHubOpsState;
  language: LanguageCode;
  profileId: CyberUserProfileId | null;
  now?: Date;
}

export function exportCyberHubOpsPdf({
  opsState,
  language,
  profileId,
  now = new Date(),
}: OpsPdfParams): string {
  const dateStr = now.toISOString().slice(0, 10);
  const fileName = `CYBER_QUANTUM_HUB_Report_Servizi_Operativi_${language.toUpperCase()}_${dateStr}.pdf`;

  const profileLabel = profileId
    ? pick10(PROFILE_LABELS_I18N[profileId].label, language)
    : pick10(PROFILE_UI_I18N.noProfileLabel, language);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const s = (t: string) => sanitizeForPdf(t);

  // Page 1 Header
  doc.setFillColor(11, 17, 26);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setTextColor(6, 182, 212);
  doc.setFontSize(10);
  doc.text('CYBER QUANTUM HUB · SERVIZI OPERATIVI', 40, 32);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('Report Servizi Operativi', 40, 56);
  doc.setFontSize(9);
  doc.setTextColor(180, 195, 210);
  doc.text(s(`Generato il: ${now.toLocaleString('it-IT')}  |  Lingua: ${language.toUpperCase()}`), 40, 72);

  // Informational Guide Box
  doc.setFillColor(35, 29, 14);
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(40, 104, pageWidth - 80, 62, 4, 4, 'FD');
  doc.setTextColor(251, 191, 36);
  doc.setFontSize(9);
  doc.text('GUIDA INFORMATIVA & TRATTAMENTO DATI', 50, 121);
  doc.setTextColor(240, 230, 200);
  doc.setFontSize(8.5);
  const guideLines = doc.splitTextToSize(
    s(pick10(DATA_HANDLING_TEXT_I18N.cyber_hub, language)),
    pageWidth - 104
  );
  doc.text(guideLines, 50, 136);

  // Profile Box
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(s(`Profilo selezionato: ${profileLabel}`), 40, 192);
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    s('Nota: i record contrassegnati come DEMO sono valori dimostrativi iniziali.'),
    40,
    208
  );

  let y = 228;
  const ensureSection = (title: string) => {
    if (y > 700) {
      doc.addPage();
      y = 48;
    }
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(s(title), 40, y);
    y += 8;
  };

  const pushTable = (head: string[], body: string[][]) => {
    autoTable(doc, {
      startY: y,
      head: [head.map(s)],
      body: body.length > 0 ? body.map((r) => r.map(s)) : [['Nessun dato registrato', ...head.slice(1).map(() => '-')]],
      styles: { fontSize: 7.5, cellPadding: 4 },
      headStyles: { fillColor: [14, 22, 33], textColor: [255, 255, 255] },
      margin: { left: 40, right: 40 },
    });
    y = ((doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? y + 30) + 18;
  };

  // 1. CBOM Scans
  ensureSection('1. Inventario Crittografico (Storico Scansioni CBOM)');
  pushTable(
    ['Data', 'Origine', 'Asset', 'Readiness', 'Avvisi HNDL'],
    opsState.cbomHistory.map((h) => [
      h.dateIso.slice(0, 10),
      h.source === 'real' ? 'REALE' : 'DEMO',
      String(h.totalAssets),
      `${h.pqcReadinessPercent}%`,
      String(h.hndlExposedCount),
    ])
  );

  // 2. Certificate / TLS Checks
  ensureSection('2. Controllo Sito / Certificati TLS');
  pushTable(
    ['Dominio', 'TLS', 'Curva', 'Scadenza (gg)', 'Esito'],
    opsState.certChecks.map((c) => [
      c.domain,
      c.tlsVersion,
      c.keyCurve,
      String(c.expiresInDays),
      `${c.score}/100 (${c.verdict.toUpperCase()})`,
    ])
  );

  // 3. Vendor Assessments
  ensureSection('3. Stato Fornitori / Clienti & Crypto-Agility');
  pushTable(
    ['Nome', 'Tipo', 'Punteggio', 'Rischio / Stato'],
    [
      ...opsState.vendorAssessments.map((v) => [
        v.name,
        v.role,
        `${v.score}/100`,
        `Rischio ${v.band.toUpperCase()}`,
      ]),
      ...opsState.agilityTests.map((t) => [
        t.vendorName,
        'Crypto-Agility',
        `${t.score}/100`,
        t.band.toUpperCase(),
      ]),
    ]
  );

  // 4. HNDL Simulator & Archive Risks
  ensureSection('4. Simulatore HNDL e Rischio per Archivio');
  pushTable(
    ['Archivio', 'Algoritmo / Sens.', 'Conservazione', 'Esito / Priorita'],
    [
      ...opsState.hndlSims.map((h) => [
        h.archiveType,
        `HNDL (${h.sensitivity})`,
        `${h.retentionYears} anni`,
        `${h.riskScore}/100 (${h.level.toUpperCase()})`,
      ]),
      ...opsState.archiveRisks.map((a) => [
        a.name,
        a.algorithm,
        `${a.retentionYears} anni`,
        `${a.priority} (${a.score}/100)`,
      ]),
    ]
  );

  // 5. Migration Plan
  ensureSection('5. Piano Migrazione PQC Guidato');
  pushTable(
    ['Azione', 'Responsabile', 'Scadenza', 'Stato'],
    opsState.migrationActions.map((m) => [
      m.title,
      m.owner,
      m.deadline,
      m.status.toUpperCase(),
    ])
  );

  // 6. Anti-Phishing & Backup Tests
  ensureSection('6. Verifiche Anti-Phishing e Test Backup/Ripristino');
  pushTable(
    ['Voce', 'Data', 'Dettaglio', 'Esito'],
    [
      ...opsState.antiPhishingChecks.map((p) => [
        `Anti-Phishing: ${p.sender}`,
        p.checkedAtIso.slice(0, 10),
        p.excerpt.slice(0, 40),
        `${p.riskScore}/100 (${p.level.toUpperCase()})`,
      ]),
      ...opsState.backupTests.map((b) => [
        `Backup: ${b.system}`,
        b.dateIso,
        `RTO ${b.rtoActualHours}h / ${b.rtoTargetHours}h`,
        b.outcome.toUpperCase(),
      ]),
    ]
  );

  // 7. Evidence Register
  ensureSection('7. Registro Prove per Auditor');
  pushTable(
    ['Titolo', 'Categoria', 'Data', 'Responsabile', 'Riferimento'],
    opsState.evidenceRegister.map((e) => [e.title, e.category, e.dateIso, e.owner, e.reference])
  );

  // 8. NIS2 / DORA Incident Plans
  ensureSection('8. Piano Incidenti e Notifiche NIS2 / DORA (24h / 72h / 30gg)');
  pushTable(
    ['Incidente', 'Regime', '24h Preavviso', '72h Notifica', 'Passi Completati'],
    opsState.incidents.map((inc) => [
      inc.title,
      `${inc.regime} (${inc.severity})`,
      inc.earlyWarning24hIso.slice(0, 16).replace('T', ' '),
      inc.notification72hIso.slice(0, 16).replace('T', ' '),
      `${inc.stepsDone.length}/6`,
    ])
  );

  // 9. Per-service data handling notices
  const dataHandlingNoteFor = (id: OpsServiceId): string => {
    if (id === 'cbom_inventory') return pick10(DATA_HANDLING_TEXT_I18N.cbom, language);
    if (id === 'pqc_vault') return pick10(DATA_HANDLING_TEXT_I18N.locker, language);
    return pick10(DATA_HANDLING_TEXT_I18N.cyber_hub, language);
  };
  ensureSection('9. Dicitura trattamento dati per servizio');
  pushTable(
    ['Pacchetto', 'Servizio', 'Trattamento dati'],
    OPS_SERVICES_CATALOG.map((svc) => [
      svc.pkg.toUpperCase(),
      svc.titleIt,
      dataHandlingNoteFor(svc.id),
    ])
  );

  doc.save(fileName);
  return fileName;
}

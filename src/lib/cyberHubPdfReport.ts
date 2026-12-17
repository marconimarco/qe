import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CyberHubModule } from '../data/cyberHubModules';

export function exportCyberHubAuditPdf(params: {
  modules: CyberHubModule[];
  totalModules: number;
  activeFilterLabel: string;
}): string {
  const { modules, totalModules, activeFilterLabel } = params;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const now = new Date();
  const dateStr = now.toLocaleString('it-IT');
  const fileName = `CYBER_IN_QUANTUM_HUB_Report_CDA_${now.toISOString().slice(0, 10)}.pdf`;

  doc.setFillColor(6, 9, 14);
  doc.rect(0, 0, 210, 34, 'F');

  doc.setTextColor(6, 182, 212);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CYBER IN QUANTUM HUB — REPORT CDA & AUDIT', 14, 15);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generato il: ${dateStr}  |  Vista: ${activeFilterLabel}`, 14, 23);
  doc.text('Resilienza Operativa DORA/NIS2, Difesa AI & Transizione Post-Quantistica', 14, 29);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Indicatori Chiave Control Room', 14, 44);

  autoTable(doc, {
    startY: 48,
    head: [['INVENTARIO CBOM', 'CONFORMITÀ DORA / NIS2', 'RISCHIO HNDL', 'DIFESA AI & QPU']],
    body: [
      [
        '34% (Asset crittografici mappati)',
        '82% (Requisiti tecnici soddisfatti)',
        '14 DB (Archivi esposti)',
        'ATTIVA (IBM QPU & CINECA NOx/Soul)',
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [14, 22, 33], textColor: [6, 182, 212], fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [15, 23, 42] },
  });

  const activeCount = modules.filter((m) => m.status === 'ATTIVO').length;
  const urgentCount = modules.filter((m) => m.urgency === 'Urgente Adesso').length;

  const afterKpiY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 72;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `Catalogo Moduli Inclusi (${modules.length} di ${totalModules}) — Attivi: ${activeCount} | Urgenti Adesso: ${urgentCount}`,
    14,
    afterKpiY + 10
  );

  autoTable(doc, {
    startY: afterKpiY + 14,
    head: [['Cod.', 'Modulo', 'Urgenza', 'Stato', 'Normative', 'Nodo Collegato']],
    body: modules.map((m) => [
      m.code,
      m.title,
      m.urgency,
      m.status,
      m.regulations.join(', '),
      m.node,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [14, 22, 33], textColor: [245, 158, 11], fontSize: 7.5 },
    bodyStyles: { fontSize: 7, textColor: [15, 23, 42] },
    columnStyles: {
      0: { cellWidth: 14 },
      1: { cellWidth: 46 },
      2: { cellWidth: 26 },
      3: { cellWidth: 22 },
      4: { cellWidth: 38 },
      5: { cellWidth: 36 },
    },
  });

  doc.save(fileName);
  return fileName;
}

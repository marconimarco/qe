import React, { useState } from 'react';
import {
  Cpu,
  Lock,
  FileCode2,
  Compass,
  Scale,
  Users,
  ShieldCheck,
  Building2,
  GraduationCap,
  Download,
  Copy,
  Check,
  Terminal,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { LanguageCode } from '../types';
import { SHOWCASE_AGENT_AI_CODE_EXCERPT, trShowcase } from '../lib/publicShowcaseI18n';
import QuantumParticleCanvas from './QuantumParticleCanvas';

interface PublicLandingPageProps {
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenLogin: () => void;
}

export default function PublicLandingPage({
  currentLanguage,
  onLanguageChange,
  onOpenLogin,
}: PublicLandingPageProps) {
  const [copiedCode, setCopiedCode] = useState(false);

  const tr = (key: Parameters<typeof trShowcase>[1]) => trShowcase(currentLanguage, key);

  const handleCopyCode = () => {
    try {
      void navigator.clipboard?.writeText(SHOWCASE_AGENT_AI_CODE_EXCERPT);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadSampleReport = async () => {
    const sanitizePdfText = (input: string) =>
      input
        .replace(/\u2019|\u2018/g, "'")
        .replace(/\u201c|\u201d/g, '"')
        .replace(/\u2014|\u2013/g, '-')
        .replace(/\u00b7/g, '|')
        .replace(/\u2074/g, '^4')
        .replace(/\u00b2/g, '^2')
        .replace(/\u03b8/g, 'theta');

    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 44;
    const contentWidth = pageWidth - marginX * 2;
    const bottomLimit = pageHeight - 54;
    let y = 0;

    // Header banner (subtle deep slate + thin cyan accent)
    const headerHeight = 82;
    doc.setFillColor(15, 23, 42); // #0f172a
    doc.rect(0, 0, pageWidth, headerHeight, 'F');
    doc.setFillColor(8, 145, 178); // #0891b2
    doc.rect(0, headerHeight - 3, pageWidth, 3, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text('Quantum Engine - Report di Esempio (Agent AI)', marginX, 38);

    doc.setTextColor(186, 230, 253); // #bae6fd
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(sanitizePdfText(tr('resultSampleBadge')), marginX, 58);

    y = headerHeight + 26;

    const ensureSpace = (neededHeight: number) => {
      if (y + neededHeight > bottomLimit) {
        doc.addPage();
        y = 44;
      }
    };

    const drawCardSection = (
      title: string,
      body: string,
      tone: 'slate' | 'cyan' | 'emerald' | 'amber' = 'slate'
    ) => {
      const palette = {
        slate: { bg: [248, 250, 252], border: [203, 213, 225], accent: [51, 65, 85], title: [15, 23, 42] },
        cyan: { bg: [240, 249, 255], border: [186, 230, 253], accent: [8, 145, 178], title: [12, 74, 110] },
        emerald: { bg: [236, 253, 245], border: [167, 243, 208], accent: [5, 150, 105], title: [6, 95, 70] },
        amber: { bg: [255, 251, 235], border: [253, 230, 138], accent: [217, 119, 6], title: [146, 64, 14] },
      }[tone];

      const padX = 14;
      const padTop = 14;
      const padBottom = 12;
      const innerWidth = contentWidth - padX * 2 - 4;
      const cleanTitle = sanitizePdfText(title);
      const cleanBody = sanitizePdfText(body);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      const lineHeight = 13.5;
      const wrappedLines = doc.splitTextToSize(cleanBody, innerWidth) as string[];
      const boxHeight = padTop + 14 + wrappedLines.length * lineHeight + padBottom;

      ensureSpace(boxHeight + 12);

      // Card fill and border
      doc.setFillColor(palette.bg[0], palette.bg[1], palette.bg[2]);
      doc.setDrawColor(palette.border[0], palette.border[1], palette.border[2]);
      doc.setLineWidth(0.75);
      doc.roundedRect(marginX, y, contentWidth, boxHeight, 5, 5, 'FD');

      // Left accent stripe
      doc.setFillColor(palette.accent[0], palette.accent[1], palette.accent[2]);
      doc.rect(marginX, y + 4, 3, boxHeight - 8, 'F');

      // Title
      doc.setTextColor(palette.title[0], palette.title[1], palette.title[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(cleanTitle, marginX + padX, y + padTop + 2);

      // Body
      doc.setTextColor(51, 65, 85); // #334155
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      let bodyY = y + padTop + 18;
      for (const line of wrappedLines) {
        doc.text(line, marginX + padX, bodyY);
        bodyY += lineHeight;
      }

      y += boxHeight + 12;
    };

    drawCardSection(tr('exATag'), tr('exATitle'), 'cyan');
    drawCardSection(tr('resultObjectiveTitle'), tr('resultObjectiveText'), 'slate');
    drawCardSection(
      tr('resultStepsTitle'),
      [tr('resultStep1'), tr('resultStep2'), tr('resultStep3'), tr('resultStep4')].join('\n'),
      'cyan'
    );
    drawCardSection(tr('comparisonTitle'), tr('comparisonText'), 'emerald');
    drawCardSection(tr('limitsTitle'), tr('limitsList'), 'amber');
    drawCardSection('Contesto operativo', tr('trustNote'), 'slate');

    // Code excerpt block (strictly wrapped inside margins, clean light slate box)
    const codeTitle = sanitizePdfText(tr('codeTitle'));
    const codePadX = 12;
    const codePadY = 12;
    const codeInnerWidth = contentWidth - codePadX * 2;
    const codeLineHeight = 10.5;

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.2);
    const rawCodeLines = sanitizePdfText(SHOWCASE_AGENT_AI_CODE_EXCERPT).split('\n');
    const codeLines: string[] = [];
    for (const rawLine of rawCodeLines) {
      const wrapped = doc.splitTextToSize(rawLine || ' ', codeInnerWidth) as string[];
      for (const w of wrapped) codeLines.push(w);
    }

    ensureSpace(80);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(codeTitle, marginX, y + 8);
    y += 16;

    let lineIdx = 0;
    while (lineIdx < codeLines.length) {
      const available = bottomLimit - y - codePadY * 2;
      const linesFit = Math.max(1, Math.floor(available / codeLineHeight));
      const chunk = codeLines.slice(lineIdx, lineIdx + linesFit);
      const chunkHeight = chunk.length * codeLineHeight + codePadY * 2;

      doc.setFillColor(241, 245, 249); // #f1f5f9
      doc.setDrawColor(203, 213, 225); // #cbd5e1
      doc.setLineWidth(0.75);
      doc.roundedRect(marginX, y, contentWidth, chunkHeight, 4, 4, 'FD');

      doc.setTextColor(30, 41, 59); // #1e293b
      doc.setFont('courier', 'normal');
      doc.setFontSize(7.2);
      let cy = y + codePadY + 7;
      for (const ln of chunk) {
        doc.text(ln, marginX + codePadX, cy);
        cy += codeLineHeight;
      }

      lineIdx += chunk.length;
      y += chunkHeight + 12;
      if (lineIdx < codeLines.length) {
        doc.addPage();
        y = 44;
      }
    }

    // Subtle footer on every page
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.6);
      doc.line(marginX, pageHeight - 34, pageWidth - marginX, pageHeight - 34);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Quantum Engine | Report dimostrativo (dati di esempio)', marginX, pageHeight - 21);
      doc.text(`Pag. ${p} / ${totalPages}`, pageWidth - marginX, pageHeight - 21, { align: 'right' });
    }

    doc.save('quantum-engine-sample-report-fin-q-2.pdf');
  };

  return (
    <div className="min-h-[100dvh] bg-quantum-bg text-white font-sans relative overflow-x-hidden flex flex-col">
      <QuantumParticleCanvas />

      {/* Subtle ambient glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-18%] left-1/2 -translate-x-1/2 w-[780px] h-[520px] bg-quantum-primary/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-12%] right-[-8%] w-[520px] h-[520px] bg-quantum-secondary/10 blur-[140px] rounded-full" />
      </div>

      {/* Header */}
      <header className="relative z-20 w-full border-b border-white/10 bg-black/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-quantum-primary/10 border border-quantum-primary/30 rounded-xl shrink-0">
              <Cpu className="w-5 h-5 text-quantum-primary" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-black uppercase tracking-[0.14em] text-xs sm:text-sm bg-gradient-to-r from-white via-gray-200 to-quantum-primary bg-clip-text text-transparent truncate">
                Quantum Engine
              </div>
              <div className="text-[10px] font-mono text-gray-400 truncate hidden sm:block">
                {tr('brandSubtitle')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector
              currentLanguage={currentLanguage}
              onLanguageChange={onLanguageChange}
            />
            <button
              id="landing-open-login-btn"
              type="button"
              onClick={onOpenLogin}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-quantum-primary to-cyan-400 hover:from-cyan-300 hover:to-quantum-primary text-black font-display font-bold uppercase tracking-wider text-[11px] shadow-[0_0_18px_rgba(0,242,255,0.28)] transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{tr('loginCta')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-12">
        {/* Hero */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-quantum-primary/10 border border-quantum-primary/30 text-quantum-primary text-[11px] font-mono uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{tr('heroEyebrow')}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-display font-black tracking-tight text-white leading-tight">
              {tr('heroTitle')}
            </h1>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              {tr('heroLead')}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-quantum-primary to-cyan-400 hover:from-cyan-300 hover:to-quantum-primary text-black font-display font-bold uppercase tracking-wider text-xs shadow-[0_0_24px_rgba(0,242,255,0.3)] transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{tr('loginCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3 Value Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-5 rounded-2xl bg-[#0f172a]/85 border border-white/10 space-y-2">
              <Compass className="w-5 h-5 text-quantum-primary" />
              <h2 className="text-sm font-display font-bold text-white">{tr('pillar1Title')}</h2>
              <p className="text-xs text-gray-300 leading-relaxed">{tr('pillar1Desc')}</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0f172a]/85 border border-white/10 space-y-2">
              <FileCode2 className="w-5 h-5 text-cyan-300" />
              <h2 className="text-sm font-display font-bold text-white">{tr('pillar2Title')}</h2>
              <p className="text-xs text-gray-300 leading-relaxed">{tr('pillar2Desc')}</p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0f172a]/85 border border-white/10 space-y-2">
              <Scale className="w-5 h-5 text-emerald-300" />
              <h2 className="text-sm font-display font-bold text-white">{tr('pillar3Title')}</h2>
              <p className="text-xs text-gray-300 leading-relaxed">{tr('pillar3Desc')}</p>
            </div>
          </div>
        </section>

        {/* Audience */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-quantum-primary" />
            <h2 className="text-base sm:text-lg font-display font-bold uppercase tracking-wider text-white">
              {tr('audienceTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold font-mono uppercase">
                <GraduationCap className="w-4 h-4" />
                <span>{tr('audience1Title')}</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{tr('audience1Desc')}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-quantum-primary text-xs font-bold font-mono uppercase">
                <Building2 className="w-4 h-4" />
                <span>{tr('audience2Title')}</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{tr('audience2Desc')}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold font-mono uppercase">
                <ShieldCheck className="w-4 h-4" />
                <span>{tr('audience3Title')}</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{tr('audience3Desc')}</p>
            </div>
          </div>

          {/* Honest Operational Context Banner */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-3 text-xs text-amber-100 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <p>{tr('trustNote')}</p>
          </div>
        </section>

        {/* Three Showcase Examples */}
        <section className="space-y-5">
          <div>
            <h2 className="text-lg sm:text-2xl font-display font-black text-white">
              {tr('examplesHeading')}
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">{tr('examplesSub')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Example A: Agent AI */}
            <article className="p-5 rounded-2xl bg-[#0f172a]/90 border border-quantum-primary/30 flex flex-col gap-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-quantum-primary font-bold">
                {tr('exATag')}
              </div>
              <h3 className="text-sm font-display font-bold text-white leading-snug">
                {tr('exATitle')}
              </h3>
              <div className="space-y-2.5 text-xs leading-relaxed">
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelProblem')}</span>
                  <p className="text-gray-200">{tr('exAProblem')}</p>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelWhatItDoes')}</span>
                  <p className="text-gray-200">{tr('exADoes')}</p>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelWhatYouGet')}</span>
                  <p className="text-cyan-200">{tr('exAGet')}</p>
                </div>
              </div>
            </article>

            {/* Example B: CINECA DAMA 1st internal page */}
            <article className="p-5 rounded-2xl bg-[#0f172a]/90 border border-cyan-400/30 flex flex-col gap-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-bold">
                {tr('exBTag')}
              </div>
              <h3 className="text-sm font-display font-bold text-white leading-snug">
                {tr('exBTitle')}
              </h3>
              <div className="space-y-2.5 text-xs leading-relaxed">
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelProblem')}</span>
                  <p className="text-gray-200">{tr('exBProblem')}</p>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelWhatItDoes')}</span>
                  <p className="text-gray-200">{tr('exBDoes')}</p>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelWhatYouGet')}</span>
                  <p className="text-cyan-200">{tr('exBGet')}</p>
                </div>
              </div>
            </article>

            {/* Example C: CINECA DAMA 2nd internal page preview (in preparation) */}
            <article className="p-5 rounded-2xl bg-[#0f172a]/80 border border-dashed border-amber-400/40 flex flex-col gap-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                {tr('exCTag')}
              </div>
              <h3 className="text-sm font-display font-bold text-white leading-snug">
                {tr('exCTitle')}
              </h3>
              <div className="space-y-2.5 text-xs leading-relaxed">
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelProblem')}</span>
                  <p className="text-gray-200">{tr('exCProblem')}</p>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelWhatItDoes')}</span>
                  <p className="text-gray-200">{tr('exCDoes')}</p>
                </div>
                <div>
                  <span className="font-mono uppercase text-[10px] text-gray-400 block">{tr('labelWhatYouGet')}</span>
                  <p className="text-amber-200">{tr('exCGet')}</p>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Full Showcase Result (Agent AI) */}
        <section className="rounded-3xl bg-gradient-to-b from-[#0f172a]/95 to-[#070b13]/95 border border-white/10 p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2.5 py-1 rounded-full mb-2">
                <AlertCircle className="w-3 h-3" />
                <span>{tr('resultSampleBadge')}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-display font-black text-white">
                {tr('resultHeading')}
              </h2>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
              <button
                id="download-sample-report-btn"
                type="button"
                onClick={handleDownloadSampleReport}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-mono text-xs font-bold transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{tr('downloadReportBtn')}</span>
              </button>
              <span className="text-[10px] font-mono text-gray-400">{tr('downloadReportHint')}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="text-xs font-mono uppercase text-quantum-primary font-bold">
                  {tr('resultObjectiveTitle')}
                </h3>
                <p className="text-xs text-gray-200 leading-relaxed">
                  {tr('resultObjectiveText')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                <h3 className="text-xs font-mono uppercase text-cyan-300 font-bold">
                  {tr('resultStepsTitle')}
                </h3>
                <ul className="space-y-1.5 text-xs text-gray-200 leading-relaxed">
                  <li>{tr('resultStep1')}</li>
                  <li>{tr('resultStep2')}</li>
                  <li>{tr('resultStep3')}</li>
                  <li>{tr('resultStep4')}</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="text-xs font-mono uppercase text-emerald-300 font-bold">
                  {tr('comparisonTitle')}
                </h3>
                <p className="text-xs text-gray-200 leading-relaxed">
                  {tr('comparisonText')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25 space-y-1.5">
                <h3 className="text-xs font-mono uppercase text-amber-300 font-bold">
                  {tr('limitsTitle')}
                </h3>
                <p className="text-xs text-amber-100 leading-relaxed">
                  {tr('limitsList')}
                </p>
              </div>
            </div>

            <div className="flex flex-col rounded-2xl bg-black/70 border border-white/10 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.03]">
                <div className="flex items-center gap-2 text-xs font-mono text-gray-300">
                  <Terminal className="w-3.5 h-3.5 text-quantum-primary" />
                  <span>{tr('codeTitle')}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono text-gray-200 cursor-pointer transition-colors"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>OK</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono text-cyan-100 overflow-x-auto leading-relaxed flex-1">
                <code>{SHOWCASE_AGENT_AI_CODE_EXCERPT}</code>
              </pre>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

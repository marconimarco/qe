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
  Clock,
  Terminal,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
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

  const handleDownloadSampleReport = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const marginX = 48;
    const maxWidth = 500;
    let y = 56;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Spark Quantum Engine — Report di Esempio (Agent AI)', marginX, y);
    y += 20;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(tr('resultSampleBadge'), marginX, y);
    y += 22;

    const addSection = (title: string, body: string) => {
      if (y > 740) {
        doc.addPage();
        y = 56;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(title, marginX, y);
      y += 16;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      const lines = doc.splitTextToSize(body, maxWidth) as string[];
      doc.text(lines, marginX, y);
      y += lines.length * 13 + 14;
    };

    addSection(tr('exATag'), tr('exATitle'));
    addSection(tr('resultObjectiveTitle'), tr('resultObjectiveText'));
    addSection(
      tr('resultStepsTitle'),
      [tr('resultStep1'), tr('resultStep2'), tr('resultStep3'), tr('resultStep4')].join('\n')
    );
    addSection(tr('comparisonTitle'), tr('comparisonText'));
    addSection(tr('limitsTitle'), tr('limitsList'));
    addSection('Operating Context', tr('trustNote'));

    if (y > 560) {
      doc.addPage();
      y = 56;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(tr('codeTitle'), marginX, y);
    y += 16;

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    const codeLines = doc.splitTextToSize(SHOWCASE_AGENT_AI_CODE_EXCERPT, maxWidth) as string[];
    for (const line of codeLines) {
      if (y > 790) {
        doc.addPage();
        y = 48;
      }
      doc.text(line, marginX, y);
      y += 10.5;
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
                Spark Quantum Engine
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
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                  {tr('exCTag')}
                </span>
                <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-200">
                  <Clock className="w-3 h-3" />
                  {tr('exCBadge')}
                </span>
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

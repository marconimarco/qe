import React, { useState, useRef, useMemo } from 'react';
import {
  FileSearch,
  Upload,
  Download,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Search,
  Trash2,
  FileCode2,
  CheckCircle2,
  Sparkles,
  FileJson,
  Lock,
} from 'lucide-react';
import {
  scanCbomFiles,
  toCycloneDxCbomJson,
  CBOM_SAMPLE_PRESETS,
  CbomRiskLevel,
  CbomScanReport,
  CycloneDxSpecVersion,
} from '../../lib/pqc/cbomAnalyzer';
import { useTranslation } from '../../lib/TranslationContext';
import { getCbomUi } from '../../lib/pqc/cbomTranslations';
import PqcGuidedWizard, { WizardChoiceStep, WizardSummaryRow } from './PqcGuidedWizard';
import { getPqcWizardUi } from '../../lib/pqc/pqcWizardTranslations';

type CbomWizardSource = 'upload' | 'paste' | 'preset';
type CbomWizardFocus = 'all' | 'critical' | 'https';
type CbomWizardPasteFile = 'package.json' | 'cert.pem' | 'tls.conf' | 'crypto.ts';

interface LoadedSourceFile {
  name: string;
  content: string;
}

const RISK_ORDER: Record<CbomRiskLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  safe: 3,
};

export default function CbomScanner({ onBack: _onBack }: { onBack?: (forceHome?: boolean) => void }) {
  const { language } = useTranslation();
  const ui = getCbomUi(language);
  const wizardUi = getPqcWizardUi(language);

  const [loadedFiles, setLoadedFiles] = useState<LoadedSourceFile[]>([]);
  const [pasteFileName, setPasteFileName] = useState('package.json');
  const [pasteContent, setPasteContent] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | 'critical' | 'high_med' | 'safe'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputMode, setInputMode] = useState<'upload' | 'paste'>('upload');
  const [exportFormat, setExportFormat] = useState<CycloneDxSpecVersion>('1.7');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Guided wizard state
  const [wizSource, setWizSource] = useState<CbomWizardSource>('upload');
  const [wizFocus, setWizFocus] = useState<CbomWizardFocus>('all');
  const [wizPasteType, setWizPasteType] = useState<CbomWizardPasteFile>('package.json');
  const [wizPresetId, setWizPresetId] = useState<string>('legacy_node');
  const [wizExportFormat, setWizExportFormat] = useState<CycloneDxSpecVersion>('1.7');
  const [wizAppliedMsg, setWizAppliedMsg] = useState<string | null>(null);

  const report: CbomScanReport | null = useMemo(() => {
    if (loadedFiles.length === 0) return null;
    return scanCbomFiles(loadedFiles);
  }, [loadedFiles]);

  const filteredFindings = useMemo(() => {
    if (!report) return [];
    return [...report.findings]
      .sort((a, b) => RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel])
      .filter((f) => {
        if (riskFilter === 'critical' && f.riskLevel !== 'critical') return false;
        if (riskFilter === 'high_med' && f.riskLevel !== 'high' && f.riskLevel !== 'medium') return false;
        if (riskFilter === 'safe' && f.riskLevel !== 'safe') return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            f.fileName.toLowerCase().includes(q) ||
            f.detectedAlgorithm.toLowerCase().includes(q) ||
            f.recommendedPqc.toLowerCase().includes(q) ||
            f.snippet.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [report, riskFilter, searchQuery]);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    const nextBatch: LoadedSourceFile[] = [];
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg(ui.fileTooLargeErr(file.name));
        continue;
      }
      const text = await file.text();
      nextBatch.push({ name: file.name, content: text });
    }
    if (nextBatch.length > 0) {
      setLoadedFiles((prev) => {
        const map = new Map(prev.map((item) => [item.name, item]));
        for (const item of nextBatch) map.set(item.name, item);
        return Array.from(map.values());
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzePasted = () => {
    if (!pasteContent.trim()) return;
    setErrorMsg(null);
    const name = pasteFileName.trim() || 'snippet.ts';
    setLoadedFiles((prev) => {
      const map = new Map(prev.map((item) => [item.name, item]));
      map.set(name, { name, content: pasteContent });
      return Array.from(map.values());
    });
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = CBOM_SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setErrorMsg(null);
    setRiskFilter('all');
    setSearchQuery('');
    setLoadedFiles(preset.files);
  };

  const handleExportCycloneDx = () => {
    if (!report) return;
    const json = toCycloneDxCbomJson(report, exportFormat);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cbom_inventory_cdx${exportFormat}_${new Date().toISOString().slice(0, 10)}.cdx.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setLoadedFiles([]);
    setPasteContent('');
    setSearchQuery('');
    setRiskFilter('all');
    setErrorMsg(null);
  };

  const cbomPresetTextMap: Record<string, string> = {
    legacy_node: wizardUi.cbomPresetLegacy.title,
    tls_pem: wizardUi.cbomPresetTlsPem.title,
    vendor_ma: wizardUi.cbomPresetVendor.title,
    pqc_ready: wizardUi.cbomPresetPqcReady.title,
    https_pqc_chain: wizardUi.cbomPresetHttpsChain.title,
  };

  const cbomWizardSteps: WizardChoiceStep[] = (() => {
    const sourceStep: WizardChoiceStep = {
      id: 'source',
      stepLabel: wizardUi.cbomStepInputLabel,
      title: wizardUi.cbomStepInputTitle,
      selectedValue: wizSource,
      onSelect: (v) => setWizSource(v as CbomWizardSource),
      options: [
        { id: 'upload', text: wizardUi.cbomInputUpload, recommended: true },
        { id: 'paste', text: wizardUi.cbomInputPaste },
        { id: 'preset', text: wizardUi.cbomInputPreset },
      ],
    };

    const middleStep: WizardChoiceStep =
      wizSource === 'upload'
        ? {
            id: 'focus',
            stepLabel: wizardUi.cbomStepFocusLabel,
            title: wizardUi.cbomStepFocusTitle,
            selectedValue: wizFocus,
            onSelect: (v) => setWizFocus(v as CbomWizardFocus),
            options: [
              { id: 'all', text: wizardUi.cbomFocusAll, recommended: true },
              { id: 'critical', text: wizardUi.cbomFocusCritical },
              { id: 'https', text: wizardUi.cbomFocusHttps },
            ],
          }
        : wizSource === 'paste'
        ? {
            id: 'paste-type',
            stepLabel: wizardUi.cbomStepPasteTypeLabel,
            title: wizardUi.cbomStepPasteTypeTitle,
            selectedValue: wizPasteType,
            onSelect: (v) => setWizPasteType(v as CbomWizardPasteFile),
            options: [
              { id: 'package.json', text: wizardUi.cbomPastePackage },
              { id: 'cert.pem', text: wizardUi.cbomPastePem },
              { id: 'tls.conf', text: wizardUi.cbomPasteTls },
              { id: 'crypto.ts', text: wizardUi.cbomPasteCode },
            ],
          }
        : {
            id: 'preset',
            stepLabel: wizardUi.cbomStepPresetLabel,
            title: wizardUi.cbomStepPresetTitle,
            selectedValue: wizPresetId,
            onSelect: (v) => setWizPresetId(v),
            options: [
              { id: 'legacy_node', text: wizardUi.cbomPresetLegacy },
              { id: 'tls_pem', text: wizardUi.cbomPresetTlsPem },
              { id: 'vendor_ma', text: wizardUi.cbomPresetVendor },
              { id: 'pqc_ready', text: wizardUi.cbomPresetPqcReady },
              { id: 'https_pqc_chain', text: wizardUi.cbomPresetHttpsChain },
            ],
          };

    const exportStep: WizardChoiceStep = {
      id: 'export',
      stepLabel: wizardUi.cbomStepExportLabel,
      title: wizardUi.cbomStepExportTitle,
      selectedValue: wizExportFormat,
      onSelect: (v) => setWizExportFormat(v as CycloneDxSpecVersion),
      options: [
        { id: '1.7', text: wizardUi.cbomExport17, recommended: true },
        { id: '1.6', text: wizardUi.cbomExport16 },
      ],
    };

    return [sourceStep, middleStep, exportStep];
  })();

  const cbomSummaryRows: WizardSummaryRow[] = [
    {
      label: wizardUi.cbomStepInputLabel,
      value:
        wizSource === 'upload'
          ? wizardUi.cbomInputUpload.title
          : wizSource === 'paste'
          ? wizardUi.cbomInputPaste.title
          : wizardUi.cbomInputPreset.title,
    },
    wizSource === 'upload'
      ? {
          label: wizardUi.cbomStepFocusLabel,
          value:
            wizFocus === 'all'
              ? wizardUi.cbomFocusAll.title
              : wizFocus === 'critical'
              ? wizardUi.cbomFocusCritical.title
              : wizardUi.cbomFocusHttps.title,
        }
      : wizSource === 'paste'
      ? { label: wizardUi.cbomStepPasteTypeLabel, value: wizPasteType }
      : {
          label: wizardUi.cbomStepPresetLabel,
          value: cbomPresetTextMap[wizPresetId] || wizPresetId,
        },
    {
      label: wizardUi.cbomStepExportLabel,
      value: wizExportFormat === '1.7' ? wizardUi.cbomExport17.title : wizardUi.cbomExport16.title,
    },
  ];

  const handleApplyCbomWizard = () => {
    setExportFormat(wizExportFormat);
    setErrorMsg(null);
    setSearchQuery('');

    if (wizSource === 'preset') {
      handleLoadPreset(wizPresetId);
      setWizAppliedMsg(
        wizardUi.cbomAppliedPresetMsg(cbomPresetTextMap[wizPresetId] || wizPresetId, wizExportFormat)
      );
      setTimeout(() => {
        const targetId =
          wizPresetId === 'https_pqc_chain' ? 'cbom-https-split-panel' : 'cbom-export-json-btn';
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 90);
      return;
    }

    if (wizSource === 'paste') {
      setInputMode('paste');
      setPasteFileName(wizPasteType);
      setRiskFilter('all');
      setWizAppliedMsg(wizardUi.cbomAppliedPasteMsg(wizPasteType, wizExportFormat));
      setTimeout(() => {
        const el = document.getElementById('cbom-paste-textarea');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus();
      }, 80);
      return;
    }

    setInputMode('upload');
    setRiskFilter(wizFocus === 'critical' ? 'critical' : 'all');
    setWizAppliedMsg(wizardUi.cbomAppliedUploadMsg(wizExportFormat));
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 60);
  };

  const handleResetCbomWizard = () => {
    setWizSource('upload');
    setWizFocus('all');
    setWizPasteType('package.json');
    setWizPresetId('legacy_node');
    setWizExportFormat('1.7');
    setWizAppliedMsg(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-2 sm:py-4">
      {/* Top Workspace Header */}
      <div className="flex flex-col gap-4 pb-4 border-b border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-quantum-primary/10 border border-quantum-primary/30 flex items-center justify-center shrink-0">
              <FileSearch className="w-6 h-6 text-quantum-primary" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-tight">
                  {ui.titleMain} <span className="text-quantum-primary">CBOM</span>
                </h2>
                <span className="px-2 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/10 text-[10px] font-mono font-bold text-emerald-300">
                  {ui.headerBadge(exportFormat)}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans mt-1">
                {ui.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="cbom-export-json-btn"
              type="button"
              disabled={!report}
              onClick={handleExportCycloneDx}
              className="px-4 py-2.5 rounded-xl bg-quantum-primary hover:bg-cyan-300 disabled:opacity-35 text-black text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{ui.exportBtn(exportFormat)}</span>
            </button>
            {loadedFiles.length > 0 && (
              <button
                id="cbom-clear-btn"
                type="button"
                onClick={handleClear}
                className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 hover:border-red-500/35 text-gray-300 hover:text-red-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{ui.clearBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* CycloneDX Export Format Selector (1.7 default recommended / 1.6 compatibility) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-xl bg-black/50 border border-white/10 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400">
              {ui.exportFormatLabel}:
            </span>
            <div
              role="radiogroup"
              aria-label={ui.exportFormatLabel}
              className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10 gap-1"
            >
              <button
                id="cbom-format-17-btn"
                type="button"
                role="radio"
                aria-checked={exportFormat === '1.7'}
                onClick={() => setExportFormat('1.7')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  exportFormat === '1.7'
                    ? 'bg-quantum-primary text-black'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{ui.exportFormat17Label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    exportFormat === '1.7'
                      ? 'bg-black/20 text-black'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {ui.exportFormat17Badge}
                </span>
              </button>
              <button
                id="cbom-format-16-btn"
                type="button"
                role="radio"
                aria-checked={exportFormat === '1.6'}
                onClick={() => setExportFormat('1.6')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  exportFormat === '1.6'
                    ? 'bg-quantum-primary text-black'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{ui.exportFormat16Label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    exportFormat === '1.6'
                      ? 'bg-black/20 text-black'
                      : 'bg-white/10 text-gray-300'
                  }`}
                >
                  {ui.exportFormat16Badge}
                </span>
              </button>
            </div>
          </div>

          <p className="text-[11px] font-sans text-gray-300 leading-snug lg:text-right max-w-xl">
            {exportFormat === '1.7' ? ui.exportFormatNote17 : ui.exportFormatNote16}
          </p>
        </div>
      </div>

      {/* Guided Selection Wizard */}
      <PqcGuidedWizard
        id="cbom-guided-wizard"
        storageKey="qe_pqc_wizard_cbom"
        title={wizardUi.cbomTitle}
        subtitle={wizardUi.cbomSubtitle}
        steps={cbomWizardSteps}
        summaryStepLabel={wizardUi.cbomStepSummaryLabel}
        summaryRows={cbomSummaryRows}
        applyButtonLabel={
          wizSource === 'preset'
            ? wizardUi.cbomApplyPresetBtn
            : wizSource === 'paste'
            ? wizardUi.cbomApplyPasteBtn
            : wizardUi.cbomApplyUploadBtn
        }
        appliedMessage={wizAppliedMsg}
        ui={wizardUi}
        onApply={handleApplyCbomWizard}
        onReset={handleResetCbomWizard}
      />

      {/* Input Workbench: Upload / Paste + 1-Click Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-black/60 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="inline-flex p-1 rounded-xl bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  inputMode === 'upload' ? 'bg-quantum-primary text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{ui.tabUpload}</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMode('paste')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  inputMode === 'paste' ? 'bg-quantum-primary text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>{ui.tabPaste}</span>
              </button>
            </div>
            <span className="text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              {ui.localRamBadge}
            </span>
          </div>

          {inputMode === 'upload' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleFileUpload(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/15 hover:border-quantum-primary/50 hover:bg-quantum-primary/[0.03] rounded-2xl p-7 text-center transition-all cursor-pointer space-y-2.5"
            >
              <input
                ref={fileInputRef}
                id="cbom-file-input"
                type="file"
                multiple
                accept=".json,.pem,.crt,.cer,.csr,.key,.pub,.ts,.tsx,.js,.jsx,.py,.java,.go,.rs,.yaml,.yml,.conf,.env,.txt"
                onChange={(e) => void handleFileUpload(e.target.files)}
                className="hidden"
              />
              <div className="w-12 h-12 mx-auto rounded-xl bg-quantum-primary/10 border border-quantum-primary/25 flex items-center justify-center">
                <Upload className="w-6 h-6 text-quantum-primary" />
              </div>
              <p className="text-sm font-sans font-bold text-white">
                {ui.dropTitle}
              </p>
              <p className="text-xs font-mono text-gray-400">
                {ui.dropSubtitle}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-mono uppercase text-gray-400 block mb-1">
                    {ui.virtualFileNameLabel}
                  </label>
                  <input
                    type="text"
                    value={pasteFileName}
                    onChange={(e) => setPasteFileName(e.target.value)}
                    placeholder={ui.virtualFileNamePlaceholder}
                    className="w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-white outline-none focus:border-quantum-primary"
                  />
                </div>
                <div className="sm:col-span-8 flex items-end justify-end">
                  <button
                    id="cbom-scan-pasted-btn"
                    type="button"
                    disabled={!pasteContent.trim()}
                    onClick={handleAnalyzePasted}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-quantum-primary hover:bg-cyan-300 disabled:opacity-35 text-black text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <FileSearch className="w-4 h-4" />
                    <span>{ui.startScanBtn}</span>
                  </button>
                </div>
              </div>
              <textarea
                id="cbom-paste-textarea"
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                placeholder={ui.pastePlaceholder}
                className="w-full h-36 bg-black/70 border border-white/15 rounded-xl p-3 text-xs font-mono text-gray-200 placeholder:text-gray-600 outline-none focus:border-quantum-primary resize-none"
              />
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loadedFiles.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[10px] font-mono uppercase text-gray-400">
                {ui.analyzedFilesLabel(loadedFiles.length)}
              </span>
              {loadedFiles.map((f) => (
                <span
                  key={f.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-gray-200"
                >
                  <FileJson className="w-3 h-3 text-quantum-primary" />
                  <span>{f.name}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Sample Presets Sidebar */}
        <div className="lg:col-span-4 bg-black/60 border border-white/10 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-white/10">
            <Sparkles className="w-4 h-4 text-quantum-primary" />
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              {ui.presetsTitle}
            </h3>
          </div>
          <div className="space-y-2.5">
            {CBOM_SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className="w-full text-left p-3 rounded-xl bg-white/[0.03] hover:bg-quantum-primary/10 border border-white/10 hover:border-quantum-primary/40 transition-all cursor-pointer space-y-1"
              >
                <div className="text-xs font-sans font-bold text-white">{preset.label}</div>
                <p className="text-[11px] font-sans text-gray-400 leading-snug">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Section */}
      {!report ? (
        <div className="bg-black/45 border border-white/10 rounded-2xl p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <FileSearch className="w-7 h-7 text-quantum-primary/70" />
          </div>
          <div className="max-w-lg mx-auto space-y-1.5">
            <h3 className="text-base font-display font-bold text-white uppercase">
              {ui.emptyTitle}
            </h3>
            <p className="text-xs sm:text-sm font-sans text-gray-400 leading-relaxed">
              {ui.emptyDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 rounded-xl bg-quantum-primary text-black text-xs font-black uppercase tracking-wider hover:bg-cyan-300 transition-all cursor-pointer"
            >
              {ui.emptyLoadBtn}
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('legacy_node')}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-mono font-bold transition-all cursor-pointer"
            >
              {ui.emptyPresetBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* 4 Summary KPI Cards (single elevation, tabular-nums) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-1">
              <span className="text-[11px] font-mono uppercase text-gray-400 block">
                {ui.kpiAssetsLabel}
              </span>
              <span className="text-2xl font-mono font-black text-white tabular-nums">
                {report.summary.totalAssets}
              </span>
              <span className="text-[11px] font-mono text-gray-500 block">
                {ui.kpiAssetsSub(report.summary.totalFilesScanned)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-black/60 border border-red-500/30 space-y-1">
              <span className="text-[11px] font-mono uppercase text-red-300 block">
                {ui.kpiCriticalLabel}
              </span>
              <span className="text-2xl font-mono font-black text-red-400 tabular-nums">
                {report.summary.criticalCount}
              </span>
              <span className="text-[11px] font-mono text-red-300/70 block tabular-nums">
                {ui.kpiCriticalSub(report.summary.hndlExposedCount)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-black/60 border border-amber-500/30 space-y-1">
              <span className="text-[11px] font-mono uppercase text-amber-300 block">
                {ui.kpiMigrateLabel}
              </span>
              <span className="text-2xl font-mono font-black text-amber-400 tabular-nums">
                {report.summary.highCount + report.summary.mediumCount}
              </span>
              <span className="text-[11px] font-mono text-amber-300/70 block">
                {ui.kpiMigrateSub}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-1">
              <span className="text-[11px] font-mono uppercase text-emerald-300 block">
                {ui.kpiSafeLabel}
              </span>
              <span className="text-2xl font-mono font-black text-emerald-400 tabular-nums">
                {report.summary.safeCount}
              </span>
              <span className="text-[11px] font-mono text-emerald-300/70 block tabular-nums">
                {ui.kpiSafeSub(report.summary.pqcReadinessPercent)}
              </span>
            </div>
          </div>

          {/* Separate Operational Browser-Trust Warning: Chrome 164 CA ECDSA P-256 */}
          {report.caP256Warnings && report.caP256Warnings.length > 0 && (
            <div
              id="cbom-chrome-164-warning"
              className="rounded-2xl bg-amber-500/10 border border-amber-400/50 p-4 sm:p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-mono font-bold text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-300" />
                  <span>{ui.chrome164Title}</span>
                </h3>
                <span className="text-[11px] font-mono text-amber-300 tabular-nums">
                  {report.caP256Warnings.length} CA
                </span>
              </div>
              <p className="text-xs text-amber-100/90 leading-relaxed">{ui.chrome164Body}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {report.caP256Warnings.map((w, idx) => (
                  <span
                    key={`${w.fileName}-${w.lineNumber ?? idx}`}
                    className="text-[10px] font-mono px-2 py-1 rounded bg-black/50 border border-amber-400/30 text-amber-200"
                  >
                    {w.fileName}{w.lineNumber ? `:${w.lineNumber}` : ''} · {w.caRole.toUpperCase()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* HTTPS Key Exchange vs Certificate Signature Breakdown */}
          {report.httpsBreakdown && (
            <div
              id="cbom-https-split-panel"
              className="rounded-2xl bg-black/60 border border-cyan-500/30 p-4 sm:p-5 space-y-3"
            >
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-cyan-300">
                  {ui.httpsSplitTitle}
                </h3>
                <p className="text-[11px] font-sans text-gray-300 leading-relaxed">
                  {ui.httpsSplitDisclaimer}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                    {ui.httpsKexHeading}
                  </div>
                  {report.httpsBreakdown.keyExchange.length === 0 ? (
                    <p className="text-[11px] text-gray-500 italic">—</p>
                  ) : (
                    report.httpsBreakdown.keyExchange.map((item, i) => (
                      <div key={`${item.fileName}-kex-${i}`} className="flex items-center justify-between gap-2">
                        <span className="text-gray-200 truncate">{item.algorithm}</span>
                        <span
                          className={`text-[10px] font-bold shrink-0 ${
                            item.isPostQuantum ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {item.hybrid ? ui.httpsHybridTag : item.isPostQuantum ? ui.httpsPqcTag : ui.httpsClassicalTag}
                        </span>
                      </div>
                    ))
                  )}
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                    {ui.httpsCertSigHeading}
                  </div>
                  {report.httpsBreakdown.certificateSignatures.length === 0 ? (
                    <p className="text-[11px] text-gray-500 italic">—</p>
                  ) : (
                    report.httpsBreakdown.certificateSignatures.map((item, i) => (
                      <div key={`${item.fileName}-sig-${i}`} className="flex items-center justify-between gap-2">
                        <span className="text-gray-200 truncate">{item.algorithm}</span>
                        <span
                          className={`text-[10px] font-bold shrink-0 ${
                            item.isPostQuantum ? 'text-emerald-300' : 'text-red-300'
                          }`}
                        >
                          {item.isPostQuantum ? ui.httpsPqcTag : ui.httpsClassicalTag}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/60 border border-white/10 rounded-2xl p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: ui.filterAll(report.summary.totalAssets) },
                { id: 'critical', label: ui.filterCritical(report.summary.criticalCount) },
                {
                  id: 'high_med',
                  label: ui.filterHighMed(report.summary.highCount + report.summary.mediumCount),
                },
                { id: 'safe', label: ui.filterSafe(report.summary.safeCount) },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRiskFilter(tab.id as typeof riskFilter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer tabular-nums ${
                    riskFilter === tab.id
                      ? 'bg-quantum-primary text-black'
                      : 'bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                className="w-full bg-black/70 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-white placeholder:text-gray-600 outline-none focus:border-quantum-primary"
              />
            </div>
          </div>

          {/* Findings Inventory Table */}
          <div className="bg-black/60 border border-white/10 rounded-2xl overflow-hidden">
            {filteredFindings.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-sm font-sans font-bold text-white">
                  {report.findings.length === 0 ? ui.noFindingsEmpty : ui.noFindingsFiltered}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03] text-[10px] font-mono uppercase tracking-wider text-gray-400">
                      <th className="py-3 px-4">{ui.thRisk}</th>
                      <th className="py-3 px-4">{ui.thFileLine}</th>
                      <th className="py-3 px-4">{ui.thAlgorithm}</th>
                      <th className="py-3 px-4">{ui.thAction}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {filteredFindings.map((f) => {
                      const badgeClass =
                        f.riskLevel === 'critical'
                          ? 'bg-red-500/15 text-red-300 border-red-500/40'
                          : f.riskLevel === 'high'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                          : f.riskLevel === 'medium'
                          ? 'bg-yellow-500/15 text-yellow-200 border-yellow-500/35'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';

                      const riskLabel =
                        f.riskLevel === 'critical'
                          ? ui.riskCritical
                          : f.riskLevel === 'high'
                          ? ui.riskHigh
                          : f.riskLevel === 'medium'
                          ? ui.riskMedium
                          : ui.riskSafe;

                      return (
                        <tr key={f.id} className="hover:bg-white/[0.02] align-top">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${badgeClass}`}>
                              {f.riskLevel === 'safe' ? (
                                <ShieldCheck className="w-3 h-3" />
                              ) : (
                                <ShieldAlert className="w-3 h-3" />
                              )}
                              {riskLabel}
                            </span>
                            <span className="block text-[10px] font-mono text-gray-500 mt-1">
                              {f.quantumThreat}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-gray-300 whitespace-nowrap">
                            <div className="font-bold text-white">{f.fileName}</div>
                            <div className="text-[11px] text-gray-500 tabular-nums">
                              {f.lineNumber ? ui.linePrefix(f.lineNumber) : f.category}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 space-y-1 max-w-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono font-bold text-white">{f.detectedAlgorithm}</span>
                              {f.tlsRole && (
                                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-200">
                                  {f.tlsRole === 'key-exchange'
                                    ? ui.tlsRoleKex
                                    : f.tlsRole === 'ca-chain'
                                    ? ui.tlsRoleCaChain
                                    : ui.tlsRoleCertSig}
                                </span>
                              )}
                            </div>
                            <code className="block text-[10px] font-mono text-gray-400 bg-black/60 px-2 py-1 rounded border border-white/5 break-all">
                              {f.snippet}
                            </code>
                          </td>
                          <td className="py-3.5 px-4 space-y-1 max-w-md">
                            <div
                              className={`font-sans font-bold ${
                                f.riskLevel === 'safe' ? 'text-emerald-300' : 'text-quantum-primary'
                              }`}
                            >
                              {f.recommendedPqc}
                            </div>
                            {f.chainWarning && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold bg-amber-500/20 text-amber-200 border-amber-400/50">
                                <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                <span>{ui.chrome164Badge}</span>
                              </span>
                            )}
                            {f.hndlRiskLevel !== 'none' && (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${
                                  f.hndlRiskLevel === 'critical'
                                    ? 'bg-amber-500/15 text-amber-200 border-amber-400/40'
                                    : 'bg-white/5 text-gray-300 border-white/15'
                                }`}
                              >
                                <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                <span>{f.hndlRiskLabel}</span>
                              </span>
                            )}
                            <p className="text-[11px] font-sans text-gray-400 leading-relaxed">
                              {f.rationale}
                            </p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

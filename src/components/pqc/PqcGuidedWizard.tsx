import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  RotateCcw,
} from 'lucide-react';
import type { PqcWizardLocalePack, PqcWizardOptionText } from '../../lib/pqc/pqcWizardTranslations';

export interface WizardChoiceOption {
  id: string;
  text: PqcWizardOptionText;
  recommended?: boolean;
  disabled?: boolean;
}

export interface WizardChoiceStep {
  id: string;
  stepLabel: string;
  title: string;
  options: WizardChoiceOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  hideOptions?: boolean;
  renderBody?: () => React.ReactNode;
  canProceed?: boolean;
}

export interface WizardSummaryRow {
  label: string;
  value: string;
}

interface PqcGuidedWizardProps {
  id: string;
  storageKey: string;
  title: string;
  subtitle: string;
  steps: WizardChoiceStep[];
  summaryStepLabel: string;
  summaryRows: WizardSummaryRow[];
  summaryCustomBody?: React.ReactNode;
  applyButtonLabel: string;
  applyButtonDisabled?: boolean;
  hideApplyButton?: boolean;
  appliedMessage: string | null;
  ui: PqcWizardLocalePack;
  controlledIndex?: number;
  onIndexChange?: (index: number) => void;
  onApply: () => void;
  onReset: () => void;
}

function readStoredExpanded(storageKey: string): boolean {
  try {
    const raw = globalThis.localStorage?.getItem(storageKey);
    if (raw === '0') return false;
    if (raw === '1') return true;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return true;
}

export default function PqcGuidedWizard({
  id,
  storageKey,
  title,
  subtitle,
  steps,
  summaryStepLabel,
  summaryRows,
  summaryCustomBody,
  applyButtonLabel,
  applyButtonDisabled,
  hideApplyButton,
  appliedMessage,
  ui,
  controlledIndex,
  onIndexChange,
  onApply,
  onReset,
}: PqcGuidedWizardProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(() => readStoredExpanded(storageKey));
  const [internalIndex, setInternalIndex] = useState<number>(0);

  const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const setActiveIndex = (nextOrFn: number | ((prev: number) => number)) => {
    const nextVal = typeof nextOrFn === 'function' ? nextOrFn(activeIndex) : nextOrFn;
    if (onIndexChange) {
      onIndexChange(nextVal);
    }
    if (controlledIndex === undefined) {
      setInternalIndex(nextVal);
    }
  };

  const totalSteps = steps.length + 1; // Choice steps + confirmation/action step
  const safeIndex = Math.min(Math.max(0, activeIndex), totalSteps - 1);
  const isSummaryStep = safeIndex === steps.length;
  const currentStep = !isSummaryStep ? steps[safeIndex] : null;

  useEffect(() => {
    if (activeIndex >= totalSteps) {
      setActiveIndex(Math.max(0, totalSteps - 1));
    }
  }, [activeIndex, totalSteps]);

  const toggleExpanded = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      try {
        globalThis.localStorage?.setItem(storageKey, next ? '1' : '0');
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const handleRestart = () => {
    onReset();
    setActiveIndex(0);
  };

  const handleStepJump = (idx: number) => {
    if (idx >= 0 && idx < totalSteps) {
      setActiveIndex(idx);
    }
  };

  const canProceed =
    currentStep === null
      ? true
      : currentStep.canProceed !== undefined
      ? currentStep.canProceed
      : currentStep.hideOptions
      ? true
      : currentStep.options.some((o) => o.id === currentStep.selectedValue && !o.disabled);

  return (
    <section
      id={id}
      aria-label={title}
      className="rounded-2xl border border-white/12 bg-black/55 overflow-hidden"
    >
      {/* Header row — always visible, clean single-line toggle */}
      <div className="px-4 sm:px-6 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Compass className="w-5 h-5 text-quantum-primary shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-sm sm:text-base font-display font-bold text-white leading-snug">
              {title}
            </h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          </div>
        </div>

        <button
          id={`${id}-toggle`}
          type="button"
          aria-expanded={isExpanded}
          onClick={toggleExpanded}
          className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-mono text-gray-200 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60"
        >
          <span>{isExpanded ? ui.collapseWizardBtn : ui.openWizardBtn}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Applied confirmation strip (remains visible even if wizard is collapsed) */}
      {appliedMessage && (
        <div
          id={`${id}-applied`}
          role="status"
          className="px-4 sm:px-6 py-2.5 border-t border-white/10 bg-emerald-500/[0.08] flex items-center gap-2 text-xs font-sans text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong className="font-semibold text-emerald-300">{ui.appliedBannerPrefix}</strong>{' '}
            {appliedMessage}
          </span>
        </div>
      )}

      {/* Expandable wizard body */}
      {isExpanded && (
        <div className="px-4 sm:px-6 pb-5 pt-4 border-t border-white/10 space-y-5">
          {/* Step strip (2x2 non-truncated grid on mobile, inline row on desktop) */}
          <nav
            aria-label={ui.stepOf(safeIndex + 1, totalSteps)}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <ol className="grid grid-cols-2 gap-1.5 w-full sm:w-auto sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              {steps.map((step, idx) => {
                const isActive = idx === safeIndex;
                const isDone = idx < safeIndex;
                return (
                  <li key={step.id} className="min-w-0 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStepJump(idx)}
                      className={`w-full sm:w-auto min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-mono leading-tight transition-colors inline-flex items-center justify-center sm:justify-start gap-1.5 text-left break-words cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60 ${
                        isActive
                          ? 'bg-quantum-primary text-black font-bold'
                          : isDone
                          ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
                          : 'bg-white/[0.04] text-gray-400 hover:text-gray-200 hover:bg-white/[0.08]'
                      }`}
                    >
                      <span className="tabular-nums shrink-0 font-bold">
                        {isDone ? <Check className="w-3.5 h-3.5" /> : `${idx + 1}`}
                      </span>
                      <span className="leading-tight">{step.stepLabel}</span>
                    </button>
                    <span aria-hidden="true" className="hidden sm:inline text-gray-600 text-xs select-none">
                      /
                    </span>
                  </li>
                );
              })}
              <li className="min-w-0 flex items-center">
                <button
                  type="button"
                  onClick={() => handleStepJump(steps.length)}
                  className={`w-full sm:w-auto min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-mono leading-tight transition-colors inline-flex items-center justify-center sm:justify-start gap-1.5 text-left break-words cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60 ${
                    isSummaryStep
                      ? 'bg-quantum-primary text-black font-bold'
                      : 'bg-white/[0.04] text-gray-400 hover:text-gray-200 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="tabular-nums shrink-0 font-bold">{totalSteps}</span>
                  <span className="leading-tight">{summaryStepLabel}</span>
                </button>
              </li>
            </ol>

            <span className="text-xs font-mono text-gray-400 tabular-nums whitespace-nowrap shrink-0 self-end sm:self-auto">
              {ui.stepOf(safeIndex + 1, totalSteps)}
            </span>
          </nav>

          {/* Step body */}
          {!isSummaryStep && currentStep ? (
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-sans font-semibold text-white">
                {currentStep.title}
              </h4>

              {!currentStep.hideOptions && currentStep.options.length > 0 && (
                <div
                  role="radiogroup"
                  aria-label={currentStep.title}
                  className={`grid grid-cols-1 gap-2.5 ${
                    currentStep.options.length === 2
                      ? 'sm:grid-cols-2'
                      : currentStep.options.length === 3
                      ? 'md:grid-cols-3'
                      : 'sm:grid-cols-2'
                  }`}
                >
                  {currentStep.options.map((opt) => {
                    const selected = currentStep.selectedValue === opt.id;
                    return (
                      <button
                        key={opt.id}
                        id={`${id}-opt-${currentStep.id}-${opt.id}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={opt.disabled}
                        onClick={() => currentStep.onSelect(opt.id)}
                        className={`min-h-[44px] w-full text-left p-4 rounded-xl border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex flex-col justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60 ${
                          selected
                            ? 'bg-quantum-primary/[0.12] border-quantum-primary/70 text-white'
                            : 'bg-white/[0.025] border-white/10 text-gray-200 hover:bg-white/[0.055] hover:border-white/25'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-sans font-semibold text-white leading-snug">
                              {opt.text.title}
                            </span>
                            {selected && (
                              <Check className="w-4 h-4 text-quantum-primary shrink-0 mt-0.5" />
                            )}
                          </div>
                          <p className="text-xs font-sans text-gray-400 leading-relaxed">
                            {opt.text.desc}
                          </p>
                        </div>

                        {opt.text.meta && (
                          <div
                            className={`text-[11px] font-mono leading-tight ${
                              opt.recommended ? 'text-emerald-300' : 'text-gray-400'
                            }`}
                          >
                            {opt.text.meta}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentStep.renderBody && (
                <div className={currentStep.hideOptions ? '' : 'pt-2 border-t border-white/10'}>
                  {currentStep.renderBody()}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h4 className="text-sm sm:text-base font-sans font-semibold text-white">
                {ui.summaryTitle}
              </h4>

              <dl className="divide-y divide-white/10 border-y border-white/10">
                {summaryRows.map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm"
                  >
                    <dt className="font-mono text-gray-400">{row.label}</dt>
                    <dd className="font-sans font-semibold text-white sm:text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>

              {summaryCustomBody && <div className="pt-1">{summaryCustomBody}</div>}
            </div>
          )}

          {/* Navigation footer */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              {safeIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="min-h-[44px] flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-mono text-gray-200 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{ui.backBtn}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-mono text-gray-400 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-quantum-primary/60"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{ui.resetWizardBtn}</span>
              </button>
            </div>

            {!isSummaryStep ? (
              <button
                id={`${id}-next-btn`}
                type="button"
                disabled={!canProceed}
                onClick={() => setActiveIndex((i) => Math.min(totalSteps - 1, i + 1))}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-quantum-primary hover:bg-cyan-300 disabled:opacity-40 text-black text-xs font-mono font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{ui.nextBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              !hideApplyButton && (
                <button
                  id={`${id}-apply-btn`}
                  type="button"
                  disabled={applyButtonDisabled}
                  onClick={onApply}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-black text-xs font-mono font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Check className="w-4 h-4" />
                  <span>{applyButtonLabel}</span>
                </button>
              )
            )}
          </div>
        </div>
      )}
    </section>
  );
}

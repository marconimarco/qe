import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Smartphone, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../lib/pwa/PWAInstallContext';
import { getPwaUi } from '../../lib/pwa/pwaTranslations';
import { useTranslation } from '../../lib/TranslationContext';

interface PWAInstallButtonProps {
  variant: 'header' | 'pqc-primary';
  canInstall?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant, canInstall = true }) => {
  const { isInstalled, isIOS, triggerInstall } = usePWAInstall();
  const { language } = useTranslation();
  const ui = getPwaUi(language);
  const [guideMode, setGuideMode] = useState<'ios' | 'desktop' | null>(null);

  // Automatically suppress button if running in standalone / installed mode or disabled by admin
  if (isInstalled || !canInstall) {
    return null;
  }

  const handleClick = async () => {
    const outcome = await triggerInstall();
    if (outcome === 'ios-guide') {
      setGuideMode('ios');
    } else if (outcome === 'manual-guide') {
      setGuideMode(isIOS ? 'ios' : 'desktop');
    }
  };

  const buttonNode =
    variant === 'header' ? (
      <button
        id="pwa-header-install-btn"
        type="button"
        onClick={handleClick}
        className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-[10px] sm:text-xs font-mono font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.18)] min-h-[32px] sm:min-h-[36px] whitespace-nowrap shrink-0"
        title={ui.installAppFull}
      >
        <Download className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
        <span className="hidden md:inline">{ui.installAppFull}</span>
        <span className="hidden min-[360px]:inline md:hidden">{ui.installAppCompact}</span>
      </button>
    ) : (
      <button
        id="pwa-pqc-install-btn"
        type="button"
        onClick={handleClick}
        className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-[0.99] text-slate-950 font-sans font-bold text-xs sm:text-sm tracking-wide transition-all cursor-pointer shadow-[0_8px_28px_rgba(16,185,129,0.28)] whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{ui.installAppFull}</span>
      </button>
    );

  const modalNode =
    guideMode && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setGuideMode(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-emerald-400/35 bg-[#0b1220] p-6 text-white shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    {guideMode === 'ios' ? (
                      <Share className="w-5 h-5" />
                    ) : (
                      <Smartphone className="w-5 h-5" />
                    )}
                  </div>
                  <h3 className="text-base font-display font-bold text-white leading-snug">
                    {guideMode === 'ios' ? ui.iosGuideTitle : ui.desktopGuideTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideMode(null)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label={ui.closeModal}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {guideMode === 'ios' ? (
                <div className="space-y-3 text-sm text-gray-200 leading-relaxed">
                  <p className="text-emerald-300/90 text-xs font-medium">{ui.iosGuideSubtitle}</p>
                  <div className="space-y-2 rounded-xl border border-white/10 bg-black/40 p-4 text-xs sm:text-sm">
                    <p>{ui.iosGuideStep1}</p>
                    <p>{ui.iosGuideStep2}</p>
                    <p>{ui.iosGuideStep3}</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-black/40 p-4 text-xs sm:text-sm text-gray-200 leading-relaxed">
                  {ui.desktopGuideDesc}
                </div>
              )}

              <button
                type="button"
                onClick={() => setGuideMode(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {ui.closeModal}
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {buttonNode}
      {modalNode}
    </>
  );
};

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, HelpCircle } from 'lucide-react';
import OptimizeDenoise from './OptimizeDenoise';
import QuantumLocker from './pqc/QuantumLocker';
import QuantumKeyGen from './pqc/QuantumKeyGen';
import QuantumChat from './pqc/QuantumChat';
import CbomScanner from './pqc/CbomScanner';
import { Sector, SectorId } from '../types';
import { useTranslation } from '../lib/TranslationContext';
import { QuantumAnimatedBackdrop } from './QuantumParticleCanvas';

interface Props {
  sector: Sector;
  onBack: (forceHome?: boolean) => void;
  onSectorChange?: (id: SectorId) => void;
  onOpenHelp?: () => void;
}

export default function QuantumDashboard({ sector, onBack, onSectorChange, onOpenHelp }: Props) {
  const { t } = useTranslation();
  const isViewportLocked = sector.id === 'mitigation' || sector.id === 'pqc_chat';
  const isPqcSector = ['pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'].includes(sector.id);
  const backdropVariant = sector.id === 'mitigation' ? 'orange' : isPqcSector ? 'green' : null;

  return (
    <div
      className={
        isViewportLocked
          ? 'relative flex flex-col flex-1 lg:min-h-0 w-full max-w-screen-2xl mx-auto px-3 sm:px-6 pt-2 sm:pt-3 pb-24 lg:pb-16 lg:overflow-hidden'
          : 'relative min-h-[100dvh] p-3 sm:p-6 max-w-screen-2xl mx-auto pb-28 sm:pb-32'
      }
    >
      {backdropVariant && <QuantumAnimatedBackdrop variant={backdropVariant} />}
      <nav
        className={
          isViewportLocked
            ? 'relative z-10 shrink-0 flex items-center justify-between mb-2 gap-2 flex-wrap'
            : 'relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-4 sm:mb-8 gap-3 sm:gap-0'
        }
      >
        <div className="flex items-center gap-2.5 sm:gap-4 flex-wrap">
          <button
            onClick={() => onBack(true)}
            className="flex items-center gap-2 text-gray-400 hover:text-quantum-primary transition-colors py-1.5 min-h-[40px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-mono text-[11px] sm:text-sm tracking-widest uppercase">{t('dash_back_home')}</span>
          </button>
          {['pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'].includes(sector.id) && (
            <button
              onClick={() => onBack(false)}
              className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors py-1.5 px-3 min-h-[40px] bg-emerald-500/10 rounded-lg border border-emerald-500/20 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="font-mono text-[10px] sm:text-xs tracking-widest uppercase font-bold">{t('dash_back_pqc')}</span>
            </button>
          )}
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 bg-black/20 sm:bg-transparent px-2.5 py-1 sm:p-0 rounded-lg border border-white/5 sm:border-none">
          <button
            id="dashboard-help-btn"
            onClick={() => (onOpenHelp ? onOpenHelp() : onSectorChange ? onSectorChange('realq') : null)}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors py-1.5 min-h-[40px] group cursor-pointer"
            title={t('dash_help_tooltip')}
          >
            <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
            <span className="font-mono text-[10px] sm:text-xs tracking-widest uppercase hidden md:inline">{t('dash_help_label')}</span>
          </button>
        </div>
      </nav>

      <div
        className={
          isViewportLocked
            ? 'relative z-10 flex-1 lg:min-h-0 flex flex-col lg:overflow-hidden'
            : 'relative z-10 grid grid-cols-1 xl:grid-cols-4 gap-4 sm:gap-6 items-start'
        }
      >
        <div className={isViewportLocked ? 'flex-1 lg:min-h-0 flex flex-col lg:overflow-hidden' : 'xl:col-span-4'}>
          <AnimatePresence mode="wait">
            {sector.id === 'mitigation' ? (
              <motion.div
                key="mitigation"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 lg:min-h-0 flex flex-col lg:overflow-hidden"
              >
                <OptimizeDenoise />
              </motion.div>
            ) : sector.id === 'pqc_locker' ? (
              <motion.div
                key="pqc_locker"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <QuantumLocker onBack={onBack} />
              </motion.div>
            ) : sector.id === 'pqc_keygen' ? (
              <motion.div
                key="pqc_keygen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <QuantumKeyGen onBack={onBack} />
              </motion.div>
            ) : sector.id === 'pqc_chat' ? (
              <motion.div
                key="pqc_chat"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 lg:min-h-0 flex flex-col lg:overflow-hidden"
              >
                <QuantumChat onBack={onBack} />
              </motion.div>
            ) : sector.id === 'pqc_cbom' ? (
              <motion.div
                key="pqc_cbom"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <CbomScanner onBack={onBack} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

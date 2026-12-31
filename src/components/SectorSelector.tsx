import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Landmark, 
  ShieldCheck, 
  Truck, 
  Zap, 
  Rss, 
  Factory, 
  Cpu, 
  Languages, 
  Wand2, 
  Terminal, 
  TableProperties, 
  Code2,
  Lock,
  Key,
  MessageSquare,
  HelpCircle,
  LucideIcon,
  ArrowLeft,
  Globe,
  FileSearch,
  Send,
  Radar
} from 'lucide-react';
import { SECTORS, SectorId, Sector } from '../types';
import { useTranslation } from '../lib/TranslationContext';
import { CurrentUserSession, isIconAllowedForUser } from '../services/authService';
import { PWAInstallButton } from './pwa/PWAInstallButton';
import { getPwaUi } from '../lib/pwa/pwaTranslations';
import { isLocalAppAllowedForUser } from '../lib/appLicense';
import { QuantumAnimatedBackdrop } from './QuantumParticleCanvas';

const ICON_MAP: Record<string, LucideIcon> = {
  Landmark,
  ShieldCheck,
  Truck,
  Zap,
  Rss,
  Factory,
  Cpu,
  Languages,
  Wand2,
  Terminal,
  TableProperties,
  Code2,
  Lock,
  Key,
  MessageSquare,
  HelpCircle,
  Globe,
  FileSearch,
  Send,
  Radar,
};

interface Props {
  currentUser?: CurrentUserSession | null;
  onSelect: (id: SectorId) => void;
  initialSubMenu?: SectorId | null;
  onSubMenuToggle?: (isSub: boolean) => void;
  onOpenIbm?: () => void;
  onOpenHelp?: () => void;
  onOpenTest?: () => void;
  onAccessDenied?: (iconId: string, iconName?: string) => void;
}

export default function SectorSelector({ 
  currentUser,
  onSelect, 
  initialSubMenu = null, 
  onSubMenuToggle, 
  onOpenIbm, 
  onOpenHelp, 
  onOpenTest, 
  onAccessDenied
}: Props) {
  const { t, language } = useTranslation();
  const [activeSubMenu, setActiveSubMenu] = useState<SectorId | null>(initialSubMenu);

  const [sectorRotationIndex, setSectorRotationIndex] = useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setSectorRotationIndex(prev => prev + 1);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  const cyclingSectors = [
    { name: "Banking", iconId: "Landmark", id: "finance" },
    { name: "Insurance", iconId: "ShieldCheck", id: "insurance" },
    { name: "Logistics", iconId: "Truck", id: "logistics" },
    { name: "Telecommunications", iconId: "Rss", id: "telecom" },
    { name: "Manufacturing", iconId: "Factory", id: "manufacturing" },
    { name: "Energy", iconId: "Zap", id: "energy" },
  ];

  const currentCycling = cyclingSectors[sectorRotationIndex % cyclingSectors.length];

  React.useEffect(() => {
    setActiveSubMenu(initialSubMenu);
  }, [initialSubMenu]);

  // Grouping logic
  const pqcGroupIds: SectorId[] = ['pqc_locker', 'pqc_keygen', 'pqc_chat', 'pqc_cbom'];
  const excludedSectors = ['energy', 'manufacturing', 'telecom', 'logistics', 'insurance', 'finance', 'quantumbi', 'various', 'large', 'quantum_code'];
  const mainSectors = SECTORS.filter(s => 
    !pqcGroupIds.includes(s.id) && 
    !excludedSectors.includes(s.id)
  );
  
  const getSubSectors = () => {
    if (activeSubMenu === 'pqc_group') return SECTORS.filter(s => pqcGroupIds.includes(s.id));
    return [];
  };

  const subSectors = getSubSectors();

  const handleSelect = (id: SectorId) => {
    // STRICT PERMISSION CHECK: If user does not have permission, NEVER open anything
    if (!isIconAllowedForUser(currentUser, id)) {
      onAccessDenied?.(id, t(`s_${id}_name`));
      return;
    }
    if (id === 'pqc_group') {
      setActiveSubMenu(id);
      onSubMenuToggle?.(true);
    } else if (id === 'realq') {
      if (onOpenHelp) {
        onOpenHelp();
      } else {
        onSelect(id);
      }
    } else {
      onSelect(id);
    }
  };

  const handleBackToMain = () => {
    setActiveSubMenu(null);
    onSubMenuToggle?.(false);
  };

  const isSubActive = activeSubMenu !== null;
  const displayedSectors = isSubActive 
    ? subSectors 
    : [
        ...mainSectors,
        {
          id: 'send_to_ibm' as SectorId,
          name: t('s_send_to_ibm_name'),
          icon: 'Terminal',
          description: t('s_send_to_ibm_desc'),
          focus: 'Quantum Hardware Integration',
          variablesLabel: 'Jobs/Qasm',
          stressEvent: 'Network Latency',
          isSpecial: true,
        },
        {
          id: 'send_to_dama' as SectorId,
          name: t('s_send_to_dama_name'),
          icon: 'Send',
          description: t('s_send_to_dama_desc'),
          focus: 'Cineca DAMA',
          variablesLabel: 'Dama',
          stressEvent: 'Network Latency',
          isSpecial: true,
        },
        {
          id: 'cyber_hub' as SectorId,
          name: t('s_cyber_hub_name'),
          icon: 'Radar',
          description: t('s_cyber_hub_desc'),
          focus: 'Cyber Resilience & PQC Hub',
          variablesLabel: 'Moduli',
          stressEvent: 'HNDL / Cyber Crisis',
          isSpecial: true,
        }
      ];

  const pwaUi = getPwaUi(language);

  return (
    <div
      className={`flex flex-col items-center w-full px-3 sm:px-6 relative select-none ${
        isSubActive
          ? 'justify-start py-6 sm:py-8 overflow-y-auto'
          : 'justify-start sm:justify-center h-full flex-1 py-2 overflow-y-auto sm:overflow-hidden'
      }`}
    >
      {/* Background radial glow / animated PQC backdrop */}
      {activeSubMenu === 'pqc_group' ? (
        <QuantumAnimatedBackdrop variant="green" />
      ) : (
        <div className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_center,rgba(0,242,255,0.05)_0%,transparent_70%)] pointer-events-none" />
      )}

      {isSubActive && (
        <div className="w-full max-w-6xl flex items-center justify-between gap-3 z-20 mb-4 sm:mb-6">
          <button
            onClick={handleBackToMain}
            className={`flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2 min-h-[44px] sm:min-h-0 bg-black/60 border border-white/15 rounded-full text-gray-300 transition-all group backdrop-blur-xl shadow-lg cursor-pointer whitespace-nowrap shrink-0 ${
              activeSubMenu === 'pqc_group'
                ? 'hover:text-emerald-400 hover:border-emerald-500/50'
                : 'hover:text-quantum-primary hover:border-quantum-primary/50'
            }`}
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="font-mono text-[11px] sm:text-xs tracking-widest uppercase font-bold">{t('dash_back_home')}</span>
          </button>

          {/* PWA install button in PQC submenu hidden per user request; PWA config stays intact */}
        </div>
      )}

      {isSubActive && (
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-1 sm:mb-2 md:mb-3 relative z-10 w-full px-2 shrink-0"
        >
          <motion.div
            key="sub-title"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col items-center"
          >
            <h1 className="text-xl sm:text-3xl md:text-4xl font-display font-bold text-white mb-1 uppercase tracking-tighter">
              {t(`s_${activeSubMenu}_name`)}
            </h1>
            <p className={`text-[8.5px] sm:text-xs font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] ${
              activeSubMenu === 'pqc_group' ? 'text-emerald-400' : 'text-quantum-primary'
            }`}>
              {activeSubMenu === 'pqc_group' ? t('pqc_cryptography') : t('advanced_dev_tools')}
            </p>
          </motion.div>
        </motion.div>
      )}

      {/* Mobile-first touch launcher grid (<640px) — replaces cramped rotating orbit on phones */}
      {!isSubActive ? (
        <>
          <div className="sm:hidden w-full max-w-lg mx-auto z-10 py-3 pb-24 flex flex-col gap-3">
            {(() => {
              const isAgentAiAllowed = isIconAllowedForUser(currentUser, 'agent_ai');
              return (
                <button
                  type="button"
                  onClick={() => {
                    if (!isAgentAiAllowed) {
                      onAccessDenied?.('agent_ai', t('s_agent_ai_name'));
                      return;
                    }
                    onOpenTest?.();
                  }}
                  className={`w-full rounded-2xl border-2 p-4 flex items-center gap-3.5 text-left transition-all active:scale-[0.98] cursor-pointer relative overflow-hidden ${
                    isAgentAiAllowed
                      ? 'bg-gradient-to-r from-cyan-950/70 via-black/90 to-slate-950/90 border-quantum-primary/70 shadow-[0_0_24px_rgba(0,242,255,0.18)]'
                      : 'bg-red-950/25 border-red-500/55'
                  }`}
                >
                  {!isAgentAiAllowed && (
                    <span className="absolute top-2.5 right-2.5 p-1 bg-red-600/90 border border-red-300 rounded-full">
                      <Lock className="w-3 h-3 text-white" />
                    </span>
                  )}
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                      isAgentAiAllowed
                        ? 'bg-quantum-primary/15 border-quantum-primary/50'
                        : 'bg-red-950/40 border-red-500/50'
                    }`}
                  >
                    <Cpu className={`w-6 h-6 ${isAgentAiAllowed ? 'text-quantum-primary' : 'text-red-400'}`} />
                  </div>
                  <div className="min-w-0 flex-1 pr-6">
                    <span className="text-sm font-display font-black uppercase tracking-wider text-white block leading-tight">
                      {t('s_agent_ai_name')}
                    </span>
                    <span
                      className={`text-[11px] font-mono uppercase tracking-wider block mt-0.5 ${
                        isAgentAiAllowed ? 'text-quantum-primary/85' : 'text-red-300/80'
                      }`}
                    >
                      {isAgentAiAllowed ? t('launch_gateway') : t('s_limited_access')}
                    </span>
                  </div>
                </button>
              );
            })()}

            <div className="grid grid-cols-2 gap-2.5 w-full">
              {displayedSectors.map((sector) => {
                const Icon = ICON_MAP[sector.icon] || Cpu;
                const isAllowed = isIconAllowedForUser(currentUser, sector.id);
                const cardStyle = !isAllowed
                  ? 'border-red-500/45 bg-red-950/20'
                  : sector.id === 'send_to_ibm'
                  ? 'border-cyan-500/45 bg-cyan-950/20'
                  : sector.id === 'send_to_dama'
                  ? 'border-purple-500/45 bg-purple-950/20'
                  : sector.id === 'pqc_group'
                  ? 'border-emerald-500/45 bg-emerald-950/20'
                  : sector.id === 'cyber_hub'
                  ? 'border-blue-500/45 bg-blue-950/20'
                  : sector.id === 'realq'
                  ? 'border-red-500/40 bg-red-950/15'
                  : sector.id === 'mitigation'
                  ? 'border-amber-500/40 bg-amber-950/15'
                  : 'border-white/15 bg-black/60';
                const iconBg = !isAllowed
                  ? 'bg-red-950/50 border-red-500/50 text-red-400'
                  : sector.id === 'send_to_ibm'
                  ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-300'
                  : sector.id === 'send_to_dama'
                  ? 'bg-purple-500/15 border-purple-400/50 text-purple-300'
                  : sector.id === 'pqc_group'
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                  : sector.id === 'cyber_hub'
                  ? 'bg-blue-500/15 border-blue-400/50 text-blue-300'
                  : sector.id === 'realq'
                  ? 'bg-red-500/15 border-red-500/50 text-red-400'
                  : sector.id === 'mitigation'
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-400'
                  : 'bg-white/5 border-white/15 text-quantum-primary';

                return (
                  <button
                    key={sector.id}
                    type="button"
                    onClick={() => handleSelect(sector.id)}
                    className={`relative rounded-2xl border p-3.5 min-h-[104px] flex flex-col justify-between items-start text-left transition-all active:scale-[0.97] backdrop-blur-md cursor-pointer ${cardStyle} ${
                      isAllowed ? '' : 'opacity-75'
                    }`}
                  >
                    {!isAllowed && (
                      <span
                        className="absolute top-2.5 right-2.5 p-1 bg-red-600/90 border border-red-300 rounded-full"
                        title={t('s_access_denied')}
                      >
                        <Lock className="w-2.5 h-2.5 text-white" />
                      </span>
                    )}
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wide text-white leading-snug mt-2.5 line-clamp-2">
                      {t(`s_${sector.id}_name`)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-center w-full max-w-7xl px-4 z-10 my-1 overflow-visible shrink-0">
            <div className="relative w-[62vmin] h-[62vmin] max-w-[460px] max-h-[460px] flex items-center justify-center shrink-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key="circular-layout"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center overflow-visible"
                >
                {/* Solar System Orbiting Frame */}
                <motion.div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 45, ease: "linear" }}
                >
                  {displayedSectors.map((sector, index) => {
                    const Icon = ICON_MAP[sector.icon] || Cpu;
                    const total = displayedSectors.length;
                    const angle = (index / total) * 360;
                    const radius = 39.5;
                    const isAllowed = isIconAllowedForUser(currentUser, sector.id);
                    
                    return (
                      <div
                        key={sector.id}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                      >
                        <motion.button
                          onClick={() => handleSelect(sector.id)}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ 
                            opacity: isAllowed ? 1 : 0.65, 
                            scale: 1,
                            left: `${50 + Math.cos((angle * Math.PI) / 180) * radius}%`,
                            top: `${50 + Math.sin((angle * Math.PI) / 180) * radius}%`,
                            translateX: '-50%',
                            translateY: '-50%'
                          }}
                          transition={{ delay: index * 0.1, duration: 0.8, type: "spring" }}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                          className="absolute flex flex-col items-center group z-20 pointer-events-auto"
                        >
                          {/* Opposite rotation wrapper to keep content perfectly upright */}
                          <motion.div
                            className="flex flex-col items-center select-none text-center relative max-w-[120px]"
                            animate={{ rotate: -360 }}
                            transition={{ repeat: Infinity, duration: 45, ease: "linear" }}
                          >
                            {!isAllowed && (
                              <div 
                                className="absolute -top-1 -right-1 p-1 bg-red-600 border border-red-300 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.9)] z-30 animate-pulse"
                                title={t('s_access_denied')}
                              >
                                <Lock className="w-2.5 h-2.5 text-white" />
                              </div>
                            )}
                            <div className={`w-[11vmin] h-[11vmin] max-w-[55px] max-h-[55px] md:w-20 md:h-20 rounded-full border flex items-center justify-center mb-1.5 transition-all relative overflow-hidden ${
                              !isAllowed
                                ? 'bg-red-950/40 border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.35)] opacity-80 group-hover:border-red-400 group-hover:shadow-[0_0_25px_rgba(239,68,68,0.6)]'
                              : sector.id === 'send_to_ibm'
                                ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.5)] group-hover:shadow-[0_0_35px_rgba(6,182,212,0.7)] group-hover:border-cyan-400'
                              : sector.id === 'send_to_dama'
                                ? 'bg-purple-500/20 border-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.45)] group-hover:shadow-[0_0_35px_rgba(168,85,247,0.7)] group-hover:border-purple-300'
                              : sector.id === 'pqc_group'
                                ? 'bg-emerald-500/20 border-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.5)] group-hover:shadow-[0_0_35px_rgba(52,211,153,0.7)] group-hover:border-emerald-400'
                              : sector.id === 'cyber_hub'
                                ? 'bg-blue-500/20 border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.55)] group-hover:shadow-[0_0_35px_rgba(59,130,246,0.75)] group-hover:border-blue-300'
                              : sector.id === 'realq'
                                ? 'bg-red-500/20 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse'
                              : sector.id === 'mitigation'
                                ? 'bg-amber-500/20 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                                : 'bg-black/80 border-white/10 group-hover:border-quantum-primary group-hover:shadow-[0_0_20px_rgba(0,242,255,0.15)]'
                            }`}>
                              <div className={`absolute inset-0 transition-colors ${
                                !isAllowed ? 'bg-red-500/10' : sector.id === 'send_to_ibm' ? 'bg-cyan-500/10' : sector.id === 'send_to_dama' ? 'bg-purple-500/10' : sector.id === 'pqc_group' ? 'bg-emerald-500/10' : sector.id === 'cyber_hub' ? 'bg-blue-500/10' : sector.id === 'realq' ? 'bg-red-500/10' : sector.id === 'mitigation' ? 'bg-amber-500/10' : 'bg-quantum-primary/0 group-hover:bg-quantum-primary/10'
                              }`} />
                              <Icon className={`w-[5vmin] h-[5vmin] max-w-[24px] max-h-[24px] md:w-8 md:h-8 transition-transform group-hover:scale-110 ${
                                !isAllowed ? 'text-red-400' : sector.id === 'send_to_ibm' ? 'text-cyan-400 animate-pulse' : sector.id === 'send_to_dama' ? 'text-purple-300' : sector.id === 'pqc_group' ? 'text-emerald-400' : sector.id === 'cyber_hub' ? 'text-blue-400' : sector.id === 'realq' ? 'text-red-500' : sector.id === 'mitigation' ? 'text-amber-500' : 'text-quantum-primary'
                              }`} />
                            </div>
                            <span className={`text-[8.5px] md:text-xs font-mono font-bold uppercase tracking-widest bg-black/80 px-1.5 py-0.5 rounded border border-white/10 backdrop-blur-sm transition-colors block whitespace-nowrap ${
                                !isAllowed ? 'text-red-300 border-red-500/40 bg-red-950/40' : sector.id === 'send_to_ibm' ? 'text-cyan-400 border-cyan-500/30' : sector.id === 'send_to_dama' ? 'text-purple-300 border-purple-500/30' : sector.id === 'pqc_group' ? 'text-emerald-400 border-emerald-500/30' : sector.id === 'cyber_hub' ? 'text-blue-300 border-blue-400/40' : sector.id === 'realq' ? 'text-red-500 border-red-500/30' : sector.id === 'mitigation' ? 'text-amber-500 border-amber-500/30' : 'text-white group-hover:text-quantum-primary'
                            }`}>
                              {t(`s_${sector.id}_name`)}
                            </span>
                          </motion.div>
                        </motion.button>
                      </div>
                    );
                  })}
                </motion.div>

                {/* Central Fixed Sun (Primary Portal - TEST Simulation) */}
                {(() => {
                  const isAgentAiAllowed = isIconAllowedForUser(currentUser, 'agent_ai');
                  return (
                    <div className="absolute w-36 h-36 rounded-full flex items-center justify-center z-30 pointer-events-auto">
                      <motion.div
                        whileHover={{ scale: 1.1, boxShadow: isAgentAiAllowed ? "0 0 55px rgba(0,242,255,0.5)" : "0 0 40px rgba(239,68,68,0.5)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          if (!isAgentAiAllowed) {
                            onAccessDenied?.('agent_ai', t('s_agent_ai_name'));
                            return;
                          }
                          onOpenTest?.();
                        }}
                        className={`w-full h-full bg-black/95 border-2 ${isAgentAiAllowed ? 'border-quantum-primary hover:border-quantum-primary shadow-[0_0_35px_rgba(0,242,255,0.25)]' : 'border-red-500/60 shadow-[0_0_30px_rgba(239,68,68,0.3)]'} rounded-full flex flex-col items-center justify-center cursor-pointer relative overflow-hidden backdrop-blur-xl group/hub`}
                        title={isAgentAiAllowed ? t('s_agent_ai_name') : t('s_agent_ai_reserved')}
                      >
                        {!isAgentAiAllowed && (
                          <div 
                            className="absolute top-2 right-2 p-1.5 bg-red-600/90 border border-red-400 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.9)] z-40 animate-pulse"
                            title={t('s_restricted_badge')}
                          >
                            <Lock className="w-3 h-3 text-white" />
                          </div>
                        )}
                        <div className={`absolute inset-0 bg-gradient-to-b ${isAgentAiAllowed ? 'from-quantum-primary/10' : 'from-red-500/10'} to-transparent pointer-events-none animate-pulse`} />
                        
                        <div className="flex flex-col items-center justify-center select-none p-3 text-center h-full w-full">
                          <div className="flex flex-col items-center justify-center">
                            <Cpu className={`w-10 h-10 ${isAgentAiAllowed ? 'text-quantum-primary filter drop-shadow-[0_0_12px_rgba(0,242,255,0.6)]' : 'text-red-400 filter drop-shadow-[0_0_12px_rgba(239,68,68,0.6)]'} group-hover/hub:scale-110 transition-transform duration-300 animate-pulse`} />
                            <span className={`text-[11px] md:text-xs font-display font-black uppercase tracking-widest ${isAgentAiAllowed ? 'text-white group-hover/hub:text-quantum-primary' : 'text-red-200 group-hover/hub:text-red-300'} mt-1.5 transition-colors max-w-[125px]`}>
                              {t('s_agent_ai_name')}
                            </span>
                            <span className={`text-[7px] font-mono ${isAgentAiAllowed ? 'text-quantum-primary/60' : 'text-red-400/70'} uppercase tracking-widest mt-0.5 scale-90`}>
                              {isAgentAiAllowed ? t('launch_gateway') : t('s_limited_access')}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })()}

                {/* Orbits and trails */}
                <div className="absolute inset-0 border border-white/5 rounded-full pointer-events-none scale-[0.55] opacity-20" />
                <div className="absolute inset-0 border border-white/5 rounded-full pointer-events-none scale-[0.84] opacity-30" />
                <div className="absolute inset-0 border border-white/5 rounded-full pointer-events-none scale-[1.0] opacity-10" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        </>
      ) : (
        <motion.div
          key="pqc-sub-hub"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-6xl mx-auto z-10 pb-24 flex flex-col gap-6"
        >
          {/* Three-point Zero-Knowledge Security Guarantee Banner (PQC Cryptography Hub) */}
          {activeSubMenu === 'pqc_group' && (
            <section
              id="pqc-zero-knowledge-banner"
              aria-label={pwaUi.bannerHeading}
              className="w-full rounded-2xl border border-emerald-400/25 bg-black/55 backdrop-blur-xl p-5 sm:p-6 shadow-xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <h2 className="text-sm sm:text-base font-display font-bold text-white tracking-wide">
                    {pwaUi.bannerHeading}
                  </h2>
                </div>
                <span className="text-xs font-mono text-emerald-300/90">
                  FIPS 203 ML-KEM-768 · AES-256-GCM · PBKDF2-SHA512
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-sans font-bold text-emerald-300">
                    • {pwaUi.point1Title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-gray-200 leading-relaxed">
                    {pwaUi.point1Body}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-sans font-bold text-cyan-300">
                    • {pwaUi.point2Title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-gray-200 leading-relaxed">
                    {pwaUi.point2Body}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-sans font-bold text-emerald-300">
                    • {pwaUi.point3Title}
                  </h3>
                  <p className="text-xs sm:text-sm font-sans text-gray-200 leading-relaxed">
                    {pwaUi.point3Body}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Sub-menu Service Cards (PQC Crypto-Locker, PQC Key Generator, PQC Chat, CBOM Scanner) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full">
            {displayedSectors.map((sector, index) => {
              const Icon = ICON_MAP[sector.icon] || Cpu;
              const isPqcSub = activeSubMenu === 'pqc_group';
              const isSubAllowed = isIconAllowedForUser(currentUser, sector.id);
              return (
                <motion.button
                  key={sector.id}
                  onClick={() => handleSelect(sector.id)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: isSubAllowed ? 1 : 0.65, y: 0 }}
                  transition={{ delay: index * 0.08, duration: 0.25 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full h-full group relative text-left cursor-pointer"
                >
                  <div
                    className={`relative h-full p-4 sm:p-6 bg-black/60 border rounded-2xl flex items-start gap-3.5 sm:gap-4 transition-all backdrop-blur-xl overflow-hidden ${
                      !isSubAllowed
                        ? 'border-red-500/40 bg-red-950/15 group-hover:border-red-400'
                        : isPqcSub
                        ? 'border-white/15 group-hover:border-emerald-400 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.2)]'
                        : 'border-white/15 group-hover:border-quantum-primary group-hover:shadow-[0_0_30px_rgba(0,242,255,0.18)]'
                    }`}
                  >
                    {!isSubAllowed && (
                      <div
                        className="absolute top-3 right-3 p-1 bg-red-600/90 border border-red-400 rounded-full z-30"
                        title={t('s_restricted_badge')}
                      >
                        <Lock className="w-3 h-3 text-white" />
                      </div>
                    )}
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-xl bg-black/50 border flex items-center justify-center transition-all ${
                        !isSubAllowed
                          ? 'border-red-500/40 bg-red-950/30'
                          : isPqcSub
                          ? 'border-emerald-500/30 group-hover:border-emerald-400 group-hover:bg-emerald-500/10'
                          : 'border-white/15 group-hover:border-quantum-primary group-hover:bg-quantum-primary/10'
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 sm:w-7 sm:h-7 transition-transform group-hover:scale-110 ${
                          !isSubAllowed ? 'text-red-400' : isPqcSub ? 'text-emerald-400' : 'text-quantum-primary'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`text-sm sm:text-base font-display font-bold text-white uppercase tracking-wider mb-1.5 transition-colors ${
                          !isSubAllowed ? 'group-hover:text-red-300' : isPqcSub ? 'group-hover:text-emerald-300' : 'group-hover:text-quantum-primary'
                        }`}
                      >
                        {t(`s_${sector.id}_name`)}
                      </h3>
                      <p className="text-xs font-sans text-gray-300 leading-relaxed">
                        {t(`s_${sector.id}_desc`)}
                      </p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

import React from 'react';
import { Clock, LogOut } from 'lucide-react';
import { LanguageCode } from '../types';
import { trShowcase } from '../lib/publicShowcaseI18n';
import QuantumParticleCanvas from './QuantumParticleCanvas';

interface DailyTimerExpiredScreenProps {
  username: string;
  limitMinutes: number;
  language: LanguageCode;
  onLogout: () => void;
}

export default function DailyTimerExpiredScreen({
  username,
  limitMinutes,
  language,
  onLogout,
}: DailyTimerExpiredScreenProps) {
  return (
    <div className="min-h-[100dvh] bg-quantum-bg text-white flex items-center justify-center p-4 relative overflow-hidden">
      <QuantumParticleCanvas />
      <div className="relative z-10 w-full max-w-md bg-gradient-to-b from-[#0f172a]/95 to-[#070b13]/95 border border-amber-400/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-300 mx-auto">
          <Clock className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <div className="inline-block px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
            {trShowcase(language, 'dailyExpiredBadge')}
          </div>
          <h1 className="text-lg sm:text-xl font-display font-black text-white">
            {trShowcase(language, 'dailyExpiredTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            {trShowcase(language, 'dailyExpiredDesc')}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 text-xs font-mono text-gray-300 space-y-1">
          <div>
            Account: <span className="text-white font-bold">@{username}</span>
          </div>
          <div>
            {trShowcase(language, 'dailyLimitMinutesPrefix')}:{' '}
            <span className="text-amber-300 font-bold">
              {limitMinutes} {trShowcase(language, 'minutesShort')}
            </span>
          </div>
        </div>

        <button
          id="daily-timer-logout-btn"
          type="button"
          onClick={onLogout}
          className="w-full py-3 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/40 text-red-200 font-display font-bold uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{trShowcase(language, 'dailyExpiredLogout')}</span>
        </button>
      </div>
    </div>
  );
}

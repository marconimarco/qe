import React from 'react';
import {
  Briefcase,
  Building2,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Landmark,
  Lock,
  PieChart,
  Rocket,
  ShieldCheck,
  Store,
  Terminal,
  User,
  Users,
} from 'lucide-react';
import {
  CYBER_USER_PROFILES,
  type CyberProfileChoice,
  type CyberUserProfileId,
  type CyberUserProfileMeta,
  getProfileMeta,
} from '../../data/cyberHubProfiles';
import type { CyberHubModule, CyberInternalTarget } from '../../data/cyberHubModules';
import type { LanguageCode } from '../../types';
import { pick10 } from '../../lib/cyberHubSubpageI18n';
import {
  getCyberHubUi,
  getLocalizedStatus,
  getLocalizedUrgency,
  localizeCyberModule,
} from '../../lib/cyberHubTranslations';
import { PROFILE_LABELS_I18N, PROFILE_UI_I18N } from './profileStrings';

export function ProfileIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: CyberUserProfileMeta['icon'];
  className?: string;
}) {
  switch (icon) {
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Building2':
      return <Building2 className={className} />;
    case 'Store':
      return <Store className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Rocket':
      return <Rocket className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'User':
      return <User className={className} />;
    case 'Terminal':
      return <Terminal className={className} />;
    case 'PieChart':
      return <PieChart className={className} />;
  }
}

interface PickerProps {
  language: LanguageCode;
  currentChoice: CyberProfileChoice;
  onSelectProfile: (profileId: CyberUserProfileId) => void;
  onSkip: () => void;
}

export function CyberProfilePicker({
  language,
  currentChoice,
  onSelectProfile,
  onSkip,
}: PickerProps) {
  const p10 = (key: keyof typeof PROFILE_UI_I18N) => pick10(PROFILE_UI_I18N[key], language);

  return (
    <section
      id="cyber-hub-profile-picker"
      aria-label={p10('questionTitle')}
      className="bg-[#0B111A] border border-slate-700/90 rounded-xl p-3 sm:p-4 space-y-2.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#F59E0B]">
              <Users className="w-3 h-3" />
              <span>{p10('layerBadge')}</span>
            </span>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
            <h2 className="text-base sm:text-lg font-display font-bold text-white leading-tight">
              {p10('questionTitle')}
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-4xl leading-snug line-clamp-2 sm:line-clamp-1">
            {p10('questionSubtitle')}
          </p>
        </div>

        <button
          id="cyber-hub-skip-profile-btn"
          type="button"
          onClick={onSkip}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E1621] hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-[11px] font-mono font-semibold text-slate-200 cursor-pointer transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <span>{p10('skipBtn')}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {CYBER_USER_PROFILES.map((profile) => {
          const isSelected = currentChoice === profile.id;
          const texts = PROFILE_LABELS_I18N[profile.id];
          return (
            <button
              key={profile.id}
              id={`cyber-profile-option-${profile.id}`}
              type="button"
              onClick={() => onSelectProfile(profile.id)}
              className={`group text-left rounded-lg p-2.5 sm:p-3 border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? 'bg-[#131E2E] border-[#F59E0B] ring-1 ring-[#F59E0B]/60'
                  : 'bg-[#0E1621] hover:bg-[#131E2E] border-slate-700/80 hover:border-[#06B6D4]/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-md bg-[#0B111A] border border-slate-700/90 flex items-center justify-center text-[#06B6D4] group-hover:border-[#06B6D4]/60 transition-colors shrink-0">
                  <ProfileIcon icon={profile.icon} className="w-3.5 h-3.5" />
                </div>
                <h3 className="text-xs sm:text-[13px] font-display font-bold text-white leading-tight group-hover:text-[#06B6D4] transition-colors line-clamp-2">
                  {pick10(texts.label, language)}
                </h3>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                {pick10(texts.desc, language)}
              </p>
            </button>
          );
        })}
      </div>

      <p className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 leading-none">
        <Lock className="w-3 h-3 shrink-0" />
        <span>{p10('browserOnlyNote')}</span>
      </p>
    </section>
  );
}

interface BarProps {
  language: LanguageCode;
  profileId: CyberUserProfileId | null;
  onChangeProfile: () => void;
}

export function CyberProfileBar({ language, profileId, onChangeProfile }: BarProps) {
  const p10 = (key: keyof typeof PROFILE_UI_I18N) => pick10(PROFILE_UI_I18N[key], language);
  const meta = getProfileMeta(profileId);
  const texts = profileId ? PROFILE_LABELS_I18N[profileId] : null;

  return (
    <div
      id="cyber-hub-active-profile-bar"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0E1621] border border-slate-700/80 px-4 py-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-[#0B111A] border border-slate-700 flex items-center justify-center text-[#F59E0B] shrink-0">
          {meta ? <ProfileIcon icon={meta.icon} className="w-4 h-4" /> : <Users className="w-4 h-4" />}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            {p10('activeProfileLabel')}
          </p>
          <p className="text-xs sm:text-sm font-mono font-bold text-white truncate">
            {texts ? pick10(texts.label, language) : p10('noProfileLabel')}
          </p>
        </div>
      </div>

      <button
        id="cyber-hub-change-profile-btn"
        type="button"
        onClick={onChangeProfile}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B111A] hover:bg-slate-800 border border-slate-700 hover:border-[#F59E0B]/70 text-xs font-mono font-semibold text-slate-200 hover:text-[#FBBF24] transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Users className="w-3.5 h-3.5" />
        <span>{p10('changeProfileBtn')}</span>
      </button>
    </div>
  );
}

interface Top5Props {
  language: LanguageCode;
  profileId: CyberUserProfileId;
  modules: CyberHubModule[];
  onOpenTool: (target: CyberInternalTarget) => void;
  onOpenModule: (mod: CyberHubModule) => void;
}

export function CyberTop5Actions({
  language,
  profileId,
  modules,
  onOpenTool,
  onOpenModule,
}: Top5Props) {
  const ui = getCyberHubUi(language);
  const p10 = (key: keyof typeof PROFILE_UI_I18N) => pick10(PROFILE_UI_I18N[key], language);
  const profileLabel = pick10(PROFILE_LABELS_I18N[profileId].label, language);

  if (modules.length === 0) return null;

  return (
    <section
      id="cyber-hub-top5-actions"
      aria-label={p10('top5Title')}
      className="bg-[#0B111A] border border-[#F59E0B]/45 rounded-2xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#F59E0B]">
            {profileLabel} · TOP 5
          </span>
          <h2 className="text-lg sm:text-xl font-display font-bold text-white">
            {p10('top5Title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
            {p10('top5Subtitle')}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {modules.map((rawMod, idx) => {
          const mod = localizeCyberModule(rawMod, language);
          const isActive = mod.status === 'ATTIVO';
          const canLaunchTool = isActive && Boolean(mod.targetSectorId);
          return (
            <article
              key={mod.id}
              data-testid={`cyber-top5-card-${idx + 1}`}
              className="rounded-xl bg-[#0E1621] border border-slate-700/80 hover:border-[#06B6D4]/70 p-4 sm:p-5 space-y-3.5 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#F59E0B]/20 border border-[#F59E0B]/60 text-[#FBBF24] font-bold tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="text-slate-400 font-bold tabular-nums">{mod.code}</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span
                      className={`font-bold ${
                        mod.urgency === 'Urgente Adesso'
                          ? 'text-[#F59E0B]'
                          : mod.urgency === 'Prossimi 2–4 Anni'
                          ? 'text-yellow-300'
                          : 'text-[#06B6D4]'
                      }`}
                    >
                      {getLocalizedUrgency(mod.urgency, ui)}
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className={`font-bold ${isActive ? 'text-[#00E676]' : 'text-slate-400'}`}>
                      {getLocalizedStatus(mod.status, ui)}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#10B981]/15 border border-[#10B981]/50 text-[#00E676] font-bold">
                      {p10('recommendedBadge')}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-display font-bold uppercase tracking-tight text-white">
                    {mod.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {canLaunchTool && mod.targetSectorId && (
                    <button
                      type="button"
                      onClick={() => onOpenTool(mod.targetSectorId!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{p10('openToolBtn')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenModule(rawMod)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B111A] hover:bg-[#06B6D4] border border-[#06B6D4]/60 text-[#06B6D4] hover:text-[#06090E] text-xs font-mono font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{p10('openCardBtn')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80 text-xs leading-relaxed">
                <div className="space-y-0.5">
                  <p className="font-mono uppercase tracking-wider text-[10px] text-[#10B981] font-bold">
                    {ui.actionPlanLabels.whatToDo}
                  </p>
                  <p className="text-slate-200">{mod.actionPlan.whatToDo}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-mono uppercase tracking-wider text-[10px] text-[#F59E0B] font-bold">
                    {ui.actionPlanLabels.deadline}
                  </p>
                  <p className="text-slate-200">{mod.actionPlan.deadline}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-mono uppercase tracking-wider text-[10px] text-[#06B6D4] font-bold">
                    {ui.actionPlanLabels.owner}
                  </p>
                  <p className="text-slate-200">{mod.actionPlan.owner}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="font-mono uppercase tracking-wider text-[10px] text-[#8B5CF6] font-bold">
                    {ui.actionPlanLabels.evidence}
                  </p>
                  <p className="text-slate-200">{mod.actionPlan.evidence}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

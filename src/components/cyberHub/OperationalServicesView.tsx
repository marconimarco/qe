import React, { useMemo, useState } from 'react';
import { Eye, Shield, ShieldAlert, TrendingUp } from 'lucide-react';
import type { CyberInternalTarget } from '../../data/cyberHubModules';
import type { CyberUserProfileId } from '../../data/cyberHubProfiles';
import type { StoredCbomScanSummary } from '../../lib/cyberHubTranslations';
import { useTranslation } from '../../lib/TranslationContext';
import { pick10 } from '../../lib/cyberHubSubpageI18n';
import { HUB_ENV_I18N } from '../../lib/cyberHubServicesI18n';
import { PROFILE_UI_I18N } from './profileStrings';
import {
  OPS_SERVICES_CATALOG,
  type CyberHubOpsState,
  type OpsPackageId,
  type OpsServiceMeta,
  sortServicesByProfile,
} from '../../lib/cyberHubServicesStore';
import ControllareServices from './services/ControllareServices';
import PrevedereServices from './services/PrevedereServices';
import PrevenireServices from './services/PrevenireServices';
import TutelarsiServices from './services/TutelarsiServices';

interface Props {
  profileId: CyberUserProfileId | null;
  opsState: CyberHubOpsState;
  onUpdateState: (updater: (prev: CyberHubOpsState) => CyberHubOpsState) => void;
  cbomSummary: StoredCbomScanSummary | null;
  onOpenTool: (target: CyberInternalTarget) => void;
  onOpenModuleById: (id: number) => void;
}

export default function OperationalServicesView({
  profileId,
  opsState,
  onUpdateState,
  cbomSummary,
  onOpenTool,
  onOpenModuleById,
}: Props) {
  const { language } = useTranslation();
  const [activePkg, setActivePkg] = useState<OpsPackageId>('controllare');

  const packages: Array<{
    id: OpsPackageId;
    label: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      id: 'controllare',
      label: pick10(HUB_ENV_I18N.pkgControllare, language),
      icon: <Eye className="w-4 h-4" />,
      accent: 'border-[#06B6D4] bg-[#06B6D4]/15 text-[#67E8F9]',
    },
    {
      id: 'prevedere',
      label: pick10(HUB_ENV_I18N.pkgPrevedere, language),
      icon: <TrendingUp className="w-4 h-4" />,
      accent: 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]',
    },
    {
      id: 'prevenire',
      label: pick10(HUB_ENV_I18N.pkgPrevenire, language),
      icon: <ShieldAlert className="w-4 h-4" />,
      accent: 'border-[#10B981] bg-[#10B981]/15 text-[#6EE7B7]',
    },
    {
      id: 'tutelarsi',
      label: pick10(HUB_ENV_I18N.pkgTutelarsi, language),
      icon: <Shield className="w-4 h-4" />,
      accent: 'border-[#A78BFA] bg-[#A78BFA]/15 text-[#DDD6FE]',
    },
  ];

  const visibleServices = useMemo(() => {
    const inPkg = OPS_SERVICES_CATALOG.filter((s) => s.pkg === activePkg);
    return sortServicesByProfile(inPkg, profileId);
  }, [activePkg, profileId]);

  const getRelevanceLabel = (serviceId: OpsServiceMeta['id']) => {
    if (!profileId) return null;
    const meta = OPS_SERVICES_CATALOG.find((s) => s.id === serviceId);
    if (!meta) return null;
    const rel = meta.relevance[profileId];
    if (rel === 'alta') {
      return {
        text: pick10(PROFILE_UI_I18N.relevanceHigh, language),
        cls: 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300',
      };
    }
    if (rel === 'media') {
      return {
        text: pick10(PROFILE_UI_I18N.relevanceMedium, language),
        cls: 'bg-amber-500/15 border-amber-500/50 text-amber-300',
      };
    }
    return {
      text: pick10(PROFILE_UI_I18N.relevanceLow, language),
      cls: 'bg-slate-800 border-slate-600 text-slate-300',
    };
  };

  return (
    <section
      id="cyber-hub-operational-services"
      className="bg-[#0B111A] border border-slate-700/90 rounded-2xl p-4 sm:p-6 space-y-5"
    >
      {/* 4 Package Navigation */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {packages.map((pkg) => {
          const isActive = activePkg === pkg.id;
          const count = OPS_SERVICES_CATALOG.filter((s) => s.pkg === pkg.id).length;
          return (
            <button
              key={pkg.id}
              id={`ops-pkg-tab-${pkg.id}`}
              type="button"
              onClick={() => setActivePkg(pkg.id)}
              className={`flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                isActive
                  ? pkg.accent
                  : 'bg-[#0E1621] border-slate-700/80 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-bold">
                {pkg.icon}
                <span>{pkg.label}</span>
              </span>
              <span className="text-[11px] font-mono opacity-80 tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      {activePkg === 'controllare' && (
        <ControllareServices
          services={visibleServices}
          opsState={opsState}
          onUpdateState={onUpdateState}
          cbomSummary={cbomSummary}
          onOpenTool={onOpenTool}
          onOpenModuleById={onOpenModuleById}
          relevanceLabel={getRelevanceLabel}
        />
      )}
      {activePkg === 'prevedere' && (
        <PrevedereServices
          services={visibleServices}
          opsState={opsState}
          onUpdateState={onUpdateState}
          profileId={profileId}
          onOpenModuleById={onOpenModuleById}
          relevanceLabel={getRelevanceLabel}
        />
      )}
      {activePkg === 'prevenire' && (
        <PrevenireServices
          services={visibleServices}
          opsState={opsState}
          onUpdateState={onUpdateState}
          onOpenModuleById={onOpenModuleById}
          relevanceLabel={getRelevanceLabel}
        />
      )}
      {activePkg === 'tutelarsi' && (
        <TutelarsiServices
          services={visibleServices}
          opsState={opsState}
          onUpdateState={onUpdateState}
          onOpenTool={onOpenTool}
          onOpenModuleById={onOpenModuleById}
          relevanceLabel={getRelevanceLabel}
        />
      )}
    </section>
  );
}

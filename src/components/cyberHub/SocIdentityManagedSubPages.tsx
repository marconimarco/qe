import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { getIntlLocale, useSubpageLang } from '../../lib/cyberHubSubpageI18n';
import { SOC } from './subpageStringsSoc';
import { SOC_EXTRA } from './subpageStringsSocExtra';

/* ============================================================================
 * 19. DIFESA DA FRODI AI & DEEPFAKE
 * ========================================================================== */
export function AiDeepfakeDefenseSubPage() {
  const { t10 } = useSubpageLang();
  const [voiceThreshold, setVoiceThreshold] = useState(82);
  const [videoLivenessThreshold, setVideoLivenessThreshold] = useState(88);
  const [syntheticIdThreshold, setSyntheticIdThreshold] = useState(78);
  const [simStep, setSimStep] = useState(0);
  const [alerts, setAlerts] = useState<
    Array<{
      id: number;
      channelKey: string;
      vectorKey: string;
      confidence: number;
      thresholdUsed: number;
      blocked: boolean;
    }>
  >([
    {
      id: 1,
      channelKey: 'df_ch_vip',
      vectorKey: 'df_vec_init1',
      confidence: 94,
      thresholdUsed: 82,
      blocked: true,
    },
    {
      id: 2,
      channelKey: 'df_ch_kyc',
      vectorKey: 'df_vec_init2',
      confidence: 91,
      thresholdUsed: 88,
      blocked: true,
    },
  ]);

  const handleSimulateFraud = () => {
    const scenarios = [
      { channelKey: 'df_ch_s1', vectorKey: 'df_vec_s1', confidence: 96, kind: 'voice' as const },
      { channelKey: 'df_ch_s2', vectorKey: 'df_vec_s2', confidence: 81, kind: 'synthetic' as const },
      { channelKey: 'df_ch_s3', vectorKey: 'df_vec_s3', confidence: 79, kind: 'voice' as const },
      { channelKey: 'df_ch_s4', vectorKey: 'df_vec_s4', confidence: 89, kind: 'video' as const },
    ];
    const pick = scenarios[simStep % scenarios.length];
    const thresholdUsed =
      pick.kind === 'voice'
        ? voiceThreshold
        : pick.kind === 'video'
        ? videoLivenessThreshold
        : syntheticIdThreshold;
    const blocked = pick.confidence >= thresholdUsed;

    setSimStep((n) => n + 1);
    setAlerts((prev) => [
      {
        id: Date.now() + simStep,
        channelKey: pick.channelKey,
        vectorKey: pick.vectorKey,
        confidence: pick.confidence,
        thresholdUsed,
        blocked,
      },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4]">
          {t10(SOC.df_title)}
        </h2>

        {[
          { label: t10(SOC.df_s1), val: voiceThreshold, set: setVoiceThreshold },
          { label: t10(SOC.df_s2), val: videoLivenessThreshold, set: setVideoLivenessThreshold },
          { label: t10(SOC.df_s3), val: syntheticIdThreshold, set: setSyntheticIdThreshold },
        ].map((s) => (
          <div key={s.label} className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-300">{s.label}</span>
              <span className="text-[#F59E0B] font-bold tabular-nums">{s.val}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={99}
              value={s.val}
              onChange={(e) => s.set(Number(e.target.value))}
              className="w-full accent-[#06B6D4] cursor-pointer"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={handleSimulateFraud}
          className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          {t10(SOC.df_simBtn)}
        </button>
      </div>

      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase text-[#00E676]">
          {t10(SOC.df_telTitle)} ({alerts.length})
        </h3>
        <div className="space-y-2.5">
          {alerts.map((a) => (
            <div
              key={a.id}
              className="p-3 rounded-lg bg-[#06090E] border border-slate-800 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-semibold text-white">{t10(SOC_EXTRA[a.vectorKey])}</p>
                <p className="text-[11px] font-mono text-slate-400">
                  {t10(SOC_EXTRA[a.channelKey])} · {t10(SOC.df_thLbl)} {a.thresholdUsed}%
                </p>
              </div>
              <span
                className={`font-mono font-bold shrink-0 ${
                  a.blocked ? 'text-[#00E676]' : 'text-[#F59E0B]'
                }`}
              >
                {a.blocked ? t10(SOC.df_blk) : t10(SOC.df_esc)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 21. SICUREZZA API & OPEN BANKING
 * ========================================================================== */
export function ApiOpenBankingSubPage() {
  const { t10 } = useSubpageLang();
  const [checks, setChecks] = useState<Record<string, boolean>>({
    mtls: true,
    fapi: true,
    token_binding: false,
    rate_limit: true,
    tpp_monitor: false,
  });

  const controls = [
    { id: 'mtls', label: t10(SOC.api_c1) },
    { id: 'fapi', label: t10(SOC.api_c2) },
    { id: 'token_binding', label: t10(SOC.api_c3) },
    { id: 'rate_limit', label: t10(SOC.api_c4) },
    { id: 'tpp_monitor', label: t10(SOC.api_c5) },
  ];

  const pct = Math.round(
    (controls.filter((c) => checks[c.id]).length / controls.length) * 100
  );

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-mono font-bold uppercase text-white">
          {t10(SOC.api_title)}
        </h2>
        <span className="text-lg font-mono font-bold text-[#06B6D4] tabular-nums">{pct}%</span>
      </div>
      <div className="w-full h-2 bg-[#06090E] rounded-full overflow-hidden">
        <div className="h-full bg-[#06B6D4] transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="space-y-2.5">
        {controls.map((c) => (
          <label
            key={c.id}
            className="flex items-start gap-2.5 p-3 rounded-lg bg-[#06090E] border border-slate-800 cursor-pointer text-xs text-slate-200"
          >
            <input
              type="checkbox"
              checked={Boolean(checks[c.id])}
              onChange={() => setChecks((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
              className="mt-0.5 accent-[#06B6D4]"
            />
            <span>{c.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 22. SICUREZZA MOBILE AVANZATA
 * ========================================================================== */
export function MobileSecuritySubPage() {
  const { t10 } = useSubpageLang();
  const [features, setFeatures] = useState<Record<string, boolean>>({
    anti_tamper: true,
    root_jb: true,
    overlay: true,
    storage: false,
  });

  const rows = [
    { id: 'anti_tamper', name: t10(SOC.mob_r1), ios: t10(SOC_EXTRA.mob_ios1), android: t10(SOC_EXTRA.mob_and1) },
    { id: 'root_jb', name: t10(SOC.mob_r2), ios: 'Sandbox & Dyld Check', android: 'Play Integrity + Magisk Detect' },
    { id: 'overlay', name: t10(SOC.mob_r3), ios: 'Screen Capture Masking', android: 'Window Overlay Shield' },
    { id: 'storage', name: t10(SOC.mob_r4), ios: 'Secure Enclave AES-256', android: 'StrongBox Keymaster' },
  ];

  const activeCount = Object.values(features).filter(Boolean).length;

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#06B6D4]" />
          <h2 className="text-sm font-mono font-bold uppercase text-white">
            {t10(SOC.mob_title)}
          </h2>
        </div>
        <span className="text-xs font-mono font-bold text-[#00E676] tabular-nums">
          {activeCount}/{rows.length} {t10(SOC.mob_active)}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0B111A] text-slate-400 font-mono uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">{t10(SOC.mob_th1)}</th>
              <th className="py-3 px-4">iOS</th>
              <th className="py-3 px-4">Android</th>
              <th className="py-3 px-4">{t10(SOC.mob_th4)}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((r) => {
              const on = Boolean(features[r.id]);
              return (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-semibold text-white">{r.name}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{r.ios}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{r.android}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => setFeatures((p) => ({ ...p, [r.id]: !p[r.id] }))}
                      className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold cursor-pointer ${
                        on
                          ? 'bg-[#10B981]/20 text-[#00E676] border border-[#10B981]/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {on ? t10(SOC.mob_on) : t10(SOC.mob_off)}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
 * 24. IDENTITÀ FORTE & ANTI-PHISHING (Passkey / FIDO2 ROI)
 * ========================================================================== */
export function PasskeyRoiSubPage() {
  const { language, t10 } = useSubpageLang();
  const intlLocale = getIntlLocale(language);
  const [customers, setCustomers] = useState(250000);
  const [smsShare, setSmsShare] = useState(65);

  const metrics = useMemo(() => {
    const annualOtpPerUser = 18;
    const smsCostEur = 0.045;
    const migratedUsers = Math.round((customers * smsShare) / 100);
    const annualSavingsEur = Math.round(migratedUsers * annualOtpPerUser * smsCostEur);
    const phishingDropPct = Math.min(96, Math.round(70 + smsShare * 0.28));
    return { migratedUsers, annualSavingsEur, phishingDropPct };
  }, [customers, smsShare]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4]">
          {t10(SOC.pk_title)}
        </h2>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">{t10(SOC.pk_cust)}</span>
            <span className="text-white font-bold tabular-nums">
              {customers.toLocaleString(intlLocale)}
            </span>
          </div>
          <input
            type="range"
            min={10000}
            max={2000000}
            step={10000}
            value={customers}
            onChange={(e) => setCustomers(Number(e.target.value))}
            className="w-full accent-[#06B6D4] cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">{t10(SOC.pk_sms)}</span>
            <span className="text-[#F59E0B] font-bold tabular-nums">{smsShare}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={smsShare}
            onChange={(e) => setSmsShare(Number(e.target.value))}
            className="w-full accent-[#F59E0B] cursor-pointer"
          />
        </div>
      </div>

      <div className="lg:col-span-6 bg-[#0E1621] border border-[#10B981]/40 rounded-xl p-5 space-y-4">
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">{t10(SOC.pk_sav)}</span>
          <p className="text-3xl font-mono font-bold text-[#00E676] tabular-nums mt-1">
            € {metrics.annualSavingsEur.toLocaleString(intlLocale)} {t10(SOC.pk_yr)}
          </p>
        </div>
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">{t10(SOC.pk_drop)}</span>
          <p className="text-2xl font-mono font-bold text-[#06B6D4] tabular-nums mt-1">
            -{metrics.phishingDropPct}%
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 25. IDENTITÀ DIGITALE (EUDI WALLET)
 * ========================================================================== */
export function EudiWalletSandboxSubPage() {
  const { language, t10 } = useSubpageLang();
  const intlLocale = getIntlLocale(language);
  const [credentialType, setCredentialType] = useState<'pid' | 'iban' | 'kyc'>('pid');
  const [logEntries, setLogEntries] = useState<Array<{ key: 'init' | 'ok' | 'req'; ts?: string; cred?: 'pid' | 'iban' | 'kyc' }>>([
    { key: 'init' },
  ]);

  const credLabel = (c: 'pid' | 'iban' | 'kyc') =>
    c === 'pid' ? t10(SOC_EXTRA.eu_cred_pid) : c === 'iban' ? t10(SOC_EXTRA.eu_cred_iban) : t10(SOC_EXTRA.eu_cred_kyc);

  const handleSimulateOnboarding = () => {
    const ts = new Date().toLocaleTimeString(intlLocale);
    setLogEntries((prev) => [
      { key: 'ok', ts, cred: credentialType },
      { key: 'req', ts, cred: credentialType },
      ...prev.slice(0, 6),
    ]);
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['pid', 'iban', 'kyc'] as const).map((cred) => (
            <button
              key={cred}
              type="button"
              onClick={() => setCredentialType(cred)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer flex items-center gap-1.5 ${
                credentialType === cred
                  ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                  : 'bg-[#06090E] border-slate-700 text-slate-300'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>{credLabel(cred)}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSimulateOnboarding}
          className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          {t10(SOC.eu_sim)}
        </button>
      </div>

      <div className="bg-[#06090E] border border-slate-800 rounded-xl p-4 space-y-1.5 font-mono text-xs">
        {logEntries.map((entry, i) => {
          const line =
            entry.key === 'init'
              ? t10(SOC_EXTRA.eu_log_init)
              : entry.key === 'ok'
              ? `[${entry.ts}] ${t10(SOC_EXTRA.eu_log_ok).replace('{cred}', credLabel(entry.cred ?? 'pid'))}`
              : `[${entry.ts}] ${t10(SOC_EXTRA.eu_log_req).replace('{cred}', credLabel(entry.cred ?? 'pid'))}`;
          return (
            <div key={i} className={i === 0 ? 'text-[#00E676]' : 'text-slate-400'}>
              {line}
            </div>
          );
        })}
      </div>

      {/* Aggiornamento Stato Rollout UE (Dicembre 2026) */}
      <div className="rounded-xl bg-[#06090E] border border-[#F59E0B]/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {t10(SOC.eu_stT)}
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            {t10(SOC.eu_dl)}
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          {t10(SOC.eu_body)}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">{t10(SOC.eu_itdk)}</span>
            <span className="text-slate-300">{t10(SOC.eu_itdkD)}</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">{t10(SOC.eu_de)}</span>
            <span className="text-slate-300">{t10(SOC.eu_deD)}</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">{t10(SOC.eu_senl)}</span>
            <span className="text-slate-300">{t10(SOC.eu_senlD)}</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#00E676] block">{t10(SOC.eu_acc)}</span>
            <span className="text-slate-300">{t10(SOC.eu_accD)}</span>
          </div>
        </div>
        <p className="text-[11px] font-mono text-slate-300">
          {t10(SOC.eu_tip)}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 26. EURO DIGITALE & NUOVI PAGAMENTI
 * ========================================================================== */
export function DigitalEuroSubPage() {
  const { t10 } = useSubpageLang();
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'privacy',
    'offline',
    'wallet',
    'antifraud',
  ]);

  const blocks = [
    { id: 'privacy', title: t10(SOC.de_b1t), desc: t10(SOC.de_b1d) },
    { id: 'offline', title: t10(SOC.de_b2t), desc: t10(SOC.de_b2d) },
    { id: 'wallet', title: t10(SOC.de_b3t), desc: t10(SOC.de_b3d) },
    { id: 'antifraud', title: t10(SOC.de_b4t), desc: t10(SOC.de_b4d) },
  ];

  const toggle = (id: string) =>
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-[#0E1621] border border-slate-800 rounded-xl px-5 py-3 text-xs font-mono">
        <span className="text-slate-300">{t10(SOC.de_bar)}</span>
        <span className="text-[#06B6D4] font-bold tabular-nums">
          {selectedModules.length}/{blocks.length} {t10(SOC.de_inc)}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {blocks.map((b) => {
          const active = selectedModules.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => toggle(b.id)}
              className={`text-left p-5 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                active
                  ? 'bg-[#0E1621] border-[#06B6D4]'
                  : 'bg-[#0B111A] border-slate-800 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-mono font-bold text-white">{b.title}</span>
                <span className={`text-[11px] font-mono font-bold ${active ? 'text-[#00E676]' : 'text-slate-500'}`}>
                  {active ? t10(SOC.de_on) : t10(SOC.de_off)}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{b.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 28. MANAGED PQC SERVICE
 * ========================================================================== */
export function ManagedPqcServiceSubPage() {
  const { language, t10 } = useSubpageLang();
  const [bankSize, setBankSize] = useState<'bcc' | 'mid' | 'grp'>('mid');
  const [appsCount, setAppsCount] = useState(45);
  const [outsourcedPki, setOutsourcedPki] = useState(true);

  const sla = useMemo(() => {
    const tier =
      bankSize === 'grp'
        ? { response: t10(SOC_EXTRA.mp_rsp_grp), fte: t10(SOC_EXTRA.mp_fte_grp) }
        : bankSize === 'mid'
        ? { response: t10(SOC_EXTRA.mp_rsp_mid), fte: t10(SOC_EXTRA.mp_fte_mid) }
        : { response: t10(SOC_EXTRA.mp_rsp_bcc), fte: t10(SOC_EXTRA.mp_fte_bcc) };

    return {
      ...tier,
      scope: `${appsCount} ${t10(SOC_EXTRA.mp_apps_word)} · PKI ${
        outsourcedPki ? t10(SOC_EXTRA.mp_pki_out) : t10(SOC_EXTRA.mp_pki_hyb)
      }`,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankSize, appsCount, outsourcedPki, language]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4]">
          {t10(SOC.mp_title)}
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {([
            { id: 'bcc', label: t10(SOC_EXTRA.mp_sz_bcc) },
            { id: 'mid', label: t10(SOC_EXTRA.mp_sz_mid) },
            { id: 'grp', label: t10(SOC_EXTRA.mp_sz_grp) },
          ] as const).map((sz) => (
            <button
              key={sz.id}
              type="button"
              onClick={() => setBankSize(sz.id)}
              className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                bankSize === sz.id
                  ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                  : 'bg-[#06090E] border-slate-700 text-slate-300'
              }`}
            >
              {sz.label}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">{t10(SOC.mp_apps)}</span>
            <span className="text-white font-bold tabular-nums">{appsCount}</span>
          </div>
          <input
            type="range"
            min={5}
            max={250}
            value={appsCount}
            onChange={(e) => setAppsCount(Number(e.target.value))}
            className="w-full accent-[#06B6D4] cursor-pointer"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={outsourcedPki}
            onChange={(e) => setOutsourcedPki(e.target.checked)}
            className="accent-[#10B981]"
          />
          <span>{t10(SOC.mp_pki)}</span>
        </label>
      </div>

      <div className="lg:col-span-6 bg-[#0E1621] border border-[#10B981]/40 rounded-xl p-5 space-y-3 text-xs font-mono">
        <h3 className="text-sm font-bold uppercase text-[#00E676]">{t10(SOC.mp_sla)}</h3>
        <p className="text-slate-300">{t10(SOC.mp_rsp)} <strong className="text-white">{sla.response}</strong></p>
        <p className="text-slate-300">{t10(SOC.mp_team)} <strong className="text-[#06B6D4]">{sla.fte}</strong></p>
        <p className="text-slate-300">{t10(SOC.mp_scope)} <strong className="text-[#F59E0B]">{sla.scope}</strong></p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 29. RED TEAM QUANTISTICO & AI
 * ========================================================================== */
export function RedTeamQuantumAiSubPage() {
  const { t10 } = useSubpageLang();
  const [scenarios, setScenarios] = useState<string[]>(['prompt_injection', 'hndl_exfil']);
  const [planGenerated, setPlanGenerated] = useState(false);

  const items = [
    { id: 'prompt_injection', label: t10(SOC.rt_i1) },
    { id: 'deepfake_exec', label: t10(SOC.rt_i2) },
    { id: 'hndl_exfil', label: t10(SOC.rt_i3) },
    { id: 'nisq_vuln', label: t10(SOC.rt_i4) },
  ];

  const toggle = (id: string) => {
    setPlanGenerated(false);
    setScenarios((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <h2 className="text-sm font-mono font-bold uppercase text-[#F59E0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4" /> {t10(SOC.rt_title)}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {items.map((item) => (
          <label
            key={item.id}
            className="flex items-center gap-2.5 p-3 rounded-lg bg-[#06090E] border border-slate-800 cursor-pointer text-xs text-slate-200"
          >
            <input
              type="checkbox"
              checked={scenarios.includes(item.id)}
              onChange={() => toggle(item.id)}
              className="accent-[#F59E0B]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      <button
        type="button"
        disabled={scenarios.length === 0}
        onClick={() => setPlanGenerated(true)}
        className="px-4 py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-400 disabled:opacity-40 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
      >
        {t10(SOC.rt_btn)} ({scenarios.length} {t10(SOC.rt_sc)})
      </button>
      {planGenerated && (
        <div className="p-4 rounded-lg bg-[#06090E] border border-[#10B981]/50 text-xs font-mono text-[#00E676] space-y-1">
          <p className="font-bold">{t10(SOC.rt_ok)}</p>
          <p className="text-slate-300">
            {t10(SOC.rt_inc)} {scenarios.map((s) => items.find((i) => i.id === s)?.label).join(' · ')}
          </p>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 30. ACADEMY & RECRUITING SPECIALISTICO
 * ========================================================================== */
export function AcademyRecruitingSubPage() {
  const { t10 } = useSubpageLang();
  const [selectedProfile, setSelectedProfile] = useState<'pqc_eng' | 'qpu_analyst' | 'dora_auditor'>('qpu_analyst');

  const profiles = {
    pqc_eng: {
      title: t10(SOC_EXTRA.ac_p1_t),
      courses: [t10(SOC_EXTRA.ac_p1_c1), t10(SOC_EXTRA.ac_p1_c2)],
      skills: [t10(SOC_EXTRA.ac_p1_s1), t10(SOC_EXTRA.ac_p1_s2), t10(SOC_EXTRA.ac_p1_s3)],
    },
    qpu_analyst: {
      title: t10(SOC_EXTRA.ac_p2_t),
      courses: [t10(SOC_EXTRA.ac_p2_c1), t10(SOC_EXTRA.ac_p2_c2)],
      skills: [t10(SOC_EXTRA.ac_p2_s1), t10(SOC_EXTRA.ac_p2_s2), t10(SOC_EXTRA.ac_p2_s3)],
    },
    dora_auditor: {
      title: t10(SOC_EXTRA.ac_p3_t),
      courses: [t10(SOC_EXTRA.ac_p3_c1), t10(SOC_EXTRA.ac_p3_c2)],
      skills: [t10(SOC_EXTRA.ac_p3_s1), t10(SOC_EXTRA.ac_p3_s2), t10(SOC_EXTRA.ac_p3_s3)],
    },
  }[selectedProfile];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { id: 'pqc_eng', label: t10(SOC_EXTRA.ac_p1_lbl) },
          { id: 'qpu_analyst', label: t10(SOC_EXTRA.ac_p2_lbl) },
          { id: 'dora_auditor', label: t10(SOC_EXTRA.ac_p3_lbl) },
        ].map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedProfile(p.id as typeof selectedProfile)}
            className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
              selectedProfile === p.id
                ? 'bg-[#0E1621] border-[#8B5CF6] text-white'
                : 'bg-[#0B111A] border-slate-800 text-slate-400 hover:border-slate-600'
            }`}
          >
            <GraduationCap className="w-4 h-4 text-[#8B5CF6] mb-1.5" />
            <span className="text-xs font-mono font-bold block">{p.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
          <h3 className="text-xs font-mono font-bold uppercase text-[#06B6D4]">
            {t10(SOC.ac_modT)} — {profiles.title}
          </h3>
          {profiles.courses.map((c) => (
            <div key={c} className="p-2.5 rounded-lg bg-[#06090E] border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00E676] shrink-0" />
              <span>{c}</span>
            </div>
          ))}
        </div>

        <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
          <h3 className="text-xs font-mono font-bold uppercase text-[#8B5CF6]">
            {t10(SOC.ac_skT)}
          </h3>
          {profiles.skills.map((s) => (
            <div key={s} className="p-2.5 rounded-lg bg-[#06090E] border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

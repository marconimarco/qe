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

/* ============================================================================
 * 19. DIFESA DA FRODI AI & DEEPFAKE
 * ========================================================================== */
export function AiDeepfakeDefenseSubPage() {
  const [voiceThreshold, setVoiceThreshold] = useState(82);
  const [videoLivenessThreshold, setVideoLivenessThreshold] = useState(88);
  const [syntheticIdThreshold, setSyntheticIdThreshold] = useState(78);
  const [simStep, setSimStep] = useState(0);
  const [alerts, setAlerts] = useState<
    Array<{
      id: number;
      channel: string;
      vector: string;
      confidence: number;
      thresholdUsed: number;
      action: 'BLOCCATO' | 'ESCALATION MANUALE';
    }>
  >([
    {
      id: 1,
      channel: 'Call Center VIP',
      vector: 'Clonazione Vocale AI (94% confidenza)',
      confidence: 94,
      thresholdUsed: 82,
      action: 'BLOCCATO',
    },
    {
      id: 2,
      channel: 'Video Onboarding KYC',
      vector: 'Injection Deepfake Webcam (91% confidenza)',
      confidence: 91,
      thresholdUsed: 88,
      action: 'BLOCCATO',
    },
  ]);

  const handleSimulateFraud = () => {
    const scenarios = [
      { channel: 'Filiale Remota', vector: 'Voice Cloning CEO Fraud (96% confidenza)', confidence: 96, kind: 'voice' as const },
      { channel: 'App Onboarding', vector: 'Identità Sintetica Documento + Volto (81% confidenza)', confidence: 81, kind: 'synthetic' as const },
      { channel: 'Supporto Carte', vector: 'Deepfake Audio Real-Time (79% confidenza)', confidence: 79, kind: 'voice' as const },
      { channel: 'Video KYC', vector: 'Maschera Liveness 3D Sintetica (89% confidenza)', confidence: 89, kind: 'video' as const },
    ];
    const pick = scenarios[simStep % scenarios.length];
    const thresholdUsed =
      pick.kind === 'voice'
        ? voiceThreshold
        : pick.kind === 'video'
        ? videoLivenessThreshold
        : syntheticIdThreshold;
    const action: 'BLOCCATO' | 'ESCALATION MANUALE' =
      pick.confidence >= thresholdUsed ? 'BLOCCATO' : 'ESCALATION MANUALE';

    setSimStep((n) => n + 1);
    setAlerts((prev) => [
      {
        id: Date.now() + simStep,
        channel: pick.channel,
        vector: pick.vector,
        confidence: pick.confidence,
        thresholdUsed,
        action,
      },
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4]">
          Soglie Rilevamento Antifrode AI
        </h2>

        {[
          { label: 'Deepfake Vocali (Call Center)', val: voiceThreshold, set: setVoiceThreshold },
          { label: 'Liveness Video (Onboarding KYC)', val: videoLivenessThreshold, set: setVideoLivenessThreshold },
          { label: 'Identità Sintetiche (Multi-Canale)', val: syntheticIdThreshold, set: setSyntheticIdThreshold },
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
          Simula Tentativo Deepfake
        </button>
      </div>

      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase text-[#00E676]">
          Telemetria Alert Antifrode ({alerts.length})
        </h3>
        <div className="space-y-2.5">
          {alerts.map((a) => (
            <div
              key={a.id}
              className="p-3 rounded-lg bg-[#06090E] border border-slate-800 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-semibold text-white">{a.vector}</p>
                <p className="text-[11px] font-mono text-slate-400">
                  {a.channel} · Soglia attiva: {a.thresholdUsed}%
                </p>
              </div>
              <span
                className={`font-mono font-bold shrink-0 ${
                  a.action === 'BLOCCATO' ? 'text-[#00E676]' : 'text-[#F59E0B]'
                }`}
              >
                {a.action}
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
  const [checks, setChecks] = useState<Record<string, boolean>>({
    mtls: true,
    fapi: true,
    token_binding: false,
    rate_limit: true,
    tpp_monitor: false,
  });

  const controls = [
    { id: 'mtls', label: 'Mutual TLS (mTLS) con certificati eIDAS QWAC per tutte le terze parti' },
    { id: 'fapi', label: 'Profilo OAuth 2.1 / FAPI 2.0 Security Profile su endpoint PSD3/FIDA' },
    { id: 'token_binding', label: 'Sender-Constrained Access Token (DPoP / mTLS Token Binding)' },
    { id: 'rate_limit', label: 'Rate Limiting dinamico e protezione anti-scraping su AISP/PISP' },
    { id: 'tpp_monitor', label: 'Monitoraggio continuo consensi FIDA e revoca anomalie TPP' },
  ];

  const pct = Math.round(
    (controls.filter((c) => checks[c.id]).length / controls.length) * 100
  );

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-mono font-bold uppercase text-white">
          Checklist Conformità API PSD2 / PSD3 / FIDA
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
  const [features, setFeatures] = useState<Record<string, boolean>>({
    anti_tamper: true,
    root_jb: true,
    overlay: true,
    storage: false,
  });

  const rows = [
    { id: 'anti_tamper', name: 'Anti-Tampering & Code Obfuscation', ios: 'Attivo (Mach-O Guard)', android: 'Attivo (DEX/JNI Integrity)' },
    { id: 'root_jb', name: 'Rilevamento Root / Jailbreak / Frida', ios: 'Sandbox & Dyld Check', android: 'Play Integrity + Magisk Detect' },
    { id: 'overlay', name: 'Blocco Overlay & Trojan Bancari', ios: 'Screen Capture Masking', android: 'Window Overlay Shield' },
    { id: 'storage', name: 'Cifratura Storage Locale & Keystore', ios: 'Secure Enclave AES-256', android: 'StrongBox Keymaster' },
  ];

  const activeCount = Object.values(features).filter(Boolean).length;

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#06B6D4]" />
          <h2 className="text-sm font-mono font-bold uppercase text-white">
            Configuratore App Shielding iOS &amp; Android
          </h2>
        </div>
        <span className="text-xs font-mono font-bold text-[#00E676] tabular-nums">
          {activeCount}/{rows.length} protezioni attive
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0B111A] text-slate-400 font-mono uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Protezione</th>
              <th className="py-3 px-4">iOS</th>
              <th className="py-3 px-4">Android</th>
              <th className="py-3 px-4">Stato</th>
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
                      {on ? 'ABILITATO' : 'DISATTIVO'}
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
          Parametri Migrazione SMS/OTP ➔ Passkey / FIDO2
        </h2>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">Numero Clienti Attivi</span>
            <span className="text-white font-bold tabular-nums">
              {customers.toLocaleString('it-IT')}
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
            <span className="text-slate-300">Quota attuale ancora su SMS/OTP</span>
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
          <span className="text-xs font-mono uppercase text-slate-400">Risparmio Stimato Costi SMS/OTP</span>
          <p className="text-3xl font-mono font-bold text-[#00E676] tabular-nums mt-1">
            € {metrics.annualSavingsEur.toLocaleString('it-IT')} / anno
          </p>
        </div>
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">Abbattimento Stimato Frodi Phishing</span>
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
  const [credentialType, setCredentialType] = useState<'PID' | 'Attestato IBAN' | 'KYC Completo'>('PID');
  const [logs, setLogs] = useState<string[]>([
    'Sandbox EUDI Wallet inizializzata (OpenID4VP / SD-JWT-VC + PQC Agility).',
  ]);

  const handleSimulateOnboarding = () => {
    const ts = new Date().toLocaleTimeString('it-IT');
    setLogs((prev) => [
      `[${ts}] Verifica Crittografica OK · Credenziale "${credentialType}" validata (eIDAS 2.0 ARF · Zero-Knowledge Selective Disclosure).`,
      `[${ts}] Richiesta OpenID4VP inviata al Wallet cittadino per "${credentialType}"...`,
      ...prev.slice(0, 6),
    ]);
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['PID', 'Attestato IBAN', 'KYC Completo'] as const).map((cred) => (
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
              <span>{cred}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSimulateOnboarding}
          className="px-4 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          Simula Onboarding Wallet
        </button>
      </div>

      <div className="bg-[#06090E] border border-slate-800 rounded-xl p-4 space-y-1.5 font-mono text-xs">
        {logs.map((line, i) => (
          <div key={i} className={i === 0 ? 'text-[#00E676]' : 'text-slate-400'}>
            {line}
          </div>
        ))}
      </div>

      {/* Aggiornamento Stato Rollout UE (Dicembre 2026) */}
      <div className="rounded-xl bg-[#06090E] border border-[#F59E0B]/40 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Stato Reale Rollout EUDI Wallet (14–17 dicembre 2026)
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Scadenza UE: 24 dic 2026 (≥1 wallet/Stato)
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Nonostante la scadenza formale del <strong>24 dicembre 2026</strong> per almeno un wallet per Stato Membro,
          al <strong>14–17 dicembre 2026</strong> la maggior parte dei lanci risulta in ritardo e i wallet nazionali
          non sono formalmente <strong>EUDI Wallet</strong> finché non completano la certificazione prevista.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">Italia &amp; Danimarca</span>
            <span className="text-slate-300">App rilasciate sotto normativa nazionale (in attesa di certificazione EUDI completa).</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">Germania</span>
            <span className="text-slate-300">Lancio previsto il <strong>2 gennaio 2027</strong>; certificazione attesa nel S2 2027.</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">Svezia &amp; Paesi Bassi</span>
            <span className="text-slate-300">Disponibilità stimata non prima del <strong>2028</strong>.</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0E1621] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#00E676] block">Scadenze Accettazione</span>
            <span className="text-slate-300">PA &amp; VLOP: <strong>dic 2026</strong> · Settori regolamentati (strong auth): <strong>dic 2027</strong>.</span>
          </div>
        </div>
        <p className="text-[11px] font-mono text-slate-300">
          Consiglio operativo: pianificare un <strong>periodo ibrido</strong> mantenendo attivi i meccanismi eID e le firme elettroniche qualificate (QES) esistenti.
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 26. EURO DIGITALE & NUOVI PAGAMENTI
 * ========================================================================== */
export function DigitalEuroSubPage() {
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'privacy',
    'offline',
    'wallet',
    'antifraud',
  ]);

  const blocks = [
    { id: 'privacy', title: 'Privacy by Design (Zero-Knowledge)', desc: 'Pseudonimizzazione pagamenti retail sotto soglia BCE e separazione dati PSP.' },
    { id: 'offline', title: 'Pagamenti Offline Sicuri', desc: 'Regolamento peer-to-peer su Secure Element locale anche senza connettività rete.' },
    { id: 'wallet', title: 'Gestione Wallet Euro Digitale', desc: 'Holding limits configurabili, waterfall funding da conto IBAN e UX PSD3.' },
    { id: 'antifraud', title: 'Antifrode & AML in Tempo Reale', desc: 'Scoring istantaneo anomalie su transazioni CBDC online con motori AI.' },
  ];

  const toggle = (id: string) =>
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-[#0E1621] border border-slate-800 rounded-xl px-5 py-3 text-xs font-mono">
        <span className="text-slate-300">Architettura Blueprint Euro Digitale (CBDC)</span>
        <span className="text-[#06B6D4] font-bold tabular-nums">
          {selectedModules.length}/{blocks.length} moduli inclusi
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
                  {active ? 'ATTIVO NEL BLUEPRINT' : 'ESCLUSO'}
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
  const [bankSize, setBankSize] = useState<'BCC / Fintech' | 'Banca Media' | 'Gruppo Bancario'>('Banca Media');
  const [appsCount, setAppsCount] = useState(45);
  const [outsourcedPki, setOutsourcedPki] = useState(true);

  const sla = useMemo(() => {
    const tier =
      bankSize === 'Gruppo Bancario'
        ? { response: '15 min (24/7)', fte: 'Squadra PQC Dedicata' }
        : bankSize === 'Banca Media'
        ? { response: '30 min (24/7)', fte: 'vCISO + 2 Specialist' }
        : { response: '1 ora (h24)', fte: 'Servizio Chiavi in Mano BCC' };

    return {
      ...tier,
      scope: `${appsCount} applicativi · PKI ${outsourcedPki ? 'Esternalizzata Managed HSM' : 'Ibrida On-Premise'}`,
    };
  }, [bankSize, appsCount, outsourcedPki]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4]">
          Configuratore Servizio Managed PQC
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {(['BCC / Fintech', 'Banca Media', 'Gruppo Bancario'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setBankSize(sz)}
              className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                bankSize === sz
                  ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                  : 'bg-[#06090E] border-slate-700 text-slate-300'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-slate-300">Applicativi nel Perimetro</span>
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
          <span>Gestione Chiavi &amp; PKI PQC Esternalizzata (Managed HSM)</span>
        </label>
      </div>

      <div className="lg:col-span-6 bg-[#0E1621] border border-[#10B981]/40 rounded-xl p-5 space-y-3 text-xs font-mono">
        <h3 className="text-sm font-bold uppercase text-[#00E676]">Riepilogo SLA Chiavi in Mano</h3>
        <p className="text-slate-300">Risposta Incidenti &amp; Supporto: <strong className="text-white">{sla.response}</strong></p>
        <p className="text-slate-300">Team Assegnato: <strong className="text-[#06B6D4]">{sla.fte}</strong></p>
        <p className="text-slate-300">Perimetro Gestito: <strong className="text-[#F59E0B]">{sla.scope}</strong></p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 29. RED TEAM QUANTISTICO & AI
 * ========================================================================== */
export function RedTeamQuantumAiSubPage() {
  const [scenarios, setScenarios] = useState<string[]>(['prompt_injection', 'hndl_exfil']);
  const [planGenerated, setPlanGenerated] = useState(false);

  const items = [
    { id: 'prompt_injection', label: 'Prompt Injection & Jailbreak su AI Bancaria' },
    { id: 'deepfake_exec', label: 'Simulazione Deepfake Executive / Voice Cloning' },
    { id: 'hndl_exfil', label: 'Simulazione Esfiltrazione Dati HNDL' },
    { id: 'nisq_vuln', label: 'Test Vulnerabilità Pipeline & Rumore NISQ' },
  ];

  const toggle = (id: string) => {
    setPlanGenerated(false);
    setScenarios((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <h2 className="text-sm font-mono font-bold uppercase text-[#F59E0B] flex items-center gap-2">
        <ShieldAlert className="w-4 h-4" /> Configuratore Campagne Offensive Red Team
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
        Genera Piano d&apos;Ingaggio ({scenarios.length} scenari)
      </button>
      {planGenerated && (
        <div className="p-4 rounded-lg bg-[#06090E] border border-[#10B981]/50 text-xs font-mono text-[#00E676] space-y-1">
          <p className="font-bold">PIANO D&apos;INGAGGIO RED TEAM PRONTO (TIBER-EU / AI ACT)</p>
          <p className="text-slate-300">
            Scenari inclusi: {scenarios.map((s) => items.find((i) => i.id === s)?.label).join(' · ')}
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
  const [selectedProfile, setSelectedProfile] = useState<'pqc_eng' | 'qpu_analyst' | 'dora_auditor'>('qpu_analyst');

  const profiles = {
    pqc_eng: {
      title: 'PQC Engineer (NIST FIPS 203 / 204)',
      courses: ['Architettura Ibrida X25519 + ML-KEM-768', 'Migrazione PKI, HSM e Firma ML-DSA-65'],
      skills: ['Crittografia su reticoli', 'OpenSSL / BouncyCastle PQC', 'Crypto-Agility KMS'],
    },
    qpu_analyst: {
      title: 'QPU Analyst (IBM QPU & CINECA NOx/Soul)',
      courses: ['Ottimizzazione QUBO/Ising su CINECA DAMA', 'Circuiti Qiskit & Gestione Rumore NISQ'],
      skills: ['IBM Qiskit Runtime', 'CINECA NOx & Soul QRMI', 'Quantum ML per AML & Rischi'],
    },
    dora_auditor: {
      title: 'Auditor DORA, NIS2 & AI Act',
      courses: ['Compliance DORA & TLPT / TIBER-EU', 'Governance Modelli Bancari ad Alto Rischio AI Act'],
      skills: ['Audit CBOM & TPRM', 'Registro ICT DORA', 'Valutazione Spiegabilità AI'],
    },
  }[selectedProfile];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { id: 'pqc_eng', label: 'PQC Engineer' },
          { id: 'qpu_analyst', label: 'QPU Analyst (IBM & CINECA NOx/Soul)' },
          { id: 'dora_auditor', label: 'Auditor DORA / AI Act' },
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
            Moduli Formativi Academy — {profiles.title}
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
            Scheda Competenze per Recruiting Specialistico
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

import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileText,
  Plus,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useSubpageLang } from '../../lib/cyberHubSubpageI18n';
import { GRC } from './subpageStringsGrc';
import { D26C } from './subpageStringsDec2026c';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for iframe / restricted environments
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/* ============================================================================
 * 12. CONFORMITÀ DORA, NIS2 & TLPT
 * ========================================================================== */
export function DoraNis2TlptSubPage() {
  const { t10 } = useSubpageLang();
  const [checks, setChecks] = useState<Record<string, boolean>>({
    ict_rmf: true,
    cbom_map: true,
    hybrid_tls: true,
    incident_24h: true,
    tlpt_scope: false,
    vendor_exit: false,
  });
  const [exportedMsg, setExportedMsg] = useState<string | null>(null);

  const items = [
    { id: 'ict_rmf', label: t10(GRC.d_c1) },
    { id: 'cbom_map', label: t10(GRC.d_c2) },
    { id: 'hybrid_tls', label: t10(GRC.d_c3) },
    { id: 'incident_24h', label: t10(GRC.d_c4) },
    { id: 'tlpt_scope', label: t10(GRC.d_c5) },
    { id: 'vendor_exit', label: t10(GRC.d_c6) },
  ];

  const vendors = [
    { name: 'Core Banking Cloud Italia', service: 'Core Ledger & Payments', criticality: 'ICT Critical', pqcStatus: t10(GRC.d_st_plan) },
    { name: 'CINECA DAMA / HPC Node', service: 'HPC / AI / QPU', criticality: 'Strategic', pqcStatus: t10(GRC.d_st_comp) },
    { name: 'SEPA Interbank Gateway', service: 'Clearing & VoP', criticality: 'ICT Critical', pqcStatus: t10(GRC.d_st_cbom) },
  ];

  const tlptTests = [
    { phase: t10(GRC.d_t1), target: 'API Open Banking PSD3', status: t10(GRC.d_ts1) },
    { phase: t10(GRC.d_t2), target: 'VPN & KMS Core', status: t10(GRC.d_ts2) },
    { phase: t10(GRC.d_t3), target: 'SOC & Incident Response', status: t10(GRC.d_ts3) },
  ];

  const progress = Math.round(
    (items.filter((i) => checks[i.id]).length / items.length) * 100
  );

  const handleExportEvidence = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        framework: 'DORA + NIS2 + TLPT/TIBER-EU',
        completionPercent: progress,
        controls: items.map((i) => ({ ...i, verified: Boolean(checks[i.id]) })),
        criticalIctVendors: vendors,
        tlptReadiness: tlptTests,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DORA_NIS2_TLPT_Evidence_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportedMsg(t10(GRC.d_exported));
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-[#0E1621] border border-[#06B6D4]/45 p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-[#06B6D4]">
          <Scale className="w-4 h-4 shrink-0" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider">
            {t10(D26C.dec22_title)}
          </h3>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">{t10(D26C.dec22_body)}</p>
      </div>

      {/* Sezione 1: Checklist */}
      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-mono font-bold uppercase text-white">
              {t10(GRC.d_title)}
            </h2>
            <p className="text-xs text-slate-400">
              {t10(GRC.d_prog)} <strong className="text-[#00E676] tabular-nums">{progress}%</strong>
            </p>
          </div>
          <button
            id="dora-export-evidence-btn"
            type="button"
            onClick={handleExportEvidence}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t10(GRC.d_export)}</span>
          </button>
        </div>

        <div className="w-full h-2 bg-[#06090E] rounded-full overflow-hidden">
          <div className="h-full bg-[#10B981] transition-all" style={{ width: `${progress}%` }} />
        </div>

        {exportedMsg && (
          <div className="p-2.5 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 text-xs font-mono text-[#00E676]">
            {exportedMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {items.map((item) => (
            <label
              key={item.id}
              className="flex items-start gap-2.5 p-3 rounded-lg bg-[#06090E] border border-slate-800 cursor-pointer text-xs text-slate-200"
            >
              <input
                type="checkbox"
                checked={Boolean(checks[item.id])}
                onChange={() =>
                  setChecks((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
                className="mt-0.5 accent-[#10B981]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sezione 2 & 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase text-[#06B6D4]">
            {t10(GRC.d_vendorsT)}
          </h3>
          <div className="divide-y divide-slate-800 text-xs">
            {vendors.map((v) => (
              <div key={v.name} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">{v.name}</p>
                  <p className="text-[11px] text-slate-400">{v.service}</p>
                </div>
                <span className="font-mono text-[11px] text-[#00E676]">{v.pqcStatus}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase text-[#F59E0B]">
            {t10(GRC.d_tlptT)}
          </h3>
          <div className="divide-y divide-slate-800 text-xs">
            {tlptTests.map((t) => (
              <div key={t.phase} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">{t.phase}</p>
                  <p className="text-[11px] text-slate-400">{t.target}</p>
                </div>
                <span className="font-mono text-[11px] text-[#06B6D4]">{t.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 14. GOVERNANCE AI (AI ACT)
 * ========================================================================== */
export function AiActGovernanceSubPage() {
  const { t10 } = useSubpageLang();
  const [models, setModels] = useState([
    { name: 'CreditRisk Scorer v3', role: 'Credit scoring retail', tier: 'Alto Rischio' as const },
    { name: 'AML Graph Detector', role: 'Suspicious transaction alerts', tier: 'Alto Rischio' as const },
    { name: 'Internal Policy Assistant', role: 'Internal policy search', tier: 'Rischio Limitato' as const },
  ]);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newTier, setNewTier] = useState<'Alto Rischio' | 'Rischio Limitato'>('Alto Rischio');
  const [explainChecks, setExplainChecks] = useState<Record<string, boolean>>({
    shap: true,
    human: true,
    bias: false,
  });

  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) return;
    setModels((prev) => [
      { name: newName.trim(), role: newRole.trim(), tier: newTier },
      ...prev,
    ]);
    setNewName('');
    setNewRole('');
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAddModel}
        className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4 space-y-1">
          <label className="text-[11px] font-mono text-slate-400 block">{t10(GRC.ai_name)}</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t10(GRC.ai_namePh)}
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#06B6D4]"
          />
        </div>
        <div className="md:col-span-4 space-y-1">
          <label className="text-[11px] font-mono text-slate-400 block">{t10(GRC.ai_role)}</label>
          <input
            type="text"
            required
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            placeholder={t10(GRC.ai_rolePh)}
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#06B6D4]"
          />
        </div>
        <div className="md:col-span-2 space-y-1">
          <label className="text-[11px] font-mono text-slate-400 block">{t10(GRC.ai_tier)}</label>
          <select
            value={newTier}
            onChange={(e) => setNewTier(e.target.value as 'Alto Rischio' | 'Rischio Limitato')}
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono text-white outline-none"
          >
            <option value="Alto Rischio">{t10(GRC.ai_high)}</option>
            <option value="Rischio Limitato">{t10(GRC.ai_lim)}</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#06B6D4] text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t10(GRC.ai_add)}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-[#0E1621] border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B111A] text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">{t10(GRC.ai_thM)}</th>
                <th className="py-3 px-4">{t10(GRC.ai_thF)}</th>
                <th className="py-3 px-4">{t10(GRC.ai_tier)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {models.map((m, idx) => (
                <tr key={`${m.name}-${idx}`}>
                  <td className="py-3 px-4 font-semibold text-white">{m.name}</td>
                  <td className="py-3 px-4 text-slate-300">{m.role}</td>
                  <td
                    className={`py-3 px-4 font-mono font-bold ${
                      m.tier === 'Alto Rischio' ? 'text-[#F59E0B]' : 'text-[#06B6D4]'
                    }`}
                  >
                    {m.tier === 'Alto Rischio' ? t10(GRC.ai_high) : t10(GRC.ai_lim)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-4 bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-2.5">
          <h3 className="text-xs font-mono font-bold uppercase text-[#06B6D4]">
            {t10(GRC.ai_expT)}
          </h3>
          {[
            { id: 'shap', label: t10(GRC.ai_e1) },
            { id: 'human', label: t10(GRC.ai_e2) },
            { id: 'bias', label: t10(GRC.ai_e3) },
          ].map((c) => (
            <label key={c.id} className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(explainChecks[c.id])}
                onChange={() =>
                  setExplainChecks((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                }
                className="mt-0.5 accent-[#10B981]"
              />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 15. REPORTING REGOLAMENTARE
 * ========================================================================== */
export function RegulatoryReportingSubPage() {
  const { t10 } = useSubpageLang();
  const [audience, setAudience] = useState<'Banca d’Italia' | 'BCE (SSM)' | 'CDA / Comitato Rischi'>(
    'Banca d’Italia'
  );

  const reportPreview = useMemo(() => {
    const dateStr = new Date().toISOString().slice(0, 10);
    if (audience === 'Banca d’Italia') {
      return [
        `REPORT DI VIGILANZA NAZIONALE — DESTINATARIO: BANCA D'ITALIA (CIRCOLARE 285 / DORA)`,
        `Data rilevazione: ${dateStr}`,
        `------------------------------------------------------------------------`,
        `1. CONTINUITÀ OPERATIVA & RESILIENZA ICT:`,
        `   - Cassaforte PQC Zero-Server operativa in modalità offline per crisis recovery`,
        `   - Playbook segnalazione incidenti gravi entro 24h allineato a DORA & NIS2`,
        `2. PRONTEZZA CRITTOGRAFICA & RISCHIO HNDL:`,
        `   - Asset crittografici mappati con Scanner CBOM: 34% (priorità P1 su 14 DB)`,
        `   - Adozione standard NIST ML-KEM-768 / ML-DSA-65 avviata sui nodi pilota`,
        `3. GOVERNANCE AI & CONTROLLI INTERNI:`,
        `   - Censimento modelli ad Alto Rischio AI Act attivo con supervisione umana`,
      ].join('\n');
    }
    if (audience === 'BCE (SSM)') {
      return [
        `SUPERVISORY REPORTING SUMMARY — RECIPIENT: BCE / SSM (SREP & TIBER-EU)`,
        `Assessment date: ${dateStr}`,
        `------------------------------------------------------------------------`,
        `1. TLPT / TIBER-EU & REGISTER OF INFORMATION (RoI DORA):`,
        `   - Requisiti tecnici DORA/NIS2 soddisfatti: 82%`,
        `   - Registro fornitori ICT terze parti critici allineato; test TLPT su API PSD3`,
        `2. CRYPTOGRAPHIC TRANSITION & SYSTEMIC RISK (HNDL):`,
        `   - 14 database long-term classificati ad esposizione HNDL (piano ricifratura P1)`,
        `   - Verifica anomalie ad alta dimensionalità tramite IBM QPU & CINECA NOx/Soul`,
        `3. QUANTUM & AI OPERATIONAL CAPITAL RESILIENCE:`,
        `   - Conformità AI Act Art. 13-14 verificata sui modelli di credit scoring e AML`,
      ].join('\n');
    }
    return [
      `INFORMATIVA STRATEGICA — DESTINATARIO: CDA / COMITATO RISCHI`,
      `Data rilevazione: ${dateStr}`,
      `------------------------------------------------------------------------`,
      `1. SINTESI ESPOSIZIONE & PRIORITÀ DI INVESTIMENTO:`,
      `   - Avanzamento inventario CBOM: 34% | Conformità DORA/NIS2: 82%`,
      `   - 14 archivi a lunga conservazione protetti con roadmap di ricifratura PQC`,
      `2. RIDUZIONE RISCHIO FRODI & CYBER INSURANCE:`,
      `   - Migrazione Passkey/FIDO2 e difesa deepfake per riduzione esposizione frodi`,
      `   - Misure PQC/MFA idonee a qualificare scontistica su polizza Cyber Insurance`,
      `3. PARTNER TECNOLOGICI QUANTISTICI:`,
      `   - Integrazione attiva IBM QPU & CINECA DAMA (NOx / Soul) su casi d'uso AI/AML`,
    ].join('\n');
  }, [audience]);

  const handleDownload = () => {
    const blob = new Blob([reportPreview], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Report_Regolamentare_${audience.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['Banca d’Italia', 'BCE (SSM)', 'CDA / Comitato Rischi'] as const).map((target) => (
            <button
              key={target}
              type="button"
              onClick={() => setAudience(target)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                audience === target
                  ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                  : 'bg-[#06090E] border-slate-700 text-slate-300'
              }`}
            >
              {target === 'Banca d’Italia' ? t10(GRC.rr_bdi) : target === 'BCE (SSM)' ? t10(GRC.rr_bce) : t10(GRC.rr_cda)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{t10(GRC.rr_dl)}</span>
        </button>
      </div>

      <pre className="bg-[#06090E] border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
        {reportPreview}
      </pre>
    </div>
  );
}

/* ============================================================================
 * 16. CYBER INSURANCE SPECIALIZZATA
 * ========================================================================== */
export function CyberInsuranceSubPage() {
  const { t10 } = useSubpageLang();
  const [measures, setMeasures] = useState<Record<string, boolean>>({
    cbom: true,
    hybridPqc: false,
    mfaPhishing: true,
    doraComp: true,
  });

  const controls = [
    { id: 'cbom', label: t10(GRC.ci_c1), pts: 20, disc: 6 },
    { id: 'hybridPqc', label: t10(GRC.ci_c2), pts: 30, disc: 12 },
    { id: 'mfaPhishing', label: t10(GRC.ci_c3), pts: 25, disc: 9 },
    { id: 'doraComp', label: t10(GRC.ci_c4), pts: 25, disc: 8 },
  ];

  const { score, discount } = useMemo(() => {
    let s = 0;
    let d = 0;
    for (const c of controls) {
      if (measures[c.id]) {
        s += c.pts;
        d += c.disc;
      }
    }
    return { score: Math.min(100, s), discount: d };
  }, [measures]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4]">
          {t10(GRC.ci_title)}
        </h2>
        {controls.map((c) => (
          <label
            key={c.id}
            className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#06090E] border border-slate-800 cursor-pointer text-xs text-slate-200"
          >
            <span className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={Boolean(measures[c.id])}
                onChange={() =>
                  setMeasures((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                }
                className="accent-[#10B981]"
              />
              <span>{c.label}</span>
            </span>
            <span className="font-mono text-[#00E676] shrink-0 tabular-nums">-{c.disc}% {t10(GRC.ci_prem)}</span>
          </label>
        ))}
      </div>

      <div className="lg:col-span-5 bg-[#0E1621] border border-[#10B981]/40 rounded-xl p-5 flex flex-col justify-center gap-4">
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">{t10(GRC.ci_score)}</span>
          <p className="text-3xl font-mono font-bold text-[#00E676] tabular-nums mt-1">{score} / 100</p>
        </div>
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">
            {t10(GRC.ci_disc)}
          </span>
          <p className="text-2xl font-mono font-bold text-[#06B6D4] tabular-nums mt-1">
            -{discount}% {t10(GRC.ci_yr)}
          </p>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#10B981] inline mr-1" />
          {t10(GRC.ci_note)}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 17. RESPONSABILITÀ LEGALE & DATI
 * ========================================================================== */
export function LegalDataLiabilitySubPage() {
  const { t10 } = useSubpageLang();
  const [contractType, setContractType] = useState<'software' | 'cloud' | 'outsourcing'>(
    'software'
  );
  const [copied, setCopied] = useState(false);

  const clauseText = useMemo(() => {
    const specifics = {
      software: {
        scope: 'Fornitore Software & Librerie Crittografiche',
        art2: `Entro 18 mesi dalla sottoscrizione, il Fornitore dovrà rilasciare aggiornamenti software e SDK compatibili con NIST FIPS 203 (ML-KEM-768) e firmare ogni release/firmware tramite schema post-quantistico FIPS 204 (ML-DSA-65).`,
        art3: `In caso di vulnerabilità crittografiche non dichiarate nel CBOM o mancato rilascio di patch PQC entro i termini pattuiti ai sensi dell'Art. 32 GDPR, il Fornitore risponde dei costi di remediation e dei danni diretti connessi all'esposizione differita (HNDL).`,
      },
      cloud: {
        scope: 'Cloud Provider / Infrastruttura IaaS-PaaS',
        art2: `Il Cloud Provider garantisce supporto nativo per cifratura ibrida X25519+ML-KEM-768 su tutti i collegamenti TLS/VPN, gestione chiavi BYOK/HYOK su HSM FIPS 140-3 e Confidential Computing per la protezione dei dati in memoria e a riposo.`,
        art3: `Qualora dati o backup cifrati nei Data Lake vengano intercettati o esfiltrati in assenza di cifratura resistente a decifratura futura (HNDL), il Provider risponde per violazione degli obblighi di sicurezza tecnica (Art. 32 GDPR e NIS2).`,
      },
      outsourcing: {
        scope: 'Fornitore Critico in Outsourcing Bancario (DORA)',
        art2: `Il Fornitore critico ICT adotta un piano verificabile di crypto-agility conforme a NIST FIPS 203/204, supporta esercitazioni TLPT/TIBER-EU richieste dalle Autorità e garantisce l'estensione dei medesimi requisiti a tutta la catena dei sub-appaltatori.`,
        art3: `In conformità al Regolamento (UE) 2022/2554 (DORA), il mancato adeguamento crittografico o l'omessa cooperazione nei piani di exit strategy e mitigazione HNDL costituisce grave inadempimento contrattuale con facoltà di recesso senza penali.`,
      },
    }[contractType];

    return `CLAUSOLA CONTRATTUALE TIPO — OBBLIGO MIGRAZIONE PQC & RESPONSABILITÀ HNDL (${specifics.scope})\n\n` +
      `Art. X.1 (Inventario CBOM e Trasparenza): Il Fornitore si impegna a consegnare e mantenere aggiornato il Cryptographic Bill of Materials (formato CycloneDX 1.7; export 1.6 disponibile per compatibilità) attestante gli algoritmi utilizzati nei servizi oggetto del presente contratto.\n\n` +
      `Art. X.2 (Piano di Transizione Post-Quantistica): ${specifics.art2}\n\n` +
      `Art. X.3 (Responsabilità da Decifratura Differita / HNDL): ${specifics.art3}`;
  }, [contractType]);

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'software', label: t10(GRC.ll_sw) },
            { id: 'cloud', label: t10(GRC.ll_cl) },
            { id: 'outsourcing', label: t10(GRC.ll_out) },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setContractType(c.id as typeof contractType)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer flex items-center gap-1.5 ${
                contractType === c.id
                  ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                  : 'bg-[#06090E] border-slate-700 text-slate-300'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            void copyTextSafely(clauseText);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#10B981]/20 border border-[#10B981]/50 text-[#00E676] text-xs font-mono font-bold cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? t10(GRC.ll_copied) : t10(GRC.ll_copy)}</span>
        </button>
      </div>

      <div className="p-4 rounded-xl bg-[#06090E] border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed font-sans">
        <FileText className="w-4 h-4 text-[#F59E0B] mb-2" />
        {clauseText}
      </div>
    </div>
  );
}

/* ============================================================================
 * 35. QUANTUM ACT EUROPEO (PROPOSTA, NOVEMBRE 2026)
 * ========================================================================== */
export function EuQuantumActProposalSubPage() {
  const { t10 } = useSubpageLang();
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
            {t10(GRC.qa_title)}
          </h2>
          <span className="text-[11px] font-mono text-amber-300">
            {t10(GRC.qa_badge)}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {t10(GRC.qa_body)}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">{t10(GRC.qa_c1t)}</span>
            <span className="text-slate-300">{t10(GRC.qa_c1d)}</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">{t10(GRC.qa_c2t)}</span>
            <span className="text-slate-300">{t10(GRC.qa_c2d)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 36. SERVIZI FIDUCIARI ITALIANI, EIDAS & EUCC VERSO PQC
 * ========================================================================== */
export function ItalianTrustServicesEidasSubPage() {
  const { t10 } = useSubpageLang();
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
            {t10(GRC.ts_title)}
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            CERT-AgID &amp; ENISA/ECCG · 12/2026
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {t10(GRC.ts_body)}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">{t10(GRC.ts_k1t)}</span>
            <span className="text-xl font-bold text-[#00E676]">&gt; 33 M</span>
            <span className="text-[11px] text-slate-400 block">{t10(GRC.ts_k1s)}</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">{t10(GRC.ts_k2t)}</span>
            <span className="text-xl font-bold text-[#06B6D4]">&gt; 3,8 B</span>
            <span className="text-[11px] text-slate-400 block">{t10(GRC.ts_k2s)}</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">{t10(GRC.ts_k3t)}</span>
            <span className="text-xl font-bold text-white">2026-12-03</span>
            <span className="text-[11px] text-slate-400 block">{t10(GRC.ts_k3s)}</span>
          </div>
        </div>
      </div>

      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
          {t10(GRC.ts_listT)}
        </h3>
        <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
          <li>{t10(GRC.ts_l1)}</li>
          <li>{t10(GRC.ts_l2)}</li>
          <li>{t10(GRC.ts_l3)}</li>
        </ul>
        <p className="text-[11px] font-mono text-amber-200 pt-1">
          {t10(GRC.ts_note)}
        </p>
      </div>
    </div>
  );
}

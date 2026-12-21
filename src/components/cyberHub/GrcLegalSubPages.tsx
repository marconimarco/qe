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
    { id: 'ict_rmf', label: 'Quadro gestione rischi ICT (DORA Art. 6) con classificazione asset' },
    { id: 'cbom_map', label: 'Inventario crittografico CBOM & mappatura dipendenze RSA/ECC' },
    { id: 'hybrid_tls', label: 'Cifratura ibrida ML-KEM-768 + AES-256-GCM conforme NIS2 Art. 21' },
    { id: 'incident_24h', label: 'Playbook notifica incidenti gravi entro 24h (NIS2 / DORA)' },
    { id: 'tlpt_scope', label: 'Definizione perimetro TLPT / TIBER-EU e threat intelligence' },
    { id: 'vendor_exit', label: 'Piani di uscita e continuità su fornitori terze parti critici' },
  ];

  const vendors = [
    { name: 'Core Banking Cloud Italia', service: 'Core Ledger & Pagamenti', criticality: 'Critico ICT', pqcStatus: 'Ibrido Pianificato' },
    { name: 'CINECA DAMA / HPC Node', service: 'Calcolo & Analisi AI / QPU', criticality: 'Strategico', pqcStatus: 'Conforme' },
    { name: 'Gateway Interbancario SEPA', service: 'Clearing & VoP', criticality: 'Critico ICT', pqcStatus: 'Audit CBOM Attivo' },
  ];

  const tlptTests = [
    { phase: 'Ricognizione & Threat Intel', target: 'API Open Banking PSD3', status: 'Completata' },
    { phase: 'Red Team Adversary Emulation', target: 'Canali VPN & KMS Core', status: 'In Preparazione' },
    { phase: 'Purple Team & Remediation', target: 'SOC & Risposta Incidenti', status: 'Pianificata Q3' },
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
    a.download = `DORA_NIS2_TLPT_Evidenze_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportedMsg('Pacchetto evidenze audit DORA/NIS2/TLPT esportato in JSON.');
  };

  return (
    <div className="space-y-5">
      {/* Sezione 1: Checklist */}
      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-mono font-bold uppercase text-white">
              1. Checklist Requisiti Tecnici DORA &amp; NIS2
            </h2>
            <p className="text-xs text-slate-400">
              Avanzamento conformità: <strong className="text-[#00E676] tabular-nums">{progress}%</strong>
            </p>
          </div>
          <button
            id="dora-export-evidence-btn"
            type="button"
            onClick={handleExportEvidence}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Esporta Evidenze Audit</span>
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
            2. Registro Fornitori ICT Critici (RoI DORA)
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
            3. Preparazione Test TLPT / TIBER-EU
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
  const [models, setModels] = useState([
    { name: 'CreditRisk Scorer v3', role: 'Valutazione merito creditizio retail', tier: 'Alto Rischio' },
    { name: 'AML Graph Detector', role: 'Segnalazione operazioni sospette', tier: 'Alto Rischio' },
    { name: 'Assistente Documentale Interno', role: 'Ricerca policy interne', tier: 'Rischio Limitato' },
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
          <label className="text-[11px] font-mono text-slate-400 block">Nome Modello AI</label>
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="es. FraudVoice Guard"
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#06B6D4]"
          />
        </div>
        <div className="md:col-span-4 space-y-1">
          <label className="text-[11px] font-mono text-slate-400 block">Funzione in Banca</label>
          <input
            type="text"
            required
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            placeholder="es. Antifrode onboarding video"
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#06B6D4]"
          />
        </div>
        <div className="md:col-span-2 space-y-1">
          <label className="text-[11px] font-mono text-slate-400 block">Classe AI Act</label>
          <select
            value={newTier}
            onChange={(e) => setNewTier(e.target.value as 'Alto Rischio' | 'Rischio Limitato')}
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono text-white outline-none"
          >
            <option value="Alto Rischio">Alto Rischio</option>
            <option value="Rischio Limitato">Rischio Limitato</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#06B6D4] text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Aggiungi</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-[#0E1621] border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B111A] text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Modello</th>
                <th className="py-3 px-4">Funzione Bancaria</th>
                <th className="py-3 px-4">Classe AI Act</th>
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
                    {m.tier}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-4 bg-[#0E1621] border border-slate-800 rounded-xl p-4 space-y-2.5">
          <h3 className="text-xs font-mono font-bold uppercase text-[#06B6D4]">
            Checklist Spiegabilità (Art. 13-14)
          </h3>
          {[
            { id: 'shap', label: 'Tracciabilità feature importance / motivazione esito' },
            { id: 'human', label: 'Supervisione umana (Human-in-the-loop) su decisioni credito' },
            { id: 'bias', label: 'Audit periodico fairness e deriva dei dataset' },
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
              {target}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#06B6D4] text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Scarica Anteprima Report</span>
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
  const [measures, setMeasures] = useState<Record<string, boolean>>({
    cbom: true,
    hybridPqc: false,
    mfaPhishing: true,
    doraComp: true,
  });

  const controls = [
    { id: 'cbom', label: 'Inventario CBOM continuo & monitoraggio HNDL', pts: 20, disc: 6 },
    { id: 'hybridPqc', label: 'Crittografia ibrida PQC (ML-KEM-768) su backup e canali', pts: 30, disc: 12 },
    { id: 'mfaPhishing', label: 'MFA FIDO2 / Passkey anti-phishing per utenti & admin', pts: 25, disc: 9 },
    { id: 'doraComp', label: 'Conformità DORA / NIS2 & playbook risposta 24h', pts: 25, disc: 8 },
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
          Misure di Sicurezza Attive (Underwriting Cyber)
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
            <span className="font-mono text-[#00E676] shrink-0 tabular-nums">-{c.disc}% premio</span>
          </label>
        ))}
      </div>

      <div className="lg:col-span-5 bg-[#0E1621] border border-[#10B981]/40 rounded-xl p-5 flex flex-col justify-center gap-4">
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">Score di Assicurabilità</span>
          <p className="text-3xl font-mono font-bold text-[#00E676] tabular-nums mt-1">{score} / 100</p>
        </div>
        <div>
          <span className="text-xs font-mono uppercase text-slate-400">
            Scontistica Stimata Premio Cyber
          </span>
          <p className="text-2xl font-mono font-bold text-[#06B6D4] tabular-nums mt-1">
            -{discount}% annuo
          </p>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#10B981] inline mr-1" />
          Copertura estesa ai sinistri derivanti da esfiltrazione HNDL e frodi AI generative.
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 17. RESPONSABILITÀ LEGALE & DATI
 * ========================================================================== */
export function LegalDataLiabilitySubPage() {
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
            { id: 'software', label: 'Fornitore Software' },
            { id: 'cloud', label: 'Cloud Provider' },
            { id: 'outsourcing', label: 'Outsourcing Bancario' },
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
          <span>{copied ? 'Clausola Copiata' : 'Copia Clausola'}</span>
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
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
            Quantum Act Europeo · Proposta Normativa (Novembre 2026)
          </h2>
          <span className="text-[11px] font-mono text-amber-300">
            Proposta — NON legge in vigore
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          La proposta europea pubblicata nel <strong>novembre 2026</strong> introduce orientamenti sugli{' '}
          <strong>appalti pubblici</strong> relativi a tecnologie e infrastrutture quantistiche. Trattandosi di una{' '}
          <strong>proposta legislativa</strong> (e non di una legge già in vigore), <strong>non modifica</strong> il
          funzionamento operativo di Quantum Engine né impone oggi obblighi immediati ai clienti privati.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">Interoperabilità &amp; Ciclo di Vita</span>
            <span className="text-slate-300">Requisiti proposti per garantire standard aperti, portabilità e supporto tecnico lungo tutto il ciclo di vita degli appalti.</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">Sicurezza Supply Chain &amp; Accesso</span>
            <span className="text-slate-300">Criteri di sicurezza della catena di fornitura con accesso ristretto a entità controllate UE o ammesse da trattati pertinenti.</span>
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
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4]">
            Servizi Fiduciari Italiani, eIDAS &amp; EUCC verso PQC
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            CERT-AgID &amp; ENISA/ECCG · dic 2026
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Nel <strong>dicembre 2026</strong> il rapporto <strong>CERT-AgID</strong> evidenzia la scala della
          transizione italiana verso la crittografia post-quantistica nei servizi fiduciari qualificati sotto{' '}
          <strong>eIDAS</strong>. Nello stesso mese, il <strong>3 dicembre 2026</strong>, <strong>ENISA/ECCG</strong>{' '}
          ha pubblicato l’aggiornamento dell’elenco dei meccanismi crittografici <strong>EUCC</strong> introducendo
          meccanismi PQC.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Certificati qualificati attivi (IT)</span>
            <span className="text-xl font-bold text-[#00E676]">&gt; 33 M</span>
            <span className="text-[11px] text-slate-400 block">Al 30 giugno 2026 · 80,65% firma remota</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Firme remote (S2 2025)</span>
            <span className="text-xl font-bold text-[#06B6D4]">&gt; 3,8 mld</span>
            <span className="text-[11px] text-slate-400 block">Fonte: CERT-AgID (dicembre 2026)</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Elenco EUCC (ENISA/ECCG)</span>
            <span className="text-xl font-bold text-white">3 dic 2026</span>
            <span className="text-[11px] text-slate-400 block">Nuovi meccanismi PQC introdotti</span>
          </div>
        </div>
      </div>

      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
          Ambiti di transizione RSA/ECDSA → ML-DSA / SLH-DSA
        </h3>
        <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
          <li><strong>Certificazione qualificata:</strong> profili X.509, CA emittenti e validità cross-border eIDAS.</li>
          <li><strong>Dispositivi di firma:</strong> HSM e smart card con supporto hardware FIPS 204/205.</li>
          <li><strong>Verifica &amp; conservazione a norma:</strong> validazione nel tempo e marcatura temporale su archivi a lunga durata.</li>
        </ul>
        <p className="text-[11px] font-mono text-amber-200 pt-1">
          Chiarimento normativo: l’aggiornamento EUCC e i report CERT-AgID <strong>non</strong> rappresentano un obbligo di sostituzione immediata per i clienti.
        </p>
      </div>
    </div>
  );
}

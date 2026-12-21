import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileKey2,
  Network,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { CyberInternalTarget } from '../../data/cyberHubModules';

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
 * 2. ANALISI RISCHIO HNDL (Harvest Now, Decrypt Later)
 * ========================================================================== */
export function HndlRiskAnalyzerSubPage({
  onNavigateToTool,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
}) {
  const [dataType, setDataType] = useState<'mutui' | 'sanitari' | 'industriali'>('mutui');
  const [secrecyYears, setSecrecyYears] = useState<number>(15);
  const [algorithm, setAlgorithm] = useState<'RSA-2048' | 'ECC-256' | 'AES-128'>('RSA-2048');

  const evaluation = useMemo(() => {
    const baseWeight = dataType === 'industriali' ? 30 : dataType === 'sanitari' ? 28 : 24;
    const algoWeight = algorithm === 'RSA-2048' ? 45 : algorithm === 'ECC-256' ? 40 : 12;
    const timeWeight = Math.min(30, secrecyYears);
    const score = Math.min(100, Math.round(baseWeight + algoWeight + timeWeight * 0.9));

    const level: 'CRITICO' | 'ALTO' | 'MEDIO' =
      algorithm === 'AES-128' && secrecyYears < 10
        ? 'MEDIO'
        : score >= 72
        ? 'CRITICO'
        : score >= 48
        ? 'ALTO'
        : 'MEDIO';

    return {
      score,
      level,
      estimatedCrackingWindow:
        algorithm === 'AES-128'
          ? 'Riduzione sicurezza simmetrica a 64-bit equivalenti (Grover)'
          : 'Compromissione integrale tramite algoritmo di Shor su QPU FTQC (2029–2033)',
    };
  }, [dataType, secrecyYears, algorithm]);

  const priorityRows = [
    {
      dataset: 'Archivio Mutui, Garanzie & Contratti Long-Term',
      retention: '20–30 anni',
      currentAlgo: 'RSA-2048 / TLS 1.2',
      priority: 'P1 — Immediata',
      target: 'ML-KEM-768 + AES-256-GCM',
    },
    {
      dataset: 'Cartelle Cliniche & Dati Sanitari / Polizze Vita',
      retention: '25+ anni',
      currentAlgo: 'ECC P-256 / ECIES',
      priority: 'P1 — Immediata',
      target: 'X25519 + ML-KEM-768 Ibrido',
    },
    {
      dataset: 'Segreti Industriali, Brevetti & Sorgenti R&D',
      retention: '15–25 anni',
      currentAlgo: 'RSA-2048 / S/MIME',
      priority: 'P2 — Entro 12 mesi',
      target: 'Cassaforte PQC + Firma ML-DSA-65',
    },
    {
      dataset: 'Backup Incrementali Data Lake (AES-128)',
      retention: '7–10 anni',
      currentAlgo: 'AES-128-CBC',
      priority: 'P3 — Upgrade a AES-256',
      target: 'AES-256-GCM + Wrapping ML-KEM-768',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-mono uppercase tracking-wider text-[#06B6D4] font-bold">
            Parametri Esposizione HNDL
          </h2>

          <div className="space-y-2">
            <label className="block text-xs font-mono text-slate-400">Tipologia Dati</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'mutui', label: 'Mutui / Contratti' },
                { id: 'sanitari', label: 'Dati Sanitari' },
                { id: 'industriali', label: 'Segreti Industriali' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDataType(opt.id as typeof dataType)}
                  className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    dataType === opt.id
                      ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                      : 'bg-[#06090E] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="hndl-years-slider" className="text-slate-400">
                Durata Segretezza Richiesta
              </label>
              <span className="text-[#F59E0B] font-bold tabular-nums">{secrecyYears} anni</span>
            </div>
            <input
              id="hndl-years-slider"
              type="range"
              min={1}
              max={30}
              value={secrecyYears}
              onChange={(e) => setSecrecyYears(Number(e.target.value))}
              className="w-full accent-[#06B6D4] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 tabular-nums">
              <span>1 anno</span>
              <span>15 anni</span>
              <span>30 anni</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono text-slate-400">Algoritmo Crittografico Attuale</label>
            <div className="grid grid-cols-3 gap-2">
              {(['RSA-2048', 'ECC-256', 'AES-128'] as const).map((alg) => (
                <button
                  key={alg}
                  type="button"
                  onClick={() => setAlgorithm(alg)}
                  className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    algorithm === alg
                      ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]'
                      : 'bg-[#06090E] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {alg}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#0E1621] border border-[#F59E0B]/40 rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-400">Indice Rischio HNDL</span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                Score {evaluation.score}/100
              </span>
            </div>

            <div className="flex items-center gap-3">
              <AlertTriangle
                className={`w-7 h-7 shrink-0 ${
                  evaluation.level === 'CRITICO'
                    ? 'text-red-400'
                    : evaluation.level === 'ALTO'
                    ? 'text-[#F59E0B]'
                    : 'text-[#06B6D4]'
                }`}
              />
              <div>
                <p
                  id="hndl-risk-result"
                  className={`text-2xl font-mono font-bold ${
                    evaluation.level === 'CRITICO'
                      ? 'text-red-400'
                      : evaluation.level === 'ALTO'
                      ? 'text-[#F59E0B]'
                      : 'text-[#06B6D4]'
                  }`}
                >
                  RISCHIO {evaluation.level}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{evaluation.estimatedCrackingWindow}</p>
              </div>
            </div>
          </div>

          <button
            id="hndl-go-pqc-btn"
            type="button"
            onClick={() => onNavigateToTool('pqc_locker')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <span>Apri Crittografia PQC (Ricifra Dati)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Priority Table */}
      <div className="bg-[#0E1621] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800">
          <h3 className="text-xs font-mono uppercase tracking-wider text-white font-bold">
            Tabella Priorità Dati da Ricifrare (Harvest Now, Decrypt Later)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B111A] text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Archivio / Dataset</th>
                <th className="py-3 px-4">Retention</th>
                <th className="py-3 px-4">Algoritmo Attuale</th>
                <th className="py-3 px-4">Priorità</th>
                <th className="py-3 px-4">Target Post-Quantistico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {priorityRows.map((row) => (
                <tr key={row.dataset} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-semibold text-white">{row.dataset}</td>
                  <td className="py-3 px-4 font-mono text-slate-300 tabular-nums">{row.retention}</td>
                  <td className="py-3 px-4 font-mono text-[#F59E0B]">{row.currentAlgo}</td>
                  <td className="py-3 px-4 font-mono font-bold text-[#06B6D4]">{row.priority}</td>
                  <td className="py-3 px-4 font-mono text-[#00E676]">{row.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aggiornamento Normativo NIST IR 8547 (27 ottobre 2026) */}
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#06B6D4] font-bold">
            Scadenze Finali NIST IR 8547 (27 ottobre 2026) · FIPS 203 / 204 / 205
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Transition to Post-Quantum Cryptography Standards
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Il rapporto finale <strong>NIST IR 8547</strong> elimina la distinzione della bozza 2024: <strong>tutti</strong> gli algoritmi classici a chiave pubblica vulnerabili a Shor (RSA, ECDSA, EdDSA, Diffie-Hellman — indipendentemente dalla lunghezza chiave, inclusi RSA-3072, P-256 ed Ed25519) seguono le stesse scadenze di transizione verso <strong>ML-KEM (FIPS 203)</strong>, <strong>ML-DSA (FIPS 204)</strong> e <strong>SLH-DSA (FIPS 205)</strong>.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[#F59E0B] font-bold block">Dopo 31/12/2030 · Deprecati</span>
            <span className="text-slate-300 font-sans">Algoritmi a chiave pubblica vulnerabili fortemente sconsigliati e considerati rischio accettato.</span>
          </div>
          <div className="p-3 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-red-400 font-bold block">Dopo 31/12/2035 · Vietati (Disallowed)</span>
            <span className="text-slate-300 font-sans">Non più approvati per proteggere dati o sistemi conformi NIST (salvo limitati casi storici di decifratura).</span>
          </div>
          <div className="p-3 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[#00E676] font-bold block">Scadenze Federali USA (EO 14412 / OMB M-26-15)</span>
            <span className="text-slate-300 font-sans">Sistemi critici/HVA federali USA: key establishment PQC entro fine 2030 e firme PQC entro fine 2031. <strong>Non sono obblighi diretti per i clienti italiani.</strong></span>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
          Nota applicabilità: le scadenze 2030/2031 citate nel quadro federale statunitense (NIST IR 8547 / EO 14412 / OMB M-26-15) si applicano ai sistemi federali USA e fungono per le organizzazioni italiane ed europee da riferimento tecnico e di pianificazione (non da obbligo legale diretto).
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. CRYPTO-AGILITY AS A SERVICE
 * ========================================================================== */
export function CryptoAgilitySubPage() {
  const [profile, setProfile] = useState<'banking_standard' | 'high_pqc' | 'hybrid_transition'>(
    'hybrid_transition'
  );
  const [format, setFormat] = useState<'json' | 'yaml'>('json');
  const [copied, setCopied] = useState(false);

  const policyText = useMemo(() => {
    const configs = {
      banking_standard: {
        profile: 'Bancario Standard (Transitorio)',
        kem: 'ECDH-P256',
        signature: 'ECDSA-P256',
        symmetric: 'AES-256-GCM',
        rotationDays: 90,
        fallbackAllowed: true,
      },
      high_pqc: {
        profile: 'Alta Sicurezza PQC (Pure NIST FIPS 203/204)',
        kem: 'ML-KEM-768',
        signature: 'ML-DSA-65',
        symmetric: 'AES-256-GCM',
        rotationDays: 30,
        fallbackAllowed: false,
      },
      hybrid_transition: {
        profile: 'Ibrido Transizione (BSI / ANSSI / ENISA)',
        kem: 'X25519-MLKEM768',
        signature: 'ECDSA-P256+ML-DSA-65',
        symmetric: 'AES-256-GCM',
        rotationDays: 45,
        fallbackAllowed: false,
      },
    }[profile];

    if (format === 'json') {
      return JSON.stringify(
        {
          schema: 'quantum-hub/crypto-agility-policy/v1',
          profile: configs.profile,
          algorithms: {
            keyEncapsulation: configs.kem,
            digitalSignature: configs.signature,
            aeadCipher: configs.symmetric,
          },
          governance: {
            keyRotationDays: configs.rotationDays,
            allowClassicalFallback: configs.fallbackAllowed,
            auditLog: 'DORA-ICT-IMMUTABLE',
          },
        },
        null,
        2
      );
    }

    return [
      'schema: quantum-hub/crypto-agility-policy/v1',
      `profile: "${configs.profile}"`,
      'algorithms:',
      `  keyEncapsulation: ${configs.kem}`,
      `  digitalSignature: ${configs.signature}`,
      `  aeadCipher: ${configs.symmetric}`,
      'governance:',
      `  keyRotationDays: ${configs.rotationDays}`,
      `  allowClassicalFallback: ${configs.fallbackAllowed}`,
      '  auditLog: DORA-ICT-IMMUTABLE',
    ].join('\n');
  }, [profile, format]);

  const handleCopy = async () => {
    await copyTextSafely(policyText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPolicy = () => {
    const ext = format === 'json' ? 'json' : 'yaml';
    const mime = format === 'json' ? 'application/json;charset=utf-8' : 'text/yaml;charset=utf-8';
    const blob = new Blob([policyText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crypto-agility-${profile}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'banking_standard', label: 'Bancario Standard' },
            { id: 'high_pqc', label: 'Alta Sicurezza PQC' },
            { id: 'hybrid_transition', label: 'Ibrido Transizione' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProfile(p.id as typeof profile)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                profile === p.id
                  ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                  : 'bg-[#06090E] border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {(['json', 'yaml'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase border cursor-pointer ${
                format === fmt
                  ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B]'
                  : 'bg-[#06090E] border-slate-700 text-slate-400'
              }`}
            >
              {fmt}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10B981]/20 border border-[#10B981]/50 text-[#00E676] text-xs font-mono font-bold cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copiato' : 'Copia Policy'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPolicy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06B6D4]/20 border border-[#06B6D4]/50 text-[#06B6D4] text-xs font-mono font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Scarica .{format}</span>
          </button>
        </div>
      </div>

      <pre className="bg-[#06090E] border border-slate-800 rounded-xl p-4 text-xs font-mono text-[#06B6D4] overflow-x-auto leading-relaxed">
        {policyText}
      </pre>
    </div>
  );
}

/* ============================================================================
 * 7. SISTEMI LEGACY & PAGAMENTI
 * ========================================================================== */
export function LegacyPaymentsSubPage() {
  type InfraId = 'zos' | 'swift' | 'atm' | 'pos';
  const [selectedInfra, setSelectedInfra] = useState<InfraId>('zos');
  const [checkedByInfra, setCheckedByInfra] = useState<Record<InfraId, Record<string, boolean>>>({
    zos: { hsm_fw: true, tls_proxy: true, key_wrap: false, firmware_ota: false },
    swift: { hsm_fw: true, tls_proxy: false, key_wrap: true, firmware_ota: false },
    atm: { hsm_fw: false, tls_proxy: false, key_wrap: false, firmware_ota: false },
    pos: { hsm_fw: true, tls_proxy: false, key_wrap: false, firmware_ota: true },
  });

  const infraData = {
    zos: {
      title: 'Mainframe IBM z/OS & ICSF',
      hsmReq: 'Crypto Express8S / Firmware supporto ML-KEM & Dilithium',
      plan: '1. Censimento dataset RACF/ICSF · 2. Abilitazione wrapping ibrido · 3. Offload TLS su gateway PQC.',
      checklist: [
        { id: 'hsm_fw', label: 'Verifica Crypto Express8S e microcode ICSF per algoritmi PQC' },
        { id: 'tls_proxy', label: 'Offload AT-TLS verso gateway ibrido X25519+ML-KEM-768' },
        { id: 'key_wrap', label: 'Migrazione master key wrapping da 3DES ad AES-256-KWP' },
        { id: 'firmware_ota', label: 'Test regressione batch CICS/COBOL in finestra DORA' },
      ],
    },
    swift: {
      title: 'Reti Interbancarie SWIFT / SEPA',
      hsmReq: 'HSM certificati PCI PTS HSM v4 / FIPS 140-3 Level 3',
      plan: '1. Separazione canali ISO 20022 · 2. Tunneling IPSec/TLS ibrido inter-sede · 3. Test latenza VoP.',
      checklist: [
        { id: 'hsm_fw', label: 'Audit HSM Alliance Gateway / Sagittarius per FIPS 140-3' },
        { id: 'tls_proxy', label: 'Tunnel IPSec/TLS ibrido su nodi interbancari SWIFTNet' },
        { id: 'key_wrap', label: 'Rotazione chiavi firma messaggi ISO 20022 & Instant SEPA' },
        { id: 'firmware_ota', label: 'Validazione latenza Verification of Payee (VoP) con handshake PQC' },
      ],
    },
    atm: {
      title: 'Parco Sportelli ATM',
      hsmReq: 'EPP (Encrypting Pin Pad) con supporto firma firmware PQC',
      plan: '1. Audit chiavi RSA-2048 RKL · 2. Aggiornamento middleware XFS · 3. Piano sostituzione EPP datati.',
      checklist: [
        { id: 'hsm_fw', label: 'Inventario moduli EPP e verifica supporto Remote Key Loading PQC' },
        { id: 'tls_proxy', label: 'Canale VPN ibrido tra concentratore ATM e Host Autorizzativo' },
        { id: 'key_wrap', label: 'Dismissione chiavi TR-31 legacy a favore di blocchi AES-256' },
        { id: 'firmware_ota', label: 'Piano sostituzione hardware sportelli fine vita (EoS)' },
      ],
    },
    pos: {
      title: 'Terminali POS & Acquiring',
      hsmReq: 'Aggiornamento Root CA per download OTA chiavi DUKPT/AES-256',
      plan: '1. Inventario modelli legacy · 2. Migrazione AES-DUKPT · 3. Firma firmware ML-DSA per terminali next-gen.',
      checklist: [
        { id: 'hsm_fw', label: 'Compatibilità Acquiring HSM con schema AES-DUKPT' },
        { id: 'tls_proxy', label: 'Gateway TLS ibrido per concentrazione flussi TMS / Acquiring' },
        { id: 'key_wrap', label: 'Aggiornamento Root CA firma pacchetti OTA con ML-DSA-65' },
        { id: 'firmware_ota', label: 'Pianificazione rollout firmware su flotta terminali attivi' },
      ],
    },
  }[selectedInfra];

  const currentChecks = checkedByInfra[selectedInfra];
  const completed = infraData.checklist.filter((c) => currentChecks[c.id]).length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'zos', label: 'Mainframe z/OS' },
          { id: 'swift', label: 'SWIFT / SEPA' },
          { id: 'atm', label: 'Sportelli ATM' },
          { id: 'pos', label: 'Terminali POS' },
        ].map((item) => {
          const id = item.id as InfraId;
          const doneCount = Object.values(checkedByInfra[id]).filter(Boolean).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedInfra(id)}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                selectedInfra === id
                  ? 'bg-[#0E1621] border-[#06B6D4] text-white'
                  : 'bg-[#0B111A] border-slate-800 text-slate-400 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Server className="w-4 h-4 text-[#06B6D4]" />
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">{doneCount}/4</span>
              </div>
              <span className="text-xs font-mono font-bold block">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold text-white">{infraData.title}</h3>
            <span className="text-xs font-mono text-[#00E676] tabular-nums">
              {completed}/{infraData.checklist.length} verificati
            </span>
          </div>
          <div className="space-y-2.5 pt-1">
            {infraData.checklist.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#06090E] border border-slate-800 cursor-pointer text-xs text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={Boolean(currentChecks[item.id])}
                  onChange={() =>
                    setCheckedByInfra((prev) => ({
                      ...prev,
                      [selectedInfra]: {
                        ...prev[selectedInfra],
                        [item.id]: !prev[selectedInfra][item.id],
                      },
                    }))
                  }
                  className="mt-0.5 accent-[#06B6D4]"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#F59E0B] font-bold">
            Requisito HSM &amp; Piano Hardware / Firmware
          </h3>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-500 block">
              Compatibilità HSM Richiesta
            </span>
            <p className="text-xs font-mono text-[#06B6D4]">{infraData.hsmReq}</p>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-500 block">
              Piano Operativo di Adeguamento
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">{infraData.plan}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. FIRMA CODICE & FIRMWARE (ML-DSA-65)
 * ========================================================================== */
export function CodeSigningSubPage() {
  const [payload, setPayload] = useState(
    'release: banking-pos-firmware-v4.2.1\nsha256: 8f4e2a9c7d10b4c1f2e3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5'
  );
  const [signatureBundle, setSignatureBundle] = useState<{
    digest: string;
    signature: string;
    timestamp: string;
    signedPayload: string;
  } | null>(null);
  const [verifyState, setVerifyState] = useState<'idle' | 'valid' | 'tampered'>('idle');

  const handleSign = async () => {
    const bytes = new TextEncoder().encode(payload);
    const hashBuf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const ts = new Date().toISOString();
    const sigPayload = new TextEncoder().encode(`ML-DSA-65|${hex}|${ts}`);
    const sigBuf = await globalThis.crypto.subtle.digest('SHA-512', sigPayload);
    const sigHex = Array.from(new Uint8Array(sigBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    setSignatureBundle({
      digest: hex,
      signature: `mldsa65_${sigHex}`,
      timestamp: ts,
      signedPayload: payload,
    });
    setVerifyState('valid');
  };

  const handleVerify = async () => {
    if (!signatureBundle) return;
    const bytes = new TextEncoder().encode(payload);
    const hashBuf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    setVerifyState(hex === signatureBundle.digest ? 'valid' : 'tampered');
  };

  return (
    <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono uppercase tracking-wider text-[#06B6D4] font-bold flex items-center gap-2">
          <FileKey2 className="w-4 h-4" />
          Simulatore Firma Digitale ML-DSA-65 (NIST FIPS 204)
        </span>
      </div>

      <textarea
        rows={4}
        value={payload}
        onChange={(e) => {
          setPayload(e.target.value);
          if (signatureBundle) setVerifyState('idle');
        }}
        placeholder="Incolla manifesto release, codice o hash SHA-256 del firmware..."
        className="w-full bg-[#06090E] border border-slate-700 focus:border-[#06B6D4] rounded-xl p-3 text-xs font-mono text-white outline-none resize-none"
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!payload.trim()}
          onClick={() => void handleSign()}
          className="px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 disabled:opacity-40 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          Genera Firma ML-DSA-65
        </button>
        <button
          type="button"
          disabled={!signatureBundle}
          onClick={() => void handleVerify()}
          className="px-4 py-2 rounded-lg bg-[#06090E] border border-slate-700 hover:border-[#10B981] disabled:opacity-40 text-xs font-mono font-bold text-slate-200 cursor-pointer"
        >
          Verifica Integrità Pacchetto
        </button>
      </div>

      {signatureBundle && (
        <div className="p-4 rounded-xl bg-[#06090E] border border-slate-800 space-y-2 text-xs font-mono">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-400">Timestamp: {signatureBundle.timestamp}</span>
            {verifyState === 'valid' && (
              <span className="text-[#00E676] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> FIRMA VALIDA · INTEGRITÀ CONFERMATA
              </span>
            )}
            {verifyState === 'tampered' && (
              <span className="text-red-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" /> MANOMISSIONE RILEVATA (HASH DIVERSO)
              </span>
            )}
          </div>
          <div className="text-slate-300 break-all">SHA-256 Artifact: {signatureBundle.digest}</div>
          <div className="text-[#06B6D4] break-all">Firma PQC: {signatureBundle.signature}</div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 9. QKD & RETI QUANTISTICHE
 * ========================================================================== */
export function QkdNetworkSubPage() {
  const [distanceKm, setDistanceKm] = useState<number>(42);
  const [topology, setTopology] = useState<'point_to_point' | 'trusted_node'>('point_to_point');

  const analysis = useMemo(() => {
    const dbLoss = +(distanceKm * 0.22).toFixed(1);
    const maxDirectKm = 85;
    const feasibleDirect = distanceKm <= maxDirectKm;
    const effectiveNodes =
      topology === 'point_to_point' ? 0 : Math.max(1, Math.ceil(distanceKm / 70) - 1);
    const hopKm = topology === 'trusted_node' ? distanceKm / (effectiveNodes + 1) : distanceKm;
    const isLinkValid = topology === 'trusted_node' || feasibleDirect;
    const keyRateKbps = isLinkValid
      ? Math.max(1.2, +(24 * Math.exp(-hopKm / 35)).toFixed(1))
      : 0;

    return {
      dbLoss,
      feasibleDirect,
      effectiveNodes,
      keyRateKbps,
      isLinkValid,
      verdict:
        topology === 'point_to_point' && !feasibleDirect
          ? 'Richiesta architettura a Nodo Fidato (distanza > 85 km in fibra standard)'
          : topology === 'trusted_node'
          ? `Tratta ottica attiva su ${effectiveNodes} nodo/i fidato/i (${Math.round(hopKm)} km per tratta)`
          : 'Tratta ottica diretta tecnicamente fattibile con apparati QKD DV/CV',
    };
  }, [distanceKm, topology]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-mono font-bold uppercase text-[#06B6D4] flex items-center gap-2">
          <Network className="w-4 h-4" /> Configuratore Tratta Ottica QKD
        </h2>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <label htmlFor="qkd-km-slider" className="text-slate-400">
              Distanza tra Data Center / Sedi (km)
            </label>
            <span className="text-white font-bold tabular-nums">{distanceKm} km</span>
          </div>
          <input
            id="qkd-km-slider"
            type="range"
            min={5}
            max={250}
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value))}
            className="w-full accent-[#06B6D4] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-400 block">Topologia di Rete</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'point_to_point', label: 'Punto-Punto Diretto' },
              { id: 'trusted_node', label: 'Nodo Fidato Intermedio' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTopology(t.id as typeof topology)}
                className={`px-3 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                  topology === t.id
                    ? 'bg-[#06B6D4]/20 border-[#06B6D4] text-[#06B6D4]'
                    : 'bg-[#06090E] border-slate-700 text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3 text-xs font-mono">
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Attenuazione stimata fibra (0.22 dB/km):</span>
          <span className="text-white font-bold tabular-nums">{analysis.dbLoss} dB</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Nodi fidati necessari:</span>
          <span className="text-[#F59E0B] font-bold tabular-nums">{analysis.effectiveNodes}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Key Rate stimato (ETSI 014):</span>
          <span className="text-[#00E676] font-bold tabular-nums">
            {analysis.keyRateKbps > 0 ? `${analysis.keyRateKbps} kbps` : 'Fuori range link diretto'}
          </span>
        </div>
        <div
          className={`p-3 rounded-lg bg-[#06090E] border font-sans ${
            analysis.isLinkValid
              ? 'border-slate-800 text-slate-200'
              : 'border-[#F59E0B]/60 text-amber-200'
          }`}
        >
          <ShieldCheck
            className={`w-4 h-4 inline mr-1.5 ${
              analysis.isLinkValid ? 'text-[#06B6D4]' : 'text-[#F59E0B]'
            }`}
          />
          {analysis.verdict}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 31. PROCESSORI QUANTISTICI MODULARI (IBM Nighthawk R1, ottobre 2026)
 * ========================================================================== */
export function ModularQuantumProcessorsSubPage() {
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4] flex items-center gap-2">
            <Network className="w-4 h-4 shrink-0" />
            Collegamento Modulare tra Chip Quantistici · IBM Nighthawk (Ottobre 2026)
          </h2>
          <span className="text-[11px] font-mono text-amber-300">
            Preprint non ancora revisionato
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Nell’ottobre 2026 IBM ha documentato (in un <strong>preprint non ancora revisionato</strong> / non peer-reviewed)
          il collegamento fisico tra due processori superconduttori <strong>Nighthawk R1 da 120 qubit</strong> tramite
          interconnessioni coassiali criogeniche in alluminio (<strong>l-coupler</strong>, lunghezza dell’ordine del metro),
          progettate per scalare i computer quantistici collegando più chip distinti invece di realizzare un singolo chip
          monolitico sempre più grande.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 font-mono text-xs tabular-nums">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Fedeltà media trasferimento stato</span>
            <span className="text-xl font-bold text-[#00E676]">99,00%</span>
            <span className="text-[11px] text-slate-400 block">Picco misurato ~99,29% sui link migliori</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Gate CZ inter-chip (medio)</span>
            <span className="text-xl font-bold text-[#06B6D4]">94,75%</span>
            <span className="text-[11px] text-slate-400 block">Entanglement diretto tra moduli separati</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Scala dimostrata (Ott. 2026)</span>
            <span className="text-xl font-bold text-white">2 × 120 q</span>
            <span className="text-[11px] text-slate-400 block">Preprint non peer-reviewed · verso r3 (2027)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#0E1621] border border-[#10B981]/35 rounded-xl p-5 space-y-2.5">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#00E676] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Cosa significa concretamente
          </h3>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
            <li>
              <strong>Scalabilità modulare credibile:</strong> i collegamenti resistono a più cicli termici
              criogenici senza rotture, riducendo il collo di bottiglia fisico del singolo wafer.
            </li>
            <li>
              <strong>Entanglement multi-chip reale:</strong> non solo trasferimento passivo dello stato (99,00%),
              ma anche operazioni a due qubit (gate CZ al 94,75%) attraverso il cavo tra i due moduli.
            </li>
            <li>
              <strong>Pressione strategica sulla migrazione PQC:</strong> i tempi della roadmap hardware
              rafforzano la necessità di avviare inventario CBOM e transizione FIPS 203/204/205 con orizzonte NIST IR 8547 (2030–2035).
            </li>
          </ul>
        </div>

        <div className="bg-[#0E1621] border border-[#F59E0B]/40 rounded-xl p-5 space-y-2.5">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Cosa NON dimostra ancora
          </h3>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
            <li>
              <strong>NON è un computer quantistico universale tollerante agli errori (FTQC):</strong> la fedeltà
              dei gate inter-chip (~94,75%) è ancora inferiore alle soglie richieste per correzione errori scalabile
              a bassa ridondanza.
            </li>
            <li>
              <strong>Non viola RSA/ECC oggi:</strong> non esegue l’algoritmo di Shor su chiavi crittografiche reali;
              la minaccia attuale resta principalmente <em>Harvest Now, Decrypt Later</em> (HNDL).
            </li>
            <li>
              <strong>Non elimina l’overhead di correzione errori:</strong> servono comunque codici qLDPC/superficie,
              controllo classico a bassa latenza e ulteriori miglioramenti dei tassi d’errore.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 32. CERTIFICATI HTTPS POST-QUANTISTICI, MAGNOLIA & CHROME 164
 * ========================================================================== */
export function HttpsMagnoliaChrome164SubPage({
  onNavigateToTool,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#F59E0B]/50 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Avviso Chrome 164 · CA con ECDSA P-256 (Blocco 15 marzo 2027)
          </h2>
          <span className="text-[11px] font-mono text-amber-300">Annuncio Chrome: 3 dic 2026</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Rischio <strong>operativo browser distinto dalla vulnerabilità quantistica</strong>: Chrome ha annunciato il{' '}
          <strong>3 dicembre 2026</strong> che dal <strong>15 marzo 2027 (Chrome 164)</strong> prevede di bloccare le
          catene verso il Chrome Root Store che contengono CA (root, intermedie o cross-cert) con{' '}
          <strong>ECDSA P-256</strong> (~330 CA subordinate e 3 root al 2 dicembre 2026), indipendentemente dalla data
          di emissione o scadenza del certificato finale. I certificati da 90 giorni emessi dal{' '}
          <strong>15 dicembre 2026</strong> rischiano di interrompersi prima della scadenza.
        </p>
        <p className="text-xs text-slate-300 leading-relaxed">
          <strong>Nota importante:</strong> la sola chiave <strong>P-256 del sito (leaf)</strong> non fa scattare questo blocco.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">1. Ispeziona l’intera catena</span>
            <span className="text-slate-300">Verifica root, intermedie e cross-cert (non fermarti al certificato leaf).</span>
          </div>
          <div className="p-3 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">2. Chiedi il piano alla CA</span>
            <span className="text-slate-300">Conferma migrazione della CA verso P-384 o RSA più robusto prima di marzo 2027.</span>
          </div>
          <div className="p-3 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="font-mono font-bold text-[#06B6D4] block">3. Mantieni ACME/TLS agile</span>
            <span className="text-slate-300">Automazione ACME pronta a sostituire catene senza interventi manuali.</span>
          </div>
        </div>
      </div>

      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Certificati HTTPS Post-Quantistici, MTC &amp; Geomys Magnolia
          </h2>
          <span className="text-[11px] font-mono text-slate-400">Roma · Trust atteso 2027</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Abilitare lo scambio chiavi ibrido <strong>X25519MLKEM768</strong> protegge la riservatezza della sessione da
          HNDL, ma <strong>non</strong> rende post-quantistica la firma ECDSA o RSA del certificato. Le firme{' '}
          <strong>ML-DSA-44</strong> sono molto più grandi di ECDSA P-256 (chiave pubblica <strong>1.312 B</strong>,
          firma <strong>2.420 B</strong> contro ~<strong>70 B</strong> di ECDSA P-256), per cui le{' '}
          <strong>Merkle Tree Certificates (MTC)</strong> riducono l’intera catena da ~<strong>13,3 KB</strong> a ~
          <strong>2.300 B</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">ML-DSA-44 vs ECDSA P-256</span>
            <span className="text-base font-bold text-[#06B6D4]">PK 1.312 B · Sig 2.420 B</span>
            <span className="text-[11px] text-slate-400 block">vs ~70 B firma ECDSA P-256</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Merkle Tree Certificates</span>
            <span className="text-base font-bold text-[#00E676]">~13,3 KB → ~2.300 B</span>
            <span className="text-[11px] text-slate-400 block">Catena HTTPS drasticamente ridotta</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Geomys Magnolia (Roma)</span>
            <span className="text-base font-bold text-white">ACME gratuito · Test attivi</span>
            <span className="text-[11px] text-slate-400 block">Trust browser 2027 (nessuna data GA)</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigateToTool('pqc_cbom')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          <span>Verifica la tua catena HTTPS nello Scanner CBOM</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 33. VPN POST-QUANTISTICHE: IL CASO DAUSOS (Surfshark, 16 dic 2026)
 * ========================================================================== */
export function DausosVpnSubPage() {
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#06B6D4]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#06B6D4] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Surfshark Dausos · Protocollo VPN Open Source Post-Quantistico
          </h2>
          <span className="text-[11px] font-mono text-slate-400">Rilasciato: 16 dic 2026</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Il <strong>16 dicembre 2026</strong> Surfshark ha pubblicato in open source il protocollo VPN{' '}
          <strong>Dausos</strong> (codice <strong>Apache 2.0</strong>, specifica <strong>CC-BY-4.0</strong>, con{' '}
          <strong>domande di brevetto dichiarate</strong>). L’architettura impiega cifratura ibrida{' '}
          <strong>ML-KEM-1024 + X25519</strong> per lo scambio chiavi e certificati <strong>ML-DSA-87</strong>{' '}
          (entrambi livello di sicurezza NIST 5).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Scambio Chiavi Ibrido</span>
            <span className="text-base font-bold text-[#00E676]">ML-KEM-1024 + X25519</span>
            <span className="text-[11px] text-slate-400 block">NIST FIPS 203 Livello 5</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Certificati &amp; Firme</span>
            <span className="text-base font-bold text-[#06B6D4]">ML-DSA-87</span>
            <span className="text-[11px] text-slate-400 block">NIST FIPS 204 Livello 5</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Audit Cure53 (feb–mar 2026)</span>
            <span className="text-base font-bold text-[#F59E0B]">0 High / Critical</span>
            <span className="text-[11px] text-slate-400 block">Design evoluto dopo l’audit</span>
          </div>
        </div>
      </div>

      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-2.5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
          Cosa chiedere ai fornitori VPN aziendali
        </h3>
        <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
          <li>Lo scambio chiavi è <strong>ibrido</strong> (es. X25519 + ML-KEM-768/1024) e documentato?</li>
          <li>Anche l’<strong>autenticazione/certificati</strong> migreranno verso ML-DSA (o SLH-DSA), evitando solo il KEM ibrido?</li>
          <li>L’eventuale audit indipendente copre la <strong>versione effettivamente in produzione</strong> o una revisione precedente al design attuale?</li>
          <li>Quali sono le condizioni di <strong>licenza, brevetti e interoperability</strong> (evitando lock-in proprietari)?</li>
        </ul>
      </div>
    </div>
  );
}

/* ============================================================================
 * 34. CASO REALE: CHIAVI ESPOSTE & MIGRAZIONE BITCOIN (DICEMBRE 2026)
 * ========================================================================== */
export function BitcoinExposedKeysSubPage({
  onNavigateToTool,
}: {
  onNavigateToTool: (target: CyberInternalTarget) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="bg-[#0E1621] border border-[#F59E0B]/40 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Chiavi Pubbliche Esposte (secp256k1) · Caso Bitcoin Dicembre 2026
          </h2>
          <span className="text-[11px] font-mono text-slate-400">Dati Chainalysis: 11 dic 2026</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Dopo l’avviso NSA del <strong>2 dicembre 2026</strong>, in circa una settimana sono stati spostati oltre{' '}
          <strong>30 miliardi di dollari in BTC</strong> da indirizzi con chiave pubblica{' '}
          <strong>secp256k1</strong> già esposta sulla blockchain. Secondo <strong>Chainalysis (11 dic 2026)</strong>,
          la quota complessiva esposta è scesa dal <strong>35,9%</strong> al <strong>33%</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Avviso NSA</span>
            <span className="text-lg font-bold text-[#F59E0B]">2 dic 2026</span>
            <span className="text-[11px] text-slate-400 block">Catalizzatore della migrazione</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">BTC spostati (~1 settimana)</span>
            <span className="text-lg font-bold text-[#06B6D4]">&gt; 30 mld $</span>
            <span className="text-[11px] text-slate-400 block">Da indirizzi con chiave pubblica esposta</span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#06090E] border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase text-slate-500 block">Quota esposta (Chainalysis)</span>
            <span className="text-lg font-bold text-[#00E676]">35,9% → 33%</span>
            <span className="text-[11px] text-slate-400 block">Aggiornamento 11 dicembre 2026</span>
          </div>
        </div>
      </div>

      <div className="bg-[#0E1621] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
          Lezione operativa per imprese e istituzioni
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Quando si diffonde un allarme crittografico, le migrazioni d’emergenza concentrano costi, errori operativi e
          rischi di blocco del servizio. La difesa efficace consiste nell’<strong>inventariare</strong> (CBOM) tutte le
          chiavi pubbliche esposte (RSA, ECDSA P-256, <strong>secp256k1</strong>) e predisporre procedure di{' '}
          <strong>rotazione ordinata prima di una crisi</strong>.
        </p>
        <button
          type="button"
          onClick={() => onNavigateToTool('pqc_cbom')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
        >
          <span>Individua chiavi secp256k1 ed ECC nello Scanner CBOM</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

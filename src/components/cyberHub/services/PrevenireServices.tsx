import React, { useState } from 'react';
import { CheckCircle2, Download, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import {
  type AgilityTestEntry,
  type AntiPhishingCheckEntry,
  type BackupTestEntry,
  type CyberHubOpsState,
  type MigrationActionEntry,
  type OpsServiceMeta,
  downloadOpsFile,
  toCsv,
} from '../../../lib/cyberHubServicesStore';
import { ServiceCardFrame } from './ServiceCardFrame';

interface Props {
  services: OpsServiceMeta[];
  opsState: CyberHubOpsState;
  onUpdateState: (updater: (prev: CyberHubOpsState) => CyberHubOpsState) => void;
  onOpenModuleById: (id: number) => void;
  relevanceLabel: (serviceId: OpsServiceMeta['id']) => { text: string; cls: string } | null;
}

const AGILITY_QUESTIONS = [
  { key: 'configDriven', label: 'Algoritmi cambiabili da configurazione senza riscrivere il codice' },
  { key: 'inventory', label: 'Elenco aggiornato di librerie, chiavi e certificati' },
  { key: 'hybridReady', label: 'Supporto per modalità ibride (classico + PQC)' },
  { key: 'autoRotation', label: 'Rotazione automatica delle chiavi e certificati' },
  { key: 'testEnv', label: 'Ambiente di test dedicato per nuovi algoritmi' },
  { key: 'slaUpgrade', label: 'Clausola contrattuale per aggiornamenti crittografici' },
];

function analyzeSuspiciousText(sender: string, text: string): { score: number; findings: string[] } {
  const hay = `${sender} ${text}`.toLowerCase();
  const findings: string[] = [];
  let score = 5;

  if (/urgente|immediat|entro 24|subito|sospes[oa]|blocc[ao]/i.test(hay)) {
    score += 22;
    findings.push('Leva di urgenza / minaccia blocco account o servizio.');
  }
  if (/iban|bonifico|fattura|pagamento|coordinate|aggiorna.*banca/i.test(hay)) {
    score += 25;
    findings.push('Richiesta modifica pagamento / IBAN / bonifico (rischio BEC).');
  }
  if (/password|pin|otp|codice|credenzial|accedi|verifica.*account/i.test(hay)) {
    score += 25;
    findings.push('Richiesta di credenziali, OTP o accesso tramite link esterno.');
  }
  if (/https?:\/\/[^\s]*(\.ru|\.xyz|\.top|bit\.ly|tinyurl|-\w+\.(com|net))/i.test(hay)) {
    score += 20;
    findings.push('Link accorciato o dominio sospetto rilevato nel testo.');
  }
  if (/voce|ceo|direttore|riservat[oa]|non chiamare|solo email/i.test(hay)) {
    score += 18;
    findings.push('Possibile impersonificazione dirigente / frode AI (evita verifica telefonica).');
  }
  if (sender && !sender.includes('@')) {
    score += 10;
    findings.push('Mittente privo di indirizzo email valido o completo.');
  }

  if (findings.length === 0) {
    findings.push('Nessun pattern tipico rilevato: verificare comunque il mittente su canale ufficiale.');
  }

  return { score: Math.min(100, score), findings };
}

export default function PrevenireServices({
  services,
  opsState,
  onUpdateState,
  onOpenModuleById,
  relevanceLabel,
}: Props) {
  // Migration plan
  const [migTitle, setMigTitle] = useState('');
  const [migOwner, setMigOwner] = useState('CISO / IT');
  const [migDeadline, setMigDeadline] = useState('2027-06-30');
  const [migEvidence, setMigEvidence] = useState('');

  // Vendor crypto-agility
  const [agVendor, setAgVendor] = useState('');
  const [agAnswers, setAgAnswers] = useState<Record<string, boolean>>({
    configDriven: false,
    inventory: true,
    hybridReady: false,
    autoRotation: true,
    testEnv: false,
    slaUpgrade: false,
  });

  // Anti-phishing / AI fraud
  const [phishSender, setPhishSender] = useState('');
  const [phishText, setPhishText] = useState('');

  // Backup restore test
  const [bkSystem, setBkSystem] = useState('ERP / Database principale');
  const [bkRtoTarget, setBkRtoTarget] = useState(4);
  const [bkRtoActual, setBkRtoActual] = useState(3);
  const [bkImmutable, setBkImmutable] = useState(true);
  const [bkNotes, setBkNotes] = useState('');

  const handleAddMigration = () => {
    if (!migTitle.trim()) return;
    const entry: MigrationActionEntry = {
      id: `mig-${Date.now()}`,
      title: migTitle.trim(),
      owner: migOwner.trim() || 'IT',
      deadline: migDeadline,
      evidence: migEvidence.trim() || 'Verbale / report',
      status: 'da_avviare',
    };
    onUpdateState((prev) => ({
      ...prev,
      migrationActions: [...prev.migrationActions, entry],
    }));
    setMigTitle('');
    setMigEvidence('');
  };

  const handleCycleMigrationStatus = (id: string) => {
    const nextMap: Record<MigrationActionEntry['status'], MigrationActionEntry['status']> = {
      da_avviare: 'in_corso',
      in_corso: 'completato',
      completato: 'da_avviare',
    };
    onUpdateState((prev) => ({
      ...prev,
      migrationActions: prev.migrationActions.map((m) =>
        m.id === id ? { ...m, status: nextMap[m.status] } : m
      ),
    }));
  };

  const handleSaveAgility = () => {
    const clean = agVendor.trim();
    if (!clean) return;
    const yes = AGILITY_QUESTIONS.filter((q) => agAnswers[q.key]).length;
    const score = Math.round((yes / AGILITY_QUESTIONS.length) * 100);
    const band: AgilityTestEntry['band'] = score >= 75 ? 'agile' : score >= 45 ? 'parziale' : 'fragile';
    const entry: AgilityTestEntry = {
      id: `ag-${Date.now()}`,
      vendorName: clean,
      score,
      band,
      notes: `${yes}/${AGILITY_QUESTIONS.length} requisiti crypto-agility soddisfatti`,
      testedAtIso: new Date().toISOString(),
    };
    onUpdateState((prev) => ({
      ...prev,
      agilityTests: [entry, ...prev.agilityTests],
    }));
    setAgVendor('');
  };

  const handleCheckPhishing = () => {
    if (!phishText.trim()) return;
    const { score, findings } = analyzeSuspiciousText(phishSender, phishText);
    const level: AntiPhishingCheckEntry['level'] =
      score >= 60 ? 'alto' : score >= 30 ? 'medio' : 'basso';
    const entry: AntiPhishingCheckEntry = {
      id: `ph-${Date.now()}`,
      sender: phishSender.trim() || '(non specificato)',
      excerpt: phishText.trim().slice(0, 120),
      riskScore: score,
      level,
      findings,
      checkedAtIso: new Date().toISOString(),
    };
    onUpdateState((prev) => ({
      ...prev,
      antiPhishingChecks: [entry, ...prev.antiPhishingChecks].slice(0, 15),
    }));
  };

  const handleSaveBackupTest = () => {
    const outcome: BackupTestEntry['outcome'] =
      bkImmutable && bkRtoActual <= bkRtoTarget
        ? 'superato'
        : bkRtoActual <= bkRtoTarget * 1.5
        ? 'parziale'
        : 'fallito';
    const entry: BackupTestEntry = {
      id: `bk-${Date.now()}`,
      system: bkSystem.trim() || 'Sistema',
      dateIso: new Date().toISOString().slice(0, 10),
      rtoTargetHours: bkRtoTarget,
      rtoActualHours: bkRtoActual,
      immutableCopy: bkImmutable,
      outcome,
      notes: bkNotes.trim(),
    };
    onUpdateState((prev) => ({
      ...prev,
      backupTests: [entry, ...prev.backupTests],
    }));
    setBkNotes('');
  };

  const renderService = (meta: OpsServiceMeta) => {
    const rel = relevanceLabel(meta.id);

    if (meta.id === 'migration_plan') {
      const done = opsState.migrationActions.filter((m) => m.status === 'completato').length;
      const pct = opsState.migrationActions.length
        ? Math.round((done / opsState.migrationActions.length) * 100)
        : 0;
      return (
        <ServiceCardFrame
          key={meta.id}
          id={`ops-service-${meta.id}`}
          title={meta.titleIt}
          linkedModuleCode={meta.linkedModuleCode}
          linkedModuleId={meta.linkedModuleId}
          relevance={rel}
          onOpenModuleById={onOpenModuleById}
          actions={
            <button
              type="button"
              onClick={() =>
                downloadOpsFile(
                  `Piano_Migrazione_PQC_${new Date().toISOString().slice(0, 10)}.csv`,
                  toCsv(
                    ['Azione', 'Responsabile', 'Scadenza', 'Prova', 'Stato'],
                    opsState.migrationActions.map((m) => [
                      m.title,
                      m.owner,
                      m.deadline,
                      m.evidence,
                      m.status,
                    ])
                  ),
                  'text/csv'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Scarica CSV</span>
            </button>
          }
        >
          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div className="h-full bg-emerald-400 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-emerald-300 font-bold">{done}/{opsState.migrationActions.length} ({pct}%)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              placeholder="Azione da eseguire"
              value={migTitle}
              onChange={(e) => setMigTitle(e.target.value)}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            />
            <input
              type="text"
              placeholder="Responsabile"
              value={migOwner}
              onChange={(e) => setMigOwner(e.target.value)}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            />
            <input
              type="date"
              value={migDeadline}
              onChange={(e) => setMigDeadline(e.target.value)}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Prova"
                value={migEvidence}
                onChange={(e) => setMigEvidence(e.target.value)}
                className="flex-1 min-w-0 bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={handleAddMigration}
                className="px-2.5 py-1.5 rounded-lg bg-[#10B981] text-[#06090E] font-bold cursor-pointer"
                aria-label="Aggiungi azione"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            {opsState.migrationActions.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800"
              >
                <div>
                  <p className="text-white font-medium">{m.title}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {m.owner} · entro {m.deadline} · prova: {m.evidence}
                  </p>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <button
                    type="button"
                    onClick={() => handleCycleMigrationStatus(m.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      m.status === 'completato'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : m.status === 'in_corso'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {m.status === 'completato' ? 'COMPLETATO' : m.status === 'in_corso' ? 'IN CORSO' : 'DA AVVIARE'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((prev) => ({
                        ...prev,
                        migrationActions: prev.migrationActions.filter((x) => x.id !== m.id),
                      }))
                    }
                    className="text-slate-500 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ServiceCardFrame>
      );
    }

    if (meta.id === 'vendor_agility') {
      return (
        <ServiceCardFrame
          key={meta.id}
          id={`ops-service-${meta.id}`}
          title={meta.titleIt}
          linkedModuleCode={meta.linkedModuleCode}
          linkedModuleId={meta.linkedModuleId}
          relevance={rel}
          onOpenModuleById={onOpenModuleById}
          actions={
            <button
              type="button"
              onClick={() =>
                downloadOpsFile(
                  `Crypto_Agility_Fornitori_${new Date().toISOString().slice(0, 10)}.json`,
                  JSON.stringify(opsState.agilityTests, null, 2)
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Scarica JSON</span>
            </button>
          }
        >
          <input
            type="text"
            placeholder="Nome fornitore / piattaforma"
            value={agVendor}
            onChange={(e) => setAgVendor(e.target.value)}
            className="w-full sm:max-w-sm bg-[#06090E] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
            {AGILITY_QUESTIONS.map((q) => (
              <label key={q.key} className="flex items-start gap-2 p-2 rounded-lg bg-[#06090E] border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(agAnswers[q.key])}
                  onChange={(e) => setAgAnswers((p) => ({ ...p, [q.key]: e.target.checked }))}
                  className="mt-0.5"
                />
                <span className="text-slate-200">{q.label}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSaveAgility}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Calcola punteggio agility</span>
          </button>
          {opsState.agilityTests.length > 0 && (
            <div className="space-y-1.5 text-xs">
              {opsState.agilityTests.map((t) => (
                <div key={t.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800">
                  <span className="text-white">{t.vendorName} <span className="text-slate-400 text-[11px]">({t.notes})</span></span>
                  <span className="font-mono font-bold text-cyan-300">{t.score}/100 · {t.band.toUpperCase()}</span>
                </div>
              ))}
            </div>
          )}
        </ServiceCardFrame>
      );
    }

    if (meta.id === 'antiphishing_ai') {
      return (
        <ServiceCardFrame
          key={meta.id}
          id={`ops-service-${meta.id}`}
          title={meta.titleIt}
          linkedModuleCode={meta.linkedModuleCode}
          linkedModuleId={meta.linkedModuleId}
          relevance={rel}
          onOpenModuleById={onOpenModuleById}
          actions={
            <button
              type="button"
              onClick={() =>
                downloadOpsFile(
                  `Verifiche_Antiphishing_${new Date().toISOString().slice(0, 10)}.json`,
                  JSON.stringify(opsState.antiPhishingChecks, null, 2)
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Scarica JSON</span>
            </button>
          }
        >
          <input
            type="text"
            placeholder="Mittente / numero / dominio dichiarato"
            value={phishSender}
            onChange={(e) => setPhishSender(e.target.value)}
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
          />
          <textarea
            rows={3}
            placeholder="Incolla qui email, messaggio o testo fattura sospetto (analisi 100% locale, nessun invio a Gemini)..."
            value={phishText}
            onChange={(e) => setPhishText(e.target.value)}
            className="w-full bg-[#06090E] border border-slate-700 rounded-lg p-3 text-xs text-white"
          />
          <button
            type="button"
            onClick={handleCheckPhishing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Analizza localmente</span>
          </button>
          {opsState.antiPhishingChecks.length > 0 && (
            <div className="space-y-2 text-xs">
              {opsState.antiPhishingChecks.slice(0, 3).map((c) => (
                <div key={c.id} className="rounded-lg bg-[#06090E] border border-slate-800 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-slate-300 truncate">{c.sender}</span>
                    <span
                      className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                        c.level === 'alto'
                          ? 'bg-red-500/20 text-red-300'
                          : c.level === 'medio'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {c.riskScore}/100 · {c.level.toUpperCase()}
                    </span>
                  </div>
                  <ul className="list-disc pl-4 text-[11px] text-slate-200 space-y-0.5">
                    {c.findings.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </ServiceCardFrame>
      );
    }

    // backup_restore
    return (
      <ServiceCardFrame
        key={meta.id}
        id={`ops-service-${meta.id}`}
        title={meta.titleIt}
        linkedModuleCode={meta.linkedModuleCode}
        linkedModuleId={meta.linkedModuleId}
        relevance={rel}
        onOpenModuleById={onOpenModuleById}
        actions={
          <button
            type="button"
            onClick={() =>
              downloadOpsFile(
                `Test_Backup_Ripristino_${new Date().toISOString().slice(0, 10)}.csv`,
                toCsv(
                  ['Sistema', 'Data', 'RTO Target (h)', 'RTO Reale (h)', 'Immutabile', 'Esito', 'Note'],
                  opsState.backupTests.map((b) => [
                    b.system,
                    b.dateIso,
                    b.rtoTargetHours,
                    b.rtoActualHours,
                    b.immutableCopy ? 'Sì' : 'No',
                    b.outcome,
                    b.notes,
                  ])
                ),
                'text/csv'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Scarica CSV</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <input
            type="text"
            placeholder="Sistema testato"
            value={bkSystem}
            onChange={(e) => setBkSystem(e.target.value)}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <input
            type="number"
            min={0.5}
            step={0.5}
            value={bkRtoTarget}
            onChange={(e) => setBkRtoTarget(Number(e.target.value))}
            title="RTO target (ore)"
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          />
          <input
            type="number"
            min={0.5}
            step={0.5}
            value={bkRtoActual}
            onChange={(e) => setBkRtoActual(Number(e.target.value))}
            title="RTO reale (ore)"
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          />
          <label className="inline-flex items-center gap-2 text-slate-200 px-2">
            <input
              type="checkbox"
              checked={bkImmutable}
              onChange={(e) => setBkImmutable(e.target.checked)}
            />
            <span>Copia immutabile</span>
          </label>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            placeholder="Note verifica ripristino..."
            value={bkNotes}
            onChange={(e) => setBkNotes(e.target.value)}
            className="flex-1 min-w-[200px] bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <button
            type="button"
            onClick={handleSaveBackupTest}
            className="px-3.5 py-1.5 rounded-lg bg-[#10B981] hover:bg-emerald-400 text-[#06090E] font-mono font-bold cursor-pointer"
          >
            Registra esito prova
          </button>
        </div>
        {opsState.backupTests.length > 0 && (
          <div className="space-y-1.5 text-xs">
            {opsState.backupTests.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800">
                <span className="text-white">{b.system} <span className="text-slate-400 font-mono text-[10px]">· {b.dateIso} · RTO {b.rtoActualHours}h / {b.rtoTargetHours}h</span></span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                  b.outcome === 'superato' ? 'bg-emerald-500/20 text-emerald-300' : b.outcome === 'parziale' ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {b.outcome.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </ServiceCardFrame>
    );
  };

  return <div className="space-y-4">{services.map(renderService)}</div>;
}

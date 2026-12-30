import React, { useState } from 'react';
import { AlertTriangle, Download, ExternalLink, Plus, Trash2 } from 'lucide-react';
import type { CyberInternalTarget } from '../../../data/cyberHubModules';
import {
  type CyberHubOpsState,
  type EvidenceEntry,
  type IncidentPlanEntry,
  type OpsServiceMeta,
  downloadOpsFile,
  toCsv,
} from '../../../lib/cyberHubServicesStore';
import { ServiceCardFrame } from './ServiceCardFrame';

interface Props {
  services: OpsServiceMeta[];
  opsState: CyberHubOpsState;
  onUpdateState: (updater: (prev: CyberHubOpsState) => CyberHubOpsState) => void;
  onOpenTool: (target: CyberInternalTarget) => void;
  onOpenModuleById: (id: number) => void;
  relevanceLabel: (serviceId: OpsServiceMeta['id']) => { text: string; cls: string } | null;
}

const INCIDENT_STEPS = [
  'Contenimento immediato del sistema coinvolto',
  'Conservazione log e prove forensi',
  'Valutazione impatto su dati personali / servizi essenziali',
  'Preavviso CSIRT / Autorità entro 24 ore',
  'Notifica formale completa entro 72 ore',
  'Relazione finale e lezioni apprese entro 1 mese',
];

export default function TutelarsiServices({
  services,
  opsState,
  onUpdateState,
  onOpenTool,
  onOpenModuleById,
  relevanceLabel,
}: Props) {
  // Vault log
  const [vaultLabel, setVaultLabel] = useState('');
  const [vaultCategory, setVaultCategory] = useState('Contratto / Legale');

  // Evidence register
  const [evTitle, setEvTitle] = useState('');
  const [evCat, setEvCat] = useState<EvidenceEntry['category']>('Report');
  const [evOwner, setEvOwner] = useState('CISO / Auditor');
  const [evRef, setEvRef] = useState('');

  // Incident NIS2/DORA
  const [incTitle, setIncTitle] = useState('');
  const [incSystem, setIncSystem] = useState('');
  const [incSeverity, setIncSeverity] = useState<IncidentPlanEntry['severity']>('alta');
  const [incRegime, setIncRegime] = useState<IncidentPlanEntry['regime']>('NIS2 + DORA');
  const [incSummary, setIncSummary] = useState('');

  const handleAddVaultLog = () => {
    if (!vaultLabel.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      vaultLogs: [
        {
          id: `vl-${Date.now()}`,
          fileLabel: vaultLabel.trim(),
          category: vaultCategory,
          storedAtIso: new Date().toISOString().slice(0, 10),
          notes: 'Cifrato localmente con Cassaforte PQC',
        },
        ...prev.vaultLogs,
      ],
    }));
    setVaultLabel('');
  };

  const handleAddEvidence = () => {
    if (!evTitle.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      evidenceRegister: [
        {
          id: `ev-${Date.now()}`,
          title: evTitle.trim(),
          category: evCat,
          dateIso: new Date().toISOString().slice(0, 10),
          owner: evOwner.trim() || 'CISO',
          reference: evRef.trim() || 'Archivio interno',
        },
        ...prev.evidenceRegister,
      ],
    }));
    setEvTitle('');
    setEvRef('');
  };

  const handleImportFromOps = () => {
    const newItems: EvidenceEntry[] = [];
    const today = new Date().toISOString().slice(0, 10);
    if (opsState.cbomHistory[0]) {
      newItems.push({
        id: `ev-imp-cbom-${Date.now()}`,
        title: `Scansione CBOM (${opsState.cbomHistory[0].pqcReadinessPercent}% readiness)`,
        category: 'Report',
        dateIso: opsState.cbomHistory[0].dateIso.slice(0, 10),
        owner: 'CISO / IT',
        reference: `Asset: ${opsState.cbomHistory[0].totalAssets}`,
      });
    }
    if (opsState.certChecks[0]) {
      newItems.push({
        id: `ev-imp-cert-${Date.now()}`,
        title: `Verifica TLS ${opsState.certChecks[0].domain} (${opsState.certChecks[0].score}/100)`,
        category: 'Test',
        dateIso: today,
        owner: 'IT / Sistemi',
        reference: opsState.certChecks[0].keyCurve,
      });
    }
    if (opsState.backupTests[0]) {
      newItems.push({
        id: `ev-imp-bk-${Date.now()}`,
        title: `Test backup ${opsState.backupTests[0].system}: ${opsState.backupTests[0].outcome}`,
        category: 'Test',
        dateIso: opsState.backupTests[0].dateIso,
        owner: 'IT Operations',
        reference: `RTO ${opsState.backupTests[0].rtoActualHours}h`,
      });
    }
    if (newItems.length > 0) {
      onUpdateState((prev) => ({
        ...prev,
        evidenceRegister: [...newItems, ...prev.evidenceRegister],
      }));
    }
  };

  const handleCreateIncident = () => {
    if (!incTitle.trim()) return;
    const now = new Date();
    const plusHours = (h: number) => new Date(now.getTime() + h * 3600 * 1000).toISOString();
    const entry: IncidentPlanEntry = {
      id: `inc-${Date.now()}`,
      title: incTitle.trim(),
      severity: incSeverity,
      detectedAtIso: now.toISOString(),
      earlyWarning24hIso: plusHours(24),
      notification72hIso: plusHours(72),
      finalReport30dIso: plusHours(24 * 30),
      affectedSystem: incSystem.trim() || 'Sistema non specificato',
      regime: incRegime,
      stepsDone: [],
      summary: incSummary.trim(),
    };
    onUpdateState((prev) => ({
      ...prev,
      incidents: [entry, ...prev.incidents],
    }));
    setIncTitle('');
    setIncSystem('');
    setIncSummary('');
  };

  const renderService = (meta: OpsServiceMeta) => {
    const rel = relevanceLabel(meta.id);

    if (meta.id === 'pqc_vault') {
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
              onClick={() => onOpenTool('pqc_locker')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Apri Cassaforte PQC</span>
            </button>
          }
        >
          <p className="text-xs text-slate-300">
            Riusa direttamente la Cassaforte PQC di Quantum Engine senza duplicazioni. Qui puoi annotare localmente quali documenti hai protetto (solo etichette, mai il contenuto o la chiave).
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              placeholder="Etichetta file cifrato (es. Backup_Bilancio_2026)"
              value={vaultLabel}
              onChange={(e) => setVaultLabel(e.target.value)}
              className="flex-1 min-w-[200px] bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            />
            <select
              value={vaultCategory}
              onChange={(e) => setVaultCategory(e.target.value)}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            >
              <option>Contratto / Legale</option>
              <option>Backup / Database</option>
              <option>Dati Personali</option>
              <option>Proprietà Intellettuale</option>
            </select>
            <button
              type="button"
              onClick={handleAddVaultLog}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 font-mono font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Annota</span>
            </button>
          </div>
          {opsState.vaultLogs.length > 0 && (
            <div className="space-y-1.5 text-xs">
              {opsState.vaultLogs.map((v) => (
                <div key={v.id} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#06090E] border border-slate-800">
                  <span className="text-white">{v.fileLabel} <span className="text-slate-400 font-mono text-[10px]">· {v.category} · {v.storedAtIso}</span></span>
                  <button
                    type="button"
                    onClick={() => onUpdateState((prev) => ({ ...prev, vaultLogs: prev.vaultLogs.filter((x) => x.id !== v.id) }))}
                    className="text-slate-500 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </ServiceCardFrame>
      );
    }

    if (meta.id === 'evidence_register') {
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
            <>
              <button
                type="button"
                onClick={handleImportFromOps}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 text-xs font-mono font-bold cursor-pointer"
              >
                Importa da servizi usati
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadOpsFile(
                    `Registro_Prove_Auditor_${new Date().toISOString().slice(0, 10)}.csv`,
                    toCsv(
                      ['Titolo', 'Categoria', 'Data', 'Responsabile', 'Riferimento'],
                      opsState.evidenceRegister.map((e) => [e.title, e.category, e.dateIso, e.owner, e.reference])
                    ),
                    'text/csv'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Scarica CSV</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadOpsFile(
                    `Registro_Prove_Auditor_${new Date().toISOString().slice(0, 10)}.json`,
                    JSON.stringify(opsState.evidenceRegister, null, 2)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Scarica JSON</span>
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              placeholder="Titolo prova / decisione"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            />
            <select
              value={evCat}
              onChange={(e) => setEvCat(e.target.value as EvidenceEntry['category'])}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            >
              <option>Report</option>
              <option>Decisione</option>
              <option>Scadenza</option>
              <option>Test</option>
              <option>Incidente</option>
            </select>
            <input
              type="text"
              placeholder="Responsabile"
              value={evOwner}
              onChange={(e) => setEvOwner(e.target.value)}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Riferimento"
                value={evRef}
                onChange={(e) => setEvRef(e.target.value)}
                className="flex-1 min-w-0 bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={handleAddEvidence}
                className="px-2.5 py-1.5 rounded-lg bg-[#06B6D4] text-[#06090E] font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            {opsState.evidenceRegister.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800">
                <div>
                  <p className="text-white font-medium">{e.title}</p>
                  <p className="text-[11px] font-mono text-slate-400">{e.category} · {e.dateIso} · {e.owner} · {e.reference}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateState((prev) => ({ ...prev, evidenceRegister: prev.evidenceRegister.filter((x) => x.id !== e.id) }))}
                  className="text-slate-500 hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </ServiceCardFrame>
      );
    }

    // incident_nis2_dora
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
                `Relazione_Incidenti_NIS2_DORA_${new Date().toISOString().slice(0, 10)}.json`,
                JSON.stringify(opsState.incidents, null, 2)
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Scarica relazione finale (JSON)</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          <input
            type="text"
            placeholder="Titolo incidente"
            value={incTitle}
            onChange={(e) => setIncTitle(e.target.value)}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <input
            type="text"
            placeholder="Sistema coinvolto"
            value={incSystem}
            onChange={(e) => setIncSystem(e.target.value)}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <select
            value={incSeverity}
            onChange={(e) => setIncSeverity(e.target.value as IncidentPlanEntry['severity'])}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          >
            <option value="media">Severità media</option>
            <option value="alta">Severità alta</option>
            <option value="critica">Severità critica</option>
          </select>
          <select
            value={incRegime}
            onChange={(e) => setIncRegime(e.target.value as IncidentPlanEntry['regime'])}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          >
            <option>NIS2 + DORA</option>
            <option>NIS2</option>
            <option>DORA</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            placeholder="Sintesi iniziale / azioni immediate..."
            value={incSummary}
            onChange={(e) => setIncSummary(e.target.value)}
            className="flex-1 min-w-[200px] bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <button
            type="button"
            onClick={handleCreateIncident}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#06090E] font-mono font-bold cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Avvia timeline 24/72h</span>
          </button>
        </div>
        {opsState.incidents.length > 0 && (
          <div className="space-y-3 text-xs">
            {opsState.incidents.map((inc) => (
              <div key={inc.id} className="rounded-lg border border-amber-500/40 bg-[#06090E] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-white">{inc.title} · <span className="text-slate-400 font-mono font-normal">{inc.affectedSystem}</span></span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                    {inc.regime} · {inc.severity.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                  <div className="p-2 rounded bg-red-950/25 border border-red-500/35 text-red-200">
                    <strong>24h Preavviso:</strong><br />{new Date(inc.earlyWarning24hIso).toLocaleString('it-IT')}
                  </div>
                  <div className="p-2 rounded bg-amber-950/25 border border-amber-500/35 text-amber-200">
                    <strong>72h Notifica formale:</strong><br />{new Date(inc.notification72hIso).toLocaleString('it-IT')}
                  </div>
                  <div className="p-2 rounded bg-cyan-950/25 border border-cyan-500/35 text-cyan-200">
                    <strong>30gg Relazione finale:</strong><br />{new Date(inc.finalReport30dIso).toLocaleString('it-IT')}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {INCIDENT_STEPS.map((st) => {
                    const checked = inc.stepsDone.includes(st);
                    return (
                      <label key={st} className="flex items-start gap-2 text-[11px] text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            onUpdateState((prev) => ({
                              ...prev,
                              incidents: prev.incidents.map((item) =>
                                item.id === inc.id
                                  ? {
                                      ...item,
                                      stepsDone: checked
                                        ? item.stepsDone.filter((s) => s !== st)
                                        : [...item.stepsDone, st],
                                    }
                                  : item
                              ),
                            }))
                          }
                        />
                        <span className={checked ? 'line-through text-slate-500' : ''}>{st}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </ServiceCardFrame>
    );
  };

  return <div className="space-y-4">{services.map(renderService)}</div>;
}

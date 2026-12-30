import React, { useState } from 'react';
import { Calendar, Download, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import type { CyberUserProfileId } from '../../../data/cyberHubProfiles';
import {
  type ArchiveRiskEntry,
  type CyberHubOpsState,
  type HndlSimEntry,
  type OpsServiceMeta,
  downloadOpsFile,
  toCsv,
} from '../../../lib/cyberHubServicesStore';
import { ServiceCardFrame } from './ServiceCardFrame';

interface Props {
  services: OpsServiceMeta[];
  opsState: CyberHubOpsState;
  onUpdateState: (updater: (prev: CyberHubOpsState) => CyberHubOpsState) => void;
  profileId: CyberUserProfileId | null;
  onOpenModuleById: (id: number) => void;
  relevanceLabel: (serviceId: OpsServiceMeta['id']) => { text: string; cls: string } | null;
}

const REG_CALENDAR = [
  { id: 'dora-ict', date: '2025-01 / continuo', norm: 'DORA', title: 'Registro fornitori ICT critici e test resilienza', profiles: ['banca-finanza', 'grande-azienda', 'dirigente-non-tecnico', 'ciso-it'] },
  { id: 'nis2-reg', date: '2026-Q1 / continuo', norm: 'NIS2', title: 'Gestione rischi, notifiche incidenti 24/72h e formazione organi', profiles: ['grande-azienda', 'pubblica-amministrazione', 'pmi', 'ciso-it', 'banca-finanza'] },
  { id: 'browser-2027', date: '2027-01', norm: 'TLS / Browser', title: 'Verifica certificati HTTPS 256-bit / scambio ibrido PQC', profiles: ['startup-tech', 'ciso-it', 'banca-finanza', 'grande-azienda', 'pubblica-amministrazione'] },
  { id: 'cra-2027', date: '2027-12', norm: 'CRA', title: 'SBOM obbligatorio e gestione vulnerabilità prodotti digitali', profiles: ['startup-tech', 'grande-azienda', 'ciso-it', 'pmi'] },
  { id: 'eu-pqc-2030', date: '2030-12', norm: 'Roadmap UE PQC', title: 'Obiettivo UE migrazione sistemi ad alto rischio verso PQC', profiles: ['banca-finanza', 'pubblica-amministrazione', 'grande-azienda', 'ciso-it', 'dirigente-non-tecnico'] },
  { id: 'gdpr-review', date: 'Annuale', norm: 'GDPR', title: 'Verifica cifratura archivi personali e data retention', profiles: ['studio-professionale', 'pubblica-amministrazione', 'pmi', 'privato', 'grande-azienda'] },
];

export default function PrevedereServices({
  services,
  opsState,
  onUpdateState,
  profileId,
  onOpenModuleById,
  relevanceLabel,
}: Props) {
  // HNDL simulator
  const [archiveType, setArchiveType] = useState('Contratti e dati clienti');
  const [retentionYears, setRetentionYears] = useState(10);
  const [sensitivity, setSensitivity] = useState<HndlSimEntry['sensitivity']>('alta');
  const [crqcYears, setCrqcYears] = useState(8);
  const [migrationYears, setMigrationYears] = useState(3);

  // Archive risk
  const [archName, setArchName] = useState('');
  const [archAlgo, setArchAlgo] = useState('RSA-2048');
  const [archYears, setArchYears] = useState(7);
  const [archCrit, setArchCrit] = useState<'bassa' | 'media' | 'alta'>('alta');
  const [archExposed, setArchExposed] = useState(false);

  const handleRunHndl = () => {
    const sensWeight = { bassa: 15, media: 30, alta: 45, critica: 60 }[sensitivity];
    const moscaViolated = retentionYears + migrationYears > crqcYears;
    const gap = retentionYears + migrationYears - crqcYears;
    const rawScore = sensWeight + Math.max(0, Math.min(40, gap * 5 + (moscaViolated ? 12 : 0)));
    const riskScore = Math.max(5, Math.min(100, Math.round(rawScore)));
    const level: HndlSimEntry['level'] =
      riskScore >= 80 ? 'critico' : riskScore >= 60 ? 'alto' : riskScore >= 35 ? 'medio' : 'basso';

    const entry: HndlSimEntry = {
      id: `hndl-${Date.now()}`,
      archiveType: archiveType.trim() || 'Archivio dati',
      retentionYears,
      sensitivity,
      crqcYears,
      migrationYears,
      riskScore,
      level,
      moscaViolated,
      simulatedAtIso: new Date().toISOString(),
    };
    onUpdateState((prev) => ({ ...prev, hndlSims: [entry, ...prev.hndlSims].slice(0, 20) }));
  };

  const handleAddArchive = () => {
    const clean = archName.trim();
    if (!clean) return;
    const algoPenalty = archAlgo.includes('RSA') || archAlgo.includes('ECC') || archAlgo.includes('SHA-1') ? 35 : archAlgo.includes('ML-') ? 5 : 15;
    const critPts = { bassa: 10, media: 25, alta: 40 }[archCrit];
    const expPts = archExposed ? 15 : 0;
    const retPts = Math.min(15, archYears);
    const score = Math.min(100, algoPenalty + critPts + expPts + retPts);
    const priority: ArchiveRiskEntry['priority'] = score >= 70 ? 'P1' : score >= 45 ? 'P2' : 'P3';

    onUpdateState((prev) => ({
      ...prev,
      archiveRisks: [
        {
          id: `ar-${Date.now()}`,
          name: clean,
          algorithm: archAlgo,
          retentionYears: archYears,
          criticality: archCrit,
          internetExposed: archExposed,
          score,
          priority,
        },
        ...prev.archiveRisks,
      ].sort((a, b) => b.score - a.score),
    }));
    setArchName('');
  };

  const sortedCalendar = [...REG_CALENDAR].sort((a, b) => {
    if (!profileId) return 0;
    const am = a.profiles.includes(profileId) ? 0 : 1;
    const bm = b.profiles.includes(profileId) ? 0 : 1;
    return am - bm;
  });

  const renderService = (meta: OpsServiceMeta) => {
    const rel = relevanceLabel(meta.id);

    if (meta.id === 'hndl_simulator') {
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
                  `Simulazioni_HNDL_${new Date().toISOString().slice(0, 10)}.json`,
                  JSON.stringify(opsState.hndlSims, null, 2)
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Scarica JSON</span>
            </button>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Tipo archivio</span>
              <input
                type="text"
                value={archiveType}
                onChange={(e) => setArchiveType(e.target.value)}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Anni conservazione (X)</span>
              <input
                type="number"
                min={1}
                max={50}
                value={retentionYears}
                onChange={(e) => setRetentionYears(Number(e.target.value))}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Anni migrazione (Y)</span>
              <input
                type="number"
                min={1}
                max={15}
                value={migrationYears}
                onChange={(e) => setMigrationYears(Number(e.target.value))}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Orizzonte CRQC (Z)</span>
              <input
                type="number"
                min={3}
                max={25}
                value={crqcYears}
                onChange={(e) => setCrqcYears(Number(e.target.value))}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Sensibilità dati</span>
              <select
                value={sensitivity}
                onChange={(e) => setSensitivity(e.target.value as HndlSimEntry['sensitivity'])}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              >
                <option value="bassa">Bassa</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
                <option value="critica">Critica</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={handleRunHndl}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-amber-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Calcola rischio HNDL</span>
          </button>

          {opsState.hndlSims.length > 0 && (
            <div className="space-y-1.5 text-xs">
              {opsState.hndlSims.slice(0, 4).map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800"
                >
                  <div>
                    <p className="text-white font-medium">{s.archiveType}</p>
                    <p className="text-[11px] font-mono text-slate-400">
                      Mosca: {s.retentionYears}+{s.migrationYears}={s.retentionYears + s.migrationYears} vs Z={s.crqcYears} ({s.moscaViolated ? 'ESPOSTO OGGI' : 'MARGINE DISPONIBILE'})
                    </p>
                  </div>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                      s.level === 'critico' || s.level === 'alto'
                        ? 'bg-red-500/20 text-red-300'
                        : s.level === 'medio'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {s.riskScore}/100 · {s.level.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ServiceCardFrame>
      );
    }

    if (meta.id === 'regulatory_calendar') {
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
                  `Calendario_Scadenze_${new Date().toISOString().slice(0, 10)}.csv`,
                  toCsv(
                    ['Scadenza', 'Normativa', 'Azione', 'Completata'],
                    sortedCalendar.map((item) => [
                      item.date,
                      item.norm,
                      item.title,
                      opsState.completedRegIds.includes(item.id) ? 'Sì' : 'No',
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
          <div className="space-y-2 text-xs">
            {sortedCalendar.map((item) => {
              const done = opsState.completedRegIds.includes(item.id);
              const isRelevant = profileId ? item.profiles.includes(profileId) : false;
              return (
                <label
                  key={item.id}
                  className={`flex items-start justify-between gap-3 p-2.5 rounded-lg border cursor-pointer ${
                    done
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-[#06090E] border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          completedRegIds: done
                            ? prev.completedRegIds.filter((x) => x !== item.id)
                            : [...prev.completedRegIds, item.id],
                        }))
                      }
                      className="mt-0.5"
                    />
                    <div>
                      <p className={`font-medium ${done ? 'line-through text-slate-400' : 'text-white'}`}>
                        {item.title}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {item.date}
                        </span>
                        <span className="text-cyan-300">{item.norm}</span>
                      </p>
                    </div>
                  </div>
                  {isRelevant && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold shrink-0">
                      Profilo
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </ServiceCardFrame>
      );
    }

    // archive_risk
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
                `Rischio_Archivi_${new Date().toISOString().slice(0, 10)}.csv`,
                toCsv(
                  ['Archivio', 'Algoritmo', 'Anni', 'Criticità', 'Esposto', 'Punteggio', 'Priorità'],
                  opsState.archiveRisks.map((a) => [
                    a.name,
                    a.algorithm,
                    a.retentionYears,
                    a.criticality,
                    a.internetExposed ? 'Sì' : 'No',
                    a.score,
                    a.priority,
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
          <input
            type="text"
            placeholder="Nome archivio"
            value={archName}
            onChange={(e) => setArchName(e.target.value)}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <select
            value={archAlgo}
            onChange={(e) => setArchAlgo(e.target.value)}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          >
            <option>RSA-2048</option>
            <option>ECC P-256</option>
            <option>AES-256</option>
            <option>ML-KEM-768 (ibrido)</option>
          </select>
          <input
            type="number"
            min={1}
            max={50}
            value={archYears}
            onChange={(e) => setArchYears(Number(e.target.value))}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          />
          <select
            value={archCrit}
            onChange={(e) => setArchCrit(e.target.value as 'bassa' | 'media' | 'alta')}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          >
            <option value="alta">Criticità alta</option>
            <option value="media">Criticità media</option>
            <option value="bassa">Criticità bassa</option>
          </select>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1 text-[11px] text-slate-300">
              <input
                type="checkbox"
                checked={archExposed}
                onChange={(e) => setArchExposed(e.target.checked)}
              />
              <span>Web</span>
            </label>
            <button
              type="button"
              onClick={handleAddArchive}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] font-mono font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Aggiungi</span>
            </button>
          </div>
        </div>
        <div className="space-y-1.5 text-xs">
          {opsState.archiveRisks.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800"
            >
              <span className="text-white">
                {a.name}{' '}
                <span className="text-slate-400 font-mono text-[10px]">
                  · {a.algorithm} · {a.retentionYears} anni
                </span>
              </span>
              <div className="flex items-center gap-2 font-mono">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    a.priority === 'P1'
                      ? 'bg-red-500/20 text-red-300'
                      : a.priority === 'P2'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-cyan-500/20 text-cyan-300'
                  }`}
                >
                  {a.priority} · {a.score}/100
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState((prev) => ({
                      ...prev,
                      archiveRisks: prev.archiveRisks.filter((x) => x.id !== a.id),
                    }))
                  }
                  className="text-slate-500 hover:text-red-300 cursor-pointer"
                  aria-label="Rimuovi"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </ServiceCardFrame>
    );
  };

  return <div className="space-y-4">{services.map(renderService)}</div>;
}

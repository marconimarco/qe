import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { CyberInternalTarget } from '../../../data/cyberHubModules';
import type { StoredCbomScanSummary } from '../../../lib/cyberHubTranslations';
import {
  type CertCheckEntry,
  type CyberHubOpsState,
  type OpsServiceMeta,
  type VendorAssessmentEntry,
  downloadOpsFile,
  toCsv,
} from '../../../lib/cyberHubServicesStore';
import { ServiceCardFrame } from './ServiceCardFrame';

interface Props {
  services: OpsServiceMeta[];
  opsState: CyberHubOpsState;
  onUpdateState: (updater: (prev: CyberHubOpsState) => CyberHubOpsState) => void;
  cbomSummary: StoredCbomScanSummary | null;
  onOpenTool: (target: CyberInternalTarget) => void;
  onOpenModuleById: (id: number) => void;
  relevanceLabel: (serviceId: OpsServiceMeta['id']) => { text: string; cls: string } | null;
}

const VENDOR_QUESTIONS = [
  { key: 'tls13', label: 'Supporta TLS 1.3 su tutti i servizi esposti' },
  { key: 'mfa', label: 'MFA forte o Passkey obbligatoria per accessi admin' },
  { key: 'sbom', label: 'Fornisce SBOM / CBOM aggiornato su richiesta' },
  { key: 'pqcRoadmap', label: 'Ha una roadmap documentata verso PQC (ML-KEM / ML-DSA)' },
  { key: 'incident24h', label: 'Garantisce notifica incidenti entro 24 ore' },
  { key: 'backupImm', label: 'Mantiene backup immutabili testati' },
];

export default function ControllareServices({
  services,
  opsState,
  onUpdateState,
  cbomSummary,
  onOpenTool,
  onOpenModuleById,
  relevanceLabel,
}: Props) {
  // Controllo sito / certificati
  const [domain, setDomain] = useState('esempio-azienda.it');
  const [tlsVersion, setTlsVersion] = useState('TLS 1.3');
  const [keyCurve, setKeyCurve] = useState('X25519 (classico)');
  const [expiresInDays, setExpiresInDays] = useState(45);
  const [hstsEnabled, setHstsEnabled] = useState(true);

  // Stato fornitori/clienti
  const [vendorName, setVendorName] = useState('');
  const [vendorRole, setVendorRole] = useState<'fornitore' | 'cliente'>('fornitore');
  const [vendorAnswers, setVendorAnswers] = useState<Record<string, boolean>>({
    tls13: true,
    mfa: true,
    sbom: false,
    pqcRoadmap: false,
    incident24h: true,
    backupImm: false,
  });

  // Readiness trend manual point
  const [trendLabel, setTrendLabel] = useState('');
  const [trendPercent, setTrendPercent] = useState(35);

  const handleImportLatestCbom = () => {
    if (!cbomSummary) return;
    const entry = {
      id: `cbom-${Date.now()}`,
      dateIso: cbomSummary.scannedAt,
      label: `Scansione CBOM locale (${new Date(cbomSummary.scannedAt).toLocaleDateString('it-IT')})`,
      totalAssets: cbomSummary.totalAssets,
      pqcReadinessPercent: cbomSummary.pqcReadinessPercent,
      hndlExposedCount: cbomSummary.hndlExposedCount,
      source: 'real' as const,
    };
    onUpdateState((prev) => ({
      ...prev,
      cbomHistory: [entry, ...prev.cbomHistory.filter((h) => h.dateIso !== entry.dateIso)],
      readinessPoints: [
        ...prev.readinessPoints.filter((p) => p.dateIso !== entry.dateIso.slice(0, 10)),
        {
          id: `rd-${Date.now()}`,
          label: `CBOM ${new Date(cbomSummary.scannedAt).toLocaleDateString('it-IT')}`,
          dateIso: entry.dateIso.slice(0, 10),
          percent: entry.pqcReadinessPercent,
          source: 'real' as const,
        },
      ].sort((a, b) => a.dateIso.localeCompare(b.dateIso)),
    }));
  };

  const handleCheckDomain = () => {
    const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0] || 'dominio.it';
    let score = 40;
    const advice: string[] = [];

    if (tlsVersion === 'TLS 1.3') score += 25;
    else if (tlsVersion === 'TLS 1.2') {
      score += 12;
      advice.push('Pianificare upgrade a TLS 1.3 per migliorare sicurezza e supporto ibrido PQC.');
    } else {
      advice.push('Versione TLS obsoleta: disabilitare TLS 1.0/1.1 immediatamente.');
    }

    if (keyCurve.includes('ML-KEM')) score += 25;
    else if (keyCurve.includes('X25519') || keyCurve.includes('P-256')) {
      score += 10;
      advice.push('Programmare transizione a scambio chiavi ibrido X25519+ML-KEM-768.');
    } else {
      advice.push('Sostituire RSA-2048 o chiavi deboli con curve 256-bit / profili ibridi PQC.');
    }

    if (expiresInDays >= 30) score += 5;
    else if (expiresInDays >= 7) advice.push('Certificato in scadenza entro 30 giorni: verificare rinnovo automatico.');
    else advice.push('URGENTE: certificato scaduto o in scadenza entro 7 giorni.');

    if (hstsEnabled) score += 5;
    else advice.push('Attivare header HTTP Strict-Transport-Security (HSTS).');

    if (advice.length === 0) advice.push('Configurazione solida: mantenere monitoraggio trimestrale scadenze.');

    const verdict: CertCheckEntry['verdict'] =
      score >= 80 ? 'ok' : score >= 55 ? 'attenzione' : 'critico';

    const entry: CertCheckEntry = {
      id: `cert-${Date.now()}`,
      domain: cleanDomain,
      tlsVersion,
      keyCurve,
      expiresInDays,
      hstsEnabled,
      score,
      verdict,
      advice,
      checkedAtIso: new Date().toISOString(),
      source: 'input_utente',
    };

    onUpdateState((prev) => ({
      ...prev,
      certChecks: [entry, ...prev.certChecks].slice(0, 20),
    }));
  };

  const handleSaveVendor = () => {
    const clean = vendorName.trim();
    if (!clean) return;
    const yesCount = VENDOR_QUESTIONS.filter((q) => vendorAnswers[q.key]).length;
    const score = Math.round((yesCount / VENDOR_QUESTIONS.length) * 100);
    const band: VendorAssessmentEntry['band'] =
      score >= 75 ? 'basso' : score >= 45 ? 'medio' : 'alto';

    const entry: VendorAssessmentEntry = {
      id: `vnd-${Date.now()}`,
      name: clean,
      role: vendorRole,
      score,
      band,
      answers: { ...vendorAnswers },
      checkedAtIso: new Date().toISOString(),
    };
    onUpdateState((prev) => ({
      ...prev,
      vendorAssessments: [entry, ...prev.vendorAssessments],
    }));
    setVendorName('');
  };

  const handleAddTrendPoint = () => {
    const lbl = trendLabel.trim() || `Checkpoint ${new Date().toLocaleDateString('it-IT')}`;
    const pct = Math.max(0, Math.min(100, Math.round(Number(trendPercent) || 0)));
    onUpdateState((prev) => ({
      ...prev,
      readinessPoints: [
        ...prev.readinessPoints,
        {
          id: `rd-${Date.now()}`,
          label: lbl,
          dateIso: new Date().toISOString().slice(0, 10),
          percent: pct,
          source: 'real' as const,
        },
      ].sort((a, b) => a.dateIso.localeCompare(b.dateIso)),
    }));
    setTrendLabel('');
  };

  const renderService = (meta: OpsServiceMeta) => {
    const rel = relevanceLabel(meta.id);
    if (meta.id === 'cbom_inventory') {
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
                onClick={() => onOpenTool('pqc_cbom')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Apri Scanner CBOM</span>
              </button>
              {cbomSummary && (
                <button
                  type="button"
                  onClick={handleImportLatestCbom}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-200 text-xs font-mono font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Registra ultima scansione</span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  downloadOpsFile(
                    `CBOM_Storico_${new Date().toISOString().slice(0, 10)}.json`,
                    JSON.stringify(opsState.cbomHistory, null, 2)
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
          <div className="space-y-2.5 text-xs">
            <p className="text-slate-300">
              {cbomSummary
                ? `Ultima scansione reale rilevata: ${cbomSummary.pqcReadinessPercent}% readiness · ${cbomSummary.totalAssets} asset · ${cbomSummary.hndlExposedCount} esposti HNDL.`
                : 'Nessuna scansione reale ancora salvata: usa Scanner CBOM per generare un inventario reale oppure conserva la baseline dimostrativa qui sotto.'}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-1.5 pr-3">Data</th>
                    <th className="py-1.5 pr-3">Origine</th>
                    <th className="py-1.5 pr-3">Asset</th>
                    <th className="py-1.5 pr-3">Readiness</th>
                    <th className="py-1.5">Avvisi HNDL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {opsState.cbomHistory.map((h) => (
                    <tr key={h.id}>
                      <td className="py-1.5 pr-3 text-slate-200">
                        {new Date(h.dateIso).toLocaleDateString('it-IT')}
                      </td>
                      <td className="py-1.5 pr-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            h.source === 'real'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {h.source === 'real' ? 'REALE' : 'DEMO'}
                        </span>
                      </td>
                      <td className="py-1.5 pr-3 text-white">{h.totalAssets}</td>
                      <td className="py-1.5 pr-3 text-cyan-300">{h.pqcReadinessPercent}%</td>
                      <td className="py-1.5 text-amber-300 inline-flex items-center gap-1">
                        {h.hndlExposedCount > 0 && <AlertTriangle className="w-3 h-3" />}
                        {h.hndlExposedCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ServiceCardFrame>
      );
    }

    if (meta.id === 'cert_tls_check') {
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
                  `Controllo_TLS_${new Date().toISOString().slice(0, 10)}.json`,
                  JSON.stringify(opsState.certChecks, null, 2)
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Scarica JSON</span>
            </button>
          }
        >
          <p className="text-[11px] text-amber-200/90">
            Nota tecnica: per sicurezza browser (CORS), la verifica handshake TLS live richiede un agente locale/server; inserisci i dati rilevati dal browser o da openssl/scanner per ottenere punteggio e consigli PQC immediati.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Dominio</span>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Versione TLS</span>
              <select
                value={tlsVersion}
                onChange={(e) => setTlsVersion(e.target.value)}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              >
                <option>TLS 1.3</option>
                <option>TLS 1.2</option>
                <option>TLS 1.1 / 1.0</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Curva / Scambio chiavi</span>
              <select
                value={keyCurve}
                onChange={(e) => setKeyCurve(e.target.value)}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              >
                <option>X25519+ML-KEM-768 (ibrido PQC)</option>
                <option>X25519 (classico)</option>
                <option>P-256 / ECDSA</option>
                <option>RSA-2048</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 font-mono text-[10px]">Scadenza (giorni)</span>
              <input
                type="number"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                className="w-full bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </label>
            <div className="flex flex-col justify-end gap-1.5">
              <label className="inline-flex items-center gap-2 text-slate-300 text-[11px]">
                <input
                  type="checkbox"
                  checked={hstsEnabled}
                  onChange={(e) => setHstsEnabled(e.target.checked)}
                />
                <span>HSTS attivo</span>
              </label>
              <button
                type="button"
                onClick={handleCheckDomain}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] font-mono font-bold cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Valuta dominio</span>
              </button>
            </div>
          </div>

          {opsState.certChecks.length > 0 && (
            <div className="space-y-2 pt-2">
              {opsState.certChecks.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-slate-800 bg-[#06090E] p-3 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-white">
                      {c.domain} · {c.tlsVersion} · {c.keyCurve}
                    </span>
                    <span
                      className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${
                        c.verdict === 'ok'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : c.verdict === 'attenzione'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {c.score}/100 · {c.verdict.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Scadenza tra {c.expiresInDays} giorni · HSTS: {c.hstsEnabled ? 'Sì' : 'No'}</p>
                  <ul className="list-disc pl-4 text-[11px] text-slate-200 space-y-0.5">
                    {c.advice.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </ServiceCardFrame>
      );
    }

    if (meta.id === 'vendor_status') {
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
                  `Fornitori_Clienti_${new Date().toISOString().slice(0, 10)}.csv`,
                  toCsv(
                    ['Nome', 'Ruolo', 'Punteggio', 'Rischio', 'Data'],
                    opsState.vendorAssessments.map((v) => [
                      v.name,
                      v.role,
                      v.score,
                      v.band,
                      v.checkedAtIso.slice(0, 10),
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <input
              type="text"
              placeholder="Nome fornitore o cliente"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="sm:col-span-2 bg-[#06090E] border border-slate-700 rounded-lg px-3 py-1.5 text-white"
            />
            <select
              value={vendorRole}
              onChange={(e) => setVendorRole(e.target.value as 'fornitore' | 'cliente')}
              className="bg-[#06090E] border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
            >
              <option value="fornitore">Fornitore</option>
              <option value="cliente">Cliente</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
            {VENDOR_QUESTIONS.map((q) => (
              <label
                key={q.key}
                className="flex items-start gap-2 p-2 rounded-lg border border-slate-800 bg-[#06090E] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(vendorAnswers[q.key])}
                  onChange={(e) =>
                    setVendorAnswers((prev) => ({ ...prev, [q.key]: e.target.checked }))
                  }
                  className="mt-0.5"
                />
                <span className="text-slate-200">{q.label}</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSaveVendor}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] text-xs font-mono font-bold cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Calcola e salva punteggio</span>
          </button>

          {opsState.vendorAssessments.length > 0 && (
            <div className="space-y-1.5 pt-1 text-xs">
              {opsState.vendorAssessments.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#06090E] border border-slate-800"
                >
                  <span className="text-white font-medium">
                    {v.name} <span className="text-slate-400 font-mono text-[10px]">({v.role})</span>
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        v.band === 'basso'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : v.band === 'medio'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {v.score}/100 · rischio {v.band}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          vendorAssessments: prev.vendorAssessments.filter((x) => x.id !== v.id),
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
          )}
        </ServiceCardFrame>
      );
    }

    // readiness_trend
    const pts = opsState.readinessPoints;
    const w = 520;
    const h = 140;
    const pad = 26;
    const coords = pts.map((p, idx) => {
      const x = pts.length === 1 ? w / 2 : pad + (idx / (pts.length - 1)) * (w - pad * 2);
      const y = h - pad - (Math.max(0, Math.min(100, p.percent)) / 100) * (h - pad * 2);
      return { ...p, x, y };
    });
    const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');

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
                `PQC_Readiness_Trend_${new Date().toISOString().slice(0, 10)}.csv`,
                toCsv(
                  ['Etichetta', 'Data', 'Percentuale', 'Origine'],
                  pts.map((p) => [p.label, p.dateIso, p.percent, p.source])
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
        <div className="rounded-lg border border-slate-800 bg-[#06090E] p-3 overflow-x-auto">
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[600px] h-36">
            {[0, 25, 50, 75, 100].map((v) => {
              const y = h - pad - (v / 100) * (h - pad * 2);
              return (
                <g key={v}>
                  <line x1={pad} x2={w - pad} y1={y} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                  <text x={2} y={y + 3} fontSize="9" fill="#64748b">
                    {v}%
                  </text>
                </g>
              );
            })}
            {coords.length > 1 && (
              <polyline fill="none" stroke="#06B6D4" strokeWidth="2.5" points={polyline} />
            )}
            {coords.map((c) => (
              <g key={c.id}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r="4"
                  fill={c.source === 'real' ? '#10B981' : '#F59E0B'}
                />
                <text x={c.x} y={c.y - 8} textAnchor="middle" fontSize="9" fill="#e2e8f0">
                  {c.percent}%
                </text>
                <text x={c.x} y={h - 6} textAnchor="middle" fontSize="8" fill="#94a3b8">
                  {c.label.slice(0, 12)}
                </text>
              </g>
            ))}
          </svg>
          <p className="text-[10px] font-mono text-slate-400 mt-1 flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Demo
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Dato reale / inserito
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="text"
            placeholder="Etichetta (es. Q1 2027)"
            value={trendLabel}
            onChange={(e) => setTrendLabel(e.target.value)}
            className="bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
          />
          <input
            type="number"
            min={0}
            max={100}
            value={trendPercent}
            onChange={(e) => setTrendPercent(Number(e.target.value))}
            className="w-24 bg-[#06090E] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono"
          />
          <button
            type="button"
            onClick={handleAddTrendPoint}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#06B6D4] hover:bg-cyan-400 text-[#06090E] font-mono font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Aggiungi punto</span>
          </button>
          <TrendingUp className="w-4 h-4 text-cyan-400 ml-auto hidden sm:block" />
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 hidden" />
        </div>
      </ServiceCardFrame>
    );
  };

  return <div className="space-y-4">{services.map(renderService)}</div>;
}

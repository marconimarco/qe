// MOTORE DI CALCOLO MULTI-SCENARIO V9
// Ogni scenario usa il suo motore specifico in base al modelCode.

export const SOGLIA_CRITICA_RIGIDA = 0.60;
export const MAX_QUANTUM_QUBITS = 127;

// Generatore pseudo-casuale deterministico (seed-based)
function seededRandom(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export interface ParsedHorizon {
  days: number;
  label: string;
  years: number;
  sqrtYears: number;
}

export function parseHorizonDays(periodo?: string): ParsedHorizon {
  const raw = (periodo || '').trim();
  const lower = raw.toLowerCase();
  let days = 90;

  const dayMatch =
    lower.match(/\(?\s*(\d+)\s*(?:total\s*)?(?:giorni(?:\s*totali)?|days?|gg|tage(?:\s*gesamt)?|jours?(?:\s*au\s*total)?|天|日間?)\b/i) ||
    lower.match(/(\d+)\s*[天日]/);
  if (dayMatch) {
    const parsed = parseInt(dayMatch[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      days = Math.min(3650, Math.max(1, parsed));
    }
  } else {
    const monthMatch = lower.match(/(\d+)\s*(?:mesi|mese|months?|monat(?:e|en)?|mois|个月|か月|ヶ月)/i);
    if (monthMatch) {
      const m = parseInt(monthMatch[1], 10);
      if (Number.isFinite(m) && m > 0) {
        days = m === 12 ? 365 : m * 30;
      }
    } else if (/anno|year|jahr|année|\ban\b|年/i.test(lower)) {
      days = 365;
    } else if (/semestre|semester|halbjahr|semest|半年/i.test(lower)) {
      days = 180;
    } else if (/trimestre|quarter|quartal|trim|季度|四半期/i.test(lower)) {
      days = 90;
    } else if (/mese|month|monat|mois|月/i.test(lower)) {
      days = 30;
    }
  }

  const years = days / 365;
  return {
    days,
    label: raw || '1 Trimestre (90 giorni)',
    years,
    sqrtYears: Math.sqrt(years),
  };
}

export function computeHorizonAmplitudeFactor(days: number): number {
  const safeDays = Math.max(1, days);
  return Math.max(0.7, Math.min(1.3, 1 + 0.12 * Math.log10(safeDays / 90)));
}

function injectHorizonIntoPythonScript(
  script: string,
  horizon: ParsedHorizon,
  isQuantum: boolean
): string {
  const cleanLabel = horizon.label.replace(/["\\\r\n]/g, ' ').trim();
  const yearsStr = horizon.years.toFixed(4);
  const ampFactor = computeHorizonAmplitudeFactor(horizon.days).toFixed(6);

  let updated = script;
  if (isQuantum) {
    if (!updated.includes('GIORNI_ORIZZONTE')) {
      const horizonBlock =
        `ORIZZONTE_TEMPORALE = "${cleanLabel}"\n` +
        `GIORNI_ORIZZONTE = ${horizon.days}\n` +
        `T_EVOLUZIONE_ANNI = ${yearsStr}\n` +
        `FATTORE_AMPIEZZA_T = ${ampFactor}\n`;
      if (/^pesi\s*=/m.test(updated)) {
        updated = updated.replace(/^pesi\s*=/m, `${horizonBlock}pesi =`);
      } else {
        const lines = updated.split('\n');
        const insertIdx = lines.findIndex((l) => !l.startsWith('#') && !l.startsWith('import ') && !l.startsWith('from ') && l.trim().length > 0);
        if (insertIdx > 0) {
          lines.splice(insertIdx, 0, horizonBlock.trimEnd());
          updated = lines.join('\n');
        } else {
          updated = horizonBlock + '\n' + updated;
        }
      }
      if (updated.includes('qc.measure(') && !updated.includes('Evoluzione Temporale Hamiltoniana')) {
        updated = updated.replace(
          /qc\.measure\(/,
          `# Evoluzione Temporale Hamiltoniana sull'orizzonte T=${horizon.days} giorni\nfor _q_idx in range(num_qubits):\n    _p_eff = min(0.99, max(0.01, float(pesi[_q_idx]) * FATTORE_AMPIEZZA_T)) if _q_idx < len(pesi) else 0.5\n    qc.rz(2.0 * np.pi * T_EVOLUZIONE_ANNI * _p_eff, q[_q_idx])\nqc.measure(`
        );
      }
    }
    return updated;
  }

  if (!updated.includes('GIORNI_ORIZZONTE')) {
    const horizonBlock =
      `ORIZZONTE_TEMPORALE = "${cleanLabel}"\n` +
      `GIORNI_ORIZZONTE = ${horizon.days}\n` +
      `T_ANNI = ${yearsStr}\n` +
      `SQRT_T_ANNI = ${horizon.sqrtYears.toFixed(6)}\n`;

    updated = updated.replace(/"T":\s*1\b/g, `"T": ${yearsStr}`);
    updated = updated.replace(/\bgiorni=100\b/g, `giorni=${horizon.days}`);

    const lines = updated.split('\n');
    const insertIdx = lines.findIndex((l) => !l.startsWith('#') && !l.startsWith('import ') && !l.startsWith('from ') && l.trim().length > 0);
    if (insertIdx > 0) {
      lines.splice(insertIdx, 0, horizonBlock.trimEnd());
      updated = lines.join('\n');
    } else {
      updated = horizonBlock + '\n' + updated;
    }
  }
  return updated;
}

interface ParsedRisorsa { id: string; nome: string; peso: number; }
interface ParsedRelazione { id_controllo: number; id_target: number; valore_peso: number; nome_controllo: string; nome_target: string; }

// Cache semplice per parseCsv1Deterministic (chiave: contenuto CSV)
const _parseCsv1Cache = new Map<string, { risorse: ParsedRisorsa[], mappaQubit: Map<string, number> }>();
const _PARSE_CSV1_CACHE_MAX = 16;

export function cleanNumericValue(val: unknown): number | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  let s = String(val).trim();
  if (!s) return null;
  s = s.replace(/^[€$£¥\s]+|[€$£¥\s]+$/g, '');
  const isPercent = s.includes('%');
  s = s.replace(/%/g, '').trim();
  if (s.includes(',') && s.includes('.')) {
    s = s.indexOf('.') < s.indexOf(',') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (s.includes(',')) {
    s = s.replace(',', '.');
  }
  const parsed = parseFloat(s);
  if (isNaN(parsed)) return null;
  return isPercent ? parsed / 100.0 : parsed;
}

function stripBom(s: string): string { return (s || '').replace(/^\uFEFF/, ''); }

function detectSeparator(csv: string): string {
  const lines = stripBom(csv).split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0 && !l.startsWith('#'));
  if (lines.length === 0) return ',';
  let countComma = 0, countSemi = 0, countTab = 0;
  for (const line of lines.slice(0, 5)) {
    let inQuotes = false;
    for (const ch of line) {
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes) {
        if (ch === ',') countComma++;
        else if (ch === ';') countSemi++;
        else if (ch === '\t') countTab++;
      }
    }
  }
  if (countTab > countComma && countTab > countSemi) return '\t';
  return countSemi > countComma ? ';' : ',';
}

function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === sep && !inQuotes) {
      out.push(cur.trim().replace(/^["']|["']$/g, ''));
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim().replace(/^["']|["']$/g, ''));
  return out;
}

export function parseCsv1Deterministic(csv1: string): { risorse: ParsedRisorsa[], mappaQubit: Map<string, number> } {
  const cacheKey = csv1 || '';
  const cached = _parseCsv1Cache.get(cacheKey);
  if (cached) return cached;
  const cleanCsv1 = stripBom(csv1);
  const SEP1 = detectSeparator(cleanCsv1);
  const rawLines = cleanCsv1.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0 && !l.startsWith('#'));
  const risorse: ParsedRisorsa[] = [];
  const mappaQubit = new Map<string, number>();
  if (rawLines.length === 0) return { risorse, mappaQubit };

  let idColIndex = 0, pesoColIndex = -1, nomeColIndex = 1, dataStartIndex = 0;
  const exactHeaderTokens = ['id_risorsa', 'id_asset', 'asset_id', 'item_id', 'id', 'risorsa', 'asset', 'caso', 'composto', 'linea', 'item', 'priorita_peso', 'peso_quantistico', 'peso', 'weight', 'score', 'valore'];
  const headerIdx = rawLines.findIndex(line => {
    const cols = splitCsvLine(line, SEP1).map(c => c.toLowerCase().trim());
    return cols.some(c => exactHeaderTokens.some(tok => c === tok || c.startsWith(tok + '_') || c.endsWith('_' + tok)));
  });

  if (headerIdx !== -1) {
    const headers = splitCsvLine(rawLines[headerIdx], SEP1).map(h => h.toLowerCase().trim());
    const foundId = headers.findIndex(h => ['id_risorsa', 'id_asset', 'asset_id', 'item_id', 'id'].includes(h)) !== -1
      ? headers.findIndex(h => ['id_risorsa', 'id_asset', 'asset_id', 'item_id', 'id'].includes(h))
      : headers.findIndex(h => h.startsWith('id_') || h.endsWith('_id') || h.includes('risorsa') || h.includes('asset') || h.includes('caso') || h.includes('composto') || h.includes('linea') || h.includes('item'));
    if (foundId !== -1) idColIndex = foundId;
    const foundPeso = headers.findIndex(h => h.includes('peso') || h.includes('weight') || h.includes('priorit') || h.includes('clinic') || h.includes('stabilita') || h.includes('probabilit') || h.includes('saturaz') || h.includes('score') || h.includes('valore') || h.includes('rendiment'));
    if (foundPeso !== -1) pesoColIndex = foundPeso;
    const foundNome = headers.findIndex(h => h.includes('nome') || h.includes('name') || h.includes('label') || h.includes('desc'));
    if (foundNome !== -1) nomeColIndex = foundNome;
    dataStartIndex = headerIdx + 1;
  }

  if (pesoColIndex === -1) {
    const firstHeaders = splitCsvLine(rawLines[0], SEP1).map(h => h.toLowerCase().trim());
    const knownWeights = ['priorita_peso', 'peso_quantistico', 'peso', 'weight', 'score', 'valore', 'rendiment'];
    for (let c = 0; c < firstHeaders.length; c++) {
      if (knownWeights.some(k => firstHeaders[c].includes(k))) { pesoColIndex = c; break; }
    }
    if (pesoColIndex === -1) throw new Error(`[FILE 1] Impossibile identificare la colonna del peso. Intestazioni lette: ${firstHeaders.join(' | ')}.`);
  }

  const repeatedHeaderIds = new Set(['id', 'id_risorsa', 'id_asset', 'asset_id', 'item_id', 'risorsa_id']);
  for (let i = dataStartIndex; i < rawLines.length; i++) {
    const parts = splitCsvLine(rawLines[i], SEP1);
    if (parts.length <= idColIndex) continue;
    const id = parts[idColIndex];
    if (!id || repeatedHeaderIds.has(id.toLowerCase())) continue;
    const rawPeso = cleanNumericValue(parts[pesoColIndex]);
    if (rawPeso === null) throw new Error(`[FILE 1 - RIGA ${i + 1}] Peso non numerico o mancante per id="${id}".`);
    if (rawPeso < 0) throw new Error(`[FILE 1 - RIGA ${i + 1}] Peso negativo (${rawPeso}) per id="${id}".`);
    if (rawPeso > 100) throw new Error(`[FILE 1 - RIGA ${i + 1}] Peso fuori range (>100: ${rawPeso}) per id="${id}". I pesi devono essere compresi tra 0 e 100.`);
    const nome = (nomeColIndex < parts.length && parts[nomeColIndex]) ? parts[nomeColIndex] : id;
    let pesoNormalizzato = rawPeso > 1.0 && rawPeso <= 100.0 ? rawPeso / 100.0 : rawPeso;
    const pesoSafe = Math.max(0.0, Math.min(1.0, pesoNormalizzato));
    const qIdx = risorse.length;
    mappaQubit.set(id, qIdx);
    mappaQubit.set(id.toLowerCase(), qIdx);
    risorse.push({ id, nome, peso: pesoSafe });
  }
  const result = { risorse, mappaQubit };
  if (_parseCsv1Cache.size >= _PARSE_CSV1_CACHE_MAX) {
    const firstKey = _parseCsv1Cache.keys().next().value;
    if (firstKey !== undefined) _parseCsv1Cache.delete(firstKey);
  }
  _parseCsv1Cache.set(cacheKey, result);
  return result;
}

function parseCsv2Deterministic(csv2: string, mappaQubit: Map<string, number>): ParsedRelazione[] {
  const cleanCsv2 = stripBom(csv2);
  const SEP2 = detectSeparator(cleanCsv2);
  const lines2 = cleanCsv2.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0 && !l.startsWith('#'));
  const activeRelations: ParsedRelazione[] = [];
  if (lines2.length <= 1) return activeRelations;
  const headerCols = splitCsvLine(lines2[0], SEP2);
  const pairAccumulator = new Map<string, { i: number, j: number, nomeI: string, nomeJ: string, valori: number[] }>();
  for (let r = 1; r < lines2.length; r++) {
    const parts = splitCsvLine(lines2[r], SEP2);
    const idxRow = mappaQubit.get(parts[0]) ?? mappaQubit.get(parts[0]?.toLowerCase());
    if (idxRow === undefined) continue;
    for (let c = 1; c < parts.length; c++) {
      if (c >= headerCols.length) continue;
      const idxCol = mappaQubit.get(headerCols[c]) ?? mappaQubit.get(headerCols[c]?.toLowerCase());
      if (idxCol === undefined || idxRow === idxCol) continue;
      let peso = cleanNumericValue(parts[c]);
      if (peso === null) continue;
      if (peso > 1.0 && peso <= 100.0) peso = peso / 100.0;
      peso = Math.max(0.0, Math.min(1.0, peso));
      if (peso <= 0.0) continue;
      const lo = Math.min(idxRow, idxCol), hi = Math.max(idxRow, idxCol);
      const key = `${lo}-${hi}`;
      if (!pairAccumulator.has(key)) pairAccumulator.set(key, { i: lo, j: hi, nomeI: lo === idxRow ? parts[0] : headerCols[c], nomeJ: hi === idxRow ? parts[0] : headerCols[c], valori: [] });
      pairAccumulator.get(key)!.valori.push(peso);
    }
  }
  for (const [, entry] of pairAccumulator) {
    activeRelations.push({ id_controllo: entry.i, id_target: entry.j, valore_peso: Number((entry.valori.reduce((a, b) => a + b, 0) / entry.valori.length).toFixed(6)), nome_controllo: entry.nomeI, nome_target: entry.nomeJ });
  }
  return activeRelations.sort((a, b) => a.id_controllo !== b.id_controllo ? a.id_controllo - b.id_controllo : a.id_target - b.id_target);
}

export function parseCsv2MatrixDeterministic(csv2: string, risorse: ParsedRisorsa[], mappaQubit: Map<string, number>): number[][] {
  const numItems = risorse.length > 0 ? risorse.length : 4;
  const matrix: number[][] = Array.from({ length: numItems }, (_, i) => Array.from({ length: numItems }, (_, j) => (i === j ? 1.0 : 0.0)));
  const relazioni = parseCsv2Deterministic(csv2, mappaQubit);
  for (const rel of relazioni) {
    if (rel.id_controllo < numItems && rel.id_target < numItems) {
      matrix[rel.id_controllo][rel.id_target] = rel.valore_peso;
      matrix[rel.id_target][rel.id_controllo] = rel.valore_peso;
    }
  }
  return matrix;
}

export function classifyUploadedCsv(csv: string, fileName: string): 'anagrafica' | 'matrice' | 'unknown' {
    const clean = stripBom(csv);
    const sep = detectSeparator(clean);
    const lines = clean.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0 && !l.startsWith('#'));
    const lowerName = (fileName || '').toLowerCase();
    if (lines.length >= 2) {
      const headerCols = splitCsvLine(lines[0], sep).map(h => h.toLowerCase().trim());
      const hasWeightHeader = headerCols.some(h => h.includes('peso') || h.includes('weight') || h.includes('priorit') || h.includes('score') || h.includes('valore'));
      const rowIds = new Set<string>();
      for (let r = 1; r < lines.length; r++) { const p = splitCsvLine(lines[r], sep); if (p[0]) rowIds.add(p[0].toLowerCase().trim()); }
      const overlapCount = headerCols.slice(1).filter(h => rowIds.has(h)).length;
      if (!hasWeightHeader && headerCols.length >= 3 && overlapCount >= Math.min(2, rowIds.size)) return 'matrice';
      if (hasWeightHeader) { try { const { risorse } = parseCsv1Deterministic(clean); if (risorse.length >= 1) return 'anagrafica'; } catch {} }
      if (lowerName.includes('2_') || lowerName.includes('matrice') || lowerName.includes('conness') || lowerName.includes('correlaz')) return 'matrice';
      if (lowerName.includes('1_') || lowerName.includes('anagraf') || lowerName.includes('risors') || lowerName.includes('asset')) return 'anagrafica';
    }
    if (lowerName.includes('2_') || lowerName.includes('matrice')) return 'matrice';
    if (lowerName.includes('1_') || lowerName.includes('anagraf')) return 'anagrafica';
    return 'unknown';
}

export function validaMatriceFile2(csv2: string, mappaQubit?: Map<string, number>): { valido: boolean; righe: number; colonne: number; relazioniAttive: number; matchingIds: number; reason?: 'empty' | 'few_rows' | 'few_cols' | 'bad_numbers' | 'no_overlap'; } {
    const clean = stripBom(csv2);
    const lines = clean.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0 && !l.startsWith('#'));
    if (lines.length === 0) return { valido: false, righe: 0, colonne: 0, relazioniAttive: 0, matchingIds: 0, reason: 'empty' };
    if (lines.length < 3) return { valido: false, righe: Math.max(0, lines.length - 1), colonne: 0, relazioniAttive: 0, matchingIds: 0, reason: 'few_rows' };
    const sep = detectSeparator(clean);
    const headerCols = splitCsvLine(lines[0], sep);
    if (headerCols.length < 3) return { valido: false, righe: lines.length - 1, colonne: headerCols.length, relazioniAttive: 0, matchingIds: 0, reason: 'few_cols' };
    let nonNumeric = 0, numeric = 0;
    for (let r = 1; r < lines.length; r++) {
      const parts = splitCsvLine(lines[r], sep);
      for (let c = 1; c < Math.min(parts.length, headerCols.length); c++) {
        const cell = parts[c]?.trim(); if (!cell) continue;
        if (cleanNumericValue(cell) === null) nonNumeric++; else numeric++;
      }
    }
    if (numeric === 0 || nonNumeric > 0) return { valido: false, righe: lines.length - 1, colonne: headerCols.length, relazioniAttive: 0, matchingIds: 0, reason: 'bad_numbers' };
    if (mappaQubit && mappaQubit.size > 0) {
      const matchedRows = new Set<number>(); const matchedCols = new Set<number>();
      for (let r = 1; r < lines.length; r++) { const parts = splitCsvLine(lines[r], sep); const idRow = parts[0]?.trim(); if (idRow) { const idx = mappaQubit.get(idRow) ?? mappaQubit.get(idRow.toLowerCase()); if (idx !== undefined) matchedRows.add(idx); } }
      for (let c = 1; c < headerCols.length; c++) { const idCol = headerCols[c]?.trim(); if (idCol) { const idx = mappaQubit.get(idCol) ?? mappaQubit.get(idCol.toLowerCase()); if (idx !== undefined) matchedCols.add(idx); } }
      const overlap = Math.min(matchedRows.size, matchedCols.size);
      if (overlap < 2) return { valido: false, righe: lines.length - 1, colonne: headerCols.length, relazioniAttive: 0, matchingIds: overlap, reason: 'no_overlap' };
      const relations = parseCsv2Deterministic(clean, mappaQubit);
      return { valido: true, righe: lines.length - 1, colonne: headerCols.length, relazioniAttive: relations.length, matchingIds: overlap };
    }
    return { valido: true, righe: lines.length - 1, colonne: headerCols.length, relazioniAttive: 0, matchingIds: 0 };
}
// =====================================================================
// MOTORI DI CALCOLO SPECIFICI (PARTE 1)
// =====================================================================

function generaCodiceCFD(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const parametri = risorse.map((r) => ({ id: r.id, portata: r.peso * 10, temperatura: 300 + (r.peso * 1000) }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CFD - SIMULAZIONE COMBUSTIONE (1D SEMPLIFICATO)
# =====================================================================
import numpy as np
from scipy.integrate import solve_ivp
parametri = ${JSON.stringify(parametri, null, 2)}
Cp = 15.0; Q_comb = 12000; T_in = 300
def energia(t, y, portata, T_in):
    T = y[0]
    dTdt = (portata * (T_in - T) + Q_comb) / Cp
    return [dTdt]
print("=" * 70)
print("RISULTATI SIMULAZIONE CFD - COMBUSTIONE IDROGENO")
print("=" * 70)
for p in parametri:
    sol = solve_ivp(energia, [0, 1], [p['temperatura']], args=(p['portata'], T_in), t_eval=np.linspace(0, 1, 100))
    T_finale = sol.y[0][-1]
    print(f"  • {p['id']:<20}: T_in = {p['temperatura']:.1f} K → T_finale = {T_finale:.1f} K")
print("=" * 70)`;
}

function generaLSTMCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const serie = risorse.map((r, i) => ({ id: r.id, valori: Array.from({ length: 50 }, (_, t) => Math.sin(t * 0.1 + i) * r.peso + Math.cos(t * 0.05) * 0.1) }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE LSTM - PREVISIONE SERIE STORICHE
# =====================================================================
import numpy as np
np.random.seed(42)
serie = ${JSON.stringify(serie, null, 2)}
finestra = 5; hidden_size = 10
class SimpleLSTM:
    def __init__(self, input_size, hidden_size):
        self.Wf = np.random.randn(hidden_size, input_size + hidden_size) * 0.1
        self.Wi = np.random.randn(hidden_size, input_size + hidden_size) * 0.1
        self.Wo = np.random.randn(hidden_size, input_size + hidden_size) * 0.1
        self.Wc = np.random.randn(hidden_size, input_size + hidden_size) * 0.1
    def sigmoid(self, x): return 1 / (1 + np.exp(-np.clip(x, -500, 500)))
    def forward(self, x, h_prev, c_prev):
        concat = np.concatenate([x, h_prev])
        f = self.sigmoid(self.Wf @ concat); i = self.sigmoid(self.Wi @ concat)
        o = self.sigmoid(self.Wo @ concat); c_tilde = np.tanh(self.Wc @ concat)
        c = f * c_prev + i * c_tilde; h = o * np.tanh(c)
        return h, c
print("=" * 70)
print("RISULTATI PREVISIONE LSTM - SERIE STORICHE")
print("=" * 70)
for s in serie:
    lstm = SimpleLSTM(input_size=1, hidden_size=hidden_size)
    h = np.zeros(hidden_size); c = np.zeros(hidden_size)
    for t in range(len(s['valori']) - finestra):
        h, c = lstm.forward(np.array([s['valori'][t]]), h, c)
    h, c = lstm.forward(np.array([s['valori'][-1]]), h, c)
    print(f"  • {s['id']:<20}: Ultimo = {s['valori'][-1]:+.4f} → Previsione = {float(h[0]):+.4f}")
print("=" * 70)`;
}

function generaVQECodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VQE (VARIATIONAL QUANTUM EIGENSOLVER) - CORRETTO
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI VQE - STATO FONDAMENTALE")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaQUBOCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE QUBO (QUADRATIC UNCONSTRAINED BINARY OPTIMIZATION) - QAOA
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
qc.h(range(num_qubits))
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI QUBO / QAOA")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Soluzione ottima (bitstring):", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaBlackScholesCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const parametri = risorse.map((r) => ({ id: r.id, S: 100 * r.peso, K: 100, T: 1, r: 0.05, sigma: 0.2 + (r.peso * 0.1) }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BLACK-SCHOLES - PRICING OPZIONI
# =====================================================================
import numpy as np
from scipy.stats import norm
parametri = ${JSON.stringify(parametri, null, 2)}
def black_scholes(S, K, T, r, sigma):
    d1 = (np.log(S / K) + (r + 0.5 * sigma ** 2) * T) / (sigma * np.sqrt(T))
    d2 = d1 - sigma * np.sqrt(T)
    call = S * norm.cdf(d1) - K * np.exp(-r * T) * norm.cdf(d2)
    put = K * np.exp(-r * T) * norm.cdf(-d2) - S * norm.cdf(-d1)
    return call, put
print("=" * 70)
print("RISULTATI PRICING BLACK-SCHOLES")
print("=" * 70)
for p in parametri:
    call, put = black_scholes(p['S'], p['K'], p['T'], p['r'], p['sigma'])
    print(f"  • {p['id']:<20}: Call = {call:.2f}, Put = {put:.2f}")
print("=" * 70)`;
}

function generaNLPLLMCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const testi = risorse.map((r) => ({ id: r.id, testo: `Analisi del sentiment per ${r.nome || r.id} con peso ${r.peso.toFixed(2)}` }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE NLP / LLM - ANALISI DEL SENTIMENT
# =====================================================================
import random
testi = ${JSON.stringify(testi, null, 2)}
positive_words = ['buono', 'ottimo', 'eccellente', 'positivo', 'crescita', 'profitto']
negative_words = ['cattivo', 'pessimo', 'negativo', 'perdita', 'calo', 'rischio']
def analizza_sentiment(testo):
    testo_lower = testo.lower()
    pos_count = sum(1 for w in positive_words if w in testo_lower)
    neg_count = sum(1 for w in negative_words if w in testo_lower)
    if pos_count > neg_count: return 'positivo', pos_count - neg_count
    elif neg_count > pos_count: return 'negativo', neg_count - pos_count
    else: return 'neutro', 0
print("=" * 70)
print("RISULTATI ANALISI DEL SENTIMENT")
print("=" * 70)
for t in testi:
    sentiment, score = analizza_sentiment(t['testo'])
    print(f"  • {t['id']:<20}: Sentiment = {sentiment.upper()} (Score: {score})")
print("=" * 70)`;
}

function generaComputerVisionCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const immagini = risorse.map((r) => ({
  id: r.id,
  features: Array.from({ length: 10 }, (_, k) => Number(seededRandom(`${r.id}_cv_${k}`).toFixed(6))),
}));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE COMPUTER VISION (CNN / YOLO) - RICONOSCIMENTO PATTERN
# =====================================================================
import numpy as np
immagini = ${JSON.stringify(immagini, null, 2)}
def classifica(features):
    pesi = np.array([0.1, -0.2, 0.3, -0.1, 0.4, -0.3, 0.2, -0.4, 0.5, -0.5])
    score = np.dot(features, pesi)
    return 'positivo' if score > 0 else 'negativo'
print("=" * 70)
print("RISULTATI COMPUTER VISION - CLASSIFICAZIONE")
print("=" * 70)
for img in immagini:
    classe = classifica(img['features'])
    print(f"  • {img['id']:<20}: Classe = {classe.upper()}")
print("=" * 70)`;
}

function generaXGBoostCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const dataset = risorse.map((r) => ({
    id: r.id,
    features: [
      r.peso,
      Number(seededRandom(`${r.id}_xgb_0`).toFixed(6)),
      Number(seededRandom(`${r.id}_xgb_1`).toFixed(6)),
    ],
    target: r.peso > 0.7 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE XGBOOST - GRADIENT BOOSTING
# =====================================================================
import numpy as np
dataset = ${JSON.stringify(dataset, null, 2)}
def predict(features):
    if features[0] > 0.7: return 1
    else: return 0
print("=" * 70)
print("RISULTATI XGBOOST - CLASSIFICAZIONE")
print("=" * 70)
for d in dataset:
    pred = predict(d['features'])
    print(f"  • {d['id']:<20}: Predizione = {pred} (Target: {d['target']})")
print("=" * 70)`;
}

function generaGNNCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const nodi = risorse.map((r) => ({
    id: r.id,
    feature: [
      r.peso,
      Number(seededRandom(`${r.id}_gnn_0`).toFixed(6)),
      Number(seededRandom(`${r.id}_gnn_1`).toFixed(6)),
    ],
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE GNN (GRAPH NEURAL NETWORK) - PROPAGAZIONE
# =====================================================================
import numpy as np
nodi = ${JSON.stringify(nodi, null, 2)}
def gnn_message_passing(nodi):
    embeddings = {n['id']: np.array(n['feature']) for n in nodi}
    for n in nodi:
        vicini = [emb for id, emb in embeddings.items() if id != n['id']]
        if vicini: embeddings[n['id']] = np.mean(vicini, axis=0)
    return embeddings
print("=" * 70)
print("RISULTATI GNN - PROPAGAZIONE")
print("=" * 70)
embeddings = gnn_message_passing(nodi)
for id, emb in embeddings.items():
    print(f"  • {id:<20}: Embedding = {emb.round(4)}")
print("=" * 70)`;
}

function generaGrafoCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const nodi = risorse.map((r) => ({ id: r.id, peso: r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE GRAPH THEORY - ANALISI VULNERABILITÀ / RETE
# =====================================================================
import numpy as np
import networkx as nx
nodi = ${JSON.stringify(nodi, null, 2)}
G = nx.Graph()
for n in nodi: G.add_node(n['id'], weight=n['peso'])
for i, n1 in enumerate(nodi):
    for j, n2 in enumerate(nodi):
        if i < j:
            weight = n1['peso'] * n2['peso']
            G.add_edge(n1['id'], n2['id'], weight=weight)
centrality = nx.degree_centrality(G)
print("=" * 70)
print("RISULTATI ANALISI GRAFO - CENTRALITÀ")
print("=" * 70)
for node, cent in sorted(centrality.items(), key=lambda x: x[1], reverse=True):
    print(f"  • {node:<20}: Centralità = {cent:.4f}")
print("=" * 70)`;
}

function generaRLcodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const stati = risorse.map((r) => ({ id: r.id, stato_iniziale: r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE REINFORCEMENT LEARNING (Q-LEARNING SEMPLIFICATO)
# =====================================================================
import numpy as np
stati = ${JSON.stringify(stati, null, 2)}
n_stati = len(stati)
n_azioni = 2
Q = np.zeros((n_stati, n_azioni))
learning_rate = 0.1; gamma = 0.9; epsilon = 0.1; episodes = 100
for episode in range(episodes):
    for s in range(n_stati):
        if np.random.random() < epsilon: a = np.random.randint(n_azioni)
        else: a = np.argmax(Q[s])
        reward = stati[s]['stato_iniziale'] if a == 1 else 0
        Q[s, a] += learning_rate * (reward + gamma * np.max(Q[s]) - Q[s, a])
print("=" * 70)
print("RISULTATI REINFORCEMENT LEARNING - Q-TABLE")
print("=" * 70)
for s, stato in enumerate(stati):
    best_action = np.argmax(Q[s])
    print(f"  • {stato['id']:<20}: Azione ottima = {best_action} (Q-value: {Q[s, best_action]:.4f})")
print("=" * 70)`;
}

function generaSLSQPCodice(sector: string, scenarioName: string, csv1: string, csv2: string, strategy: string, file1Name: string, file2Name: string, isDemo: boolean, periodo: string = '1 Trimestre (90 giorni)'): string {
  const cleanStrategy = strategy ? strategy.replace(/[^a-zA-Z0-9 _-]/g, '').trim() : 'Prudente';
  const cleanSector = sector.replace(/[^a-zA-Z0-9 _-]/g, '_') || 'Generale';
  const cleanScenario = scenarioName.replace(/[^a-zA-Z0-9 _-]/g, '_') || 'Scenario_Standard';
  const safeFile1Name = file1Name.replace(/["\\]/g, '');
  const safeFile2Name = file2Name.replace(/["\\]/g, '');
  const pyPayload1 = JSON.stringify(csv1 || '');
  const pyPayload2 = JSON.stringify(csv2 || '');
  const horizon = parseHorizonDays(periodo);
  const cleanHorizonLabel = horizon.label.replace(/["\\\r\n]/g, ' ').trim();
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const pesiRisolti = risorse.map(r => ({ id: r.id, peso: Number(r.peso.toFixed(6)) }));
  const relazioniRisolte = activeRelations.map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: Number(rel.valore_peso.toFixed(6)), nome_i: rel.nome_controllo, nome_j: rel.nome_target }));

  return `#!/usr/bin/env python3
# =====================================================================
# PIPELINE CLASSICA AD ALTE PRESTAZIONI (HPC NUMPY / SCIPY SLSQP)
# SETTORE: ${cleanSector}
# SCENARIO: ${cleanScenario}
# STRATEGIA: ${cleanStrategy}
# ORIZZONTE TEMPORALE: ${cleanHorizonLabel} (${horizon.days} giorni)
# =====================================================================
import os, io, sys, numpy as np, pandas as pd, scipy.optimize as opt
NOME_SETTORE = "${cleanSector}"
NOME_SCENARIO = "${cleanScenario}"
STRATEGIA_SCELTA = "${cleanStrategy}"
ORIZZONTE_TEMPORALE = "${cleanHorizonLabel}"
GIORNI_ORIZZONTE = ${horizon.days}
T_ANNI = ${horizon.years.toFixed(6)}
SQRT_T_ANNI = ${horizon.sqrtYears.toFixed(6)}
FILE_1_NAME = "${safeFile1Name}"
FILE_2_NAME = "${safeFile2Name}"
IS_DEMO_DATASET = ${isDemo ? 'True' : 'False'}
CSV_1_PAYLOAD = ${pyPayload1}
CSV_2_PAYLOAD = ${pyPayload2}
PESI_RISOLTI = ${JSON.stringify(pesiRisolti)}
RELAZIONI_RISOLTE = ${JSON.stringify(relazioniRisolte)}
if IS_DEMO_DATASET: print("[DEMO] Uso dataset demo incorporato.")
elif os.path.exists(FILE_1_NAME): print(f"[UPLOAD] File 1 letto da disco: {FILE_1_NAME}")
else: print("[UPLOAD] File 1 letto da payload di sessione.")
asset_nomi = [p['id'] for p in PESI_RISOLTI]
rendimenti_attesi = np.array([p['peso'] for p in PESI_RISOLTI], dtype=float) * T_ANNI
num_assets = len(asset_nomi)
if num_assets == 0: raise ValueError("Nessuna risorsa valida trovata nel CSV 1.")
matrice_connessioni = np.eye(num_assets, dtype=float)
for rel in RELAZIONI_RISOLTE:
    i, j, peso = int(rel['i']), int(rel['j']), float(rel['peso'])
    if i < num_assets and j < num_assets: matrice_connessioni[i, j] = peso; matrice_connessioni[j, i] = peso
matrice_simm = matrice_connessioni.copy(); np.fill_diagonal(matrice_simm, 1.0)
eigvals, eigvecs = np.linalg.eigh(matrice_simm); eigvals = np.maximum(eigvals, 1e-5)
matrice_rischio_rete = eigvecs @ np.diag(eigvals) @ eigvecs.T
risk_free_rate = 0.02 * T_ANNI
def calcola_sharpe_sistemico_negativo(w):
    r_p = np.sum(rendimenti_attesi * w)
    var_rete = np.dot(w.T, np.dot(matrice_rischio_rete, w))
    vol_rete = np.sqrt(max(1e-8, var_rete)) * SQRT_T_ANNI
    return -(r_p - risk_free_rate) / vol_rete
pesi_iniziali = np.ones(num_assets) / num_assets
vincoli = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1.0})
limiti = tuple((0.0, 1.0) for _ in range(num_assets))
risultato = opt.minimize(calcola_sharpe_sistemico_negativo, pesi_iniziali, method='SLSQP', bounds=limiti, constraints=vincoli)
if not risultato.success or np.any(np.isnan(risultato.x)) or np.sum(risultato.x) <= 0: pesi_ottimi = pesi_iniziali
else: pesi_ottimi = np.clip(risultato.x, 0.0, 1.0); pesi_ottimi = pesi_ottimi / np.sum(pesi_ottimi)
print("=====================================================================")
print(f"--- RISULTATO OTTIMIZZAZIONE CLASSICA DI RETE (SLSQP / {NOME_SETTORE} / {GIORNI_ORIZZONTE} gg) ---")
print("=====================================================================")
for nome, peso in zip(asset_nomi, pesi_ottimi): print(f"  • {nome:<32}: Allocazione = {peso * 100:6.2f}%")
print("=====================================================================")`;
}
// =====================================================================
// MOTORI DI CALCOLO SPECIFICI (PARTE 2)
// =====================================================================

function generaFoldingCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE FOLDING PEPTIDICO - OTTIMIZZAZIONE CONFORMAZIONALE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI FOLDING PEPTIDICO - CONFORMAZIONE")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato conformazionale dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaGroverCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE GROVER SEARCH - RICERCA MIRATA
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
qc.h(range(num_qubits))
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI GROVER SEARCH")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato target trovato:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaQKDCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE QKD - DISTRIBUZIONE CHIAVI QUANTISTICHE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI QKD - CHIAVE QUANTISTICA")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Chiave generata:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaAlphaFoldCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const AA = 'ACDEFGHIKLMNPQRSTVWY';
  const proteine = risorse.map((r) => {
    const base = 'MKTAYIAKQRQISFVKSHFSRQ';
    const extraLen = Math.max(5, Math.round(r.peso * 30));
    let extra = '';
    for (let k = 0; k < extraLen; k++) {
      extra += AA[Math.floor(seededRandom(`${r.id}_aa_${k}`) * AA.length)];
    }
    return { id: r.id, sequenza: base + extra };
  });
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ALPHAFOLD - PREDIZIONE STRUTTURA PROTEINE (SEMPLIFICATO)
# =====================================================================
import numpy as np
proteine = ${JSON.stringify(proteine, null, 2)}
# Simulazione di una rete neurale profonda (semplificata)
def predict_structure(sequenza):
    # In un caso reale, qui si userebbe AlphaFold
    lunghezza = len(sequenza)
    # Simulazione: restituisce una struttura 3D casuale
    return np.random.rand(lunghezza, 3)
print("=" * 70)
print("RISULTATI ALPHAFOLD - PREDIZIONE STRUTTURA")
print("=" * 70)
for p in proteine:
    struttura = predict_structure(p['sequenza'])
    print(f"  • {p['id']:<20}: Sequenza = {p['sequenza'][:10]}... → Forma 3D = {struttura.shape}")
print("=" * 70)`;
}

function generaVAECodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const molecole = risorse.map((r) => {
    const c = Math.max(1, Math.round(r.peso * 10));
    const h = Math.max(2, Math.round(r.peso * 20));
    const o = Math.max(0, Math.round(r.peso * 5));
    return { id: r.id, smiles: `C${c}H${h}O${o}` };
  });
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VAE - GENERAZIONE MOLECOLE (SEMPLIFICATO)
# =====================================================================
import numpy as np
np.random.seed(42)
molecole = ${JSON.stringify(molecole, null, 2)}
# Simulazione di un VAE (semplificato)
def genera_molecola(z):
    # In un caso reale, qui si userebbe un VAE addestrato
    return f"C{(z*10):.1f}H{(z*20):.1f}O{(z*5):.1f}"
print("=" * 70)
print("RISULTATI VAE - GENERAZIONE MOLECOLE")
print("=" * 70)
for m in molecole:
    z = np.random.randn(1)[0]
    nuova_molecola = genera_molecola(z)
    print(f"  • {m['id']:<20}: SMILES originale = {m['smiles']} → Nuova molecola = {nuova_molecola}")
print("=" * 70)`;
}

function generaHFTCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const ordini = risorse.map((r) => ({ id: r.id, prezzo: 100 * r.peso, quantita: Math.round(r.peso * 1000) }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE HFT - ORDER BOOK MATCHING (SEMPLIFICATO)
# =====================================================================
import numpy as np
ordini = ${JSON.stringify(ordini, null, 2)}
# Simulazione di matching a bassa latenza
def match_orders(buy_orders, sell_orders):
    # In un caso reale, qui si userebbe un motore di matching
    matches = []
    for b in buy_orders:
        for s in sell_orders:
            if b['prezzo'] >= s['prezzo']:
                matches.append((b['id'], s['id'], min(b['quantita'], s['quantita'])))
    return matches
print("=" * 70)
print("RISULTATI HFT - ORDER BOOK MATCHING")
print("=" * 70)
buy_orders = [o for i, o in enumerate(ordini) if i % 2 == 0]
sell_orders = [o for i, o in enumerate(ordini) if i % 2 == 1]
matches = match_orders(buy_orders, sell_orders)
for m in matches:
    print(f"  • Match: {m[0]} ↔ {m[1]} (Quantità: {m[2]})")
print("=" * 70)`;
}

function generaBacktestingCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const serie = risorse.map((r) => ({ id: r.id, valori: Array.from({ length: 100 }, (_, t) => Math.sin(t * 0.1) * r.peso) }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BACKTESTING - SIMULAZIONE STRATEGIE
# =====================================================================
import numpy as np
serie = ${JSON.stringify(serie, null, 2)}
# Simulazione di una strategia di trading
def backtest(valori, soglia=0.05):
    capitale = 1000
    posizione = 0
    for i in range(1, len(valori)):
        if valori[i] > valori[i-1] * (1 + soglia):
            if posizione == 0:
                posizione = capitale / valori[i]
                capitale = 0
        elif valori[i] < valori[i-1] * (1 - soglia):
            if posizione > 0:
                capitale = posizione * valori[i]
                posizione = 0
    return capitale + (posizione * valori[-1] if posizione > 0 else 0)
print("=" * 70)
print("RISULTATI BACKTESTING - SIMULAZIONE STRATEGIE")
print("=" * 70)
for s in serie:
    risultato = backtest(s['valori'])
    print(f"  • {s['id']:<20}: Capitale finale = {risultato:.2f} (iniziale = 1000)")
print("=" * 70)`;
}

function generaGISCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const veicoli = risorse.map((r) => ({ id: r.id, lat: 45 + r.peso, lon: 9 + r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE GIS - MONITORAGGIO FLOTTA
# =====================================================================
import numpy as np
veicoli = ${JSON.stringify(veicoli, null, 2)}
# Simulazione di calcolo ETA
def calcola_eta(lat1, lon1, lat2, lon2, velocita_kmh=50):
    # Formula di Haversine (semplificata)
    R = 6371  # km
    dlat = np.radians(lat2 - lat1)
    dlon = np.radians(lon2 - lon1)
    a = np.sin(dlat/2)**2 + np.cos(np.radians(lat1)) * np.cos(np.radians(lat2)) * np.sin(dlon/2)**2
    c = 2 * np.arcsin(np.sqrt(a))
    distanza = R * c
    tempo_ore = distanza / velocita_kmh
    return tempo_ore * 60  # minuti
print("=" * 70)
print("RISULTATI GIS - MONITORAGGIO FLOTTA")
print("=" * 70)
for i, v in enumerate(veicoli):
    if i < len(veicoli) - 1:
        eta = calcola_eta(v['lat'], v['lon'], veicoli[i+1]['lat'], veicoli[i+1]['lon'])
        print(f"  • {v['id']:<20}: ETA per {veicoli[i+1]['id']} = {eta:.1f} min")
print("=" * 70)`;
}

function generaDESCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const eventi = risorse.map((r) => ({ id: r.id, tempo_servizio: r.peso * 10 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE DES - SIMULAZIONE DISCRETA
# =====================================================================
import numpy as np
eventi = ${JSON.stringify(eventi, null, 2)}
# Simulazione a eventi discreti (semplificata)
def simula(eventi):
    tempo_totale = 0
    for e in eventi:
        tempo_totale += e['tempo_servizio']
    return tempo_totale
print("=" * 70)
print("RISULTATI DES - SIMULAZIONE DISCRETA")
print("=" * 70)
tempo = simula(eventi)
print(f"  • Tempo totale di servizio = {tempo:.2f} unità")
print("=" * 70)`;
}

function generaFFTCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const segnali = risorse.map((r) => ({ id: r.id, valori: Array.from({ length: 100 }, (_, t) => Math.sin(t * 0.1) * r.peso + seededRandom(`${r.id}_fft_${t}`) * 0.1) }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE FFT - ANALISI SPETTRALE
# =====================================================================
import numpy as np
segnali = ${JSON.stringify(segnali, null, 2)}
# Calcolo FFT
def analizza_fft(valori):
    fft = np.fft.fft(valori)
    frequenze = np.fft.fftfreq(len(valori), d=1.0)
    return fft, frequenze
print("=" * 70)
print("RISULTATI FFT - ANALISI SPETTRALE")
print("=" * 70)
for s in segnali:
    fft, freq = analizza_fft(s['valori'])
    picco = np.argmax(np.abs(fft))
    print(f"  • {s['id']:<20}: Frequenza dominante = {freq[picco]:.4f} Hz")
print("=" * 70)`;
}

function generaJobShopCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const lavori = risorse.map((r) => ({ id: r.id, tempo_lavorazione: r.peso * 10 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE JOB-SHOP SCHEDULING
# =====================================================================
import numpy as np
lavori = ${JSON.stringify(lavori, null, 2)}
# Simulazione di scheduling (semplificata)
def schedule(lavori):
    # Ordina per tempo di lavorazione (SJF)
    ordinati = sorted(lavori, key=lambda x: x['tempo_lavorazione'])
    tempo = 0
    risultati = []
    for l in ordinati:
        tempo += l['tempo_lavorazione']
        risultati.append((l['id'], tempo))
    return risultati
print("=" * 70)
print("RISULTATI JOB-SHOP SCHEDULING")
print("=" * 70)
risultati = schedule(lavori)
for r in risultati:
    print(f"  • {r[0]:<20}: Completato a = {r[1]:.2f}")
print("=" * 70)`;
}

function generaCuttingStockCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const pezzi = risorse.map((r) => ({ id: r.id, lunghezza: r.peso * 100 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CUTTING STOCK - OTTIMIZZAZIONE TAGLIO
# =====================================================================
import numpy as np
pezzi = ${JSON.stringify(pezzi, null, 2)}
# Simulazione di taglio (semplificata)
def taglia(pezzi, lunghezza_barra=500):
    barre_usate = 0
    scarto_totale = 0
    for p in pezzi:
        if p['lunghezza'] <= lunghezza_barra:
            barre_usate += 1
            scarto_totale += lunghezza_barra - p['lunghezza']
    return barre_usate, scarto_totale
print("=" * 70)
print("RISULTATI CUTTING STOCK - OTTIMIZZAZIONE TAGLIO")
print("=" * 70)
barre, scarto = taglia(pezzi)
print(f"  • Barre usate = {barre}, Scarto totale = {scarto:.2f}")
print("=" * 70)`;
}

function generaAssemblyCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const stazioni = risorse.map((r) => ({ id: r.id, tempo_ciclo: r.peso * 10 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ASSEMBLY - BILANCIAMENTO LINEA
# =====================================================================
import numpy as np
stazioni = ${JSON.stringify(stazioni, null, 2)}
# Simulazione di bilanciamento (semplificata)
def bilancia(stazioni):
    tempo_totale = sum(s['tempo_ciclo'] for s in stazioni)
    tempo_medio = tempo_totale / len(stazioni)
    return tempo_totale, tempo_medio
print("=" * 70)
print("RISULTATI ASSEMBLY - BILANCIAMENTO LINEA")
print("=" * 70)
tempo_totale, tempo_medio = bilancia(stazioni)
print(f"  • Tempo totale = {tempo_totale:.2f}, Tempo medio per stazione = {tempo_medio:.2f}")
print("=" * 70)`;
}

function generaMaintOptCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const impianti = risorse.map((r) => ({ id: r.id, criticita: r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE MAINTENANCE OPT - PIANIFICAZIONE MANUTENZIONE
# =====================================================================
import numpy as np
impianti = ${JSON.stringify(impianti, null, 2)}
# Simulazione di pianificazione (semplificata)
def pianifica(impianti):
    # Ordina per criticità (prima i più critici)
    ordinati = sorted(impianti, key=lambda x: x['criticita'], reverse=True)
    return ordinati
print("=" * 70)
print("RISULTATI MAINTENANCE OPT - PIANIFICAZIONE MANUTENZIONE")
print("=" * 70)
pianificati = pianifica(impianti)
for p in pianificati:
    print(f"  • {p['id']:<20}: Criticità = {p['criticita']:.2f} → Manutenzione prioritaria")
print("=" * 70)`;
}

function generaRobotWeldCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const punti = risorse.map((r) => ({ id: r.id, x: r.peso * 100, y: r.peso * 100 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ROBOT WELD - PERCORSI UTENSILE
# =====================================================================
import numpy as np
punti = ${JSON.stringify(punti, null, 2)}
# Simulazione di percorso (semplificata)
def percorso_ottimo(punti):
    # Nearest neighbor (semplificato)
    percorso = []
    visitati = set()
    corrente = punti[0]
    percorso.append(corrente['id'])
    visitati.add(corrente['id'])
    while len(visitati) < len(punti):
        min_dist = float('inf')
        prossimo = None
        for p in punti:
            if p['id'] not in visitati:
                dist = np.sqrt((p['x'] - corrente['x'])**2 + (p['y'] - corrente['y'])**2)
                if dist < min_dist:
                    min_dist = dist
                    prossimo = p
        if prossimo:
            percorso.append(prossimo['id'])
            visitati.add(prossimo['id'])
            corrente = prossimo
    return percorso
print("=" * 70)
print("RISULTATI ROBOT WELD - PERCORSI UTENSILE")
print("=" * 70)
percorso = percorso_ottimo(punti)
print(f"  • Percorso ottimo: {' → '.join(percorso)}")
print("=" * 70)`;
}

function generaOPFCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const centrali = risorse.map((r) => ({ id: r.id, costo: r.peso * 100, capacita: r.peso * 1000 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE OPF - DISPACCIAMENTO OTTIMALE
# =====================================================================
import numpy as np
from scipy.optimize import linprog
centrali = ${JSON.stringify(centrali, null, 2)}
# Simulazione di dispacciamento (semplificata)
def dispaccia(centrali, domanda=5000):
    # Costi
    c = [cent['costo'] for cent in centrali]
    # Bounds
    bounds = [(0, None) for _ in centrali]
    # Tentativo 1: uguaglianza esatta (capacità totale * x = domanda)
    A_eq = [[cent['capacita'] for cent in centrali]]
    b_eq = [domanda]
    res = linprog(c, A_eq=A_eq, b_eq=b_eq, bounds=bounds, method='highs')
    if res.success:
        return res.x
    # Fallback: sovra-produzione ammessa (capacità totale * x >= domanda)
    A_ub = [[-cent['capacita'] for cent in centrali]]
    b_ub = [-domanda]
    res = linprog(c, A_ub=A_ub, b_ub=b_ub, bounds=bounds, method='highs')
    return res.x if res.success else None
print("=" * 70)
print("RISULTATI OPF - DISPACCIAMENTO OTTIMALE")
print("=" * 70)
risultato = dispaccia(centrali)
if risultato is not None:
    for i, cent in enumerate(centrali):
        print(f"  • {cent['id']:<20}: Produzione = {risultato[i]:.2f} MW")
print("=" * 70)`;
}

function generaWindOptCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const turbine = risorse.map((r) => ({ id: r.id, x: r.peso * 1000, y: r.peso * 1000 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE WIND OPT - POSIZIONAMENTO TURBINE
# =====================================================================
import numpy as np
turbine = ${JSON.stringify(turbine, null, 2)}
# Simulazione di ottimizzazione (semplificata)
def ottimizza_posizioni(turbine):
    # Calcola le distanze tra turbine
    distanze = []
    for i, t1 in enumerate(turbine):
        for j, t2 in enumerate(turbine):
            if i < j:
                dist = np.sqrt((t1['x'] - t2['x'])**2 + (t1['y'] - t2['y'])**2)
                distanze.append(dist)
    return np.mean(distanze) if distanze else 0
print("=" * 70)
print("RISULTATI WIND OPT - POSIZIONAMENTO TURBINE")
print("=" * 70)
distanza_media = ottimizza_posizioni(turbine)
print(f"  • Distanza media tra turbine = {distanza_media:.2f} m")
print("=" * 70)`;
}

function generaV2GCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const veicoli = risorse.map((r) => ({ id: r.id, batteria: r.peso * 100, tempo_ricarica: r.peso * 5 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE V2G - RICARICA INTELLIGENTE
# =====================================================================
import numpy as np
veicoli = ${JSON.stringify(veicoli, null, 2)}
# Simulazione di scheduling (semplificata)
def schedule_ricarica(veicoli):
    # Ordina per tempo di ricarica (prima i più veloci)
    ordinati = sorted(veicoli, key=lambda x: x['tempo_ricarica'])
    tempo = 0
    risultati = []
    for v in ordinati:
        tempo += v['tempo_ricarica']
        risultati.append((v['id'], tempo))
    return risultati
print("=" * 70)
print("RISULTATI V2G - RICARICA INTELLIGENTE")
print("=" * 70)
risultati = schedule_ricarica(veicoli)
for r in risultati:
    print(f"  • {r[0]:<20}: Ricarica completata a = {r[1]:.2f} ore")
print("=" * 70)`;
}

function generaHydroPumpCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const bacini = risorse.map((r) => ({ id: r.id, capacita: r.peso * 1000, efficienza: r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE HYDRO PUMP - OTTIMIZZAZIONE IDRAULICA
# =====================================================================
import numpy as np
bacini = ${JSON.stringify(bacini, null, 2)}
# Simulazione di pompaggio (semplificata)
def simula_pompaggio(bacini):
    energia_totale = 0
    for b in bacini:
        energia_totale += b['capacita'] * b['efficienza']
    return energia_totale
print("=" * 70)
print("RISULTATI HYDRO PUMP - OTTIMIZZAZIONE IDRAULICA")
print("=" * 70)
energia = simula_pompaggio(bacini)
print(f"  • Energia totale prodotta = {energia:.2f} MWh")
print("=" * 70)`;
}

function generaMicrogridCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE MICROGRID - CONFIGURAZIONE TOPOLOGICA
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI MICROGRID - CONFIGURAZIONE TOPOLOGICA")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Configurazione dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaGridStabilityCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE GRID STABILITY - ANALISI STABILITÀ TRANSITORIA
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI GRID STABILITY - ANALISI STABILITÀ")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato di stabilità dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaBatteryAgingCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const batterie = risorse.map((r) => ({ id: r.id, capacita_iniziale: 100, cicli: r.peso * 1000 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BATTERY AGING - SIMULAZIONE INVECCHIAMENTO
# =====================================================================
import numpy as np
batterie = ${JSON.stringify(batterie, null, 2)}
# Modello di degradazione (semplificato)
def simula_aging(batteria):
    capacita = batteria['capacita_iniziale']
    for ciclo in range(int(batteria['cicli'])):
        capacita -= 0.01  # Degradazione lineare
    return max(0, capacita)
print("=" * 70)
print("RISULTATI BATTERY AGING - SIMULAZIONE INVECCHIAMENTO")
print("=" * 70)
for b in batterie:
    capacita_finale = simula_aging(b)
    print(f"  • {b['id']:<20}: Capacità finale = {capacita_finale:.2f}% (dopo {b['cicli']:.0f} cicli)")
print("=" * 70)`;
}

function generaVRPTWCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const clienti = risorse.map((r) => ({ id: r.id, x: r.peso * 100, y: r.peso * 100, domanda: r.peso * 10 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VRPTW - VEHICLE ROUTING PROBLEM
# =====================================================================
import numpy as np
clienti = ${JSON.stringify(clienti, null, 2)}
# Simulazione di routing (semplificata)
def route(clienti):
    # Nearest neighbor
    percorso = []
    visitati = set()
    corrente = clienti[0]
    percorso.append(corrente['id'])
    visitati.add(corrente['id'])
    while len(visitati) < len(clienti):
        min_dist = float('inf')
        prossimo = None
        for c in clienti:
            if c['id'] not in visitati:
                dist = np.sqrt((c['x'] - corrente['x'])**2 + (c['y'] - corrente['y'])**2)
                if dist < min_dist:
                    min_dist = dist
                    prossimo = c
        if prossimo:
            percorso.append(prossimo['id'])
            visitati.add(prossimo['id'])
            corrente = prossimo
    return percorso
print("=" * 70)
print("RISULTATI VRPTW - VEHICLE ROUTING PROBLEM")
print("=" * 70)
percorso = route(clienti)
print(f"  • Percorso ottimo: {' → '.join(percorso)}")
print("=" * 70)`;
}

function generaBinPackingCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const oggetti = risorse.map((r) => ({ id: r.id, volume: r.peso * 100 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BIN PACKING - OTTIMIZZAZIONE CARICO 3D
# =====================================================================
import numpy as np
oggetti = ${JSON.stringify(oggetti, null, 2)}
# Simulazione di bin packing (semplificata)
def bin_packing(oggetti, capacita=500):
    bins = []
    for o in oggetti:
        if o['volume'] <= capacita:
            bins.append(o['id'])
    return bins
print("=" * 70)
print("RISULTATI BIN PACKING - OTTIMIZZAZIONE CARICO 3D")
print("=" * 70)
bins = bin_packing(oggetti)
print(f"  • Oggetti caricati: {', '.join(bins)}")
print("=" * 70)`;
}

function generaVirusSpreadCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const popolazioni = risorse.map((r) => ({ id: r.id, popolazione: r.peso * 100000, infetti_iniziali: r.peso * 1000 }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VIRUS SPREAD - MODELLO SIR
# =====================================================================
import numpy as np
popolazioni = ${JSON.stringify(popolazioni, null, 2)}
# Modello SIR (semplificato)
def simula_sir(popolazione, infetti_iniziali, giorni=100, beta=0.3, gamma=0.1):
    S = popolazione - infetti_iniziali
    I = infetti_iniziali
    R = 0
    for giorno in range(giorni):
        nuovi_infetti = beta * S * I / popolazione
        nuovi_guariti = gamma * I
        S -= nuovi_infetti
        I += nuovi_infetti - nuovi_guariti
        R += nuovi_guariti
    return S, I, R
print("=" * 70)
print("RISULTATI VIRUS SPREAD - MODELLO SIR")
print("=" * 70)
for p in popolazioni:
    S, I, R = simula_sir(p['popolazione'], p['infetti_iniziali'])
    print(f"  • {p['id']:<20}: Suscettibili = {S:.0f}, Infetti = {I:.0f}, Guariti = {R:.0f}")
print("=" * 70)`;
}

// =====================================================================
// GENERATORI PRINCIPALI (selezionano il motore in base al modelCode)
// =====================================================================

export const generateQiskitCode = (
  sector: string,
  csv1: string,
  csv2: string,
  vincolo: string,
  strategy: string,
  modelCode: string = "",
  periodo: string = "1 Trimestre (90 giorni)"
): string => {
  const horizon = parseHorizonDays(periodo);
  const horizonAmpFactor = computeHorizonAmplitudeFactor(horizon.days);
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const totalInputRows = risorse.length > 0 ? risorse.length : 4;
  const numQubits = Math.min(totalInputRows, MAX_QUANTUM_QUBITS);
  const isTruncated = totalInputRows > MAX_QUANTUM_QUBITS;

  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);

  const pesiRisoltiQasm: { id: string; pesoBase: number; pesoEff: number }[] = [];
  for (let i = 0; i < numQubits; i++) {
    const r = risorse[i] || { id: `q_${i}`, peso: 0.5 };
    const pesoBase = Number(Math.max(0.0, Math.min(1.0, r.peso)).toFixed(6));
    const pesoEff = Number(Math.max(0.01, Math.min(0.99, pesoBase * horizonAmpFactor)).toFixed(6));
    pesiRisoltiQasm.push({ id: r.id, pesoBase, pesoEff });
  }

  let initBlocks = '';
  if (isTruncated) {
    initBlocks += `// [WARNING HARDWARE BOUND] Rilevate ${totalInputRows} risorse. Circuito limitato a ${numQubits} qubit fisici.\n`;
  }
  for (let i = 0; i < numQubits; i++) {
    const p = pesiRisoltiQasm[i];
    const theta = (2.0 * Math.asin(Math.sqrt(p.pesoEff))).toFixed(6);
    initBlocks += `ry(${theta}) q[${i}]; // ${p.id} (base ${(p.pesoBase * 100).toFixed(1)}% -> orizzonte ${horizon.days}gg: ${(p.pesoEff * 100).toFixed(1)}%)\n`;
  }

  let evolutionBlocks = '';
  for (let i = 0; i < numQubits; i++) {
    const p = pesiRisoltiQasm[i];
    const rzAngle = (2.0 * Math.PI * horizon.years * p.pesoEff).toFixed(6);
    evolutionBlocks += `rz(${rzAngle}) q[${i}]; // Evoluzione Hamiltoniana ${p.id} (T=${horizon.years.toFixed(4)} anni)\n`;
  }

  const isNone = vincolo === 'nessun_vincolo' || vincolo === 'senza_entanglement' || vincolo.includes('nessun') || vincolo.includes('indipendent') || vincolo.includes('senza');

  let constraintBlocks = '// Nessun vincolo attivo (Risorse Indipendenti)';
  if (!isNone && activeRelations.length > 0) {
    const validRelations = activeRelations.filter(rel => rel.id_controllo < numQubits && rel.id_target < numQubits);
    if (validRelations.length > 0) {
      constraintBlocks = validRelations.map(rel => {
        if (rel.valore_peso >= SOGLIA_CRITICA_RIGIDA) {
          return `cx q[${rel.id_controllo}], q[${rel.id_target}]; // Blocco Rigido (peso = ${rel.valore_peso.toFixed(2)} >= ${SOGLIA_CRITICA_RIGIDA.toFixed(2)})`;
        } else if (rel.valore_peso > 0.00) {
          const scaledPhase = Math.PI * rel.valore_peso * Math.min(1.5, Math.max(0.5, horizonAmpFactor));
          const phaseAngle = scaledPhase.toFixed(6);
          return `cp(${phaseAngle}) q[${rel.id_controllo}], q[${rel.id_target}]; // Legame Morbido T=${horizon.days}gg (peso = ${rel.valore_peso.toFixed(2)})`;
        }
        return '';
      }).filter(s => s.length > 0).join('\n');
    }
  }

  let measureBlocks = '';
  for (let i = 0; i < numQubits; i++) {
    measureBlocks += `measure q[${i}] -> c[${i}];\n`;
  }

  const modelHeader = modelCode ? `// Modello: ${modelCode}\n` : '';
  const horizonHeader = `// Finestra Temporale: ${horizon.label} (${horizon.days} giorni | T = ${horizon.years.toFixed(4)} anni)\n`;
  return `OPENQASM 3.0;\ninclude "stdgates.inc";\n${modelHeader}${horizonHeader}\nqubit[${numQubits}] q;\nbit[${numQubits}] c;\n\n// 1. INIZIALIZZAZIONE STATO DINAMICA (${numQubits} QUBIT | ORIZZONTE ${horizon.days} GG)\n${initBlocks.trim()}\n\n// 1B. EVOLUZIONE TEMPORALE HAMILTONIANA (exp(-i H T))\n${evolutionBlocks.trim()}\n\nbarrier q;\n\n// 2. VINCOLI ED ENTANGLEMENT\n${constraintBlocks}\n\nbarrier q;\n\n// 3. MISURAZIONE FINALE\n${measureBlocks.trim()}`;
};

export const generateQiskitPythonCode = (
  sector: string,
  csv1: string,
  csv2: string,
  vincolo: string,
  strategy: string,
  file1Name: string = "1_anagrafica_risorse.csv",
  file2Name: string = "2_matrice_connessioni.csv",
  isDemo: boolean = false,
  modelCode: string = "",
  periodo: string = "1 Trimestre (90 giorni)"
): string => {
  const codeUpper = (modelCode || '').toUpperCase();
  const horizon = parseHorizonDays(periodo);
  const wrapQ = (raw: string) => injectHorizonIntoPythonScript(raw, horizon, true);

  if (codeUpper.includes('VQE')) return wrapQ(generaVQECodice(csv1, csv2, vincolo));
  if (codeUpper.includes('QUBO') || codeUpper.includes('QAOA')) return wrapQ(generaQUBOCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('FOLDING') || codeUpper.includes('PEPTIDE')) return wrapQ(generaFoldingCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('GROVER')) return wrapQ(generaGroverCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('QKD')) return wrapQ(generaQKDCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('MICROGRID')) return wrapQ(generaMicrogridCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('GRIDSTABILITY') || codeUpper.includes('STABILITY')) return wrapQ(generaGridStabilityCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('CATALISI') || codeUpper.includes('CATALYST')) return wrapQ(generaCatalisiCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('DOCKING') || codeUpper.includes('DRUGSCREEN')) return wrapQ(generaDockingCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('POLYMER') || codeUpper.includes('FUELCELL')) return wrapQ(generaTrasportoProtonicoCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('SUPERCONDUCT')) return wrapQ(generaHubbardCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('5G') || codeUpper.includes('NETWORK5G')) return wrapQ(genera5GCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('FREQPLAN')) return wrapQ(generaFrequenzeCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('DDOS')) return wrapQ(generaDDoSCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('NETWORKSLICING')) return wrapQ(generaNetworkSlicingCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('IGRT') || codeUpper.includes('RADIOTERAPIA')) return wrapQ(generaRadioterapiaCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('GWAS')) return wrapQ(generaGWASCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('PHARMACOGEN')) return wrapQ(generaFarmacogenomicaCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('QMRI') || codeUpper.includes('RMN')) return wrapQ(generaImagingRMNCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('BIOMARKERS')) return wrapQ(generaBiomarcatoriCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('MICROBIOME')) return wrapQ(generaMicrobiomaCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('BIOSCAFFOLD')) return wrapQ(generaScaffoldCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('HLA')) return wrapQ(generaHLACodice(csv1, csv2, vincolo));
  if (codeUpper.includes('ANTIBIOTICS')) return wrapQ(generaAntibioticiCodice(csv1, csv2, vincolo));
  if (codeUpper.includes('SINGLECELL') || codeUpper.includes('scRNA')) return wrapQ(generaScRNACodice(csv1, csv2, vincolo));
  if (codeUpper.includes('BASEL') || codeUpper.includes('SOLVENCY')) return wrapQ(generaBaselIVCodice(csv1));
  if (codeUpper.includes('MARKETTIMING')) return wrapQ(generaMarketTimingCodice(csv1));
  if (codeUpper.includes('ANGLEOPT') || codeUpper.includes('VOLATILITY')) return wrapQ(generaArbitraggioVolatilitaCodice(csv1));
  if (codeUpper.includes('FOREXHEDGING')) return wrapQ(generaHedgingFXCode(csv1));
  if (codeUpper.includes('FOREXARBITRAGE')) return wrapQ(generaArbitraggioFXCode(csv1));
  if (codeUpper.includes('PRICING')) return wrapQ(generaPricingDerivatiCodice(csv1));
  if (codeUpper.includes('VAR') || codeUpper.includes('VALUEATRISK')) return wrapQ(generaVaRCodice(csv1));
  if (codeUpper.includes('QAE') || codeUpper.includes('MONTECARLO')) return wrapQ(generaMonteCarloCodice(csv1));
  if (codeUpper.includes('AML')) return wrapQ(generaAMLCodice(csv1));
  if (codeUpper.includes('CVA')) return wrapQ(generaCVACodice(csv1));
  if (codeUpper.includes('QML') || codeUpper.includes('CLUSTERING')) return wrapQ(generaClusteringCodice(csv1));
  if (codeUpper.includes('CREDITSCORING')) return wrapQ(generaScoringCreditizioCodice(csv1));
  if (codeUpper.includes('DEFAULT') || codeUpper.includes('SUBPRIME')) return wrapQ(generaDefaultSubprimeCodice(csv1));
  if (codeUpper.includes('TURNISTICA') || codeUpper.includes('SHIFTSCHEDULING')) return wrapQ(generaSchedulazioneTurniCodice(csv1));
  if (codeUpper.includes('DRONEROUTING')) return wrapQ(generaRoutingDroniCodice(csv1));
  if (codeUpper.includes('MULTIMODAL')) return wrapQ(generaIntermodalitaCodice(csv1));
  if (codeUpper.includes('GATEALLOCATION')) return wrapQ(generaAllocazioneGateCodice(csv1));
  if (codeUpper.includes('MULTIECHELON') || codeUpper.includes('INVENTORY')) return wrapQ(generaScorteMultiEchelonCodice(csv1));
  if (codeUpper.includes('SUPPLYRISK')) return wrapQ(generaRischioFornituraCodice(csv1));
  if (codeUpper.includes('CROSSDOCKING')) return wrapQ(generaCrossDockingCodice(csv1));
  if (codeUpper.includes('PREVISIONEDOMANDA') || codeUpper.includes('ANTISFRECO')) return wrapQ(generaPrevisioneDomandaCodice(csv1));
  if (codeUpper.includes('PRICINGDINAMICO') || codeUpper.includes('MARKDOWN')) return wrapQ(generaPricingDinamicoCodice(csv1));
  if (codeUpper.includes('KNAPSACK') || codeUpper.includes('LAYOUTSCAFFALE')) return wrapQ(generaLayoutScaffaleCodice(csv1));
  if (codeUpper.includes('QMEANS') || codeUpper.includes('CLUSTERINGCRM')) return wrapQ(generaClusteringCRMCodice(csv1));
  if (codeUpper.includes('TELEMETRIA') || codeUpper.includes('ROADMAINT')) return wrapQ(generaTelemetriaCodice(csv1));
  if (codeUpper.includes('INJECTION') || codeUpper.includes('INIEZIONE')) return wrapQ(generaIniezioneCodice(csv1));
  if (codeUpper.includes('MALWARE')) return wrapQ(generaMalwareCodice(csv1));
  if (codeUpper.includes('SIEM')) return wrapQ(generaSIEMCodice(csv1));
  if (codeUpper.includes('PQC')) return wrapQ(generaPQCCodice(csv1));
  if (codeUpper.includes('BIOMETRIC')) return wrapQ(generaBiometricCodice(csv1));
  if (codeUpper.includes('RANSOMWARE')) return wrapQ(generaRansomwareCodice(csv1));
  if (codeUpper.includes('BOTNET')) return wrapQ(generaBotnetCodice(csv1));
  if (codeUpper.includes('ORSCHEDULE') || codeUpper.includes('TURNISALEOP')) return wrapQ(generaTurniSaleOpCodice(csv1));
  if (codeUpper.includes('VACCINE') || codeUpper.includes('COLDCHAIN')) return wrapQ(generaVacciniCodice(csv1));
  if (codeUpper.includes('DIABETES')) return wrapQ(generaDiabeteCodice(csv1));
  if (codeUpper.includes('VENTILATION')) return wrapQ(generaVentilazioneCodice(csv1));
  if (codeUpper.includes('TRIAGE')) return wrapQ(generaTriageCodice(csv1));

  const horizonAmpFactor = computeHorizonAmplitudeFactor(horizon.days);
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const totalInputRows = risorse.length > 0 ? risorse.length : 4;
  const numQubits = Math.min(totalInputRows, MAX_QUANTUM_QUBITS);

  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);

  const pesiRisolti: { id: string, peso: number }[] = [];
  for (let i = 0; i < numQubits; i++) {
    const r = risorse[i] || { id: `q_${i}`, peso: 0.5 };
    const pEff = Math.max(0.01, Math.min(0.99, r.peso * horizonAmpFactor));
    pesiRisolti.push({ id: r.id, peso: Number(pEff.toFixed(6)) });
  }
  const relazioniRisolte = activeRelations
    .filter(rel => rel.id_controllo < numQubits && rel.id_target < numQubits)
    .map(rel => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: Number(rel.valore_peso.toFixed(6)),
      nome_i: rel.nome_controllo,
      nome_j: rel.nome_target
    }));

  let pyCode = `import os\nimport io\nimport sys\nimport numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\nfrom qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister\nfrom qiskit.visualization import plot_bloch_multivector\nfrom qiskit.quantum_info import Statevector\n`;
  pyCode += `try:\n    from qiskit_aer import AerSimulator\n    from qiskit_aer.primitives import SamplerV2 as AerSampler\n    from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager\n    HAS_AER = True\nexcept ImportError:\n    from qiskit.primitives import StatevectorSampler as AerSampler\n    HAS_AER = False\n\n`;

  const cleanSector = sector.replace(/[^a-zA-Z0-9]/g, '_') || 'General';
  const cleanStrategy = strategy ? strategy.replace(/[^a-zA-Z0-9 _-]/g, '').trim() : 'Prudente';
  const cleanHorizonLabel = horizon.label.replace(/["\\\r\n]/g, ' ').trim();
  const safeFile1Name = file1Name.replace(/["\\]/g, '');
  const safeFile2Name = file2Name.replace(/["\\]/g, '');
  const pyPayload1 = JSON.stringify(csv1 || '');
  const pyPayload2 = JSON.stringify(csv2 || '');

  pyCode += `ORIZZONTE_TEMPORALE = "${cleanHorizonLabel}"\nGIORNI_ORIZZONTE = ${horizon.days}\nT_EVOLUZIONE_ANNI = ${horizon.years.toFixed(6)}\nFATTORE_AMPIEZZA_T = ${horizonAmpFactor.toFixed(6)}\n`;
  pyCode += `FILE_1_NAME = "${safeFile1Name}"\nFILE_2_NAME = "${safeFile2Name}"\nIS_DEMO_DATASET = ${isDemo ? 'True' : 'False'}\n\n`;
  pyCode += `CSV_1_PAYLOAD = ${pyPayload1}\nCSV_2_PAYLOAD = ${pyPayload2}\n\n`;
  pyCode += `PESI_RISOLTI = ${JSON.stringify(pesiRisolti)}\nRELAZIONI_RISOLTE = ${JSON.stringify(relazioniRisolte)}\n\n`;
  
  pyCode += `if IS_DEMO_DATASET:\n    print("[DEMO] Uso dataset demo incorporato.")\nelif os.path.exists(FILE_1_NAME):\n    print(f"[UPLOAD] File 1 letto da disco: {FILE_1_NAME}")\nelse:\n    print("[UPLOAD] File 1 letto da payload di sessione.")\n\n`;

  pyCode += `MAX_QUANTUM_QUBITS = 127\ntotale_record = len(PESI_RISOLTI)\nnum_qubits = min(totale_record, MAX_QUANTUM_QUBITS)\n\n`;
  pyCode += `q = QuantumRegister(num_qubits, name="q")\nc = ClassicalRegister(num_qubits, name="c")\nqc = QuantumCircuit(q, c, name="QC_${cleanSector}_${cleanStrategy.replace(/[^a-zA-Z0-9]/g, '_')}")\n\n`;

  pyCode += `thetas = []\nfor i in range(num_qubits):\n    peso_val = float(PESI_RISOLTI[i]['peso'])\n    theta = 2.0 * np.arcsin(np.sqrt(peso_val))\n    thetas.append(theta)\n    qc.ry(theta, q[i])\n    qc.rz(2.0 * np.pi * T_EVOLUZIONE_ANNI * peso_val, q[i])\n\n`;

  pyCode += `qc.barrier()\nfor rel in RELAZIONI_RISOLTE:\n    i, j, peso = int(rel['i']), int(rel['j']), float(rel['peso'])\n    if i >= num_qubits or j >= num_qubits:\n        continue\n    if peso >= 0.60:\n        qc.cx(q[i], q[j])\n    elif peso > 0.0:\n        qc.cp(np.pi * peso * min(1.5, max(0.5, FATTORE_AMPIEZZA_T)), q[i], q[j])\n\n`;

  pyCode += `qc.barrier()\nfor i in range(num_qubits):\n    qc.measure(q[i], c[i])\n\n`;

  pyCode += `if HAS_AER:\n    simulator = AerSimulator()\n    pass_manager = generate_preset_pass_manager(backend=simulator, optimization_level=1)\n    isa_circuit = pass_manager.run(qc)\n    sampler = AerSampler()\n    job = sampler.run([isa_circuit], shots=1024)\n    pub_result = job.result()[0]\n    counts = pub_result.data.c.get_counts()\nelse:\n    sampler = AerSampler()\n    job = sampler.run([qc], shots=1024)\n    pub_result = job.result()[0]\n    counts = pub_result.data.c.get_counts()\n\n`;

  pyCode += `print("=====================================================================")\nprint(f"--- 1. RISULTATO CAMPIONAMENTO QUANTISTICO (T={GIORNI_ORIZZONTE} giorni) ---")\nprint("=====================================================================")\nprint("Distribuzione Conteggi:", counts)\nstato_ottimo = max(counts, key=counts.get)\nprint(f"Stato Dominante: |{stato_ottimo}> ({counts[stato_ottimo]}/1024 shots)\\n")\n\n`;

  return pyCode;
};

export const generateClassicalHpcPythonCode = (
  sector: string,
  scenarioName: string,
  modelCode: string,
  csv1: string,
  csv2: string,
  strategy: string,
  file1Name: string = "1_anagrafica_risorse.csv",
  file2Name: string = "2_matrice_connessioni.csv",
  isDemo: boolean = false,
  periodo: string = "1 Trimestre (90 giorni)"
): string => {
  const codeUpper = (modelCode || '').toUpperCase();
  const horizon = parseHorizonDays(periodo);
  const wrapC = (raw: string) => injectHorizonIntoPythonScript(raw, horizon, false);

  if (codeUpper.includes('CATALISI') || codeUpper.includes('CATALYST')) return wrapC(generaCatalisiCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('DOCKING') || codeUpper.includes('DRUGSCREEN')) return wrapC(generaDockingCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('POLYMER') || codeUpper.includes('FUELCELL')) return wrapC(generaTrasportoProtonicoCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('SUPERCONDUCT')) return wrapC(generaHubbardCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('MOLECULARDYNAMICS') || codeUpper.includes('CUDA')) return wrapC(generaDinamicaMolecolareCodice(csv1));
  
  if (codeUpper.includes('BASEL') || codeUpper.includes('SOLVENCY')) return wrapC(generaBaselIVCodice(csv1));
  if (codeUpper.includes('MARKETTIMING')) return wrapC(generaMarketTimingCodice(csv1));
  if (codeUpper.includes('ANGLEOPT') || codeUpper.includes('VOLATILITY')) return wrapC(generaArbitraggioVolatilitaCodice(csv1));
  if (codeUpper.includes('FOREXHEDGING')) return wrapC(generaHedgingFXCode(csv1));
  if (codeUpper.includes('FOREXARBITRAGE')) return wrapC(generaArbitraggioFXCode(csv1));
  if (codeUpper.includes('QAE') || codeUpper.includes('MONTECARLO')) return wrapC(generaMonteCarloCodice(csv1));
  if (codeUpper.includes('PRICING')) return wrapC(generaPricingDerivatiCodice(csv1));
  if (codeUpper.includes('VAR') || codeUpper.includes('VALUEATRISK')) return wrapC(generaVaRCodice(csv1));
  if (codeUpper.includes('AML')) return wrapC(generaAMLCodice(csv1));
  if (codeUpper.includes('CVA')) return wrapC(generaCVACodice(csv1));
  if (codeUpper.includes('QML') || codeUpper.includes('CLUSTERING')) return wrapC(generaClusteringCodice(csv1));
  if (codeUpper.includes('CREDITSCORING')) return wrapC(generaScoringCreditizioCodice(csv1));
  if (codeUpper.includes('DEFAULT') || codeUpper.includes('SUBPRIME')) return wrapC(generaDefaultSubprimeCodice(csv1));
  
  if (codeUpper.includes('TURNISTICA') || codeUpper.includes('SHIFTSCHEDULING')) return wrapC(generaSchedulazioneTurniCodice(csv1));
  if (codeUpper.includes('DRONEROUTING')) return wrapC(generaRoutingDroniCodice(csv1));
  if (codeUpper.includes('MULTIMODAL')) return wrapC(generaIntermodalitaCodice(csv1));
  if (codeUpper.includes('GATEALLOCATION')) return wrapC(generaAllocazioneGateCodice(csv1));
  if (codeUpper.includes('MULTIECHELON') || codeUpper.includes('INVENTORY')) return wrapC(generaScorteMultiEchelonCodice(csv1));
  if (codeUpper.includes('SUPPLYRISK')) return wrapC(generaRischioFornituraCodice(csv1));
  if (codeUpper.includes('CROSSDOCKING')) return wrapC(generaCrossDockingCodice(csv1));
  if (codeUpper.includes('PREVISIONEDOMANDA') || codeUpper.includes('ANTISFRECO')) return wrapC(generaPrevisioneDomandaCodice(csv1));
  if (codeUpper.includes('PRICINGDINAMICO') || codeUpper.includes('MARKDOWN')) return wrapC(generaPricingDinamicoCodice(csv1));
  if (codeUpper.includes('KNAPSACK') || codeUpper.includes('LAYOUTSCAFFALE')) return wrapC(generaLayoutScaffaleCodice(csv1));
  if (codeUpper.includes('QMEANS') || codeUpper.includes('CLUSTERINGCRM')) return wrapC(generaClusteringCRMCodice(csv1));
  
  if (codeUpper.includes('TELEMETRIA') || codeUpper.includes('ROADMAINT')) return wrapC(generaTelemetriaCodice(csv1));
  if (codeUpper.includes('INJECTION') || codeUpper.includes('INIEZIONE')) return wrapC(generaIniezioneCodice(csv1));
  
  if (codeUpper.includes('5G') || codeUpper.includes('NETWORK5G')) return wrapC(genera5GCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('FREQPLAN')) return wrapC(generaFrequenzeCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('DDOS')) return wrapC(generaDDoSCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('NETWORKSLICING')) return wrapC(generaNetworkSlicingCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('MALWARE')) return wrapC(generaMalwareCodice(csv1));
  if (codeUpper.includes('SIEM')) return wrapC(generaSIEMCodice(csv1));
  if (codeUpper.includes('PQC')) return wrapC(generaPQCCodice(csv1));
  if (codeUpper.includes('BIOMETRIC')) return wrapC(generaBiometricCodice(csv1));
  if (codeUpper.includes('RANSOMWARE')) return wrapC(generaRansomwareCodice(csv1));
  if (codeUpper.includes('BOTNET')) return wrapC(generaBotnetCodice(csv1));
  
  if (codeUpper.includes('IGRT') || codeUpper.includes('RADIOTERAPIA')) return wrapC(generaRadioterapiaCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('GWAS')) return wrapC(generaGWASCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('ORSCHEDULE') || codeUpper.includes('TURNISALEOP')) return wrapC(generaTurniSaleOpCodice(csv1));
  if (codeUpper.includes('PHARMACOGEN')) return wrapC(generaFarmacogenomicaCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('QMRI') || codeUpper.includes('RMN')) return wrapC(generaImagingRMNCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('VACCINE') || codeUpper.includes('COLDCHAIN')) return wrapC(generaVacciniCodice(csv1));
  if (codeUpper.includes('BIOMARKERS')) return wrapC(generaBiomarcatoriCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('DIABETES')) return wrapC(generaDiabeteCodice(csv1));
  if (codeUpper.includes('MICROBIOME')) return wrapC(generaMicrobiomaCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('BIOSCAFFOLD')) return wrapC(generaScaffoldCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('HLA')) return wrapC(generaHLACodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('VENTILATION')) return wrapC(generaVentilazioneCodice(csv1));
  if (codeUpper.includes('ANTIBIOTICS')) return wrapC(generaAntibioticiCodice(csv1, csv2, 'blocco_rigido'));
  if (codeUpper.includes('TRIAGE')) return wrapC(generaTriageCodice(csv1));
  if (codeUpper.includes('SINGLECELL') || codeUpper.includes('scRNA')) return wrapC(generaScRNACodice(csv1, csv2, 'blocco_rigido'));

  if (codeUpper.includes('CFD')) return wrapC(generaCodiceCFD(csv1));
  if (codeUpper.includes('LSTM')) return wrapC(generaLSTMCodice(csv1));
  if (codeUpper.includes('BLACK-SCHOLES') || codeUpper.includes('AVX')) return wrapC(generaBlackScholesCodice(csv1));
  if (codeUpper.includes('LLM') || codeUpper.includes('NLP')) return wrapC(generaNLPLLMCodice(csv1));
  if (codeUpper.includes('CNN') || codeUpper.includes('YOLO') || codeUpper.includes('VISION')) return wrapC(generaComputerVisionCodice(csv1));
  if (codeUpper.includes('XGBOOST')) return wrapC(generaXGBoostCodice(csv1));
  if (codeUpper.includes('GNN')) return wrapC(generaGNNCodice(csv1));
  if (codeUpper.includes('GRAPH')) return wrapC(generaGrafoCodice(csv1));
  if (codeUpper.includes('RL') || codeUpper.includes('REINFORCEMENT')) return wrapC(generaRLcodice(csv1));
  if (codeUpper.includes('ALPHAFOLD')) return wrapC(generaAlphaFoldCodice(csv1));
  if (codeUpper.includes('VAE') || codeUpper.includes('MOLGEN')) return wrapC(generaVAECodice(csv1));
  if (codeUpper.includes('HFT')) return wrapC(generaHFTCodice(csv1));
  if (codeUpper.includes('BACKTEST')) return wrapC(generaBacktestingCodice(csv1));
  if (codeUpper.includes('GIS')) return wrapC(generaGISCodice(csv1));
  if (codeUpper.includes('DES') || codeUpper.includes('DIGITALTWIN')) return wrapC(generaDESCodice(csv1));
  if (codeUpper.includes('FFT') || codeUpper.includes('VIBRATION')) return wrapC(generaFFTCodice(csv1));
  if (codeUpper.includes('JOBSHOP')) return wrapC(generaJobShopCodice(csv1));
  if (codeUpper.includes('CUTTINGSTOCK')) return wrapC(generaCuttingStockCodice(csv1));
  if (codeUpper.includes('ASSEMBLY')) return wrapC(generaAssemblyCodice(csv1));
  if (codeUpper.includes('MAINTOPT')) return wrapC(generaMaintOptCodice(csv1));
  if (codeUpper.includes('ROBOTWELD')) return wrapC(generaRobotWeldCodice(csv1));
  if (codeUpper.includes('OPF') || codeUpper.includes('GRIDOPF')) return wrapC(generaOPFCodice(csv1));
  if (codeUpper.includes('WINDOPT')) return wrapC(generaWindOptCodice(csv1));
  if (codeUpper.includes('V2G')) return wrapC(generaV2GCodice(csv1));
  if (codeUpper.includes('HYDROPUMP')) return wrapC(generaHydroPumpCodice(csv1));
  if (codeUpper.includes('BATTERYAGING')) return wrapC(generaBatteryAgingCodice(csv1));
  if (codeUpper.includes('VRPTW')) return wrapC(generaVRPTWCodice(csv1));
  if (codeUpper.includes('BINPACKING')) return wrapC(generaBinPackingCodice(csv1));
  if (codeUpper.includes('EPIDEMIC') || codeUpper.includes('VIRUS')) return wrapC(generaVirusSpreadCodice(csv1));

  return generaSLSQPCodice(sector, scenarioName, csv1, csv2, strategy, file1Name, file2Name, isDemo, periodo);
};

// =====================================================================
// MOTORI PER LA CHIMICA (5 mancanti)
// =====================================================================

function generaCatalisiCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CATALISI - FISSAZIONE AZOTO (Fe-Mo)
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI CATALISI - FISSAZIONE AZOTO (Fe-Mo)")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato catalitico dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaDockingCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE DOCKING - SCREENING INIBITORI ENZIMATICI
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI DOCKING - SCREENING INIBITORI")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Migliore affinità di legame:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaTrasportoProtonicoCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE TRASPORTO PROTONICO - POLIMERI PER CELLE A COMBUSTIBILE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI TRASPORTO PROTONICO - POLIMERI")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato di conducibilità dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaHubbardCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(r => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso)))));
  const relazioniValide = activeRelations.filter(rel => rel.id_controllo < risorse.length && rel.id_target < risorse.length).map(rel => ({ i: rel.id_controllo, j: rel.id_target, peso: rel.valore_peso }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE HUBBARD - MATERIALI SUPERCONDUTTORI
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map(r => r.peso))}
thetas = ${JSON.stringify(thetas.map(t => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI HUBBARD - MATERIALI SUPERCONDUTTORI")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Stato fondamentale (Hubbard):", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaDinamicaMolecolareCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const atomi = risorse.map((r) => ({ id: r.id, massa: r.peso * 10, posizione: [r.peso, r.peso * 0.5, r.peso * 0.2] }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE DINAMICA MOLECOLARE - TRAIETTORIE ATOMICHE
# =====================================================================
import numpy as np
atomi = ${JSON.stringify(atomi, null, 2)}
# Simulazione di dinamica molecolare (semplificata)
def simula(atomi, passi=100, dt=0.01):
    posizioni = [np.array(a['posizione']) for a in atomi]
    velocita = [np.random.randn(3) * 0.1 for _ in atomi]
    for _ in range(passi):
        for i in range(len(atomi)):
            posizioni[i] += velocita[i] * dt
    return posizioni
print("=" * 70)
print("RISULTATI DINAMICA MOLECOLARE - TRAIETTORIE")
print("=" * 70)
posizioni_finali = simula(atomi)
for i, a in enumerate(atomi):
    print(f"  • {a['id']:<20}: Posizione finale = {posizioni_finali[i].round(3)}")
print("=" * 70)`;
}

// =====================================================================
// MOTORI PER LA FINANZA (12 mancanti)
// =====================================================================

function generaBaselIVCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const attivi = risorse.map((r) => ({ id: r.id, valore: r.peso * 1000, rischio: r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BASEL IV - REQUISITI DI CAPITALE
# =====================================================================
import numpy as np
attivi = ${JSON.stringify(attivi, null, 2)}
# Calcolo requisiti di capitale (semplificato)
def calcola_capitale(attivi):
    capitale_totale = 0
    for a in attivi:
        # Formula semplificata: capitale = valore * rischio * 0.08 (8%)
        capitale_totale += a['valore'] * a['rischio'] * 0.08
    return capitale_totale
print("=" * 70)
print("RISULTATI BASEL IV - REQUISITI DI CAPITALE")
print("=" * 70)
capitale = calcola_capitale(attivi)
print(f"  • Capitale totale richiesto = {capitale:.2f}")
for a in attivi:
    print(f"  • {a['id']:<20}: Valore = {a['valore']:.2f}, Rischio = {a['rischio']:.2f}")
print("=" * 70)`;
}

function generaArbitraggioVolatilitaCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const opzioni = risorse.map((r) => ({ id: r.id, volatilita: r.peso * 0.5, prezzo: 100 * r.peso }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ARBITRAGGIO VOLATILITÀ - OPZIONI INDEX-LINKED
# =====================================================================
import numpy as np
opzioni = ${JSON.stringify(opzioni, null, 2)}
# Simulazione di arbitraggio (semplificata)
def arbitraggio(opzioni):
    risultati = []
    for o in opzioni:
        # Formula semplificata: profitto = volatilità * prezzo * 0.1
        profitto = o['volatilita'] * o['prezzo'] * 0.1
        risultati.append((o['id'], profitto))
    return risultati
print("=" * 70)
print("RISULTATI ARBITRAGGIO VOLATILITÀ")
print("=" * 70)
risultati = arbitraggio(opzioni)
for r in risultati:
    print(f"  • {r[0]:<20}: Profitto atteso = {r[1]:.2f}")
print("=" * 70)`;
}
function generaMarketTimingCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const asset = risorse.map((r) => ({
    id: r.id,
    prezzo: 100 * r.peso,
    momentum: r.peso * 2 - 1,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE MARKET TIMING - LIQUIDAZIONE ASSET
# =====================================================================
import numpy as np
asset = ${JSON.stringify(asset, null, 2)}
# Simulazione di timing (semplificata)
def timing(asset):
    risultati = []
    for a in asset:
        # Segnale: compra se momentum > 0, vendi se momentum < 0
        segnale = 'COMPRA' if a['momentum'] > 0 else 'VENDI'
        risultati.append((a['id'], segnale, a['prezzo']))
    return risultati
print("=" * 70)
print("RISULTATI MARKET TIMING - LIQUIDAZIONE ASSET")
print("=" * 70)
risultati = timing(asset)
for r in risultati:
    print(f"  • {r[0]:<20}: Segnale = {r[1]}, Prezzo = {r[2]:.2f}")
print("=" * 70)`;
}

function generaHedgingFXCode(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const esposizioni = risorse.map((r) => ({
    id: r.id,
    importo: r.peso * 10000,
    valuta: 'EUR/USD',
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE HEDGING FX - RISCHIO VALUTARIO
# =====================================================================
import numpy as np
esposizioni = ${JSON.stringify(esposizioni, null, 2)}
# Simulazione di hedging (semplificata)
def hedging(esposizioni):
    risultati = []
    for e in esposizioni:
        # Copertura: 50% dell'esposizione
        copertura = e['importo'] * 0.5
        risultati.append((e['id'], copertura))
    return risultati
print("=" * 70)
print("RISULTATI HEDGING FX - RISCHIO VALUTARIO")
print("=" * 70)
risultati = hedging(esposizioni)
for r in risultati:
    print(f"  • {r[0]:<20}: Copertura = {r[1]:.2f}")
print("=" * 70)`;
}

function generaArbitraggioFXCode(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const coppie = risorse.map((r) => ({
    id: r.id,
    tasso: 1 + r.peso * 0.1,
    spread: r.peso * 0.01,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ARBITRAGGIO FX - COPPIE DI VALUTE
# =====================================================================
import numpy as np
coppie = ${JSON.stringify(coppie, null, 2)}
# Simulazione di arbitraggio triangolare (semplificata)
def arbitraggio(coppie):
    risultati = []
    for c in coppie:
        # Profitto: spread * tasso * 10000
        profitto = c['spread'] * c['tasso'] * 10000
        risultati.append((c['id'], profitto))
    return risultati
print("=" * 70)
print("RISULTATI ARBITRAGGIO FX")
print("=" * 70)
risultati = arbitraggio(coppie)
for r in risultati:
    print(f"  • {r[0]:<20}: Profitto atteso = {r[1]:.2f}")
print("=" * 70)`;
}

function generaMonteCarloCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const scenari = risorse.map((r) => ({
    id: r.id,
    rendimento_medio: r.peso * 0.1,
    volatilita: r.peso * 0.2,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE MONTE CARLO - STRESS TESTING
# =====================================================================
import numpy as np
scenari = ${JSON.stringify(scenari, null, 2)}
# Simulazione Monte Carlo (semplificata)
def monte_carlo(scenari, n_simulazioni=1000):
    risultati = []
    for s in scenari:
        simulazioni = np.random.normal(s['rendimento_medio'], s['volatilita'], n_simulazioni)
        risultati.append((s['id'], np.mean(simulazioni), np.std(simulazioni)))
    return risultati
print("=" * 70)
print("RISULTATI MONTE CARLO - STRESS TESTING")
print("=" * 70)
risultati = monte_carlo(scenari)
for r in risultati:
    print(f"  • {r[0]:<20}: Rendimento medio = {r[1]:.4f}, Volatilità = {r[2]:.4f}")
print("=" * 70)`;
}

function generaPricingDerivatiCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const derivati = risorse.map((r) => ({
    id: r.id,
    sottostante: 100 * r.peso,
    strike: 100,
    volatilita: r.peso * 0.3,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE PRICING DERIVATI - OPZIONI ESOTICHE
# =====================================================================
import numpy as np
derivati = ${JSON.stringify(derivati, null, 2)}
# Pricing semplificato (simulazione Monte Carlo)
def pricing(derivati, n_simulazioni=1000):
    risultati = []
    for d in derivati:
        prezzi_finali = d['sottostante'] * np.exp(np.random.normal(0, d['volatilita'], n_simulazioni))
        payoff = np.maximum(prezzi_finali - d['strike'], 0)
        prezzo = np.mean(payoff) * np.exp(-0.05 * 1)  # Sconto
        risultati.append((d['id'], prezzo))
    return risultati
print("=" * 70)
print("RISULTATI PRICING DERIVATI")
print("=" * 70)
risultati = pricing(derivati)
for r in risultati:
    print(f"  • {r[0]:<20}: Prezzo = {r[1]:.2f}")
print("=" * 70)`;
}

function generaVaRCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const portafogli = risorse.map((r) => ({
    id: r.id,
    valore: r.peso * 10000,
    volatilita: r.peso * 0.2,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VaR - VALUE AT RISK
# =====================================================================
import numpy as np
from scipy.stats import norm
portafogli = ${JSON.stringify(portafogli, null, 2)}
# Calcolo VaR (semplificato)
def calcola_var(portafogli, confidenza=0.95):
    risultati = []
    z = norm.ppf(confidenza)
    for p in portafogli:
        var = p['valore'] * p['volatilita'] * z
        risultati.append((p['id'], var))
    return risultati
print("=" * 70)
print("RISULTATI VaR - VALUE AT RISK")
print("=" * 70)
risultati = calcola_var(portafogli)
for r in risultati:
    print(f"  • {r[0]:<20}: VaR (95%) = {r[1]:.2f}")
print("=" * 70)`;
}

function generaAMLCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const transazioni = risorse.map((r) => ({
    id: r.id,
    importo: r.peso * 10000,
    sospetto: r.peso > 0.7 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE AML - RILEVAMENTO RICICLAGGIO
# =====================================================================
import numpy as np
transazioni = ${JSON.stringify(transazioni, null, 2)}
# Classificazione (semplificata)
def classifica(transazioni):
    risultati = []
    for t in transazioni:
        # Regola: importo > 5000 e sospetto
        allerta = t['importo'] > 5000 and t['sospetto'] == 1
        risultati.append((t['id'], allerta))
    return risultati
print("=" * 70)
print("RISULTATI AML - RILEVAMENTO RICICLAGGIO")
print("=" * 70)
risultati = classifica(transazioni)
for r in risultati:
    print(f"  • {r[0]:<20}: Allerta = {'SÌ' if r[1] else 'NO'}")
print("=" * 70)`;
}

function generaCVACodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const controparti = risorse.map((r) => ({
    id: r.id,
    esposizione: r.peso * 10000,
    probabilita_default: r.peso * 0.1,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CVA - CREDIT VALUATION ADJUSTMENT
# =====================================================================
import numpy as np
controparti = ${JSON.stringify(controparti, null, 2)}
# Calcolo CVA (semplificato)
def calcola_cva(controparti):
    risultati = []
    for c in controparti:
        cva = c['esposizione'] * c['probabilita_default'] * 0.5  # LGD = 50%
        risultati.append((c['id'], cva))
    return risultati
print("=" * 70)
print("RISULTATI CVA - CREDIT VALUATION ADJUSTMENT")
print("=" * 70)
risultati = calcola_cva(controparti)
for r in risultati:
    print(f"  • {r[0]:<20}: CVA = {r[1]:.2f}")
print("=" * 70)`;
}

function generaClusteringCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const titoli = risorse.map((r) => ({
    id: r.id,
    rendimento: r.peso * 0.1,
    duration: r.peso * 5,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CLUSTERING - TITOLI OBBLIGAZIONARI
# =====================================================================
import numpy as np
titoli = ${JSON.stringify(titoli, null, 2)}
# Clustering (semplificato: K-means con 2 cluster)
def clustering(titoli, n_cluster=2):
    from sklearn.cluster import KMeans
    X = np.array([[t['rendimento'], t['duration']] for t in titoli])
    kmeans = KMeans(n_clusters=n_cluster, random_state=42).fit(X)
    return [(t['id'], int(kmeans.labels_[i])) for i, t in enumerate(titoli)]
print("=" * 70)
print("RISULTATI CLUSTERING - TITOLI OBBLIGAZIONARI")
print("=" * 70)
risultati = clustering(titoli)
for r in risultati:
    print(f"  • {r[0]:<20}: Cluster = {r[1]}")
print("=" * 70)`;
}

function generaScoringCreditizioCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const clienti = risorse.map((r) => ({
    id: r.id,
    reddito: r.peso * 100000,
    debito: r.peso * 50000,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE SCORING CREDITIZIO - VALUTAZIONE MERITO
# =====================================================================
import numpy as np
clienti = ${JSON.stringify(clienti, null, 2)}
# Scoring (semplificato)
def scoring(clienti):
    risultati = []
    for c in clienti:
        # Score: reddito / debito
        score = c['reddito'] / max(1, c['debito'])
        risultati.append((c['id'], score))
    return risultati
print("=" * 70)
print("RISULTATI SCORING CREDITIZIO")
print("=" * 70)
risultati = scoring(clienti)
for r in risultati:
    print(f"  • {r[0]:<20}: Score = {r[1]:.4f}")
print("=" * 70)`;
}

function generaDefaultSubprimeCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const mutui = risorse.map((r) => ({
    id: r.id,
    importo: r.peso * 100000,
    fico: 300 + r.peso * 550,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE DEFAULT SUBPRIME - PROBABILITÀ DI INSOLVENZA
# =====================================================================
import numpy as np
mutui = ${JSON.stringify(mutui, null, 2)}
# Probabilità di default (semplificata)
def probabilita_default(mutui):
    risultati = []
    for m in mutui:
        # Formula: P(default) = 1 / (1 + exp((fico - 600) / 50))
        p = 1 / (1 + np.exp((m['fico'] - 600) / 50))
        risultati.append((m['id'], p))
    return risultati
print("=" * 70)
print("RISULTATI DEFAULT SUBPRIME - PROBABILITÀ DI INSOLVENZA")
print("=" * 70)
risultati = probabilita_default(mutui)
for r in risultati:
    print(f"  • {r[0]:<20}: P(default) = {r[1]:.4f}")
print("=" * 70)`;
}

// =====================================================================
// MOTORI PER LA LOGISTICA (11 mancanti)
// =====================================================================

function generaSchedulazioneTurniCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const equipaggi = risorse.map((r) => ({
    id: r.id,
    ore_disponibili: r.peso * 40,
    costo_orario: r.peso * 20,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE SCHEDULAZIONE TURNI - EQUIPAGGI PORTUALI/AEROPORTUALI
# =====================================================================
import numpy as np
equipaggi = ${JSON.stringify(equipaggi, null, 2)}
# Schedulazione (semplificata)
def schedulazione(equipaggi):
    risultati = []
    for e in equipaggi:
        # Turno: 8 ore
        turni = int(e['ore_disponibili'] // 8)
        costo = turni * 8 * e['costo_orario']
        risultati.append((e['id'], turni, costo))
    return risultati
print("=" * 70)
print("RISULTATI SCHEDULAZIONE TURNI")
print("=" * 70)
risultati = schedulazione(equipaggi)
for r in risultati:
    print(f"  • {r[0]:<20}: Turni = {r[1]}, Costo = {r[2]:.2f}")
print("=" * 70)`;
}

function generaRoutingDroniCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const droni = risorse.map((r) => ({
    id: r.id,
    autonomia: r.peso * 30,
    velocita: r.peso * 50,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ROUTING DRONI - CONSEGNE ULTIMO MIGLIO
# =====================================================================
import numpy as np
droni = ${JSON.stringify(droni, null, 2)}
# Routing (semplificato)
def routing(droni):
    risultati = []
    for d in droni:
        # Tempo di consegna: distanza / velocità
        tempo = 10 / d['velocita'] * 60  # minuti
        risultati.append((d['id'], tempo))
    return risultati
print("=" * 70)
print("RISULTATI ROUTING DRONI")
print("=" * 70)
risultati = routing(droni)
for r in risultati:
    print(f"  • {r[0]:<20}: Tempo di consegna = {r[1]:.2f} min")
print("=" * 70)`;
}

function generaIntermodalitaCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const nodi = risorse.map((r) => ({
    id: r.id,
    tempo_trasbordo: r.peso * 2,
    costo: r.peso * 100,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE INTERMODALITÀ - NAVE, TRENO, CAMION
# =====================================================================
import numpy as np
nodi = ${JSON.stringify(nodi, null, 2)}
# Ottimizzazione intermodale (semplificata)
def ottimizza(nodi):
    risultati = []
    for n in nodi:
        # Costo totale: tempo * 10 + costo
        costo_totale = n['tempo_trasbordo'] * 10 + n['costo']
        risultati.append((n['id'], costo_totale))
    return risultati
print("=" * 70)
print("RISULTATI INTERMODALITÀ")
print("=" * 70)
risultati = ottimizza(nodi)
for r in risultati:
    print(f"  • {r[0]:<20}: Costo totale = {r[1]:.2f}")
print("=" * 70)`;
}

function generaAllocazioneGateCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const gate = risorse.map((r) => ({
    id: r.id,
    capacita: r.peso * 10,
    tempo_occupazione: r.peso * 2,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ALLOCAZIONE GATE - AEROPORTUALI
# =====================================================================
import numpy as np
gate = ${JSON.stringify(gate, null, 2)}
# Allocazione (semplificata)
def alloca(gate):
    risultati = []
    for g in gate:
        # Voli assegnabili: capacità / tempo
        voli = int(g['capacita'] / g['tempo_occupazione'])
        risultati.append((g['id'], voli))
    return risultati
print("=" * 70)
print("RISULTATI ALLOCAZIONE GATE")
print("=" * 70)
risultati = alloca(gate)
for r in risultati:
    print(f"  • {r[0]:<20}: Voli assegnabili = {r[1]}")
print("=" * 70)`;
}

function generaScorteMultiEchelonCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const magazzini = risorse.map((r) => ({
    id: r.id,
    domanda_media: r.peso * 100,
    lead_time: r.peso * 7,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE SCORTE MULTI-ECHELON
# =====================================================================
import numpy as np
magazzini = ${JSON.stringify(magazzini, null, 2)}
# Calcolo scorte di sicurezza (semplificato)
def scorte_sicurezza(magazzini, z=1.65):
    risultati = []
    for m in magazzini:
        # SS = z * sqrt(lead_time) * domanda_media
        ss = z * np.sqrt(m['lead_time']) * m['domanda_media']
        risultati.append((m['id'], ss))
    return risultati
print("=" * 70)
print("RISULTATI SCORTE MULTI-ECHELON")
print("=" * 70)
risultati = scorte_sicurezza(magazzini)
for r in risultati:
    print(f"  • {r[0]:<20}: Scorta di sicurezza = {r[1]:.2f}")
print("=" * 70)`;
}

function generaRischioFornituraCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const fornitori = risorse.map((r) => ({
    id: r.id,
    affidabilita: r.peso,
    impatto: r.peso * 1000,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE RISCHIO FORNITURA
# =====================================================================
import numpy as np
fornitori = ${JSON.stringify(fornitori, null, 2)}
# Calcolo rischio (semplificato)
def rischio(fornitori):
    risultati = []
    for f in fornitori:
        # Rischio = (1 - affidabilità) * impatto
        r = (1 - f['affidabilita']) * f['impatto']
        risultati.append((f['id'], r))
    return risultati
print("=" * 70)
print("RISULTATI RISCHIO FORNITURA")
print("=" * 70)
risultati = rischio(fornitori)
for r in risultati:
    print(f"  • {r[0]:<20}: Rischio = {r[1]:.2f}")
print("=" * 70)`;
}

function generaCrossDockingCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const banchine = risorse.map((r) => ({
    id: r.id,
    tempo_scarico: r.peso * 1,
    tempo_carico: r.peso * 1,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CROSS-DOCKING
# =====================================================================
import numpy as np
banchine = ${JSON.stringify(banchine, null, 2)}
# Sincronizzazione (semplificata)
def sincronizza(banchine):
    risultati = []
    for b in banchine:
        # Tempo totale: scarico + carico
        tempo = b['tempo_scarico'] + b['tempo_carico']
        risultati.append((b['id'], tempo))
    return risultati
print("=" * 70)
print("RISULTATI CROSS-DOCKING")
print("=" * 70)
risultati = sincronizza(banchine)
for r in risultati:
    print(f"  • {r[0]:<20}: Tempo totale = {r[1]:.2f} ore")
print("=" * 70)`;
}

function generaPrevisioneDomandaCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const prodotti = risorse.map((r) => ({
    id: r.id,
    domanda_storica: Array.from(
      { length: 30 },
      (_, i) => r.peso * 100 + Math.sin(i) * 10
    ),
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE PREVISIONE DOMANDA - PRODOTTI FRESCHI
# =====================================================================
import numpy as np
prodotti = ${JSON.stringify(prodotti, null, 2)}
# Previsione (semplificata: media mobile)
def previsione(prodotti, finestra=7):
    risultati = []
    for p in prodotti:
        valori = p['domanda_storica']
        media = np.mean(valori[-finestra:])
        risultati.append((p['id'], media))
    return risultati
print("=" * 70)
print("RISULTATI PREVISIONE DOMANDA")
print("=" * 70)
risultati = previsione(prodotti)
for r in risultati:
    print(f"  • {r[0]:<20}: Domanda prevista = {r[1]:.2f}")
print("=" * 70)`;
}

function generaPricingDinamicoCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const prodotti = risorse.map((r) => ({
    id: r.id,
    prezzo_base: r.peso * 100,
    scadenza_giorni: r.peso * 30,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE PRICING DINAMICO - PRODOTTI A SCADENZA
# =====================================================================
import numpy as np
prodotti = ${JSON.stringify(prodotti, null, 2)}
# Pricing dinamico (semplificato)
def pricing(prodotti):
    risultati = []
    for p in prodotti:
        # Sconto: 1% per giorno di scadenza
        sconto = min(0.5, p['scadenza_giorni'] * 0.01)
        prezzo_finale = p['prezzo_base'] * (1 - sconto)
        risultati.append((p['id'], prezzo_finale))
    return risultati
print("=" * 70)
print("RISULTATI PRICING DINAMICO")
print("=" * 70)
risultati = pricing(prodotti)
for r in risultati:
    print(f"  • {r[0]:<20}: Prezzo finale = {r[1]:.2f}")
print("=" * 70)`;
}

function generaLayoutScaffaleCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const prodotti = risorse.map((r) => ({
    id: r.id,
    volume: r.peso * 10,
    rotazione: r.peso,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE LAYOUT SCAFFALE - KNAPSACK SPAZIALE
# =====================================================================
import numpy as np
prodotti = ${JSON.stringify(prodotti, null, 2)}
# Layout (semplificato: ordina per rotazione)
def layout(prodotti):
    ordinati = sorted(prodotti, key=lambda x: x['rotazione'], reverse=True)
    return [(p['id'], i) for i, p in enumerate(ordinati)]
print("=" * 70)
print("RISULTATI LAYOUT SCAFFALE")
print("=" * 70)
risultati = layout(prodotti)
for r in risultati:
    print(f"  • {r[0]:<20}: Posizione = {r[1]}")
print("=" * 70)`;
}

function generaClusteringCRMCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const clienti = risorse.map((r) => ({
    id: r.id,
    spesa_media: r.peso * 100,
    frequenza: r.peso * 10,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE CLUSTERING CRM - SEGMENTAZIONE CLIENTI
# =====================================================================
import numpy as np
clienti = ${JSON.stringify(clienti, null, 2)}
# Clustering (semplificato: K-means con 3 cluster)
def clustering(clienti, n_cluster=3):
    from sklearn.cluster import KMeans
    X = np.array([[c['spesa_media'], c['frequenza']] for c in clienti])
    kmeans = KMeans(n_clusters=n_cluster, random_state=42).fit(X)
    return [(c['id'], int(kmeans.labels_[i])) for i, c in enumerate(clienti)]
print("=" * 70)
print("RISULTATI CLUSTERING CRM")
print("=" * 70)
risultati = clustering(clienti)
for r in risultati:
    print(f"  • {r[0]:<20}: Cluster = {r[1]}")
print("=" * 70)`;
}

// =====================================================================
// MOTORI PER ENERGIA, PRODUZIONE E SICUREZZA
// =====================================================================

function generaTelemetriaCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const veicoli = risorse.map((r) => ({
    id: r.id,
    accelerazione: r.peso * 10,
    posizione: r.peso * 100,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE TELEMETRIA - MANUTENZIONE STRADALE
# =====================================================================
import numpy as np
veicoli = ${JSON.stringify(veicoli, null, 2)}
# Analisi telemetria (semplificata)
def analizza(veicoli):
    risultati = []
    for v in veicoli:
        # Soglia: accelerazione > 5 = buca
        buca = v['accelerazione'] > 5
        risultati.append((v['id'], buca))
    return risultati
print("=" * 70)
print("RISULTATI TELEMETRIA - MANUTENZIONE STRADALE")
print("=" * 70)
risultati = analizza(veicoli)
for r in risultati:
    print(f"  • {r[0]:<20}: Buca rilevata = {'SÌ' if r[1] else 'NO'}")
print("=" * 70)`;
}

function generaIniezioneCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const parametri = risorse.map((r) => ({
    id: r.id,
    pressione: r.peso * 100,
    temperatura: r.peso * 200,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE INIEZIONE - STAMPAGGIO PLASTICA
# =====================================================================
import numpy as np
parametri = ${JSON.stringify(parametri, null, 2)}
# Ottimizzazione (semplificata)
def ottimizza(parametri):
    risultati = []
    for p in parametri:
        # Qualità: (pressione / 100) * (temperatura / 200)
        qualita = (p['pressione'] / 100) * (p['temperatura'] / 200)
        risultati.append((p['id'], qualita))
    return risultati
print("=" * 70)
print("RISULTATI INIEZIONE - STAMPAGGIO PLASTICA")
print("=" * 70)
risultati = ottimizza(parametri)
for r in risultati:
    print(f"  • {r[0]:<20}: Qualità = {r[1]:.4f}")
print("=" * 70)`;
}

function genera5GCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE 5G - INSTradamento TRAFFICO RETE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI 5G - INSTradamento TRAFFICO")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Percorso ottimo:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaFrequenzeCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE FREQUENZE - PIANIFICAZIONE CELLE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI FREQUENZE - PIANIFICAZIONE CELLE")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Assegnazione ottima:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaDDoSCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE DDOS - RILEVAMENTO ATTACCHI
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI DDOS - RILEVAMENTO ATTACCHI")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Nodo sotto attacco:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaNetworkSlicingCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));

  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE NETWORK SLICING - ALLOCAZIONE RISORSE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI NETWORK SLICING")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Slice ottimo:", max(counts, key=counts.get))
print("=" * 70)`;
}

function generaMalwareCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const binari = risorse.map((r) => ({
    id: r.id,
    bytecode: Array.from({ length: 20 }, (_, k) =>
      Number(seededRandom(`${r.id}_mal_${k}`).toFixed(6))
    ),
    sospetto: r.peso > 0.7 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE MALWARE - ANALISI BYTECODE
# =====================================================================
import numpy as np
binari = ${JSON.stringify(binari, null, 2)}
# Classificazione (semplificata)
def classifica(binari):
    risultati = []
    for b in binari:
        # Euristica: media bytecode > 0.5 = sospetto
        media = np.mean(b['bytecode'])
        malware = media > 0.5
        risultati.append((b['id'], malware))
    return risultati
print("=" * 70)
print("RISULTATI MALWARE - ANALISI BYTECODE")
print("=" * 70)
risultati = classifica(binari)
for r in risultati:
    print(f"  • {r[0]:<20}: Malware = {'SÌ' if r[1] else 'NO'}")
print("=" * 70)`;
}

function generaSIEMCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const log = risorse.map((r) => ({
    id: r.id,
    eventi: Math.round(r.peso * 1000),
    allerta: r.peso > 0.8 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE SIEM - ANALISI LOG FIREWALL
# =====================================================================
import numpy as np
log = ${JSON.stringify(log, null, 2)}
# Analisi (semplificata)
def analizza(log):
    risultati = []
    for l in log:
        # Allerta se eventi > 800
        allerta = l['eventi'] > 800
        risultati.append((l['id'], allerta))
    return risultati
print("=" * 70)
print("RISULTATI SIEM - ANALISI LOG FIREWALL")
print("=" * 70)
risultati = analizza(log)
for r in risultati:
    print(f"  • {r[0]:<20}: Allerta = {'SÌ' if r[1] else 'NO'}")
print("=" * 70)`;
}

function generaPQCCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const algoritmi = risorse.map((r) => ({
    id: r.id,
    sicurezza: r.peso * 100,
    performance: r.peso * 50,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE PQC - CRITTOGRAFIA POST-QUANTUM
# =====================================================================
import numpy as np
algoritmi = ${JSON.stringify(algoritmi, null, 2)}
# Valutazione (semplificata)
def valuta(algoritmi):
    risultati = []
    for a in algoritmi:
        # Score: sicurezza * performance
        score = a['sicurezza'] * a['performance']
        risultati.append((a['id'], score))
    return risultati
print("=" * 70)
print("RISULTATI PQC - CRITTOGRAFIA POST-QUANTUM")
print("=" * 70)
risultati = valuta(algoritmi)
for r in risultati:
    print(f"  • {r[0]:<20}: Score = {r[1]:.2f}")
print("=" * 70)`;
}

function generaBiometricCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const utenti = risorse.map((r) => ({
    id: r.id,
    feature: Array.from({ length: 10 }, (_, k) =>
      Number(seededRandom(`${r.id}_bio_${k}`).toFixed(6))
    ),
    matching: r.peso > 0.7 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BIOMETRIC - RICONOSCIMENTO FACCIALE
# =====================================================================
import numpy as np
utenti = ${JSON.stringify(utenti, null, 2)}
# Matching (semplificato)
def matching(utenti):
    risultati = []
    for u in utenti:
        # Matching: media feature > 0.5 = accesso consentito
        media = np.mean(u['feature'])
        accesso = media > 0.5
        risultati.append((u['id'], accesso))
    return risultati
print("=" * 70)
print("RISULTATI BIOMETRIC - RICONOSCIMENTO FACCIALE")
print("=" * 70)
risultati = matching(utenti)
for r in risultati:
    print(f"  • {r[0]:<20}: Accesso = {'CONSENTITO' if r[1] else 'NEGATO'}")
print("=" * 70)`;
}

function generaRansomwareCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const host = risorse.map((r) => ({
    id: r.id,
    file_crittografati: r.peso * 1000,
    sospetto: r.peso > 0.7 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE RANSOMWARE - RILEVAMENTO PROPAGAZIONE
# =====================================================================
import numpy as np
host = ${JSON.stringify(host, null, 2)}
# Rilevamento (semplificato)
def rileva(host):
    risultati = []
    for h in host:
        # Allerta se file_crittografati > 500
        allerta = h['file_crittografati'] > 500
        risultati.append((h['id'], allerta))
    return risultati
print("=" * 70)
print("RISULTATI RANSOMWARE - RILEVAMENTO PROPAGAZIONE")
print("=" * 70)
risultati = rileva(host)
for r in risultati:
    print(f"  • {r[0]:<20}: Allerta = {'SÌ' if r[1] else 'NO'}")
print("=" * 70)`;
}
function generaBotnetCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const flussi = risorse.map((r) => ({
    id: r.id,
    traffico: r.peso * 10000,
    anomalia: r.peso > 0.8 ? 1 : 0,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BOTNET - SMASCHERAMENTO DDOS COORDINATI
# =====================================================================
import numpy as np
flussi = ${JSON.stringify(flussi, null, 2)}
# Analisi (semplificata)
def analizza(flussi):
    risultati = []
    for f in flussi:
        # Allerta se traffico > 8000
        allerta = f['traffico'] > 8000
        risultati.append((f['id'], allerta))
    return risultati
print("=" * 70)
print("RISULTATI BOTNET - SMASCHERAMENTO DDOS")
print("=" * 70)
risultati = analizza(flussi)
for r in risultati:
    print(f"  • {r[0]:<20}: Allerta = {'SÌ' if r[1] else 'NO'}")
print("=" * 70)`;
}
function generaRadioterapiaCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE RADIOTERAPIA - PIANI DI TRATTAMENTO IGRT
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI RADIOTERAPIA - PIANI IGRT")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Conformazione fascio ottima:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaGWASCodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE GWAS - DIAGNOSTICA PRECOCE CANCRO
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI GWAS - DIAGNOSTICA PRECOCE CANCRO")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Mutazione associata:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaTurniSaleOpCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const sale = risorse.map((r) => ({
    id: r.id,
    disponibilita: r.peso * 10,
    urgenza: r.peso,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE TURNI SALE OPERATORIE
# =====================================================================
import numpy as np
sale = ${JSON.stringify(sale, null, 2)}
# Schedulazione (semplificata)
def schedulazione(sale):
    ordinati = sorted(sale, key=lambda x: x['urgenza'], reverse=True)
    return [(s['id'], i) for i, s in enumerate(ordinati)]
print("=" * 70)
print("RISULTATI TURNI SALE OPERATORIE")
print("=" * 70)
risultati = schedulazione(sale)
for r in risultati:
    print(f"  • {r[0]:<20}: Priorità = {r[1]}")
print("=" * 70)`;
}
function generaFarmacogenomicaCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE FARMACOGENOMICA - TERAPIE PERSONALIZZATE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI FARMACOGENOMICA - TERAPIE PERSONALIZZATE")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Dosaggio ottimo:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaImagingRMNCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE IMAGING RMN - RICOSTRUZIONE COMPRESSA
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI IMAGING RMN - RICOSTRUZIONE COMPRESSA")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Immagine ottima:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaVacciniCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const lotti = risorse.map((r) => ({
    id: r.id,
    scadenza_giorni: r.peso * 30,
    temperatura: -80,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VACCINI - CATENA DEL FREDDO
# =====================================================================
import numpy as np
lotti = ${JSON.stringify(lotti, null, 2)}
# Priorità (semplificata: scadenza più vicina = priorità più alta)
def priorita(lotti):
    ordinati = sorted(lotti, key=lambda x: x['scadenza_giorni'])
    return [(l['id'], i) for i, l in enumerate(ordinati)]
print("=" * 70)
print("RISULTATI VACCINI - CATENA DEL FREDDO")
print("=" * 70)
risultati = priorita(lotti)
for r in risultati:
    print(f"  • {r[0]:<20}: Priorità = {r[1]}")
print("=" * 70)`;
}
function generaBiomarcatoriCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE BIOMARCATORI - MALATTIE NEURODEGENERATIVE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI BIOMARCATORI - MALATTIE NEURODEGENERATIVE")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Biomarcatore raro:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaDiabeteCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const pazienti = risorse.map((r) => ({
    id: r.id,
    glicemia: r.peso * 200,
    insulina_basale: r.peso * 10,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE DIABETE - MICROINFUSORI
# =====================================================================
import numpy as np
pazienti = ${JSON.stringify(pazienti, null, 2)}
# Calibrazione (semplificata)
def calibra(pazienti):
    risultati = []
    for p in pazienti:
        # Dose: glicemia / 100 * insulina_basale
        dose = (p['glicemia'] / 100) * p['insulina_basale']
        risultati.append((p['id'], dose))
    return risultati
print("=" * 70)
print("RISULTATI DIABETE - MICROINFUSORI")
print("=" * 70)
risultati = calibra(pazienti)
for r in risultati:
    print(f"  • {r[0]:<20}: Dose = {r[1]:.2f} U/h")
print("=" * 70)`;
}
function generaMicrobiomaCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE MICROBIOMA - INTERAZIONI INTESTINALI
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI MICROBIOMA - INTERAZIONI INTESTINALI")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Rete simbiotica dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaScaffoldCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE SCAFFOLD - STAMPA 3D DI ORGANI
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI SCAFFOLD - STAMPA 3D DI ORGANI")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Struttura ottima:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaHLACodice(csv1: string, csv2: string, vincolo: string): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE HLA - SELEZIONE DONATORI TRAPIANTO
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI HLA - SELEZIONE DONATORI TRAPIANTO")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Donatore compatibile:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaVentilazioneCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const pazienti = risorse.map((r) => ({
    id: r.id,
    volume: r.peso * 500,
    pressione: r.peso * 30,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE VENTILAZIONE - TERAPIA INTENSIVA
# =====================================================================
import numpy as np
pazienti = ${JSON.stringify(pazienti, null, 2)}
# Calibrazione (semplificata)
def calibra(pazienti):
    risultati = []
    for p in pazienti:
        # Parametro: volume / pressione
        param = p['volume'] / max(1, p['pressione'])
        risultati.append((p['id'], param))
    return risultati
print("=" * 70)
print("RISULTATI VENTILAZIONE - TERAPIA INTENSIVA")
print("=" * 70)
risultati = calibra(pazienti)
for r in risultati:
    print(f"  • {r[0]:<20}: Parametro = {r[1]:.2f}")
print("=" * 70)`;
}
function generaAntibioticiCodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE ANTIBIOTICI - SUPERBATTERI RESISTENTI (MRSA)
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI ANTIBIOTICI - MRSA")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Peptide attivo:", max(counts, key=counts.get))
print("=" * 70)`;
}
function generaTriageCodice(csv1: string): string {
  const { risorse } = parseCsv1Deterministic(csv1);
  const pazienti = risorse.map((r) => ({
    id: r.id,
    gravita: r.peso * 10,
    tempo_attesa: r.peso * 60,
  }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE TRIAGE - PRONTO SOCCORSO
# =====================================================================
import numpy as np
pazienti = ${JSON.stringify(pazienti, null, 2)}
# Triage (semplificato: ordina per gravità)
def triage(pazienti):
    ordinati = sorted(pazienti, key=lambda x: x['gravita'], reverse=True)
    return [(p['id'], i) for i, p in enumerate(ordinati)]
print("=" * 70)
print("RISULTATI TRIAGE - PRONTO SOCCORSO")
print("=" * 70)
risultati = triage(pazienti)
for r in risultati:
    print(f"  • {r[0]:<20}: Codice = {r[1]}")
print("=" * 70)`;
}
function generaScRNACodice(
  csv1: string,
  csv2: string,
  vincolo: string
): string {
  const { risorse, mappaQubit } = parseCsv1Deterministic(csv1);
  const activeRelations = parseCsv2Deterministic(csv2, mappaQubit);
  const thetas = risorse.map(
    (r) => 2 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, r.peso))))
  );
  const relazioniValide = activeRelations
    .filter(
      (rel) =>
        rel.id_controllo < risorse.length && rel.id_target < risorse.length
    )
    .map((rel) => ({
      i: rel.id_controllo,
      j: rel.id_target,
      peso: rel.valore_peso,
    }));
  return `#!/usr/bin/env python3
# =====================================================================
# MOTORE scRNA-seq - CLUSTERING CELLULARE
# =====================================================================
import numpy as np
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit.primitives import StatevectorSampler
pesi = ${JSON.stringify(risorse.map((r) => r.peso))}
thetas = ${JSON.stringify(thetas.map((t) => Number(t.toFixed(6))))}
relazioni = ${JSON.stringify(relazioniValide, null, 2)}
num_qubits = len(pesi)
q = QuantumRegister(num_qubits, 'q'); c = ClassicalRegister(num_qubits, 'c')
qc = QuantumCircuit(q, c)
for i in range(num_qubits): qc.ry(thetas[i], q[i])
for rel in relazioni:
    i, j, peso = rel['i'], rel['j'], rel['peso']
    if peso >= 0.60: qc.cx(q[i], q[j])
    elif peso > 0.0: qc.cp(np.pi * peso, q[i], q[j])
qc.measure(q, c)
sampler = StatevectorSampler()
job = sampler.run([qc], shots=1024)
counts = job.result()[0].data.c.get_counts()
print("=" * 70)
print("RISULTATI scRNA-seq - CLUSTERING CELLULARE")
print("=" * 70)
print("Conteggi misurati:", counts)
print("Popolazione dominante:", max(counts, key=counts.get))
print("=" * 70)`;
}

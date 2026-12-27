// src/lib/discoverySolvers/csvParser.ts

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
  rowCount: number;
  colCount: number;
  delimiter: string;
}

export interface CsvValidation {
  valid: boolean;
  reason: string | null;
  missingColumns: string[];
  nonNumericColumns: string[];
  rowCount: number;
  colCount: number;
}

export function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r?\n/).find((l) => l.trim().length > 0) ?? '';
  const counts = { ',': (firstLine.match(/,/g) ?? []).length, ';': (firstLine.match(/;/g) ?? []).length, '\t': (firstLine.match(/\t/g) ?? []).length };
  if (counts['\t'] >= counts[','] && counts['\t'] >= counts[';']) return '\t';
  if (counts[';'] > counts[',']) return ';';
  return ',';
}

export function parseCsv(text: string): ParsedCsv {
  const delimiter = detectDelimiter(text);
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) {
    return { headers: [], rows: [], rowCount: 0, colCount: 0, delimiter };
  }
  const headers = lines[0].split(delimiter).map((h) => h.trim());
  const rows = lines.slice(1).map((l) => l.split(delimiter).map((c) => c.trim()));
  const colCount = headers.length;
  const rowCount = rows.length;
  return { headers, rows, rowCount, colCount, delimiter };
}

export function isNumericColumn(rows: string[][], colIndex: number): boolean {
  if (rows.length === 0) return false;
  return rows.every((r) => {
    const v = r[colIndex];
    if (v === undefined || v === '') return false;
    return Number.isFinite(Number(v));
  });
}

export function validateCsvAgainstSchema(
  parsed: ParsedCsv,
  requiredColumns: string[],
  numericColumns: string[],
): CsvValidation {
  const missingColumns = requiredColumns.filter((c) => !parsed.headers.includes(c));
  const nonNumericColumns: string[] = [];
  for (const col of numericColumns) {
    const idx = parsed.headers.indexOf(col);
    if (idx >= 0 && !isNumericColumn(parsed.rows, idx)) {
      nonNumericColumns.push(col);
    }
  }
  const valid = missingColumns.length === 0 && nonNumericColumns.length === 0 && parsed.rowCount > 0;
  let reason: string | null = null;
  if (missingColumns.length > 0) reason = `Colonne mancanti: ${missingColumns.join(', ')}`;
  else if (nonNumericColumns.length > 0) reason = `Colonne non numeriche: ${nonNumericColumns.join(', ')}`;
  else if (parsed.rowCount === 0) reason = 'Nessuna riga dati';
  return {
    valid,
    reason,
    missingColumns,
    nonNumericColumns,
    rowCount: parsed.rowCount,
    colCount: parsed.colCount,
  };
}

export function csvToNumberMatrix(parsed: ParsedCsv, columns: string[]): number[][] {
  const indices = columns.map((c) => parsed.headers.indexOf(c));
  return parsed.rows.map((r) => indices.map((i) => Number(r[i])));
}

export function csvToNumberVector(parsed: ParsedCsv, column: string): number[] {
  const idx = parsed.headers.indexOf(column);
  return parsed.rows.map((r) => Number(r[idx]));
}

export function joinCsvByKey(
  anagrafica: ParsedCsv,
  matrice: ParsedCsv,
  key: string,
): { valid: boolean; reason: string | null; joined: string[][]; headers: string[] } {
  const aIdx = anagrafica.headers.indexOf(key);
  const mIdx = matrice.headers.indexOf(key);
  if (aIdx < 0) return { valid: false, reason: `Chiave "${key}" mancante in anagrafica`, joined: [], headers: [] };
  if (mIdx < 0) return { valid: false, reason: `Chiave "${key}" mancante in matrice`, joined: [], headers: [] };
  const mMap = new Map<string, string[]>();
  for (const r of matrice.rows) mMap.set(r[mIdx], r);
  const joined: string[][] = [];
  for (const r of anagrafica.rows) {
    const match = mMap.get(r[aIdx]);
    if (match) joined.push([...r, ...match.filter((_, i) => i !== mIdx)]);
  }
  const headers = [...anagrafica.headers, ...matrice.headers.filter((h) => h !== key)];
  return { valid: joined.length > 0, reason: joined.length === 0 ? 'Nessun ID in comune' : null, joined, headers };
}

export function previewRows(rows: string[][], n = 5): string[][] {
  return rows.slice(0, n);
}
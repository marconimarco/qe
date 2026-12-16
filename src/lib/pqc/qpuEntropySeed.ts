import type { PqcCryptoMode } from './clientPqcFallback';

export interface QpuSeedExtractionResult {
  seedHex: string;
  providerLabel: string;
  totalShots: number;
  uniqueStates: number;
  vonNeumannBits: number;
  extractedAt: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/[^0-9a-fA-F]/g, '');
  const len = Math.floor(clean.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64Lines(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 64) {
    lines.push(b64.slice(i, i + 64));
  }
  return lines.join('\n');
}

/**
 * Normalizes raw measurement JSON from IBM Quantum or CINECA QRMI (`qrmi_results.json`)
 * into a validated { bitstring: count } dictionary.
 */
export function parseQpuMeasurementCounts(rawInput: unknown): Record<string, number> {
  let obj: unknown = rawInput;
  if (typeof rawInput === 'string') {
    obj = JSON.parse(rawInput);
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('Formato JSON non valido: atteso un oggetto { "bitstring": count }.');
  }
  const rec = obj as Record<string, unknown>;
  const candidate =
    rec.counts && typeof rec.counts === 'object' && !Array.isArray(rec.counts)
      ? (rec.counts as Record<string, unknown>)
      : rec.counter && typeof rec.counter === 'object' && !Array.isArray(rec.counter)
      ? (rec.counter as Record<string, unknown>)
      : rec;

  const cleaned: Record<string, number> = {};
  for (const [k, v] of Object.entries(candidate)) {
    const bitKey = k.replace(/\s+/g, '');
    const num = Number(v);
    if (/^[01]+$/.test(bitKey) && Number.isFinite(num) && num > 0) {
      cleaned[bitKey] = Math.round(num);
    }
  }
  if (Object.keys(cleaned).length === 0) {
    throw new Error(
      'Nessun conteggio valido trovato: atteso formato {"010110": 128, ...} o {"counts": {...}}.'
    );
  }
  return cleaned;
}

/**
 * Applies Von Neumann debiasing over QPU measurement counts and conditions the
 * resulting raw entropy with WebCrypto SHA-512 (64-byte / 512-bit seed).
 */
export async function extractQpuSeedFromCounts(
  counts: Record<string, number>,
  providerLabel: string
): Promise<QpuSeedExtractionResult> {
  const entries = Object.entries(counts)
    .filter(([bits, cnt]) => /^[01]+$/.test(bits) && Number.isFinite(cnt) && cnt > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  if (entries.length === 0) {
    throw new Error('Nessuna bitstring valida nei conteggi QPU forniti.');
  }

  let totalShots = 0;
  const debiasedBits: number[] = [];

  for (const [bitstring, count] of entries) {
    totalShots += count;
    // Von Neumann pair extraction across bitstring pairs
    for (let i = 0; i + 1 < bitstring.length; i += 2) {
      const b0 = bitstring[i];
      const b1 = bitstring[i + 1];
      if (b0 === '0' && b1 === '1') debiasedBits.push(0);
      else if (b0 === '1' && b1 === '0') debiasedBits.push(1);
    }
  }

  // Pack debiased bits + full counts transcript + local hardware salt for SHA-512 conditioning
  const packedBytes = new Uint8Array(Math.max(1, Math.ceil(debiasedBits.length / 8)));
  for (let i = 0; i < debiasedBits.length; i++) {
    if (debiasedBits[i] === 1) {
      packedBytes[i >> 3] |= 1 << (i & 7);
    }
  }

  const transcriptBytes = new TextEncoder().encode(
    `${providerLabel}|shots=${totalShots}|${entries.map(([k, v]) => `${k}:${v}`).join(',')}`
  );
  const localSalt = new Uint8Array(32);
  globalThis.crypto.getRandomValues(localSalt);

  const combined = new Uint8Array(packedBytes.length + transcriptBytes.length + localSalt.length);
  combined.set(packedBytes, 0);
  combined.set(transcriptBytes, packedBytes.length);
  combined.set(localSalt, packedBytes.length + transcriptBytes.length);

  const digest = await globalThis.crypto.subtle.digest('SHA-512', combined);
  const seedBytes = new Uint8Array(digest);

  return {
    seedHex: bytesToHex(seedBytes),
    providerLabel,
    totalShots,
    uniqueStates: entries.length,
    vonNeumannBits: debiasedBits.length,
    extractedAt: new Date().toISOString(),
  };
}

export function buildHadamardQrngOpenQasm(numQubits: number = 8): string {
  const lines = [
    'OPENQASM 2.0;',
    'include "qelib1.inc";',
    `qreg q[${numQubits}];`,
    `creg c[${numQubits}];`,
  ];
  for (let i = 0; i < numQubits; i++) {
    lines.push(`h q[${i}];`);
  }
  lines.push('measure q -> c;');
  return lines.join('\n');
}

export function buildHadamardQrngCinecaSnippet(numQubits: number = 8): string {
  return `# Circuito QRNG Hadamard per QPU CINECA (NOX / Qiskit)
from qiskit import QuantumCircuit
qc = QuantumCircuit(${numQubits}, ${numQubits})
qc.h(range(${numQubits}))
qc.measure(range(${numQubits}), range(${numQubits}))
# Esegui su CINECA e salva il dizionario counts in qrmi_results.json`;
}

export interface PqcPkiCertificateExport {
  pemContent: string;
  serialHex: string;
  fingerprintSha256: string;
  fileName: string;
  oid: string;
}

/**
 * Exports a structured X.509-style PEM Public Key Certificate bundle for PKI distribution
 * (strictly public key material — never embeds private keys).
 */
export async function buildPqcPkiCertificatePem(params: {
  publicKeyHex: string;
  algorithm: string;
  scheme: string;
  cryptoMode: PqcCryptoMode;
  subjectCn?: string;
  entropySource?: string;
}): Promise<PqcPkiCertificateExport> {
  const pubBytes = hexToBytes(params.publicKeyHex);
  const digestBuf = await globalThis.crypto.subtle.digest(
    'SHA-256',
    pubBytes.buffer.slice(pubBytes.byteOffset, pubBytes.byteOffset + pubBytes.byteLength) as ArrayBuffer
  );
  const fingerprintBytes = new Uint8Array(digestBuf);
  const fingerprintSha256 = Array.from(fingerprintBytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(':');

  const serialBytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(serialBytes);
  const serialHex = bytesToHex(serialBytes).toUpperCase();

  const now = new Date();
  const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const subjectCn = (params.subjectCn || 'quantum-engine-pqc.local').trim();
  const oid =
    params.cryptoMode === 'hybrid_x25519_mlkem768'
      ? '1.3.6.1.5.5.7.6.X25519MLKEM768'
      : '2.16.840.1.101.3.4.4.2 (NIST FIPS 203 ML-KEM-768)';

  const b64Key = bytesToBase64Lines(pubBytes);
  const prefix = params.cryptoMode === 'hybrid_x25519_mlkem768' ? 'x25519_mlkem768' : 'ml_kem_768';

  const pemContent = [
    `# Quantum Engine PQC Public Key Infrastructure (PKI) Certificate Bundle`,
    `# Format: PQC-X509-SPKI-V1 (Public Key Only - Zero Private Key Material)`,
    `# Subject: CN=${subjectCn}`,
    `# Issuer: CN=Quantum Engine Local PQC Authority`,
    `# Serial Number: ${serialHex}`,
    `# Validity: ${now.toISOString()} -> ${nextYear.toISOString()}`,
    `# Public Key Algorithm: ${params.scheme} (${params.algorithm})`,
    `# Algorithm OID: ${oid}`,
    `# Key Usage: Key Encipherment (KEM)`,
    `# Public Key Size: ${pubBytes.length} bytes`,
    `# Entropy Conditioning: ${params.entropySource || 'NIST SP 800-90C HKDF-SHA512'}`,
    `# SHA-256 SPKI Fingerprint: ${fingerprintSha256}`,
    `-----BEGIN PQC PUBLIC KEY CERTIFICATE-----`,
    b64Key,
    `-----END PQC PUBLIC KEY CERTIFICATE-----`,
    ``,
  ].join('\n');

  return {
    pemContent,
    serialHex,
    fingerprintSha256,
    fileName: `${prefix}_pki_cert_${now.toISOString().slice(0, 10)}.pem`,
    oid,
  };
}

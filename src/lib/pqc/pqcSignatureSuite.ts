import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { slh_dsa_shake_128s, slh_dsa_shake_192s } from '@noble/post-quantum/slh-dsa.js';
import { bytesToHex, hexToBytes } from './passwordKdf';
import { zeroizeBuffer } from './zeroTraceMemory';

export type PqcSignatureAlgorithmId =
  | 'ml_dsa_65'
  | 'slh_dsa_shake_128s'
  | 'slh_dsa_shake_192s';

export interface PqcSignatureAlgorithmMeta {
  id: PqcSignatureAlgorithmId;
  displayName: string;
  standard: string;
  family: 'ML-DSA' | 'SLH-DSA';
  parameterSetIdentifier: string;
  nistQuantumSecurityLevel: number;
  classicalSecurityLevel: number;
  publicKeyBytes: number;
  secretKeyBytes: number;
  signatureBytes: number;
  basis: string;
  relativeSpeedNote: string;
}

export const PQC_SIGNATURE_ALGORITHMS: Record<PqcSignatureAlgorithmId, PqcSignatureAlgorithmMeta> = {
  ml_dsa_65: {
    id: 'ml_dsa_65',
    displayName: 'ML-DSA-65',
    standard: 'NIST FIPS 204',
    family: 'ML-DSA',
    parameterSetIdentifier: '65',
    nistQuantumSecurityLevel: 3,
    classicalSecurityLevel: 192,
    publicKeyBytes: 1952,
    secretKeyBytes: 4032,
    signatureBytes: 3309,
    basis: 'Lattice (MLWE / MSIS)',
    relativeSpeedNote: 'fast',
  },
  slh_dsa_shake_128s: {
    id: 'slh_dsa_shake_128s',
    displayName: 'SLH-DSA-SHAKE-128s',
    standard: 'NIST FIPS 205',
    family: 'SLH-DSA',
    parameterSetIdentifier: 'SHAKE-128s',
    nistQuantumSecurityLevel: 1,
    classicalSecurityLevel: 128,
    publicKeyBytes: 32,
    secretKeyBytes: 64,
    signatureBytes: 7856,
    basis: 'Stateless Hash-Based (SPHINCS+)',
    relativeSpeedNote: 'slow',
  },
  slh_dsa_shake_192s: {
    id: 'slh_dsa_shake_192s',
    displayName: 'SLH-DSA-SHAKE-192s',
    standard: 'NIST FIPS 205',
    family: 'SLH-DSA',
    parameterSetIdentifier: 'SHAKE-192s',
    nistQuantumSecurityLevel: 3,
    classicalSecurityLevel: 192,
    publicKeyBytes: 48,
    secretKeyBytes: 96,
    signatureBytes: 16224,
    basis: 'Stateless Hash-Based (SPHINCS+)',
    relativeSpeedNote: 'very_slow',
  },
};

export interface PqcSignatureKeypairResult {
  algorithmId: PqcSignatureAlgorithmId;
  algorithm: string;
  standard: string;
  publicKeyHex: string;
  secretKeyHex: string;
  publicKeyBytes: number;
  secretKeyBytes: number;
  durationMs: number;
  generatedAt: string;
}

export interface PqcSignatureOutput {
  algorithmId: PqcSignatureAlgorithmId;
  algorithm: string;
  standard: string;
  messageDigestSha256Hex: string;
  signatureHex: string;
  signatureBytes: number;
  durationMs: number;
  signedAt: string;
}

export interface PqcVerifyOutput {
  algorithmId: PqcSignatureAlgorithmId;
  valid: boolean;
  messageDigestSha256Hex: string;
  durationMs: number;
  verifiedAt: string;
}

function getProvider(algorithmId: PqcSignatureAlgorithmId) {
  switch (algorithmId) {
    case 'slh_dsa_shake_128s':
      return slh_dsa_shake_128s;
    case 'slh_dsa_shake_192s':
      return slh_dsa_shake_192s;
    case 'ml_dsa_65':
    default:
      return ml_dsa65;
  }
}

async function computeSha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
  return bytesToHex(new Uint8Array(digest));
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export function generatePqcSignatureKeypair(
  algorithmId: PqcSignatureAlgorithmId
): PqcSignatureKeypairResult {
  const meta = PQC_SIGNATURE_ALGORITHMS[algorithmId];
  const provider = getProvider(algorithmId);
  const t0 = nowMs();
  const { publicKey, secretKey } = provider.keygen();
  const durationMs = Math.round((nowMs() - t0) * 10) / 10;

  try {
    return {
      algorithmId,
      algorithm: meta.displayName,
      standard: meta.standard,
      publicKeyHex: bytesToHex(publicKey),
      secretKeyHex: bytesToHex(secretKey),
      publicKeyBytes: publicKey.byteLength,
      secretKeyBytes: secretKey.byteLength,
      durationMs,
      generatedAt: new Date().toISOString(),
    };
  } finally {
    zeroizeBuffer(secretKey);
  }
}

export async function signWithPqcAlgorithm(params: {
  algorithmId: PqcSignatureAlgorithmId;
  message: string | Uint8Array;
  secretKeyHex: string;
}): Promise<PqcSignatureOutput> {
  const meta = PQC_SIGNATURE_ALGORITHMS[params.algorithmId];
  const provider = getProvider(params.algorithmId);
  const messageBytes =
    typeof params.message === 'string'
      ? new TextEncoder().encode(params.message)
      : params.message;
  const secretKeyBytes = hexToBytes(params.secretKeyHex.trim());

  try {
    const messageDigestSha256Hex = await computeSha256Hex(messageBytes);
    const t0 = nowMs();
    const signature = provider.sign(messageBytes, secretKeyBytes);
    const durationMs = Math.round((nowMs() - t0) * 10) / 10;

    return {
      algorithmId: params.algorithmId,
      algorithm: meta.displayName,
      standard: meta.standard,
      messageDigestSha256Hex,
      signatureHex: bytesToHex(signature),
      signatureBytes: signature.byteLength,
      durationMs,
      signedAt: new Date().toISOString(),
    };
  } finally {
    zeroizeBuffer(secretKeyBytes);
  }
}

export async function verifyWithPqcAlgorithm(params: {
  algorithmId: PqcSignatureAlgorithmId;
  message: string | Uint8Array;
  signatureHex: string;
  publicKeyHex: string;
}): Promise<PqcVerifyOutput> {
  const provider = getProvider(params.algorithmId);
  const messageBytes =
    typeof params.message === 'string'
      ? new TextEncoder().encode(params.message)
      : params.message;
  const signatureBytes = hexToBytes(params.signatureHex.trim());
  const publicKeyBytes = hexToBytes(params.publicKeyHex.trim());

  const messageDigestSha256Hex = await computeSha256Hex(messageBytes);
  const t0 = nowMs();
  let valid = false;
  try {
    valid = provider.verify(signatureBytes, messageBytes, publicKeyBytes);
  } catch {
    valid = false;
  }
  const durationMs = Math.round((nowMs() - t0) * 10) / 10;

  return {
    algorithmId: params.algorithmId,
    valid,
    messageDigestSha256Hex,
    durationMs,
    verifiedAt: new Date().toISOString(),
  };
}

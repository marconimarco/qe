import { zeroizeBuffer } from './zeroTraceMemory';

export const DEFAULT_PBKDF2_ITERATIONS = 600_000;
export const VAULT_KDF_PREFIX = 'PQKDF1:';

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().replace(/[\r\n\s]+/g, '');
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error('Formato esadecimale non valido.');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[\r\n\s]+/g, '');
  const binary = atob(clean);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export type PasswordStrengthLevel = 'empty' | 'weak' | 'medium' | 'strong' | 'very_strong';

export function evaluatePasswordStrength(password: string): PasswordStrengthLevel {
  if (!password) return 'empty';
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (password.length < 8 || score <= 2) return 'weak';
  if (score <= 3) return 'medium';
  if (score <= 5) return 'strong';
  return 'very_strong';
}

/**
 * Derives 512 bits (64 bytes) of key material from a user password using
 * NIST SP 800-132 PBKDF2-HMAC-SHA512 (default 600,000 iterations).
 */
export async function derivePasswordKeyBytes(params: {
  password: string;
  salt: Uint8Array;
  iterations?: number;
  outputBytes?: number;
}): Promise<Uint8Array> {
  const {
    password,
    salt,
    iterations = DEFAULT_PBKDF2_ITERATIONS,
    outputBytes = 64,
  } = params;

  if (!password) {
    throw new Error('Password richiesta per la derivazione della chiave.');
  }

  const pwBytes = new TextEncoder().encode(password);
  try {
    const baseKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(pwBytes),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );

    const derivedBits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-512',
        salt: toArrayBuffer(salt),
        iterations,
      },
      baseKey,
      outputBytes * 8
    );

    return new Uint8Array(derivedBits);
  } finally {
    zeroizeBuffer(pwBytes);
  }
}

/**
 * Combines a post-quantum ML-KEM shared secret with PBKDF2 password-derived key bytes
 * via HKDF-SHA512 to yield a 256-bit AES-GCM CryptoKey.
 * An attacker must break BOTH ML-KEM-768 AND the password KDF to obtain this key.
 */
export async function deriveHybridAesGcmKey(params: {
  mlKemSecret: Uint8Array;
  passwordSecret: Uint8Array;
  salt: Uint8Array;
  info: string;
  usages?: KeyUsage[];
}): Promise<CryptoKey> {
  const {
    mlKemSecret,
    passwordSecret,
    salt,
    info,
    usages = ['encrypt', 'decrypt'],
  } = params;

  const ikm = new Uint8Array(mlKemSecret.length + passwordSecret.length);
  ikm.set(mlKemSecret, 0);
  ikm.set(passwordSecret, mlKemSecret.length);

  try {
    const hkdfKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(ikm),
      { name: 'HKDF' },
      false,
      ['deriveKey']
    );

    return await globalThis.crypto.subtle.deriveKey(
      {
        name: 'HKDF',
        hash: 'SHA-512',
        salt: toArrayBuffer(salt),
        info: toArrayBuffer(new TextEncoder().encode(info)),
      },
      hkdfKey,
      { name: 'AES-GCM', length: 256 },
      false,
      usages
    );
  } finally {
    zeroizeBuffer(ikm);
  }
}

export type PqcCryptoMode = 'pqc_only' | 'hybrid_x25519_mlkem768';

export interface ProtectedPrivateKeyBackup {
  format: 'MLKEM768-KDF-V1';
  algorithm: string;
  cryptoMode?: PqcCryptoMode;
  scheme?: string;
  standard?: string;
  kdf: 'PBKDF2-HMAC-SHA512';
  iterations: number;
  saltHex: string;
  ivHex: string;
  encryptedPrivateKeyB64: string;
  publicKeyHex: string;
  createdAt: string;
}

/**
 * Wraps an ML-KEM-768 private key using PBKDF2-SHA512 (600,000 rounds) + AES-256-GCM
 * so exported JSON backups remain unreadable without the user's password.
 */
export async function encryptPrivateKeyBackup(params: {
  privateKeyHex: string;
  publicKeyHex: string;
  password: string;
  algorithm: string;
  cryptoMode?: PqcCryptoMode;
  scheme?: string;
  iterations?: number;
}): Promise<ProtectedPrivateKeyBackup> {
  const iterations = params.iterations ?? DEFAULT_PBKDF2_ITERATIONS;
  const salt = new Uint8Array(32);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(salt);
  globalThis.crypto.getRandomValues(iv);

  const pwKeyBytes = await derivePasswordKeyBytes({
    password: params.password,
    salt,
    iterations,
    outputBytes: 32,
  });

  const privBytes = hexToBytes(params.privateKeyHex);
  try {
    const aesKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(pwKeyBytes),
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const aad = new TextEncoder().encode(`MLKEM768-KDF-V1|${params.publicKeyHex.toLowerCase()}`);
    const encBuf = await globalThis.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
        additionalData: toArrayBuffer(aad),
        tagLength: 128,
      },
      aesKey,
      toArrayBuffer(privBytes)
    );

    return {
      format: 'MLKEM768-KDF-V1',
      algorithm: params.algorithm,
      ...(params.cryptoMode ? { cryptoMode: params.cryptoMode } : {}),
      ...(params.scheme ? { scheme: params.scheme } : {}),
      kdf: 'PBKDF2-HMAC-SHA512',
      iterations,
      saltHex: bytesToHex(salt),
      ivHex: bytesToHex(iv),
      encryptedPrivateKeyB64: bytesToBase64(new Uint8Array(encBuf)),
      publicKeyHex: params.publicKeyHex,
      createdAt: new Date().toISOString(),
    };
  } finally {
    zeroizeBuffer(pwKeyBytes);
    zeroizeBuffer(privBytes);
  }
}

/**
 * Unwraps a password-protected ML-KEM-768 private key JSON backup.
 */
export async function decryptPrivateKeyBackup(params: {
  backup: ProtectedPrivateKeyBackup;
  password: string;
}): Promise<string> {
  const { backup, password } = params;
  if (backup?.format !== 'MLKEM768-KDF-V1') {
    throw new Error('Formato backup chiave non riconosciuto.');
  }

  const salt = hexToBytes(backup.saltHex);
  const iv = hexToBytes(backup.ivHex);
  const encBytes = base64ToBytes(backup.encryptedPrivateKeyB64);
  const iterations = Number(backup.iterations) || DEFAULT_PBKDF2_ITERATIONS;

  const pwKeyBytes = await derivePasswordKeyBytes({
    password,
    salt,
    iterations,
    outputBytes: 32,
  });

  try {
    const aesKey = await globalThis.crypto.subtle.importKey(
      'raw',
      toArrayBuffer(pwKeyBytes),
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    const aad = new TextEncoder().encode(`MLKEM768-KDF-V1|${backup.publicKeyHex.toLowerCase()}`);
    const decBuf = await globalThis.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
        additionalData: toArrayBuffer(aad),
        tagLength: 128,
      },
      aesKey,
      toArrayBuffer(encBytes)
    );

    const decBytes = new Uint8Array(decBuf);
    try {
      return bytesToHex(decBytes);
    } finally {
      zeroizeBuffer(decBytes);
    }
  } catch {
    throw new Error('Password errata o file backup danneggiato: decifratura chiave fallita.');
  } finally {
    zeroizeBuffer(pwKeyBytes);
  }
}

/**
 * Derives a room-bound PBKDF2-SHA512 session secret for PQC Chat hybrid encryption.
 * Kept strictly in browser RAM and zeroized when leaving the chat room.
 */
export async function deriveChatRoomPassphraseKey(params: {
  roomId: string;
  passphrase: string;
}): Promise<Uint8Array> {
  const saltBytes = new TextEncoder().encode(`PQC-CHAT-KDF-V1:${params.roomId.trim().toUpperCase()}`);
  return derivePasswordKeyBytes({
    password: params.passphrase,
    salt: saltBytes,
    iterations: DEFAULT_PBKDF2_ITERATIONS,
    outputBytes: 64,
  });
}

export function isPasswordProtectedVaultPayload(payload: string): boolean {
  return payload.trim().startsWith(VAULT_KDF_PREFIX);
}

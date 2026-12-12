/**
 * Admin Credential Vault
 *
 * Encrypts user credentials created/updated by the Administrator using a
 * browser-bound, non-extractable WebCrypto AES-256-GCM CryptoKey stored in
 * IndexedDB so:
 *  - Plaintext passwords are never written to Firestore or plain localStorage.
 *  - No symmetric secret or password is ever hardcoded in source code.
 *  - Only the Administrator panel in this browser can reveal/copy credentials.
 */

const VAULT_STORAGE_KEY = 'spark_admin_cred_vault_v1';
const IDB_NAME = 'spark_admin_vault_keys';
const IDB_STORE = 'keys';
const IDB_KEY_ID = 'aes_gcm_master';

interface SealedCredentialEntry {
  iv: string;
  ct: string;
  updatedAt: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

function openKeyDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB non disponibile'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Errore apertura IndexedDB'));
  });
}

async function getOrCreateVaultKey(): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle || typeof indexedDB === 'undefined') {
    return null;
  }
  try {
    const db = await openKeyDb();
    const existing = await new Promise<CryptoKey | undefined>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY_ID);
      req.onsuccess = () => resolve(req.result as CryptoKey | undefined);
      req.onerror = () => reject(req.error);
    });

    if (existing) {
      db.close();
      return existing;
    }

    const generated = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false, // Non-extractable key
      ['encrypt', 'decrypt']
    );

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(generated, IDB_KEY_ID);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return generated;
  } catch {
    return null;
  }
}

function readVaultMap(): Record<string, SealedCredentialEntry> {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeVaultMap(map: Record<string, SealedCredentialEntry>): void {
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export async function saveAdminCredentialPassword(
  userId: string,
  plainPassword: string
): Promise<void> {
  if (!userId || !plainPassword) return;
  const key = await getOrCreateVaultKey();
  if (!key) return;

  try {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const pt = new TextEncoder().encode(plainPassword);
    const aad = new TextEncoder().encode(`admin-vault:${userId}`);
    const enc = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv), additionalData: toArrayBuffer(aad) },
      key,
      toArrayBuffer(pt)
    );
    const map = readVaultMap();
    map[userId] = {
      iv: bytesToBase64(iv),
      ct: bytesToBase64(new Uint8Array(enc)),
      updatedAt: new Date().toISOString(),
    };
    writeVaultMap(map);
  } catch {
    // non-fatal
  }
}

export async function getAllAdminCredentialPasswords(): Promise<Record<string, string>> {
  const map = readVaultMap();
  const entries = Object.entries(map);
  if (entries.length === 0) return {};

  const key = await getOrCreateVaultKey();
  if (!key) return {};

  const result: Record<string, string> = {};
  for (const [userId, sealed] of entries) {
    if (!sealed?.iv || !sealed?.ct) continue;
    try {
      const iv = base64ToBytes(sealed.iv);
      const ct = base64ToBytes(sealed.ct);
      const aad = new TextEncoder().encode(`admin-vault:${userId}`);
      const dec = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: toArrayBuffer(iv), additionalData: toArrayBuffer(aad) },
        key,
        toArrayBuffer(ct)
      );
      result[userId] = new TextDecoder().decode(dec);
    } catch {
      // skip corrupted/re-keyed entry
    }
  }
  return result;
}

export function removeAdminCredentialPassword(userId: string): void {
  if (!userId) return;
  const map = readVaultMap();
  if (map[userId]) {
    delete map[userId];
    writeVaultMap(map);
  }
}

export function clearAdminCredentialVault(): void {
  try {
    localStorage.removeItem(VAULT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

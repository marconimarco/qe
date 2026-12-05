import { AuthUser, CurrentUserSession } from '../services/authService';

export type AppLockScope = 'downloaded_only' | 'always';

export interface LocalUnlockRecord {
  userId: string;
  epoch: number;
  days: number;
  expiresAt: string;
  redeemedAt: string;
  usedSalts: string[];
}

export interface LicenseEvaluation {
  hasLicenseConfigured: boolean;
  isLocked: boolean;
  reason: 'active' | 'expired' | 'revoked' | 'exempt_admin' | 'web_browser_exempt';
  scope: AppLockScope;
  expiresAt: string | null;
  daysRemaining: number;
  hoursRemaining: number;
  configuredDays: number;
  epoch: number;
  isDownloadedApp: boolean;
}

const DEFAULT_LICENSE_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const CLOCK_GUARD_KEY = 'spark_quantum_clock_guard_v1';
const LOCAL_UNLOCK_MAP_KEY = 'spark_quantum_local_unlocks_v1';

// Safe Crockford-like alphabet without ambiguous 0/O/1/I characters
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function getCrypto(): Crypto {
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto;
  }
  throw new Error('WebCrypto API non disponibile in questo ambiente.');
}

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // ignore
  }
  return null;
}

export function detectDownloadedPwaMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: window-controls-overlay)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  } catch {
    return false;
  }
}

export function isLocalAppAllowedForUser(
  user: Pick<AuthUser | CurrentUserSession, 'role' | 'allowLocalApp'> | null | undefined
): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return user.allowLocalApp !== false;
}

export function generateLicenseSecret(): string {
  const bytes = getCrypto().getRandomValues(new Uint8Array(16));
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getOrDeriveUserSecret(user: {
  id: string;
  username?: string;
  createdAt?: string;
  appLicenseSecret?: string;
}): string {
  if (user.appLicenseSecret && user.appLicenseSecret.trim().length >= 16) {
    return user.appLicenseSecret.trim();
  }
  // Deterministic fallback ONLY for legacy local seed accounts without a provisioned secret yet
  return `legacy_${user.id}_${(user.username || 'usr').toLowerCase()}_${user.createdAt || '2026'}`;
}

export function getMonotonicNowMs(): number {
  const realNow = Date.now();
  const storage = getStorage();
  if (!storage) return realNow;
  try {
    const raw = storage.getItem(CLOCK_GUARD_KEY);
    const prevMax = raw ? Number(raw) : 0;
    const monotonic = Number.isFinite(prevMax) && prevMax > realNow ? prevMax : realNow;
    // Update monotonic watermark
    if (monotonic > prevMax) {
      storage.setItem(CLOCK_GUARD_KEY, String(monotonic));
    }
    return monotonic;
  } catch {
    return realNow;
  }
}

export function advanceMonotonicClock(targetMs: number): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const raw = storage.getItem(CLOCK_GUARD_KEY);
    const prevMax = raw ? Number(raw) : 0;
    const nextMax = Math.max(Date.now(), prevMax, targetMs);
    storage.setItem(CLOCK_GUARD_KEY, String(nextMax));
  } catch {
    // ignore
  }
}

function getLocalUnlocksMap(): Record<string, LocalUnlockRecord> {
  const storage = getStorage();
  if (!storage) return {};
  try {
    const raw = storage.getItem(LOCAL_UNLOCK_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalUnlocksMap(map: Record<string, LocalUnlockRecord>): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(LOCAL_UNLOCK_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function clearLocalUnlockForUser(userId: string): void {
  const map = getLocalUnlocksMap();
  if (map[userId]) {
    delete map[userId];
    saveLocalUnlocksMap(map);
  }
}

function randomCodeSalt(length = 4): string {
  const bytes = getCrypto().getRandomValues(new Uint8Array(length));
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

function bytesToSafeCodeChars(bytes: Uint8Array, charCount = 6): string {
  let out = '';
  for (let i = 0; i < charCount; i++) {
    out += CODE_ALPHABET[bytes[i % bytes.length] % CODE_ALPHABET.length];
  }
  return out;
}

async function computeHmacSignatureChars(
  secret: string,
  payload: string,
  charCount = 6
): Promise<string> {
  const cryptoApi = getCrypto();
  const enc = new TextEncoder();
  const key = await cryptoApi.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await cryptoApi.subtle.sign('HMAC', key, enc.encode(payload));
  return bytesToSafeCodeChars(new Uint8Array(sigBuf), charCount);
}

export async function generateUnlockCodeForUser(
  user: {
    id: string;
    username?: string;
    createdAt?: string;
    appLicenseSecret?: string;
    appUnlockCounter?: number;
  },
  days: number
): Promise<string> {
  const safeDays = Math.max(1, Math.min(3650, Math.round(days)));
  const epoch = Math.max(0, Math.round(user.appUnlockCounter ?? 0));
  const salt4 = randomCodeSalt(4);
  const secret = getOrDeriveUserSecret(user);
  const canonicalPayload = `QE1|${user.id}|${safeDays}|${epoch}|${salt4}`;
  const sig6 = await computeHmacSignatureChars(secret, canonicalPayload, 6);
  const daysStr = String(safeDays).padStart(2, '0');
  return `QE-${daysStr}D-${salt4}-${sig6}`;
}

export interface RedeemUnlockResult {
  success: boolean;
  reason?: 'invalid_format' | 'invalid_signature' | 'already_used' | 'invalid_days';
  daysGranted?: number;
  expiresAt?: string;
  epoch?: number;
}

export function normalizeUnlockCodeInput(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
    .replace(/[–—]/g, '-');
}

export async function verifyAndRedeemUnlockCode(
  user: {
    id: string;
    username?: string;
    createdAt?: string;
    appLicenseSecret?: string;
    appUnlockCounter?: number;
  },
  rawCode: string,
  options?: { persistLocal?: boolean }
): Promise<RedeemUnlockResult> {
  const cleaned = normalizeUnlockCodeInput(rawCode);
  const match = cleaned.match(/^QE-(\d{1,4})D-([A-Z2-9]{4})-([A-Z2-9]{6})$/);
  if (!match) {
    return { success: false, reason: 'invalid_format' };
  }

  const days = Number(match[1]);
  const salt4 = match[2];
  const providedSig = match[3];

  if (!Number.isInteger(days) || days < 1 || days > 3650) {
    return { success: false, reason: 'invalid_days' };
  }

  const epoch = Math.max(0, Math.round(user.appUnlockCounter ?? 0));
  const secret = getOrDeriveUserSecret(user);
  const canonicalPayload = `QE1|${user.id}|${days}|${epoch}|${salt4}`;
  const expectedSig = await computeHmacSignatureChars(secret, canonicalPayload, 6);

  // Constant-time string comparison
  let diff = expectedSig.length ^ providedSig.length;
  for (let i = 0; i < expectedSig.length; i++) {
    diff |= expectedSig.charCodeAt(i) ^ providedSig.charCodeAt(i);
  }
  if (diff !== 0) {
    return { success: false, reason: 'invalid_signature' };
  }

  const unlocksMap = getLocalUnlocksMap();
  const existingRecord = unlocksMap[user.id];
  const existingSaltsForEpoch =
    existingRecord && existingRecord.epoch === epoch ? existingRecord.usedSalts : [];

  if (existingSaltsForEpoch.includes(salt4)) {
    return { success: false, reason: 'already_used' };
  }

  const nowMs = getMonotonicNowMs();
  const expiresAtIso = new Date(nowMs + days * DAY_MS).toISOString();

  if (options?.persistLocal !== false) {
    const updatedRecord: LocalUnlockRecord = {
      userId: user.id,
      epoch,
      days,
      expiresAt: expiresAtIso,
      redeemedAt: new Date(nowMs).toISOString(),
      usedSalts: [...existingSaltsForEpoch, salt4].slice(-50),
    };
    unlocksMap[user.id] = updatedRecord;
    saveLocalUnlocksMap(unlocksMap);
  }

  return {
    success: true,
    daysGranted: days,
    expiresAt: expiresAtIso,
    epoch,
  };
}

export function evaluateUserAppLicense(
  user: Pick<
    AuthUser | CurrentUserSession,
    'id' | 'role' | 'appLicenseDays' | 'appLicenseExpiresAt' | 'appLockScope' | 'appUnlockCounter' | 'allowLocalApp'
  > | null,
  options?: { isDownloadedApp?: boolean; nowMs?: number }
): LicenseEvaluation {
  const isDownloadedApp =
    options?.isDownloadedApp !== undefined ? options.isDownloadedApp : detectDownloadedPwaMode();

  if (!user) {
    return {
      hasLicenseConfigured: false,
      isLocked: false,
      reason: 'active',
      scope: 'downloaded_only',
      expiresAt: null,
      daysRemaining: 0,
      hoursRemaining: 0,
      configuredDays: DEFAULT_LICENSE_DAYS,
      epoch: 0,
      isDownloadedApp,
    };
  }

  const scope: AppLockScope = user.appLockScope === 'always' ? 'always' : 'downloaded_only';
  const epoch = Math.max(0, Math.round(user.appUnlockCounter ?? 0));
  const configuredDays =
    typeof user.appLicenseDays === 'number' && Number.isFinite(user.appLicenseDays)
      ? Math.max(0, Math.round(user.appLicenseDays))
      : DEFAULT_LICENSE_DAYS;

  if (user.role === 'admin') {
    return {
      hasLicenseConfigured: true,
      isLocked: false,
      reason: 'exempt_admin',
      scope,
      expiresAt: user.appLicenseExpiresAt || null,
      daysRemaining: 9999,
      hoursRemaining: 9999 * 24,
      configuredDays,
      epoch,
      isDownloadedApp,
    };
  }

  if (user.allowLocalApp === false) {
    const shouldEnforceHere = scope === 'always' || isDownloadedApp;
    return {
      hasLicenseConfigured: true,
      isLocked: shouldEnforceHere,
      reason: shouldEnforceHere ? 'revoked' : 'web_browser_exempt',
      scope,
      expiresAt: user.appLicenseExpiresAt || null,
      daysRemaining: 0,
      hoursRemaining: 0,
      configuredDays: 0,
      epoch,
      isDownloadedApp,
    };
  }

  const nowMs = options?.nowMs !== undefined ? options.nowMs : getMonotonicNowMs();

  // Combine server/user expiry and locally redeemed HMAC unlock (only if same epoch!)
  const unlocksMap = getLocalUnlocksMap();
  const localRec = unlocksMap[user.id];

  const userExpMs = user.appLicenseExpiresAt ? Date.parse(user.appLicenseExpiresAt) : NaN;
  const localExpMs =
    localRec && localRec.epoch === epoch && localRec.expiresAt
      ? Date.parse(localRec.expiresAt)
      : NaN;

  let effectiveExpMs = Number.isFinite(userExpMs) ? userExpMs : NaN;
  if (Number.isFinite(localExpMs)) {
    if (!Number.isFinite(effectiveExpMs) || localExpMs > effectiveExpMs) {
      effectiveExpMs = localExpMs;
    }
  }

  // If user record is completely legacy (no expiry timestamp and no explicit 0 days), keep active until admin sets days
  if (!Number.isFinite(effectiveExpMs)) {
    if (configuredDays === 0) {
      const shouldEnforceHere = scope === 'always' || isDownloadedApp;
      return {
        hasLicenseConfigured: true,
        isLocked: shouldEnforceHere,
        reason: shouldEnforceHere ? 'revoked' : 'web_browser_exempt',
        scope,
        expiresAt: null,
        daysRemaining: 0,
        hoursRemaining: 0,
        configuredDays: 0,
        epoch,
        isDownloadedApp,
      };
    }
    return {
      hasLicenseConfigured: false,
      isLocked: false,
      reason: 'active',
      scope,
      expiresAt: null,
      daysRemaining: configuredDays,
      hoursRemaining: configuredDays * 24,
      configuredDays,
      epoch,
      isDownloadedApp,
    };
  }

  const remainingMs = effectiveExpMs - nowMs;
  const hoursRemaining = Math.max(0, Math.ceil(remainingMs / (60 * 60 * 1000)));
  const daysRemaining = Math.max(0, Math.ceil(remainingMs / DAY_MS));
  const isExpired = remainingMs <= 0 || configuredDays === 0 && !Number.isFinite(localExpMs);

  const shouldEnforceHere = scope === 'always' || isDownloadedApp;

  if (isExpired) {
    return {
      hasLicenseConfigured: true,
      isLocked: shouldEnforceHere,
      reason: shouldEnforceHere
        ? configuredDays === 0 && !Number.isFinite(localExpMs)
          ? 'revoked'
          : 'expired'
        : 'web_browser_exempt',
      scope,
      expiresAt: new Date(effectiveExpMs).toISOString(),
      daysRemaining: 0,
      hoursRemaining: 0,
      configuredDays,
      epoch,
      isDownloadedApp,
    };
  }

  return {
    hasLicenseConfigured: true,
    isLocked: false,
    reason: 'active',
    scope,
    expiresAt: new Date(effectiveExpMs).toISOString(),
    daysRemaining,
    hoursRemaining,
    configuredDays,
    epoch,
    isDownloadedApp,
  };
}

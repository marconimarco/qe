export const DAILY_USAGE_STORAGE_PREFIX = 'spark_quantum_daily_usage_v1_';

export interface DailyUsageRecord {
  date: string; // YYYY-MM-DD in local time
  secondsUsed: number;
}

export function getLocalDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function sanitizeDailyLimitMinutes(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1440, Math.round(value)));
}

function getStorageKey(userId: string): string {
  return `${DAILY_USAGE_STORAGE_PREFIX}${userId}`;
}

export function getDailyUsageSeconds(userId: string, now: Date = new Date()): number {
  if (!userId || typeof localStorage === 'undefined') return 0;
  const today = getLocalDateKey(now);
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<DailyUsageRecord>;
    if (parsed.date !== today) return 0;
    return typeof parsed.secondsUsed === 'number' && Number.isFinite(parsed.secondsUsed)
      ? Math.max(0, Math.floor(parsed.secondsUsed))
      : 0;
  } catch {
    return 0;
  }
}

export function addDailyUsageSeconds(
  userId: string,
  deltaSeconds: number,
  now: Date = new Date()
): number {
  if (!userId || typeof localStorage === 'undefined') return 0;
  const safeDelta = Math.max(0, Math.floor(deltaSeconds));
  const today = getLocalDateKey(now);
  const current = getDailyUsageSeconds(userId, now);
  const next = current + safeDelta;
  try {
    const record: DailyUsageRecord = { date: today, secondsUsed: next };
    localStorage.setItem(getStorageKey(userId), JSON.stringify(record));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function resetDailyUsageForUser(userId: string): void {
  if (!userId || typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(getStorageKey(userId));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('quantum_daily_timer_reset', { detail: { userId } }));
    }
  } catch {
    // ignore
  }
}

export function getRemainingDailySeconds(
  userId: string,
  dailyLimitMinutes: number | undefined,
  role: 'admin' | 'user',
  now: Date = new Date()
): { limited: boolean; limitSeconds: number; usedSeconds: number; remainingSeconds: number; expired: boolean } {
  const safeMinutes = role === 'admin' ? 0 : sanitizeDailyLimitMinutes(dailyLimitMinutes);
  if (safeMinutes <= 0) {
    return { limited: false, limitSeconds: 0, usedSeconds: 0, remainingSeconds: Infinity, expired: false };
  }
  const limitSeconds = safeMinutes * 60;
  const usedSeconds = getDailyUsageSeconds(userId, now);
  const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);
  return {
    limited: true,
    limitSeconds,
    usedSeconds,
    remainingSeconds,
    expired: remainingSeconds <= 0,
  };
}

export function formatRemainingTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

import { lazy, type ComponentType } from 'react';

const DYNAMIC_IMPORT_ERR_RE =
  /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|load failed/i;

const LAZY_RELOAD_KEY = 'quantum_lazy_reload_once';

/**
 * Wraps React.lazy with automatic retries on transient dynamic-import fetch errors
 * (for example, brief proxy disconnects or dev-server restarts after file edits).
 * If retries are exhausted, triggers one guarded page reload to clear any stale
 * failed module cache before surfacing the error to ErrorBoundary.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  retries = 2,
  delayMs = 400
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const mod = await importer();
        try {
          sessionStorage.removeItem(LAZY_RELOAD_KEY);
        } catch {
          // Ignore storage errors inside restricted iframes
        }
        return mod;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (!DYNAMIC_IMPORT_ERR_RE.test(msg)) {
          throw err;
        }
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
          continue;
        }
        if (typeof window !== 'undefined') {
          try {
            if (!sessionStorage.getItem(LAZY_RELOAD_KEY)) {
              sessionStorage.setItem(LAZY_RELOAD_KEY, '1');
              window.location.reload();
              await new Promise(() => {});
            }
          } catch {
            // Fall through to throw if sessionStorage is unavailable
          }
        }
        throw err;
      }
    }
    throw lastError;
  });
}

import { lazy, type ComponentType } from 'react';

const DYNAMIC_IMPORT_ERR_RE =
  /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|load failed/i;

/**
 * Wraps React.lazy with automatic retries on transient dynamic-import fetch errors
 * (for example, brief proxy disconnects or dev-server restarts after file edits).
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
        return await importer();
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (!DYNAMIC_IMPORT_ERR_RE.test(msg) || attempt === retries) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
    throw lastError;
  });
}

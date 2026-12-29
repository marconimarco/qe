import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import './index.css';

// Recover automatically once if a deployed update invalidates a previously cached lazy chunk
if (typeof window !== 'undefined') {
  const CHUNK_RELOAD_KEY = 'quantum_chunk_reload_once';
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    try {
      if (!sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  });
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    import('virtual:pwa-register')
      .then(({ registerSW }) => {
        const updateSW = registerSW({
          immediate: true,
          onNeedRefresh() {
            updateSW(true).catch(() => {});
          },
          onRegisteredSW(_swUrl, registration) {
            if (!registration) return;
            registration.update().catch(() => {});
            document.addEventListener('visibilitychange', () => {
              if (document.visibilityState === 'visible') {
                registration.update().catch(() => {});
              }
            });
          },
          onOfflineReady() {
            // Offline precache ready
          },
        });
      })
      .catch(() => {});
  } else {
    const DEV_SW_CLEANED_KEY = 'quantum_dev_sw_cleaned_once';
    const hadController = Boolean(navigator.serviceWorker.controller);
    Promise.all([
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((reg) => reg.unregister().catch(() => false)))
        )
        .catch(() => [] as boolean[]),
      'caches' in window
        ? caches
            .keys()
            .then((keys) => Promise.all(keys.map((key) => caches.delete(key).catch(() => false))))
            .catch(() => [] as boolean[])
        : Promise.resolve([] as boolean[]),
    ]).then(([unregistered]) => {
      const removedAny = hadController || unregistered.some(Boolean);
      if (!removedAny) return;
      try {
        if (!sessionStorage.getItem(DEV_SW_CLEANED_KEY)) {
          sessionStorage.setItem(DEV_SW_CLEANED_KEY, '1');
          window.location.reload();
        }
      } catch {
        // Ignore storage errors inside restricted iframes
      }
    });
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  try {
    createRoot(rootEl).render(
      <StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </StrictMode>
    );
  } catch (err) {
    console.error('Fatal mount error:', err);
    const msg = err instanceof Error ? err.message : String(err);
    rootEl.innerHTML =
      '<div style="min-height:100vh;background:#050810;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,sans-serif">' +
      '<div style="max-width:480px;width:100%;background:#0b1220;border:1px solid rgba(239,68,68,.4);border-radius:16px;padding:24px">' +
      '<h2 style="margin:0 0 8px;font-size:16px;color:#f87171">Errore di avvio</h2>' +
      '<p style="margin:0 0 16px;font-size:12px;color:#cbd5e1;word-break:break-word"></p>' +
      '<button onclick="location.reload()" style="padding:10px 16px;background:#22d3ee;color:#050810;border:0;border-radius:8px;font-weight:700;cursor:pointer">Ricarica</button>' +
      '</div></div>';
    const p = rootEl.querySelector('p');
    if (p) p.textContent = msg;
  }
}

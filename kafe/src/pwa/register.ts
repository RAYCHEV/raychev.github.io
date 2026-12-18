import { BASE_PATH } from '../config';

export function registerServiceWorker(onUpdate: () => void): void {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register(`${BASE_PATH}sw.js`, { scope: BASE_PATH })
      .then((registration) => {
        const watch = () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) onUpdate();
          });
        };
        if (registration.waiting && navigator.serviceWorker.controller) onUpdate();
        registration.addEventListener('updatefound', watch);
      })
      .catch(() => {
        /* offline install support is optional for the first visit */
      });
  });
}

export function applyWaitingUpdate(): void {
  void navigator.serviceWorker.getRegistration(BASE_PATH).then((registration) => {
    registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.location.reload();
  });
}

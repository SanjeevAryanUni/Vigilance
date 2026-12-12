'use client';

import { useEffect } from 'react';

/**
 * Unregisters legacy PWA Workbox service workers so returning visitors never receive stale cached chunks.
 */
export default function ServiceWorkerCleanup() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((registration) => {
          registration.unregister().catch(() => {});
        });
      })
      .catch(() => {});

    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => {
          keys
            .filter((key) => key.includes('workbox') || key.includes('next-pwa') || key.includes('start-url'))
            .forEach((key) => caches.delete(key).catch(() => {}));
        })
        .catch(() => {});
    }
  }, []);

  return null;
}

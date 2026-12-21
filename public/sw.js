// Network-only Service Worker for Unknown Club PWA
// Ensures Android/iOS installability without ever caching sensitive admin, stock, cart, or upload requests.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Always let the browser perform the live network request so admin uploads,
  // Clerk auth, stock levels, and orders are never served from stale cache.
  return;
});

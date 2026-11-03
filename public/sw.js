self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// A fetch handler is required for the browser to offer installation.
// Requests stay on the network so study pages are not served stale.
self.addEventListener("fetch", () => {});

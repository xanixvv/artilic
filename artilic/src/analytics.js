const GA_MEASUREMENT_ID = "G-NDQPH4WG2E";
let lastTrackedPage = "";

export function trackPageView() {
  if (typeof window.gtag !== "function") return;

  const pagePath = window.location.pathname;

  if (lastTrackedPage === pagePath) return;

  lastTrackedPage = pagePath;

  window.gtag("event", "page_view", {
    page_title: document.title,
    page_location: `${window.location.origin}${pagePath}`,
    page_path: pagePath,
  });
}

export function trackEvent(eventName, parameters = {}) {
  if (typeof window.gtag !== "function") return;

  window.gtag("event", eventName, parameters);
}

export function trackWorldOpen(world) {
  trackEvent("world_open", {
    world_name: world.name,
    world_category: world.category,
  });
}

export function trackSpotifyConnectStarted() {
  trackEvent("spotify_connect_started");
}

export function trackSpotifyConnectSuccess() {
  trackEvent("spotify_connect_success");
}

export function trackSpotifyDisconnect() {
  trackEvent("spotify_disconnect");
}

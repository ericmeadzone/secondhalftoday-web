/**
 * Analytics placeholder. Wire to Google Analytics, Plausible, PostHog, etc.
 * All functions are no-ops until you implement them.
 */

export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  // Example: gtag('config', 'GA_ID', { page_path: path });
  // Example: plausible('pageview', { u: path });
}

export function trackEvent(name: string, props?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  // Example: gtag('event', name, props);
  // Example: plausible(name, { props });
}

export function trackSignup() {
  trackEvent("signup");
}

export function trackCheckoutStarted() {
  trackEvent("checkout_started");
}

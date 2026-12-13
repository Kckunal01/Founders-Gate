// Privacy-conscious analytics: strictly non-PII properties only.
// Never pass names, emails, phone numbers, LinkedIn URLs, free-text answers, or connection identities.

export type AnalyticsEventName =
  | "page_view"
  | "apply_cta_click"
  | "application_started"
  | "application_step_completed"
  | "application_validation_error"
  | "application_submitted"
  | "application_abandoned";

type AnalyticsPayload = Record<string, string | number | boolean | undefined>;

export function trackEvent(event: AnalyticsEventName, props?: AnalyticsPayload) {
  if (typeof window === "undefined") return;
  try {
    // Dispatch a lightweight custom event for privacy-first analytics adapters (Plausible/PostHog/Vercel)
    window.dispatchEvent(
      new CustomEvent("fg:analytics", {
        detail: { event, props: props ?? {}, ts: Date.now() },
      })
    );
  } catch {
    // No-op
  }
}

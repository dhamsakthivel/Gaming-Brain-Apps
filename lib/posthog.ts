/**
 * Browser PostHog client. Stays idle until NEXT_PUBLIC_POSTHOG_KEY is set.
 * Server code and tests never open a network connection from here.
 */

export function isPostHogConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}

export function posthogHost(): string {
  return process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
}

export async function captureEvent(
  userId: string,
  name: string,
  props: Record<string, string | number | boolean | null>,
): Promise<void> {
  if (!isPostHogConfigured() || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const posthog = (await import("posthog-js")).default;
  if (!posthog.__loaded) {
    posthog.init(key, {
      api_host: posthogHost(),
      capture_pageview: false,
      persistence: "localStorage",
      // The smoke browser sets navigator.webdriver, which PostHog treats as a bot.
      // Real deploys leave this unset, so that filter stays on.
      opt_out_useragent_filter: process.env.NEXT_PUBLIC_POSTHOG_CAPTURE_BOTS === "1",
    });
    posthog.identify(userId);
  }
  posthog.capture(name, props, name === "app_opened" ? { send_instantly: true } : undefined);
}

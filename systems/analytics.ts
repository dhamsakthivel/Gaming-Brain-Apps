import type { AnalyticsEventName } from "@/systems/events";

export interface TrackedEvent {
  name: AnalyticsEventName;
  props: Record<string, string | number | boolean | null>;
  at: number;
}

const buffer: TrackedEvent[] = [];
let userId = "anon";

export function setAnalyticsUser(id: string): void {
  userId = id;
}

export function recentEvents(): readonly TrackedEvent[] {
  return buffer;
}

export function track(name: AnalyticsEventName, props: Record<string, string | number | boolean | null> = {}): void {
  const event: TrackedEvent = {
    name,
    props: { ...props, user_id: userId },
    at: Date.now(),
  };
  buffer.push(event);
  if (buffer.length > 80) buffer.shift();
  if (typeof window === "undefined") return;
  void send(event);
}

async function send(event: TrackedEvent): Promise<void> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  try {
    const posthog = (await import("posthog-js")).default;
    if (!posthog.__loaded) {
      posthog.init(key, { api_host: host, capture_pageview: false, persistence: "localStorage" });
      posthog.identify(userId);
    }
    posthog.capture(event.name, event.props);
  } catch {
    // Analytics must never block play.
  }
}

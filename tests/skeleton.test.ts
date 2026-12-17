import { describe, expect, it } from "vitest";
import { copy } from "@/content/copy";
import { isPostHogConfigured } from "@/lib/posthog";
import { isSupabaseConfigured } from "@/lib/supabase";
import { recentEvents, track } from "@/systems/analytics";
import { theme, themeCssVars } from "@/theme/default";

describe("milestone 1 skeleton", () => {
  it("wires the Space colours onto CSS variables", () => {
    const vars = themeCssVars();
    expect(theme.id).toBe("space");
    expect(vars["--bg"]).toBe(theme.color.bg);
    expect(vars["--lantern"]).toBe("#FFB547");
    expect(vars["--glow"]).toContain(theme.color.lantern);
    expect(theme.color.bg).toBe("#0B1026");
  });

  it("keeps the clients idle when keys are absent", () => {
    expect(isSupabaseConfigured()).toBe(false);
    expect(isPostHogConfigured()).toBe(false);
  });

  it("records app_opened for the home screen", () => {
    track("app_opened", {});
    const names = recentEvents().map((event) => event.name);
    expect(names).toContain("app_opened");
    expect(copy.home.title.length).toBeGreaterThan(0);
    expect(copy.home.body).toMatch(/five minutes/i);
  });
});

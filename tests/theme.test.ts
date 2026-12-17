import { describe, expect, it } from "vitest";
import { copy } from "@/content/copy";
import { sounds } from "@/theme/assets";
import { theme, themeCssVars } from "@/theme/default";

describe("Space theme", () => {
  it("uses the launch colours and one sans", () => {
    const vars = themeCssVars();
    expect(theme.id).toBe("space");
    expect(vars["--bg"]).toBe("#0B1026");
    expect(vars["--bg-raised"]).toBe("#1B1F4B");
    expect(vars["--mist"]).toBe("#5EE6FF");
    expect(vars["--lantern"]).toBe("#FFB547");
    expect(theme.font.display).toBe("Space Grotesk");
    expect(theme.font.body).toBe(theme.font.display);
  });

  it("keeps sound and praise in the theme and the copy file", () => {
    expect(sounds.pad.freq).toBeLessThan(160);
    expect(sounds.ok.notes?.length).toBeGreaterThan(1);
    expect(sounds.close.gain).toBeLessThan(sounds.ok.gain);
    expect(copy.pilot.lines.length).toBeGreaterThan(0);
    expect(copy.home.sheet).toBe("Pilot profile");
    expect(copy.radar.blurb.toLowerCase()).toContain("radar");
  });
});

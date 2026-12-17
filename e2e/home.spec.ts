import { gunzipSync, inflateSync } from "node:zlib";
import { expect, test } from "@playwright/test";

function decodeBody(raw: Buffer): string {
  if (raw.length >= 2 && raw[0] === 0x1f && raw[1] === 0x8b) {
    try {
      return gunzipSync(raw).toString("utf8");
    } catch {
      return raw.toString("utf8");
    }
  }
  try {
    return inflateSync(raw).toString("utf8");
  } catch {
    return raw.toString("utf8");
  }
}

function readPayload(url: string, raw: Buffer | null): string {
  const parts = [raw ? decodeBody(raw) : ""];
  const data = new URL(url).searchParams.get("data");
  if (data) {
    try {
      parts.push(Buffer.from(decodeURIComponent(data), "base64").toString("utf8"));
    } catch {
      parts.push(data);
    }
  }
  return parts.join("\n");
}

test("home page uses the Space theme and logs app_opened", async ({ page }) => {
  const captured: string[] = [];
  await page.route("**/*posthog.com/**", async (route) => {
    const url = route.request().url();
    const raw = route.request().postDataBuffer();
    captured.push(`${url}\n${readPayload(url, raw)}`);
    const isEvent = /\/(e|i\/v0\/e|capture)(\/|\?|$)/.test(url);
    await route.fulfill(
      isEvent
        ? { status: 200, contentType: "application/json", body: '{"status":1}' }
        : { status: 200, contentType: "application/json", body: '{"hasFeatureFlags":false}' },
    );
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "The star map" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Find your start" })).toBeVisible();

  const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(background).toBe("rgb(11, 16, 38)");

  await expect.poll(() => captured.join("\n"), { timeout: 15_000 }).toContain("app_opened");
});

import { ImageResponse } from "next/og";
import { copy } from "@/content/copy";
import { theme } from "@/theme/default";

export const runtime = "edge";

export async function GET(request: Request, context: { params: Promise<{ card: string }> }) {
  const { card } = await context.params;
  const url = new URL(request.url);
  const story = url.searchParams.get("size") === "story";
  const width = story ? 1080 : 1200;
  const height = story ? 1920 : 630;
  const tiles = (url.searchParams.get("t") ?? "finish,finish,finish,finish,finish").split(",");
  const metric = url.searchParams.get("metric") ?? "";
  const game = url.searchParams.get("game") ?? "Radar Rush";
  const before = url.searchParams.get("d1") ?? "—";
  const after = url.searchParams.get("d7") ?? "—";
  const title =
    card === "best" ? copy.share.best(game, metric) : card === "week" ? copy.share.week : copy.share.daily;
  const colors = [theme.color.iris, theme.color.lantern, theme.color.mist, theme.color.gold, theme.color.blossom];

  return new ImageResponse(
    (
      <div
        style={{
          width,
          height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: theme.color.bg,
          color: theme.color.ink,
          padding: 64,
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: theme.color.lantern, letterSpacing: 4 }}>{copy.appName.toUpperCase()}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: story ? 72 : 56, lineHeight: 1.05 }}>{title}</div>
          {card === "week" ? (
            <div style={{ display: "flex", gap: 32, fontSize: 36 }}>
              <span>{copy.stats.day1} {before}</span>
              <span style={{ color: theme.color.lanternHot }}>{copy.stats.now} {after}</span>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 16 }}>
              {tiles.slice(0, 5).map((tier, index) => (
                <div
                  key={`${tier}-${index}`}
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: 20,
                    background: tier === "perfect" ? theme.color.mist : tier === "strong" ? theme.color.lantern : colors[index] ?? theme.color.line,
                  }}
                />
              ))}
            </div>
          )}
        </div>
        <div style={{ fontSize: 24, color: theme.color.muted }}>{copy.tagline}</div>
      </div>
    ),
    { width, height },
  );
}

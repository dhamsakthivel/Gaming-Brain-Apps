import { ImageResponse } from "next/og";
import { theme } from "@/theme/default";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          background: theme.color.bg,
          color: theme.color.lantern,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 96,
        }}
      >
        V
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";
import { theme } from "@/theme/default";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: theme.color.bg,
          color: theme.color.lantern,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          borderRadius: 8,
        }}
      >
        V
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: the "I" of ISLA in the site's ink and paper colors. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1E1A17",
          color: "#F6F1EA",
          fontSize: 44,
          fontWeight: 300,
          letterSpacing: 2,
          borderRadius: 14,
        }}
      >
        I
      </div>
    ),
    size,
  );
}

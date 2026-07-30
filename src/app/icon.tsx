import { ImageResponse } from "next/og";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 120,
          background: "linear-gradient(135deg, #16a34a 0%, #052e16 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          letterSpacing: 1,
        }}
      >
        <div>🌱</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
          ECO LENS
        </div>
      </div>
    ),
    { ...size }
  );
}

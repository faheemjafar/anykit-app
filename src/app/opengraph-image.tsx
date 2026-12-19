import { ImageResponse } from "next/og";
import { tools } from "@/lib/tools";

export const dynamic = "force-static";

export const alt = "AnyKit App - 250+ Free Online Developer & Utility Tools";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const PILLS = ["Merge PDF", "Image Compressor", "Video Trimmer", "Audio Converter", "JSON Formatter", "QR Generator", "Word Counter", "Color Converter"];

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#1c1917",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Logo area */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "36px" }}>
          <svg width="80" height="80" viewBox="0 0 512 512">
            <rect width="512" height="512" rx="112" fill="#292524" />
            <path d="M152 384 L256 128 L360 384" fill="none" stroke="#14b8a6" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M212 296 H300" fill="none" stroke="#5eead4" strokeWidth="56" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: "56px", fontWeight: 700, color: "#fafaf9", letterSpacing: "-2px" }}>AnyKit App</span>
        </div>

        <div style={{ fontSize: "26px", color: "#a8a29e", textAlign: "center", maxWidth: "760px", lineHeight: 1.4, display: "flex" }}>
          {tools.length}+ free tools for PDF, image, audio, video, text and code — all in your browser.
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "44px", flexWrap: "wrap", justifyContent: "center", maxWidth: "900px" }}>
          {PILLS.map((tool) => (
            <div
              key={tool}
              style={{
                padding: "9px 18px",
                background: "#292524",
                borderRadius: "8px",
                color: "#e7e5e4",
                fontSize: "17px",
                fontWeight: 500,
                border: "1px solid #44403c",
                display: "flex",
              }}
            >
              {tool}
            </div>
          ))}
        </div>

        <div style={{ position: "absolute", bottom: "30px", fontSize: "17px", color: "#78716c", display: "flex" }}>
          anykit.app — no sign-up, no uploads, no watermarks
        </div>
      </div>
    ),
    { ...size }
  );
}

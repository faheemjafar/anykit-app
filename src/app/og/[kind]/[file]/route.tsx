import { ImageResponse } from "next/og";
import { formatHex } from "culori";
import { categories, getCategory, getToolById, getToolsByCategory, tools } from "@/lib/tools";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const dynamicParams = false;

const HUE_FALLBACK = 190;

// Satori can't parse oklch(); convert the category hue to hex up front.
const oklchHex = (l: number, c: number, h: number) => formatHex({ mode: "oklch", l, c, h }) ?? "#14b8a6";

export function generateStaticParams() {
  return [
    ...tools.map((t) => ({ kind: "tool", file: `${t.id}.png` })),
    ...categories.map((c) => ({ kind: "category", file: `${c.id}.png` })),
  ];
}

/**
 * Open Graph image for tool and category pages, prerendered at build time.
 *   /og/tool/<id>.png        → tool card
 *   /og/category/<id>.png    → category card
 */
export async function GET(_req: Request, { params }: { params: Promise<{ kind: string; file: string }> }) {
  const { kind, file } = await params;
  const id = file.replace(/\.png$/, "");
  const toolId = kind === "tool" ? id : null;
  const categoryId = kind === "category" ? id : null;

  const tool = toolId ? getToolById(toolId) : undefined;
  const category = tool ? getCategory(tool.category) : categoryId ? getCategory(categoryId) : undefined;
  if (!tool && !category) return new Response("Not found", { status: 404 });

  const hue = category?.hue ?? HUE_FALLBACK;
  const accent = oklchHex(0.72, 0.12, hue);
  const accentSoft = oklchHex(0.3, 0.06, hue);

  const eyebrow = tool ? category?.name ?? "Tool" : `${getToolsByCategory(category!.id).length} free tools`;
  const title = tool ? tool.name : category!.name;
  const rawDesc = tool ? tool.description : category!.description.split(" — ")[1]?.split(".")[0] ?? category!.description;
  const description = rawDesc.charAt(0).toUpperCase() + rawDesc.slice(1);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#1c1917",
          color: "#fafaf9",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "system-ui, sans-serif",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "14px", background: accent, display: "flex" }} />

        {/* Eyebrow */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ padding: "8px 16px", borderRadius: "8px", background: accentSoft, color: accent, fontSize: "22px", fontWeight: 600, display: "flex" }}>
            {eyebrow}
          </div>
          <div style={{ fontSize: "22px", color: "#78716c", display: "flex" }}>Free · in your browser · no sign-up</div>
        </div>

        {/* Title + description */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div style={{ fontSize: title.length > 28 ? "64px" : "80px", fontWeight: 700, letterSpacing: "-2.5px", lineHeight: 1.05, display: "flex" }}>{title}</div>
          <div style={{ fontSize: "30px", color: "#a8a29e", lineHeight: 1.35, display: "flex" }}>{description}</div>
        </div>

        {/* Footer brand */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <svg width="44" height="44" viewBox="0 0 512 512">
              <rect width="512" height="512" rx="112" fill="#292524" />
              <path d="M152 384 L256 128 L360 384" fill="none" stroke="#14b8a6" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M212 296 H300" fill="none" stroke="#5eead4" strokeWidth="56" strokeLinecap="round" />
            </svg>
            <div style={{ fontSize: "28px", fontWeight: 600, letterSpacing: "-1px", display: "flex" }}>AnyKit App</div>
          </div>
          <div style={{ fontSize: "22px", color: "#78716c", display: "flex" }}>anykit.app · {tools.length}+ tools</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" },
    }
  );
}

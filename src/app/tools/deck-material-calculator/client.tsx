"use client";

import { Calculator } from "@/components/tool";
import { deckCalculator } from "@/lib/deck-material";

const MAX_LINES = 60;

function DeckDiagram({ data }: { data: Record<string, number> }) {
  const { length, width, joists, rows, spacing } = data;
  const scale = Math.min(320 / length, 130 / width);
  const x0 = 40;
  const y0 = 20;
  const round = (v: number) => Math.round(v * 10) / 10;
  const w = round(length * scale);
  const h = round(width * scale);
  const joistXs = joists <= MAX_LINES ? Array.from({ length: joists }, (_, i) => round(x0 + Math.min(i * spacing, length) * scale)) : [];
  const rowYs = rows <= MAX_LINES ? Array.from({ length: rows - 1 }, (_, i) => round(y0 + ((i + 1) * h) / rows)) : [];

  return (
    <svg viewBox="0 0 400 190" role="img" aria-label="Deck plan showing boards running along the length and joists across the width" className="mx-auto h-auto w-full max-w-md text-foreground">
      <g stroke="currentColor" strokeWidth="1" className="text-muted-foreground" opacity="0.6">
        {rowYs.map((y) => <line key={y} x1={x0} y1={y} x2={x0 + w} y2={y} />)}
      </g>
      <g stroke="currentColor" strokeWidth="1.5" className="text-primary">
        {joistXs.map((x) => <line key={x} x1={x} y1={y0} x2={x} y2={y0 + h} strokeDasharray="3 2" />)}
      </g>
      <rect x={x0} y={y0} width={w} height={h} fill="none" stroke="currentColor" strokeWidth="1.5" />
      <g className="fill-muted-foreground" fontSize="11" textAnchor="middle">
        <text x={x0 + w / 2} y={y0 + h + 16}>length (boards run this way)</text>
        <text x={x0 - 8} y={y0 + h / 2} textAnchor="end">width</text>
      </g>
    </svg>
  );
}

export default function DeckMaterialCalculator() {
  return <Calculator definition={deckCalculator} diagram={(data) => <DeckDiagram data={data} />} />;
}

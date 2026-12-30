"use client";

import { Calculator } from "@/components/tool";
import { roofCalculator } from "@/lib/roof-pitch";

function RoofDiagram({ data }: { data: Record<string, number> }) {
  const { run, rise, overhang, angle } = data;
  const drop = overhang * (rise / run);
  const width = 2 * (run + overhang);
  const height = rise + drop;
  const wall = Math.max(height * 0.45, run * 0.15);
  const scale = Math.min(300 / width, 110 / (height + wall));
  const x0 = 50;
  const wallTop = 30 + rise * scale;
  const round = (v: number) => Math.round(v * 10) / 10;
  const px = (x: number) => round(x0 + x * scale);
  const py = (y: number) => round(wallTop - y * scale);
  const ridge = { x: px(run + overhang), y: py(rise) };
  const eaveL = { x: px(0), y: py(-drop) };
  const eaveR = { x: px(width), y: py(-drop) };
  const wallL = px(overhang);
  const wallR = px(width - overhang);
  const base = py(-wall);

  return (
    <svg viewBox="0 0 400 190" role="img" aria-label="Gable roof cross-section showing run, rise and rafter" className="mx-auto h-auto w-full max-w-md text-foreground">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        <polyline points={`${eaveL.x},${eaveL.y} ${ridge.x},${ridge.y} ${eaveR.x},${eaveR.y}`} />
        <line x1={wallL} y1={py(0)} x2={wallL} y2={base} />
        <line x1={wallR} y1={py(0)} x2={wallR} y2={base} />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" className="text-muted-foreground">
        <line x1={wallL} y1={py(0)} x2={ridge.x} y2={py(0)} />
        <line x1={ridge.x} y1={py(0)} x2={ridge.x} y2={ridge.y} />
      </g>
      <g className="fill-muted-foreground" fontSize="11" textAnchor="middle">
        <text x={(wallL + ridge.x) / 2} y={py(0) + 14}>run</text>
        <text x={ridge.x + 18} y={(py(0) + ridge.y) / 2 + 4}>rise</text>
        <text x={(eaveL.x + ridge.x) / 2 - 14} y={(eaveL.y + ridge.y) / 2 - 8}>rafter</text>
        <text x={eaveR.x + 6} y={eaveR.y + 4} textAnchor="start" className="fill-foreground font-semibold">{`${Math.round(angle * 10) / 10}°`}</text>
      </g>
    </svg>
  );
}

export default function RoofPitchCalculator() {
  return <Calculator definition={roofCalculator} diagram={(data) => <RoofDiagram data={data} />} />;
}

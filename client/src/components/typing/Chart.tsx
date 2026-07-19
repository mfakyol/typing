import type { ChartSample } from "@/types/typing";
import { t } from "@/i18n/strings";

// Minimal dependency-free WPM-over-time line chart (raw vs net wpm).
export function Chart({ data }: { data: ChartSample[] }) {
  const W = 620;
  const H = 180;
  const pad = { l: 34, r: 12, t: 12, b: 22 };
  if (data.length < 2) {
    return (
      <div className="mono text-sm" style={{ color: "var(--sub)" }}>
        {t.chart.needLonger}
      </div>
    );
  }
  const maxWpm = Math.max(...data.map((d) => Math.max(d.wpm, d.raw)), 10);
  const maxT = data[data.length - 1].t;
  const x = (tv: number) => pad.l + (tv / maxT) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / maxWpm) * (H - pad.t - pad.b);
  const line = (key: "wpm" | "raw") =>
    data.map((d, i) => `${i === 0 ? "M" : "L"}${x(d.t)},${y(d[key])}`).join(" ");

  const ticks = [0, Math.round(maxWpm / 2), Math.round(maxWpm)];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxWidth: W }}>
      {ticks.map((tk) => (
        <g key={tk}>
          <line
            x1={pad.l}
            x2={W - pad.r}
            y1={y(tk)}
            y2={y(tk)}
            stroke="var(--sub-alt)"
            strokeWidth={1}
          />
          <text x={4} y={y(tk) + 4} fontSize={11} fill="var(--sub)" className="mono">
            {tk}
          </text>
        </g>
      ))}
      <path d={line("raw")} fill="none" stroke="var(--sub)" strokeWidth={1.5} opacity={0.7} />
      <path d={line("wpm")} fill="none" stroke="var(--main)" strokeWidth={2.5} />
    </svg>
  );
}

import type { TestResult } from "../lib/useTypingTest";
import { Chart } from "./Chart";

function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <div className="mono text-sm" style={{ color: "var(--sub)" }}>
        {label}
      </div>
      <div
        className="mono font-semibold"
        style={{ color: "var(--main)", fontSize: big ? "3.5rem" : "1.6rem", lineHeight: 1.1 }}
      >
        {value}
      </div>
    </div>
  );
}

export function Results({
  result,
  onRestart,
}: {
  result: TestResult;
  onRestart: () => void;
}) {
  const seconds = Math.round(result.durationMs / 100) / 10;
  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="flex flex-wrap items-end gap-8">
        <div className="flex flex-col gap-3">
          <Stat label="wpm" value={String(result.wpm)} big />
          <Stat label="acc" value={`${result.accuracy}%`} big />
        </div>
        <div className="flex-1">
          <Chart data={result.chart} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
        <Stat label="raw" value={String(result.raw)} />
        <Stat label="consistency" value={`${result.consistency}%`} />
        <Stat
          label="characters"
          value={`${result.correct}/${result.incorrect}/${result.extra}/${result.missed}`}
        />
        <Stat label="time" value={`${seconds}s`} />
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          onClick={onRestart}
          className="mono rounded-lg px-5 py-2.5 font-medium transition"
          style={{ background: "var(--main)", color: "var(--bg)" }}
        >
          next test
        </button>
        <span className="mono text-sm" style={{ color: "var(--sub)" }}>
          veya <kbd>Tab</kbd> / <kbd>Esc</kbd>
        </span>
      </div>
    </div>
  );
}

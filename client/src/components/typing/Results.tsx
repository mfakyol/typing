import type { TestResult } from "@/types/typing";
import { Chart } from "@/components/typing/Chart";
import { t } from "@/i18n/strings";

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
          <Stat label={t.results.wpm} value={String(result.wpm)} big />
          <Stat label={t.results.acc} value={`${result.accuracy}%`} big />
        </div>
        <div className="flex-1">
          <Chart data={result.chart} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
        <Stat label={t.results.raw} value={String(result.raw)} />
        <Stat label={t.results.consistency} value={`${result.consistency}%`} />
        <Stat
          label={t.results.characters}
          value={`${result.correct}/${result.incorrect}/${result.extra}/${result.missed}`}
        />
        <Stat label={t.results.time} value={`${seconds}s`} />
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          onClick={onRestart}
          className="mono rounded-lg px-5 py-2.5 font-medium transition"
          style={{ background: "var(--main)", color: "var(--bg)" }}
        >
          {t.results.next}
        </button>
        <span className="mono text-sm" style={{ color: "var(--sub)" }}>
          {t.results.or} <kbd>{t.test.tab}</kbd> / <kbd>{t.test.esc}</kbd>
        </span>
      </div>
    </div>
  );
}

import { useCallback, useEffect } from "react";
import { ConfigBar } from "@/components/typing/ConfigBar";
import { TypingArea } from "@/components/typing/TypingArea";
import { Results } from "@/components/typing/Results";
import { useTypingTest } from "@/hooks/useTypingTest";
import { submitResult } from "@/services/results.service";
import type { TestConfig, TestResult } from "@/types/typing";
import { t } from "@/i18n/strings";

interface Props {
  config: TestConfig;
  onConfig: (c: TestConfig) => void;
}

export function TestPage({ config, onConfig }: Props) {
  const onFinish = useCallback(
    (r: TestResult) => {
      // Fire-and-forget: a failed submit never blocks the UI.
      void submitResult({
        mode: `${config.type}-${config.amount}`,
        wpm: r.wpm,
        raw: r.raw,
        accuracy: r.accuracy,
        consistency: r.consistency,
        correct: r.correct,
        incorrect: r.incorrect,
        extra: r.extra,
        missed: r.missed,
        durationMs: r.durationMs,
      });
    },
    [config]
  );

  const test = useTypingTest(config, onFinish);
  const { restart } = test;

  // Tab / Escape → restart (start a fresh test).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Tab" || e.key === "Escape") {
        e.preventDefault();
        restart();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [restart]);

  if (test.status === "done" && test.result) {
    return <Results result={test.result} onRestart={restart} />;
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div style={{ height: 40 }}>
        {test.status === "idle" ? (
          <ConfigBar config={config} onChange={onConfig} />
        ) : (
          <div className="mono text-3xl" style={{ color: "var(--main)" }}>
            {config.type === "time"
              ? test.timeLeft
              : `${Math.min(test.active, config.amount)}/${config.amount}`}
          </div>
        )}
      </div>

      <TypingArea words={test.words} typed={test.typed} active={test.active} />

      <div className="mono text-sm" style={{ color: "var(--sub)" }}>
        <kbd>{t.test.tab}</kbd> / <kbd>{t.test.esc}</kbd> — {t.test.newTest}
      </div>
    </div>
  );
}

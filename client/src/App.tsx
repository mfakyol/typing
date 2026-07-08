import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { ConfigBar } from "./components/ConfigBar";
import { TypingArea } from "./components/TypingArea";
import { Results } from "./components/Results";
import { Leaderboard } from "./components/Leaderboard";
import { useTypingTest, type TestConfig, type TestResult } from "./lib/useTypingTest";
import { submitResult } from "./lib/api";
import { getName, setName as persistName } from "./lib/clientId";
import { getTheme, applyTheme, type Theme } from "./lib/themes";

function TestView({
  config,
  onConfig,
}: {
  config: TestConfig;
  onConfig: (c: TestConfig) => void;
}) {
  const onFinish = useCallback(
    (r: TestResult) => {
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
        <kbd>Tab</kbd> / <kbd>Esc</kbd> — yeni test
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => getTheme());
  const [name, setName] = useState(() => getName());
  const [view, setView] = useState<"test" | "leaderboard">("test");
  const [config, setConfig] = useState<TestConfig>({
    type: "time",
    amount: 30,
    punctuation: false,
    numbers: false,
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const changeName = useCallback((n: string) => {
    setName(n);
    persistName(n);
  }, []);

  return (
    <div className="mx-auto min-h-full max-w-5xl px-4 pb-16">
      <Header
        name={name}
        onName={changeName}
        theme={theme}
        onTheme={setTheme}
        view={view}
        onView={setView}
      />
      <main className="mt-10">
        {view === "leaderboard" ? (
          <Leaderboard />
        ) : (
          <TestView config={config} onConfig={setConfig} />
        )}
      </main>
    </div>
  );
}

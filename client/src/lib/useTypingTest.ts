import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { generateWords } from "./words";

export interface TestConfig {
  type: "time" | "words";
  amount: number;
  punctuation: boolean;
  numbers: boolean;
}

export interface ChartSample {
  t: number; // second
  wpm: number;
  raw: number;
  err: number;
}

export interface TestResult {
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
  durationMs: number;
  chart: ChartSample[];
}

type Status = "idle" | "running" | "done";

const TIME_BATCH = 60;

function makeWords(config: TestConfig): string[] {
  const count = config.type === "words" ? config.amount : TIME_BATCH;
  return generateWords(count, {
    punctuation: config.punctuation,
    numbers: config.numbers,
  });
}

function tally(target: string, typed: string) {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  for (let i = 0; i < typed.length; i++) {
    if (i < target.length) typed[i] === target[i] ? correct++ : incorrect++;
    else extra++;
  }
  return { correct, incorrect, extra, missed: Math.max(0, target.length - typed.length) };
}

// Aggregate character counts across all words up to (and including) the active
// one. Words before `active` are "submitted" (their missed chars + trailing
// space count).
function computeChars(words: string[], typed: string[], active: number) {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;
  const spaces = active; // one space per completed word
  for (let i = 0; i <= active && i < words.length; i++) {
    const c = tally(words[i], typed[i] ?? "");
    correct += c.correct;
    incorrect += c.incorrect;
    extra += c.extra;
    if (i < active) missed += c.missed;
  }
  return { correct, incorrect, extra, missed, spaces };
}

function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const variance = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length;
  return Math.sqrt(variance);
}

export function useTypingTest(config: TestConfig, onFinish: (r: TestResult) => void) {
  const [words, setWords] = useState<string[]>(() => makeWords(config));
  const [typed, setTyped] = useState<string[]>([""]);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [timeLeft, setTimeLeft] = useState(config.type === "time" ? config.amount : 0);
  const [result, setResult] = useState<TestResult | null>(null);

  // Refs mirror state so the timer/finish logic reads the latest values.
  const wordsRef = useRef(words);
  const typedRef = useRef(typed);
  const activeRef = useRef(active);
  const statusRef = useRef<Status>(status);
  const startRef = useRef(0);
  const keysRef = useRef({ correct: 0, total: 0 });
  const chartRef = useRef<ChartSample[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => { wordsRef.current = words; }, [words]);
  useEffect(() => { typedRef.current = typed; }, [typed]);
  useEffect(() => { activeRef.current = active; }, [active]);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => { onFinishRef.current = onFinish; }, [onFinish]);

  const finish = useCallback(() => {
    if (statusRef.current === "done") return;
    if (timerRef.current) clearInterval(timerRef.current);
    const durationMs = startRef.current ? Date.now() - startRef.current : 0;
    const minutes = Math.max(durationMs / 60000, 1 / 60000);
    const ch = computeChars(wordsRef.current, typedRef.current, activeRef.current);
    const net = ch.correct + ch.spaces;
    const rawChars = ch.correct + ch.incorrect + ch.extra + ch.spaces;
    const wpm = Math.round(net / 5 / minutes);
    const raw = Math.round(rawChars / 5 / minutes);
    const { correct, total } = keysRef.current;
    const accuracy = total ? Math.round((correct / total) * 1000) / 10 : 0;
    const wpmSeries = chartRef.current.map((s) => s.wpm);
    const mean = wpmSeries.reduce((a, b) => a + b, 0) / (wpmSeries.length || 1);
    const consistency =
      mean > 0 ? Math.max(0, Math.round((1 - stdev(wpmSeries) / mean) * 1000) / 10) : 0;

    const r: TestResult = {
      wpm,
      raw,
      accuracy,
      consistency,
      correct: ch.correct,
      incorrect: ch.incorrect,
      extra: ch.extra,
      missed: ch.missed,
      durationMs,
      chart: chartRef.current,
    };
    setResult(r);
    setStatus("done");
    onFinishRef.current(r);
  }, []);

  const startTimer = useCallback(() => {
    startRef.current = Date.now();
    let sec = 0;
    timerRef.current = setInterval(() => {
      sec++;
      const elapsedMin = (Date.now() - startRef.current) / 60000;
      const ch = computeChars(wordsRef.current, typedRef.current, activeRef.current);
      const wpm = Math.round((ch.correct + ch.spaces) / 5 / Math.max(elapsedMin, 1 / 60000));
      const raw = Math.round(
        (ch.correct + ch.incorrect + ch.extra + ch.spaces) / 5 / Math.max(elapsedMin, 1 / 60000)
      );
      chartRef.current.push({ t: sec, wpm, raw, err: ch.incorrect });
      if (config.type === "time") {
        const left = config.amount - sec;
        setTimeLeft(Math.max(0, left));
        if (left <= 0) finish();
      }
    }, 1000);
  }, [config.type, config.amount, finish]);

  const restart = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    keysRef.current = { correct: 0, total: 0 };
    chartRef.current = [];
    startRef.current = 0;
    setWords(makeWords(config));
    setTyped([""]);
    setActive(0);
    setResult(null);
    setStatus("idle");
    setTimeLeft(config.type === "time" ? config.amount : 0);
  }, [config]);

  // Regenerate whenever the config identity changes.
  useEffect(() => {
    restart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.type, config.amount, config.punctuation, config.numbers]);

  // Global key capture.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (statusRef.current === "done") return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return; // let form fields work
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;
      if (key === "Backspace") {
        e.preventDefault();
        setTyped((prev) => {
          const next = [...prev];
          const a = activeRef.current;
          if ((next[a] ?? "").length > 0) {
            next[a] = next[a].slice(0, -1);
          } else if (a > 0) {
            setActive(a - 1);
          }
          return next;
        });
        return;
      }

      if (key === " ") {
        e.preventDefault();
        const a = activeRef.current;
        if ((typedRef.current[a] ?? "").length === 0) return; // no empty skips
        if (statusRef.current === "idle") {
          setStatus("running");
          startTimer();
        }
        // words mode: finishing the last word ends the test
        if (config.type === "words" && a >= wordsRef.current.length - 1) {
          finish();
          return;
        }
        setActive(a + 1);
        // keep a healthy buffer of words in time mode
        if (config.type === "time" && a >= wordsRef.current.length - 6) {
          setWords((w) => [...w, ...makeWords(config)]);
        }
        return;
      }

      if (key.length === 1) {
        e.preventDefault();
        if (statusRef.current === "idle") {
          setStatus("running");
          startTimer();
        }
        const a = activeRef.current;
        const target = wordsRef.current[a] ?? "";
        const cur = typedRef.current[a] ?? "";
        if (cur.length >= target.length + 8) return; // cap runaway extra chars
        keysRef.current.total++;
        if (key === target[cur.length]) keysRef.current.correct++;
        setTyped((prev) => {
          const next = [...prev];
          next[a] = (next[a] ?? "") + key;
          return next;
        });
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [config, startTimer, finish]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const caret = useMemo(
    () => ({ word: active, char: (typed[active] ?? "").length }),
    [active, typed]
  );

  return { words, typed, active, status, timeLeft, result, restart, caret };
}

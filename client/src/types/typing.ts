// Shared typing-test domain types.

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

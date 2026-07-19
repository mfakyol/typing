// API DTOs + the discriminated result all services return.

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export interface LeaderEntry {
  name: string;
  wpm: number;
  accuracy: number;
  createdAt: string;
}

export interface HistoryResult {
  mode: string;
  wpm: number;
  accuracy: number;
  consistency: number;
  createdAt: string;
}

export interface History {
  results: HistoryResult[];
  best: Record<string, number>;
}

export interface ResultPayload {
  mode: string;
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
  durationMs: number;
}

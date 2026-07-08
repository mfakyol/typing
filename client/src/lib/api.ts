import { getClientId, getName } from "./clientId";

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

export async function submitResult(payload: ResultPayload): Promise<void> {
  await fetch("/api/results", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      clientId: getClientId(),
      name: getName() || "anon",
    }),
  }).catch(() => {});
}

export async function getLeaderboard(
  mode: string,
  range: "all" | "today"
): Promise<LeaderEntry[]> {
  const res = await fetch(
    `/api/leaderboard?mode=${encodeURIComponent(mode)}&range=${range}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return data.entries ?? [];
}

export async function getHistory(): Promise<{
  results: HistoryResult[];
  best: Record<string, number>;
}> {
  const res = await fetch(
    `/api/history?clientId=${encodeURIComponent(getClientId())}`
  );
  if (!res.ok) return { results: [], best: {} };
  return res.json();
}

import { getClientId, getName } from "@/utils/clientId";
import type {
  ApiResult,
  History,
  LeaderEntry,
  ResultPayload,
} from "@/types/api";

// All IO lives here. Each call returns a discriminated ApiResult so callers
// handle success/failure explicitly and type-safely (no throwing).

async function request<T>(
  input: RequestInfo,
  init?: RequestInit,
  parse?: (data: unknown) => T
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(input, init);
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` };
    const data =
      res.status === 204 ? undefined : await res.json().catch(() => undefined);
    return { success: true, data: parse ? parse(data) : (data as T) };
  } catch {
    return { success: false, error: "network" };
  }
}

export function submitResult(payload: ResultPayload): Promise<ApiResult<void>> {
  return request<void>("/api/results", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      clientId: getClientId(),
      name: getName() || "anon",
    }),
  });
}

export function getLeaderboard(
  mode: string,
  range: "all" | "today"
): Promise<ApiResult<LeaderEntry[]>> {
  return request(
    `/api/leaderboard?mode=${encodeURIComponent(mode)}&range=${range}`,
    undefined,
    (data) => (data as { entries?: LeaderEntry[] })?.entries ?? []
  );
}

export function getHistory(): Promise<ApiResult<History>> {
  return request(
    `/api/history?clientId=${encodeURIComponent(getClientId())}`,
    undefined,
    (data) => (data as History) ?? { results: [], best: {} }
  );
}

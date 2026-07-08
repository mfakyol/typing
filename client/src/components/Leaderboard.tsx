import { useEffect, useState } from "react";
import { getLeaderboard, type LeaderEntry } from "../lib/api";

const MODES = ["time-15", "time-30", "time-60", "time-120", "words-10", "words-25", "words-50", "words-100"];

export function Leaderboard() {
  const [mode, setMode] = useState("time-30");
  const [range, setRange] = useState<"all" | "today">("all");
  const [rows, setRows] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getLeaderboard(mode, range)
      .then(setRows)
      .finally(() => setLoading(false));
  }, [mode, range]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h2 className="mono mb-4 text-xl font-semibold" style={{ color: "var(--text)" }}>
        🏆 Leaderboard
      </h2>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="mono rounded px-2 py-1 outline-none"
          style={{ background: "var(--sub-alt)", color: "var(--text)" }}
        >
          {MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        {(["all", "today"] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className="mono rounded px-2.5 py-1 text-sm"
            style={{ color: range === r ? "var(--main)" : "var(--sub)" }}
          >
            {r === "all" ? "tüm zamanlar" : "bugün"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mono text-sm" style={{ color: "var(--sub)" }}>yükleniyor…</p>
      ) : rows.length === 0 ? (
        <p className="mono text-sm" style={{ color: "var(--sub)" }}>
          Bu mod için henüz skor yok — ilk sen ol!
        </p>
      ) : (
        <table className="mono w-full text-left text-sm">
          <thead style={{ color: "var(--sub)" }}>
            <tr>
              <th className="py-2">#</th>
              <th>isim</th>
              <th className="text-right">wpm</th>
              <th className="text-right">acc</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: "1px solid var(--sub-alt)" }}>
                <td className="py-2" style={{ color: "var(--sub)" }}>{i + 1}</td>
                <td style={{ color: "var(--text)" }}>{r.name}</td>
                <td className="text-right font-semibold" style={{ color: "var(--main)" }}>
                  {Math.round(r.wpm)}
                </td>
                <td className="text-right" style={{ color: "var(--sub)" }}>
                  {Math.round(r.accuracy)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

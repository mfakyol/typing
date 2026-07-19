import { THEMES, type Theme } from "@/utils/themes";
import { t } from "@/i18n/strings";

interface Props {
  name: string;
  onName: (n: string) => void;
  theme: Theme;
  onTheme: (t: Theme) => void;
  view: "test" | "leaderboard";
  onView: (v: "test" | "leaderboard") => void;
}

export function Header({ name, onName, theme, onTheme, view, onView }: Props) {
  return (
    <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 py-6">
      <button
        onClick={() => onView("test")}
        className="mono text-2xl font-bold"
        style={{ color: "var(--main)" }}
      >
        {t.brand.keeb}
        <span style={{ color: "var(--text)" }}>{t.brand.type}</span>
      </button>

      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => onView(view === "test" ? "leaderboard" : "test")}
          className="mono rounded px-2 py-1"
          style={{ color: view === "leaderboard" ? "var(--main)" : "var(--sub)" }}
          title={t.nav.leaderboardTitle}
        >
          {t.nav.leaderboard}
        </button>
        <input
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder={t.nav.namePlaceholder}
          maxLength={20}
          className="mono w-24 rounded px-2 py-1 outline-none"
          style={{ background: "var(--sub-alt)", color: "var(--text)" }}
        />
        <select
          value={theme}
          onChange={(e) => onTheme(e.target.value as Theme)}
          className="mono rounded px-2 py-1 outline-none"
          style={{ background: "var(--sub-alt)", color: "var(--text)" }}
        >
          {THEMES.map((th) => (
            <option key={th} value={th}>
              {th}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}

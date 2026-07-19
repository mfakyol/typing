import { useCallback, useState } from "react";
import { Header } from "@/components/layout/Header";
import { TestPage } from "@/pages/TestPage";
import { LeaderboardPage } from "@/pages/LeaderboardPage";
import { useTheme } from "@/hooks/useTheme";
import { getName, setName as persistName } from "@/utils/clientId";
import type { TestConfig } from "@/types/typing";

export default function App() {
  const [theme, setTheme] = useTheme();
  const [name, setName] = useState(() => getName());
  const [view, setView] = useState<"test" | "leaderboard">("test");
  const [config, setConfig] = useState<TestConfig>({
    type: "time",
    amount: 30,
    punctuation: false,
    numbers: false,
  });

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
          <LeaderboardPage />
        ) : (
          <TestPage config={config} onConfig={setConfig} />
        )}
      </main>
    </div>
  );
}

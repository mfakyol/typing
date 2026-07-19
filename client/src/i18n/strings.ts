// Centralized user-facing copy (single locale for now). Keep strings here rather
// than hardcoding them in components so the UI can be localized later.
export const t = {
  brand: { keeb: "keeb", type: "type" },
  nav: {
    leaderboard: "🏆 leaderboard",
    leaderboardTitle: "Leaderboard",
    namePlaceholder: "isim",
  },
  config: {
    punctuation: "@ punctuation",
    numbers: "# numbers",
    time: "time",
    words: "words",
  },
  test: { newTest: "yeni test", tab: "Tab", esc: "Esc" },
  results: {
    next: "next test",
    or: "veya",
    wpm: "wpm",
    acc: "acc",
    raw: "raw",
    consistency: "consistency",
    characters: "characters",
    time: "time",
  },
  chart: { needLonger: "Grafik için daha uzun bir test gerekiyor." },
  leaderboard: {
    title: "🏆 Leaderboard",
    allTime: "tüm zamanlar",
    today: "bugün",
    loading: "yükleniyor…",
    empty: "Bu mod için henüz skor yok — ilk sen ol!",
    rank: "#",
    name: "isim",
    wpm: "wpm",
    acc: "acc",
  },
} as const;

export const THEMES = ["serika", "carbon", "nord", "dracula", "light"] as const;
export type Theme = (typeof THEMES)[number];

export function getTheme(): Theme {
  const t = localStorage.getItem("typing:theme") as Theme | null;
  return t && THEMES.includes(t) ? t : "serika";
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("typing:theme", theme);
}

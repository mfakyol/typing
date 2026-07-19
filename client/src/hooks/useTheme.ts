import { useEffect, useState } from "react";
import { applyTheme, getTheme, type Theme } from "@/utils/themes";

// Owns the current theme and keeps the <html data-theme> attribute in sync.
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => getTheme());
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
  return [theme, setTheme] as const;
}

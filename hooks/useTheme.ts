import { useEffect, useMemo, useState } from "react";

import usePersistedState from "./usePersistedState";

export type ThemeMode = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "sora.theme";

const deserializeTheme = (value: string): ThemeMode => {
  if (value === "light" || value === "dark") return value;
  return "system";
};

declare global {
  interface Window {
    __setSoraTheme?: (theme: ThemeMode) => void;
  }
}

const useTheme = () => {
  const [theme, setTheme] = usePersistedState<ThemeMode>(
    THEME_STORAGE_KEY,
    "system",
    { deserializer: deserializeTheme }
  );
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
      if (theme === "system") {
        window.__setSoraTheme?.("system");
      }
    };

    setSystemTheme(mediaQuery.matches ? "dark" : "light");

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
    } else {
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const targetTheme = theme === "system" ? systemTheme : theme;
    const applyTheme = window.__setSoraTheme;

    if (typeof applyTheme === "function") {
      applyTheme(theme);
      return;
    }

    const isDark = targetTheme === "dark";
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    root.style.colorScheme = isDark ? "dark" : "light";

    if (theme === "system") {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [systemTheme, theme]);

  const toggleTheme = () =>
    setTheme((current) => (current === "dark" ? "light" : "dark"));

  const resolvedTheme = useMemo(
    () => (theme === "system" ? systemTheme : theme),
    [systemTheme, theme]
  );

  return { theme, resolvedTheme, setTheme, toggleTheme };
};

export default useTheme;

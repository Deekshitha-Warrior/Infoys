import React, { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext(null);
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const t = localStorage.getItem("cc_theme_v1");
      return ["light", "dark", "system"].includes(t) ? t : "light";
    } catch {
      return "light";
    }
  });
  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === "system" ? (query.matches ? "dark" : "light") : theme;
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [theme]);
  function setTheme(value) {
    setThemeState(value);
    try {
      localStorage.setItem("cc_theme_v1", value);
    } catch {
      /* Theme still applies when storage is disabled. */
    }
  }
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
export const useTheme = () => useContext(ThemeContext);

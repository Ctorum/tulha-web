"use client";

import { useEffect, useState } from "react";
import { IconMoon, IconSun } from "./icons";

type Theme = "light" | "dark";
export const THEME_KEY = "tulha:theme";

// Roda no <head> antes de pintar: preferência salva, senão a do sistema.
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light"), []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={next === "dark" ? "Usar tema escuro" : "Usar tema claro"}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {}
        setTheme(next);
      }}
    >
      {theme === "dark" ? <IconSun /> : <IconMoon />}
      <span className="theme-toggle-label">{next === "dark" ? "Tema escuro" : "Tema claro"}</span>
    </button>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { usePathname, useRouter } from "next/navigation";

export type Lang = "en" | "zh";

const STORAGE_KEY = "lang";
const CHANGE_EVENT = "edustar:langchange";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
}

function getServerSnapshot(): Lang {
  return "en";
}

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: <V>(en: V, zh: V) => V;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (en) => en,
});

export function useLang() {
  return useContext(LanguageContext);
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const path = usePathname().replace(/\/$/, "");
  const router = useRouter();
  // These sections publish each language at its own URL (/page and /page-zh).
  const ownUrl = /^\/(articles|internationalcourse|singaporegovernmentcourses)\/./.test(path);
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const lang = ownUrl ? (path.endsWith("-zh") ? "zh" : "en") : saved;

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    document.documentElement.setAttribute("data-lang", lang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    if (ownUrl && next !== lang) {
      router.push(path.replace(/-zh$/, "") + (next === "zh" ? "-zh/" : "/"));
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    document.documentElement.setAttribute("data-lang", next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, [ownUrl, lang, path, router]);

  const t = useCallback(<V,>(en: V, zh: V): V => (lang === "zh" ? zh : en), [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

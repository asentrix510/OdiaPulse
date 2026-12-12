import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { en, type LocaleDictionary } from "../locales/en/common.ts";
import { od } from "../locales/od/common.ts";

export type Language = "en" | "od";

export interface BilingualValue {
  en: string;
  od: string;
}

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: LocaleDictionary;
  pick: (value?: BilingualValue | null) => string;
}

const STORAGE_KEY = "odiapulse.lang";

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "od" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors in restricted modes
  }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "en" ? "od" : "en"));
  }, []);

  const pick = useCallback(
    (value?: BilingualValue | null) => {
      if (!value) return "";
      return lang === "od" ? value.od || value.en : value.en || value.od;
    },
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: lang === "od" ? od : en,
      pick,
    }),
    [lang, setLang, toggleLang, pick]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

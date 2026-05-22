// src/hooks/useTranslation.js

import { useState, useEffect, useCallback } from "react";
import { getTranslation } from "../utils/translations";

export const useTranslation = () => {
  const [lang, setLang] = useState(
    localStorage.getItem("fashionpos_lang") || "en"
  );

  useEffect(() => {
    const handleLanguageChange = () => {
      setLang(localStorage.getItem("fashionpos_lang") || "en");
    };

    window.addEventListener("languageChange", handleLanguageChange);

    return () =>
      window.removeEventListener("languageChange", handleLanguageChange);
  }, []);

  const t = useCallback((key) => getTranslation(key, lang), [lang]);

  const changeLanguage = useCallback((newLang) => {
    localStorage.setItem("fashionpos_lang", newLang);
    window.dispatchEvent(new Event("languageChange"));
  }, []);

  return { t, lang, changeLanguage };
};
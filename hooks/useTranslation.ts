
import { useState, useCallback } from 'react';
import { translations } from '../utils/i18n';
import { Language } from '../types';

export const useTranslation = (initialLang: Language = 'en') => {
  const [language, setLanguage] = useState<Language>(initialLang);

  const t = translations[language];

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      if (prev === 'en') return 'zh';
      if (prev === 'zh') return 'de';
      return 'en';
    });
  }, []);

  return {
    language,
    setLanguage,
    toggleLanguage,
    t
  };
};
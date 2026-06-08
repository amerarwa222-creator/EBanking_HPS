import { createContext, useContext, useState } from 'react';
import { translations } from './i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLang] = useState(
    () => localStorage.getItem('hps_language') || 'EN'
  );

  function setLanguage(lang) {
    localStorage.setItem('hps_language', lang);
    setLang(lang);
  }

  function t(key) {
    return translations[language]?.[key] ?? translations['EN']?.[key] ?? key;
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

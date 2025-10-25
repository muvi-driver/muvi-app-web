import React, { createContext, useContext, ReactNode, useState, useEffect, useMemo } from 'react';

interface I18nContextType {
  t: (key: string, options?: { [key: string]: string | number }) => string;
  isLoaded: boolean;
}

const I18nContext = createContext<I18nContextType>({
  t: (key: string) => key,
  isLoaded: false,
});

export const useTranslation = () => useContext(I18nContext);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [translations, setTranslations] = useState<any | null>(null);

  useEffect(() => {
    fetch('/locales/es.json')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then(data => setTranslations(data))
      .catch(error => console.error('Failed to load translations:', error));
  }, []);

  const i18nValue = useMemo(() => ({
    t: (key: string, options?: { [key: string]: string | number }) => {
      if (!translations) return key;
      let text = key.split('.').reduce((obj, k) => (obj ? obj[k] : undefined), translations);
      
      if (text === undefined) {
        console.warn(`Translation key not found: ${key}`);
        return key;
      }

      if (options && typeof text === 'string') {
        text = Object.entries(options).reduce((str, [k, v]) => str.replace(`{{${k}}}`, String(v)), text);
      }
      return text;
    },
    isLoaded: translations !== null,
  }), [translations]);

  if (!i18nValue.isLoaded) {
    return React.createElement('div', { className: "w-full h-full flex items-center justify-center bg-brand-dark" }, React.createElement('p', null, 'Cargando...'));
  }

  return React.createElement(I18nContext.Provider, { value: i18nValue }, children);
};
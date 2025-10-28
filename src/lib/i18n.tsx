import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
  useMemo,
} from "react";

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
  const [translations, setTranslations] = useState<Record<string, any> | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTranslations = async () => {
      try {
        // ✅ Asegúrate de que el archivo esté en /public/locales/es.json
        const response = await fetch("/locales/es.json");
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }

        const data = await response.json();
        setTranslations(data);
      } catch (err: any) {
        console.error("❌ Failed to load translations:", err);
        setError(err.message || "Unknown error");
      }
    };

    loadTranslations();
  }, []);

  const i18nValue = useMemo(() => {
    const t = (key: string, options?: { [key: string]: string | number }) => {
      if (!translations) return key;
      let text = key.split(".").reduce((obj, k) => obj?.[k], translations);

      if (text === undefined) {
        console.warn(`⚠️ Missing translation key: ${key}`);
        return key;
      }

      if (options && typeof text === "string") {
        text = Object.entries(options).reduce(
          (str, [k, v]) => str.replace(`{{${k}}}`, String(v)),
          text
        );
      }

      return text;
    };

    return {
      t,
      isLoaded: translations !== null,
    };
  }, [translations]);

  // 🧩 Si hay error o aún no se cargaron las traducciones
  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-red-900 text-white">
        <p>Error cargando traducciones: {error}</p>
      </div>
    );
  }

  if (!i18nValue.isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-brand-dark text-white">
        <p>Cargando...</p>
      </div>
    );
  }

  return (
    <I18nContext.Provider value={i18nValue}>{children}</I18nContext.Provider>
  );
};

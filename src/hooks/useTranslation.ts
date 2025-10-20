import { useUI } from "./useUI";
import { translations, type TranslationKey } from "../utils/translations";

export function useTranslation() {
  const { settings } = useUI();

  const t = (key: TranslationKey): string => {
    return translations[settings.language][key] || key;
  };

  return { t, language: settings.language };
}

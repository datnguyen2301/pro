export type Theme = "light" | "dark" | "auto";
export type Language = "vi" | "en" | "ja";

export interface UISettings {
  theme: Theme;
  language: Language;
  fontSize: "small" | "medium" | "large";
  animations: boolean;
}

export interface UIContextType {
  settings: UISettings;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
  setFontSize: (size: UISettings["fontSize"]) => void;
  setAnimations: (enabled: boolean) => void;
  isDarkMode: boolean;
}

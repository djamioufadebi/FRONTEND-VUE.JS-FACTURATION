import { createI18n, Composer } from 'vue-i18n';
import fr from './locales/fr.json';
import en from './locales/en.json';


const messages = {
  fr,
  en,
};


type AvailableLocales = keyof typeof messages; // "fr" | "en"

const availableLocales: AvailableLocales[] = Object.keys(messages) as AvailableLocales[];

const getDefaultLocale = (): AvailableLocales => {
  const savedLocale = localStorage.getItem('locale');
  if (savedLocale && availableLocales.includes(savedLocale as AvailableLocales)) {
    return savedLocale as AvailableLocales;
  }
  const browserLang = navigator.language.split('-')[0] as string;
  return availableLocales.includes(browserLang as AvailableLocales) ? (browserLang as AvailableLocales) : 'fr';
};

// Créer une instance i18n
const i18n = createI18n<{
  common: typeof fr.common;
  language: typeof fr.language;

}, AvailableLocales>({
  legacy: false,
  locale: getDefaultLocale(),
  fallbackLocale: 'fr',
  messages,
  globalInjection: true,
});

// Helper pour changer la langue
export const setLocale = (locale: AvailableLocales): void => {
  if (!availableLocales.includes(locale)) {
    console.warn(`Locale ${locale} non supportée. Utilisation de la langue par défaut: ${i18n.global.locale}`);
    return;
  }
  i18n.global.locale = locale;
  localStorage.setItem('locale', locale);
  document.documentElement.lang = locale;
};

// Helper pour obtenir la langue actuelle
export const getCurrentLocale = (): AvailableLocales => {
  return i18n.global.locale as AvailableLocales;
};


export const t = (key: string, params?: Record<string, unknown>): string => {
  return params ? i18n.global.t(key, params) : i18n.global.t(key);
};

export default {
  install: (app: any) => {
    app.use(i18n);
  },
};

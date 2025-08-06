import { createI18n, Composer } from 'vue-i18n';
import fr from './locales/fr.json';
import en from './locales/en.json';

// Définir les messages de traduction
const messages = {
  fr,
  en,
};

// Typage des locales disponibles
type AvailableLocales = keyof typeof messages; // "fr" | "en"

// Vérifier la disponibilité des langues
const availableLocales: AvailableLocales[] = Object.keys(messages) as AvailableLocales[];

// Fonction pour obtenir la langue par défaut avec typage strict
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
  // Ajoutez d'autres namespaces si nécessaire
}, AvailableLocales>({
  legacy: false, // Utiliser l'API Composition pour Vue 3
  locale: getDefaultLocale(),
  fallbackLocale: 'fr',
  messages,
  globalInjection: true, // Injecter $t globalement (optionnel, à évaluer)
});

// Helper pour changer la langue
export const setLocale = (locale: AvailableLocales): void => {
  if (!availableLocales.includes(locale)) {
    console.warn(`Locale ${locale} non supportée. Utilisation de la langue par défaut: ${i18n.global.locale}`);
    return;
  }
  i18n.global.locale = locale; // Mettre à jour la locale de l'instance i18n
  localStorage.setItem('locale', locale); // Sauvegarder la préférence
  document.documentElement.lang = locale; // Mettre à jour l'attribut lang du HTML
};

// Helper pour obtenir la langue actuelle
export const getCurrentLocale = (): AvailableLocales => {
  return i18n.global.locale as AvailableLocales;
};

// Helper pour les traductions avec typage amélioré
export const t = (key: string, params?: Record<string, unknown>): string => {
  return params ? i18n.global.t(key, params) : i18n.global.t(key);
};

// Exporter l'instance i18n
export default i18n as unknown as Composer;
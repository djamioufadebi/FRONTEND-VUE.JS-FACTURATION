import { createI18n } from 'vue-i18n'
import fr from './locales/fr.json'
import en from './locales/en.json'

const messages = {
  fr,
  en
}

// Détection de la langue du navigateur
const getDefaultLocale = () => {
  const saved = localStorage.getItem('locale')
  if (saved) return saved

  const browserLang = navigator.language.split('-')[0]
  return ['fr', 'en'].includes(browserLang) ? browserLang : 'fr'
}

const i18n = createI18n({
  legacy: false,
  locale: getDefaultLocale(),
  fallbackLocale: 'fr',
  messages,
  globalInjection: true
})

export default i18n

// Helper pour changer la langue
export const setLocale = (locale: string) => {
  //i18n.global.locale.value = locale
  localStorage.setItem('locale', locale)
  document.documentElement.lang = locale
}

// Helper pour obtenir la langue actuelle
export const getCurrentLocale = () => i18n.global.locale.value

// Helper pour les traductions
export const t = (key: string, params?: any) => i18n.global.t(key, params)
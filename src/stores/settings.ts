import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface ThemeSettings {
  mode: 'light' | 'dark' | 'system'
  primaryColor: string
  secondaryColor: string
  accentColor: string
  layout: 'default' | 'compact' | 'comfortable'
  sidebarPosition: 'left' | 'right'
  headerPosition: 'top' | 'fixed' | 'static'
  borderRadius: 'none' | 'small' | 'medium' | 'large'
  fontSize: 'small' | 'medium' | 'large'
}

export interface LanguageSettings {
  locale: 'fr' | 'en' | 'es' | 'de'
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
  timeFormat: '12h' | '24h'
  currency: 'CAD' | 'USD' | 'EUR' | 'GBP'
  timezone: string
}

export interface NotificationSettings {
  email: boolean
  push: boolean
  desktop: boolean
  sound: boolean
  invoiceReminders: boolean
  expenseAlerts: boolean
  reportSchedule: 'daily' | 'weekly' | 'monthly' | 'never'
}

export interface UserPreferences {
  theme: ThemeSettings
  language: LanguageSettings
  notifications: NotificationSettings
  dashboard: {
    widgets: string[]
    layout: 'grid' | 'list'
    refreshInterval: number
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const preferences = ref<UserPreferences>({
    theme: {
      mode: 'light',
      primaryColor: '#2563eb',
      secondaryColor: '#64748b',
      accentColor: '#10b981',
      layout: 'default',
      sidebarPosition: 'left',
      headerPosition: 'fixed',
      borderRadius: 'medium',
      fontSize: 'medium'
    },
    language: {
      locale: 'fr',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      currency: 'CAD',
      timezone: 'America/Toronto'
    },
    notifications: {
      email: true,
      push: true,
      desktop: false,
      sound: true,
      invoiceReminders: true,
      expenseAlerts: true,
      reportSchedule: 'weekly'
    },
    dashboard: {
      widgets: ['stats', 'recent-invoices', 'recent-expenses', 'charts'],
      layout: 'grid',
      refreshInterval: 300000 // 5 minutes
    }
  })

  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed properties
  const isDarkMode = computed(() => {
    if (preferences.value.theme.mode === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return preferences.value.theme.mode === 'dark'
  })

  const currentLocale = computed(() => preferences.value.language.locale)
  const currentCurrency = computed(() => preferences.value.language.currency)

  // Color schemes
  const colorSchemes = {
    blue: { primary: '#2563eb', secondary: '#64748b', accent: '#10b981' },
    purple: { primary: '#7c3aed', secondary: '#64748b', accent: '#f59e0b' },
    green: { primary: '#059669', secondary: '#64748b', accent: '#dc2626' },
    orange: { primary: '#ea580c', secondary: '#64748b', accent: '#2563eb' },
    pink: { primary: '#db2777', secondary: '#64748b', accent: '#059669' },
    indigo: { primary: '#4f46e5', secondary: '#64748b', accent: '#dc2626' }
  }

  // Methods
  const updateTheme = (themeSettings: Partial<ThemeSettings>) => {
    preferences.value.theme = { ...preferences.value.theme, ...themeSettings }
    applyTheme()
    savePreferences()
  }

  const updateLanguage = (languageSettings: Partial<LanguageSettings>) => {
    preferences.value.language = { ...preferences.value.language, ...languageSettings }
    savePreferences()
  }

  const updateNotifications = (notificationSettings: Partial<NotificationSettings>) => {
    preferences.value.notifications = { ...preferences.value.notifications, ...notificationSettings }
    savePreferences()
  }

  const applyTheme = () => {
    const root = document.documentElement
    const theme = preferences.value.theme

    // Apply CSS custom properties
    root.style.setProperty('--color-primary', theme.primaryColor)
    root.style.setProperty('--color-secondary', theme.secondaryColor)
    root.style.setProperty('--color-accent', theme.accentColor)

    // Apply dark/light mode
    if (isDarkMode.value) {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }

    // Apply layout classes
    root.classList.remove('sidebar-left', 'sidebar-right', 'header-fixed', 'header-static')
    root.classList.add(`sidebar-${theme.sidebarPosition}`)
    root.classList.add(`header-${theme.headerPosition}`)
    root.classList.add(`layout-${theme.layout}`)
    root.classList.add(`radius-${theme.borderRadius}`)
    root.classList.add(`font-${theme.fontSize}`)
  }

  const resetToDefaults = () => {
    preferences.value = {
      theme: {
        mode: 'light',
        primaryColor: '#2563eb',
        secondaryColor: '#64748b',
        accentColor: '#10b981',
        layout: 'default',
        sidebarPosition: 'left',
        headerPosition: 'fixed',
        borderRadius: 'medium',
        fontSize: 'medium'
      },
      language: {
        locale: 'fr',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h',
        currency: 'CAD',
        timezone: 'America/Toronto'
      },
      notifications: {
        email: true,
        push: true,
        desktop: false,
        sound: true,
        invoiceReminders: true,
        expenseAlerts: true,
        reportSchedule: 'weekly'
      },
      dashboard: {
        widgets: ['stats', 'recent-invoices', 'recent-expenses', 'charts'],
        layout: 'grid',
        refreshInterval: 300000
      }
    }
    applyTheme()
    savePreferences()
  }

  const savePreferences = async () => {
    try {
      loading.value = true
      localStorage.setItem('pl-preferences', JSON.stringify(preferences.value))
      // TODO: Save to backend API
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const loadPreferences = () => {
    try {
      const saved = localStorage.getItem('pl-preferences')
      if (saved) {
        preferences.value = { ...preferences.value, ...JSON.parse(saved) }
      }
      applyTheme()
    } catch (err) {
      console.error('Failed to load preferences:', err)
    }
  }

  const exportSettings = () => {
    const dataStr = JSON.stringify(preferences.value, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'pl-settings.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  const importSettings = (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target?.result as string)
          preferences.value = { ...preferences.value, ...imported }
          applyTheme()
          savePreferences()
          resolve(true)
        } catch (err) {
          reject(err)
        }
      }
      reader.readAsText(file)
    })
  }

  return {
    preferences,
    loading,
    error,
    isDarkMode,
    currentLocale,
    currentCurrency,
    colorSchemes,
    updateTheme,
    updateLanguage,
    updateNotifications,
    applyTheme,
    resetToDefaults,
    savePreferences,
    loadPreferences,
    exportSettings,
    importSettings
  }
})
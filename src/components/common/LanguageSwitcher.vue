<template>
  <div class="relative" ref="dropdownRef">
    <button
      @click="toggleDropdown"
      :class="[
        'flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200',
        'hover:bg-gray-100 dark:hover:bg-gray-700',
        'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
        isOpen ? 'bg-gray-100 dark:bg-gray-700' : ''
      ]"
      :aria-expanded="isOpen"
      aria-haspopup="true"
    >
      <div class="flex items-center space-x-2">
        <span class="text-lg md:block hidden">{{ currentLanguage.flag }}</span>
        <span v-if="showLabel" class="text-sm font-medium text-gray-700 dark:text-gray-300">
          {{ currentLanguage.label }}
        </span>
        <span v-else class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
          {{ currentLanguage.code }}
        </span>
        <span v-if="!showLabel" class="text-lg md:hidden">{{ currentLanguage.code }}</span>
      </div>
      <ChevronDownIcon
        :class="[
          'h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform duration-200',
          isOpen ? 'rotate-180' : ''
        ]"
      />
    </button>
    <Transition
      enter-active-class="transition ease-out duration-200"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div
        v-if="isOpen"
        :class="[
          'absolute z-50 mt-2 w-64 rounded-lg shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5',
          position === 'left' ? 'left-0' : 'right-0'
        ]"
        role="menu"
        aria-orientation="vertical"
      >
        <div class="py-2">
          <div class="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
            <h3 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {{ $t('language.change') }}
            </h3>
          </div>
          <div class="max-h-64 overflow-y-auto custom-scrollbar">
            <button
              v-for="language in availableLanguages"
              :key="language.code"
              @click="changeLanguage(language.code)"
              :class="[
                'w-full flex items-center px-3 py-2 text-sm transition-colors duration-150',
                'hover:bg-gray-50 dark:hover:bg-gray-700',
                currentLocale === language.code
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'text-gray-700 dark:text-gray-300'
              ]"
              role="menuitem"
            >
              <span class="text-lg mr-3">{{ language.flag }}</span>
              <div class="flex-1 text-left">
                <div class="font-medium">{{ language.label }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">{{ language.nativeName }}</div>
              </div>
              <CheckIcon
                v-if="currentLocale === language.code"
                class="h-4 w-4 text-primary-600 dark:text-primary-400"
              />
            </button>
          </div>
          <div class="border-t border-gray-200 dark:border-gray-700 pt-2">
            <div class="px-3 py-2">
              <h4 class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                Préférences régionales
              </h4>
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-700 dark:text-gray-300">Format de date</span>
                  <select
                    :value="settingsStore.preferences.language.dateFormat"
                    @change="updateDateFormat($event)"
                    class="text-xs border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-700 dark:text-gray-300">Format d'heure</span>
                  <select
                    :value="settingsStore.preferences.language.timeFormat"
                    @change="updateTimeFormat($event)"
                    class="text-xs border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700"
                  >
                    <option value="24h">24h</option>
                    <option value="12h">12h (AM/PM)</option>
                  </select>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-700 dark:text-gray-300">Devise</span>
                  <select
                    :value="settingsStore.preferences.language.currency"
                    @change="updateCurrency($event)"
                    class="text-xs border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700"
                  >
                    <option value="CAD">CAD $</option>
                    <option value="USD">USD $</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { setLocale, getCurrentLocale } from '../../i18n';
import { useSettingsStore } from '../../stores/settings';
import { ChevronDownIcon } from '@heroicons/vue/24/outline';
import { CheckIcon } from '@heroicons/vue/24/outline';

interface Props {
  showLabel?: boolean;
  position?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
}

 withDefaults(defineProps<Props>(), {
  showLabel: true,
  position: 'right',
  size: 'md',
});

const settingsStore = useSettingsStore();
const isOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

const availableLanguages = [
  { code: 'fr', label: 'Français', nativeName: 'Français (France)', flag: '🇫🇷', region: 'FR' },
  { code: 'en', label: 'English', nativeName: 'English (United States)', flag: '🇺🇸', region: 'US' },
  { code: 'es', label: 'Español', nativeName: 'Español (España)', flag: '🇪🇸', region: 'ES' },
];

const currentLocale = computed(() => getCurrentLocale());
const currentLanguage = computed(() => {
  return availableLanguages.find((lang) => lang.code === currentLocale.value) || availableLanguages[0];
});

const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
};

const closeDropdown = () => {
  isOpen.value = false;
};

const changeLanguage = async (languageCode: string) => {
  try {
    setLocale(languageCode as 'fr' | 'en');
    await settingsStore.updateLanguage({ locale: languageCode as any });
    document.documentElement.lang = languageCode;
    updatePageTitle(languageCode);
    closeDropdown();
    showLanguageChangeNotification(languageCode);
  } catch (error) {
    console.error('Error changing language:', error);
    showErrorNotification();
  }
};

const updateDateFormat = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  settingsStore.updateLanguage({ dateFormat: target.value as any });
};

const updateTimeFormat = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  settingsStore.updateLanguage({ timeFormat: target.value as any });
};

const updateCurrency = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  settingsStore.updateLanguage({ currency: target.value as any });
};

const updatePageTitle = (languageCode: string) => {
  const titles: Record<string, string> = {
    fr: 'PL - Plateforme SaaS de Facturation',
    en: 'PL - SaaS Billing Platform',
    es: 'PL - Plataforma SaaS de Facturación',
  };
  document.title = titles[languageCode] || titles.fr;
};

const showLanguageChangeNotification = (languageCode: string) => {
  const language = availableLanguages.find((l) => l.code === languageCode);
  if (language) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg transition-all duration-300';
    notification.innerHTML = `
      <div class="flex items-center space-x-2">
        <span>${language.flag}</span>
        <span>Langue changée vers ${language.label}</span>
      </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 2000);
  }
};

const showErrorNotification = () => {
  const notification = document.createElement('div');
  notification.className = 'fixed top-4 right-4 z-50 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg';
  notification.textContent = 'Erreur lors du changement de langue';
  document.body.appendChild(notification);
  setTimeout(() => document.body.removeChild(notification), 3000);
};

const handleClickOutside = (event: Event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    closeDropdown();
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  updatePageTitle(currentLocale.value);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.5);
  border-radius: 2px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.7);
}
</style>
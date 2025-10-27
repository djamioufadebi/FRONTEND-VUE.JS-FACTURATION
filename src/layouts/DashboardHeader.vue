<template>
  <header :class="[
    'bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-all duration-300',
    settingsStore.preferences.theme.headerPosition === 'fixed' ? 'sticky top-0 z-40' : ''
  ]">
    <div class="flex items-center justify-between px-2 sm:px-6 py-2 sm:py-3 lg:px-8 lg:py-4">
      <div class="flex items-center space-x-2 sm:space-x-4">
        <!-- Mobile menu button -->
        <button
          @click="$emit('toggle-sidebar')"
          class="lg:hidden p-1 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Bars3Icon class="h-5 sm:h-6 w-5 sm:w-6 text-gray-600 dark:text-gray-400" />
        </button>

        <div>
          <h2 class="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">{{ currentPageTitle }}</h2>
          <p v-if="currentPageDescription" class="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{{ currentPageDescription }}</p>
        </div>
      </div>

      <div class="flex items-center space-x-2 sm:space-x-4">
        <!-- Theme Toggle -->
        <button
          @click="toggleTheme"
          class="p-1 sm:p-2 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <SunIcon v-if="settingsStore.isDarkMode" class="h-4 sm:h-5 w-4 sm:w-5" />
          <MoonIcon v-else class="h-4 sm:h-5 w-4 sm:w-5" />
        </button>

        <!-- Language Switcher -->
        <LanguageSwitcher :show-label="false" class="hidden sm:block" />

        <!-- Notifications -->
        <!-- <div class="relative">
          <button
            @click="showNotifications = !showNotifications"
            class="p-1 sm:p-2 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors relative"
          >
            <BellIcon class="h-4 sm:h-5 w-4 sm:w-5" />
            <span v-if="unreadNotifications > 0" class="absolute -top-1 -right-1 h-3 sm:h-4 w-3 sm:w-4 bg-red-500 text-white text-xs sm:text-sm rounded-full flex items-center justify-center">
              {{ unreadNotifications }}
            </span>
          </button>

          <div v-if="showNotifications" class="absolute right-0 mt-2 w-64 sm:w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
            <div class="px-2 sm:px-4 py-2 sm:py-3 border-b border-gray-200 dark:border-gray-700">
              <h3 class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">Notifications</h3>
            </div>
            <div class="max-h-48 sm:max-h-64 overflow-y-auto">
              <div v-if="notifications.length === 0" class="px-2 sm:px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                Aucune notification
              </div>
              <div v-else>
                <div v-for="notification in notifications" :key="notification.id"
                     class="px-2 sm:px-4 py-2 sm:py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-600 last:border-b-0">
                  <div class="flex items-start space-x-1 sm:space-x-3">
                    <div class="flex-shrink-0">
                      <div :class="[
                        'w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full mt-1 sm:mt-2',
                        notification.read ? 'bg-gray-300' : 'bg-blue-500'
                      ]"></div>
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">{{ notification.title }}</p>
                      <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{{ notification.message }}</p>
                      <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5 sm:mt-1">{{ formatNotificationTime(notification.created_at) }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="px-2 sm:px-4 py-2 sm:py-3 border-t border-gray-200 dark:border-gray-700">
              <button class="text-xs sm:text-sm text-primary-600 dark:text-primary-400 hover:text-primary-500">
                Voir toutes les notifications
              </button>
            </div>
          </div>
        </div> -->

        <!-- User Menu -->
        <div class="relative">
          <button
            @click="toggleUserMenu"
            class="flex items-center space-x-1 sm:space-x-2 p-1 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-haspopup="true"
            :aria-expanded="showUserMenu ? 'true' : 'false'"
          >
            <div class="h-6 sm:h-8 w-6 sm:w-8 rounded-full flex items-center justify-center"
                 :style="{ backgroundColor: settingsStore.preferences.theme.primaryColor }">
              <span class="text-white text-xs sm:text-sm font-medium">
                {{ authStore.user?.first_name?.charAt(0) }}
              </span>
            </div>
            <div class="hidden md:block text-left">
              <div class="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">{{ authStore.user?.first_name }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">{{ authStore.user?.role }}</div>
            </div>
            <ChevronDownIcon class="h-3 sm:h-4 w-3 sm:w-4 text-gray-400" />
          </button>

          <!-- User Dropdown -->
          <div
            v-show="showUserMenu" 
            ref="userMenuRef"
            class="absolute right-0 mt-1 sm:mt-2 w-40 sm:w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50 origin-top-right transition-all duration-300 ease-in-out"
            :class="{ 'scale-100 opacity-100': showUserMenu, 'scale-95 opacity-0 pointer-events-none': !showUserMenu }"
          >
            <router-link
              to="/company"
              class="flex items-center px-2 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              @click="closeUserMenu"
            >
              <BuildingOfficeIcon class="h-3 sm:h-4 w-3 sm:w-4 mr-1 sm:mr-3" />
              Mon entreprise
            </router-link>
            <router-link
              to="/settings"
              class="flex items-center px-2 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              @click="closeUserMenu"
            >
              <CogIcon class="h-3 sm:h-4 w-3 sm:w-4 mr-1 sm:mr-3" />
              Paramètres
            </router-link>
            <div class="border-t border-gray-200 dark:border-gray-700 my-0.5 sm:my-1"></div>
            <button
              @click="handleLogout"
              class="flex items-center w-full px-2 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ArrowRightOnRectangleIcon class="h-3 sm:h-4 w-3 sm:w-4 mr-1 sm:mr-3" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'

import { useAuthStore } from '../stores/auth'
import { useSettingsStore } from '../stores/settings'
import { Bars3Icon } from '@heroicons/vue/24/outline'
import { SunIcon } from '@heroicons/vue/24/outline'
import { MoonIcon } from '@heroicons/vue/24/outline'
// import { BellIcon } from '@heroicons/vue/24/outline'
import { ChevronDownIcon } from '@heroicons/vue/24/outline'
import { CogIcon } from '@heroicons/vue/24/outline'
import { ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline'
import { BuildingOfficeIcon } from '@heroicons/vue/24/outline'
import LanguageSwitcher from '../components/common/LanguageSwitcher.vue'

interface Props {
  currentPageTitle: string
  currentPageDescription?: string
  sidebarOpen: boolean
}

defineProps<Props>()
defineEmits(['toggle-sidebar'])

const router = useRouter()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const showUserMenu = ref(false)
// const showNotifications = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

// const notifications = ref([
//   {
//     id: 1,
//     title: 'Nouvelle facture',
//     message: 'Facture FAC-001 créée avec succès',
//     created_at: new Date(),
//     read: false
//   },
//   {
//     id: 2,
//     title: 'Paiement reçu',
//     message: 'Paiement de 1,500$ reçu pour FAC-002',
//     created_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
//     read: true
//   }
// ])

// const unreadNotifications = computed(() =>
//   notifications.value.filter(n => !n.read).length
// )

const toggleTheme = () => {
  const newMode = settingsStore.isDarkMode ? 'light' : 'dark'
  settingsStore.updateTheme({ mode: newMode })
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
  closeUserMenu()
}

// const formatNotificationTime = (date: Date) => {
//   const now = new Date()
//   const diff = now.getTime() - date.getTime()
//   const minutes = Math.floor(diff / 60000)
//   const hours = Math.floor(minutes / 60)
//   const days = Math.floor(hours / 24)

//   if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`
//   if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`
//   if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`
//   return 'À l\'instant'
// }

const toggleUserMenu = async () => {
  showUserMenu.value = !showUserMenu.value
  await nextTick() // Attendre que le DOM soit mis à jour
  if (showUserMenu.value) {
    setTimeout(() => {
      document.addEventListener('click', handleClickOutside)
    }, 0) // Délai minimal pour permettre l'ouverture
  } else {
    document.removeEventListener('click', handleClickOutside)
  }
}

const closeUserMenu = () => {
  showUserMenu.value = false
  document.removeEventListener('click', handleClickOutside)
}

const handleClickOutside = (event: MouseEvent) => {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target as Node)) {
    closeUserMenu()
  }
}

onMounted(() => {
  // Aucun écouteur initial nécessaire
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
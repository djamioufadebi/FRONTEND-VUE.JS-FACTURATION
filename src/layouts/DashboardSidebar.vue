<template>
  <div :class="[
    'fixed inset-y-0 z-40 flex flex-col transition-all duration-300',
    settingsStore.preferences.theme.sidebarPosition === 'left' ? 'left-0' : 'right-0',
    sidebarOpen ? 'w-64' : 'w-16',
    'bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700'
  ]">
    <!-- Sidebar Header -->
    <div class="flex items-center justify-between p-2 sm:p-4 border-b border-gray-200 dark:border-gray-700">
      <div v-if="sidebarOpen" class="flex items-center space-x-2 sm:space-x-3">
        <div class="w-6 sm:w-8 h-6 sm:h-8 rounded-lg flex items-center justify-center"
             :style="{ backgroundColor: settingsStore.preferences.theme.primaryColor }">
          <span class="text-white font-bold text-sm sm:text-lg">PL</span>
        </div>
        <div>
          <h1 class="text-sm sm:text-lg font-bold text-gray-900 dark:text-white">PL</h1>
          <p class="text-xs text-gray-600 dark:text-gray-400">Facturation Pro</p>
        </div>
      </div>
      <button
        @click="toggleSidebar()"
        class="p-1 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <Bars3Icon v-if="!sidebarOpen" class="h-4 sm:h-5 w-4 sm:w-5 text-gray-600 dark:text-gray-400" />
        <XMarkIcon v-else class="h-4 sm:h-5 w-4 sm:w-5 text-gray-600 dark:text-gray-400" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-2 sm:p-4 space-y-1 sm:space-y-2 overflow-y-auto custom-scrollbar">
      <template v-for="item in navigationItems" :key="item.name">
        <!-- Menu avec sous-menu (dropdown) -->
        <div v-if="item.isDropdown" class="relative">
          <button
            @click="toggleDropdown(item.name)"
            :class="[
              'w-full flex items-center px-2 sm:px-3 py-2 sm:py-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 group',
              isActiveParent(item)
                ? 'text-white shadow-md'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            ]"
            :style="isActiveParent(item) ? { backgroundColor: settingsStore.preferences.theme.primaryColor } : {}"
            @mouseover="sidebarOpen ? null : toggleSidebar(true)"
          >
            <component
              :is="item.icon"
              :class="[
                'h-4 sm:h-5 w-4 sm:w-5 transition-all duration-200',
                sidebarOpen ? 'mr-2 sm:mr-3' : 'mx-auto',
                isActiveParent(item) ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
              ]"
            />
            <span v-if="sidebarOpen" class="flex-1 text-left transition-all duration-200">{{ item.name }}</span>
            <ChevronDownIcon
              v-if="sidebarOpen"
              :class="[
                'h-3 sm:h-4 w-3 sm:w-4 transition-transform duration-200',
                openDropdowns.includes(item.name) ? 'rotate-180' : '',
                isActiveParent(item) ? 'text-white' : 'text-gray-500 dark:text-gray-400'
              ]"
            />
          </button>

          <!-- Sous-menu -->
          <div
            v-if="sidebarOpen && openDropdowns.includes(item.name)"
            class="mt-1 sm:mt-2 ml-2 sm:ml-4 space-y-0.5 sm:space-y-1 border-l-2 border-gray-200 dark:border-gray-600 pl-2 sm:pl-4"
          >
            <router-link
              v-for="child in item.children"
              :key="child.name"
              :to="child.path"
              :class="[
                'flex items-center px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 group',
                isActiveRoute(child.path)
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-l-2 border-primary-500'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200'
              ]"
            >
              <component
                :is="child.icon"
                :class="[
                  'h-3 sm:h-4 w-3 sm:w-4 mr-1 sm:mr-3 transition-all duration-200',
                  isActiveRoute(child.path) ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                ]"
              />
              <span class="transition-all duration-200">{{ child.name }}</span>
            </router-link>
          </div>

          <!-- Tooltip pour sidebar fermée -->
          <div v-if="!sidebarOpen" class="absolute left-16 bg-gray-900 text-white text-xs rounded py-1 px-1 sm:px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
            {{ item.name }}
          </div>
        </div>

        <!-- Menu simple -->
        <router-link
          v-else
          :to="item.path"
          :class="[
            'flex items-center px-2 sm:px-3 py-2 sm:py-3 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 group',
            isActiveRoute(item.path)
              ? 'text-white shadow-md'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          ]"
          :style="isActiveRoute(item.path) ? { backgroundColor: settingsStore.preferences.theme.primaryColor } : {}"
          @mouseover="sidebarOpen ? null : toggleSidebar(true)"
        >
          <component
            :is="item.icon"
            :class="[
              'h-4 sm:h-5 w-4 sm:w-5 transition-all duration-200',
              sidebarOpen ? 'mr-2 sm:mr-3' : 'mx-auto',
              isActiveRoute(item.path) ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
            ]"
          />
          <span v-if="sidebarOpen" class="transition-all duration-200">{{ item.name }}</span>

          <!-- Tooltip pour sidebar fermée -->
          <div v-if="!sidebarOpen" class="absolute left-16 bg-gray-900 text-white text-xs rounded py-1 px-1 sm:px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
            {{ item.name }}
          </div>
        </router-link>
      </template>
    </nav>

    <!-- Sidebar Footer -->
    <div class="p-2 sm:p-4 border-t border-gray-200 dark:border-gray-700">
      <div v-if="sidebarOpen" class="flex items-center space-x-2 sm:space-x-3">
        <div class="w-6 sm:w-8 h-6 sm:h-8 rounded-full flex items-center justify-center"
             :style="{ backgroundColor: settingsStore.preferences.theme.accentColor }">
          <span class="text-white text-xs sm:text-sm font-medium">
            {{ authStore.user?.first_name?.charAt(0) }}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
            {{ authStore.user?.first_name }}
          </p>
          <p class="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
            {{ authStore.user?.last_name }}
          </p>
          <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
            {{ authStore.user?.email }}
          </p>
        </div>
      </div>
      <div v-else class="flex justify-center">
        <div class="w-6 sm:w-8 h-6 sm:h-8 rounded-full flex items-center justify-center"
             :style="{ backgroundColor: settingsStore.preferences.theme.accentColor }">
          <span class="text-white text-xs sm:text-sm font-medium">
            {{ authStore.user?.first_name?.charAt(0) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import { useAuthStore } from '../stores/auth'
import { useSettingsStore } from '../stores/settings'
import { Bars3Icon } from '@heroicons/vue/24/outline'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import { ChevronDownIcon } from '@heroicons/vue/24/outline'

// Définir les props
const props = defineProps<{
  sidebarOpen: boolean
  navigationItems: NavigationItem[]
}>()

// Définir les événements émis
const emit = defineEmits<{
  (e: 'toggle-sidebar', value?: boolean): void
}>()

interface NavigationItem {
  name: string
  path: string
  icon: any
  roles?: string[]
  isDropdown?: boolean
  children?: NavigationItem[]
}

const route = useRoute()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const openDropdowns = ref<string[]>([])

const isActiveRoute = (path: string) => {
  return route.path === path || route.path.startsWith(path + '/')
}

const isActiveParent = (item: NavigationItem) => {
  if (!item.children) return false
  return item.children.some(child => isActiveRoute(child.path))
}

const toggleDropdown = (itemName: string) => {
  const index = openDropdowns.value.indexOf(itemName)
  if (index > -1) {
    openDropdowns.value.splice(index, 1)
  } else {
    openDropdowns.value.push(itemName)
    if (!props.sidebarOpen) emit('toggle-sidebar', true) // Forcer l'ouverture sur mobile pour le dropdown
  }
}

const toggleSidebar = (value?: boolean) => {
  emit('toggle-sidebar', value !== undefined ? value : !props.sidebarOpen)
}
</script>

<style scoped>
@media (max-width: 1024px) {
  .sidebar-mobile-open {
    width: 200px !important; /* Élargir temporairement la sidebar sur mobile */
  }

  .dropdown-mobile {
    min-height: 200px; /* Assurer une zone cliquable suffisante */
  }

  .sidebar-mobile-close {
    display: none;
  }

  button[role="menuitem"] {
    min-height: 48px; /* Accessibilité : zone cliquable minimale */
    padding: 8px;
  }
}
</style>
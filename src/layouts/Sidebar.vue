<template>
    <div
      :class="[
        'fixed inset-y-0 z-50 flex flex-col transition-all duration-300',
        settingsStore.preferences.theme.sidebarPosition === 'left' ? 'left-0' : 'right-0',
        sidebarOpen ? 'w-64' : 'w-16',
        'bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700'
      ]"
    >
      <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div v-if="sidebarOpen" class="flex items-center space-x-3">
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center"
            :style="{ backgroundColor: settingsStore.preferences.theme.primaryColor }"
          >
            <span class="text-white font-bold text-lg">PL</span>
          </div>
          <div>
            <h1 class="text-lg font-bold text-gray-900 dark:text-white">PL</h1>
            <p class="text-xs text-gray-600 dark:text-gray-400">Facturation Pro</p>
          </div>
        </div>
        <button
          @click="toggleSidebar"
          class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Bars3Icon v-if="!sidebarOpen" class="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <XMarkIcon v-else class="h-5 w-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      <nav class="flex-1 p-4 space-y-2 overflow-y-auto scrollbar-thin">
        <router-link
          v-for="item in filteredNavigationItems"
          :key="item.name"
          :to="item.path"
          :class="[
            'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 group',
            isActiveRoute(item.path)
              ? 'text-white shadow-md'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          ]"
          :style="isActiveRoute(item.path) ? { backgroundColor: settingsStore.preferences.theme.primaryColor } : {}"
        >
          <component
            :is="item.icon"
            :class="[
              'h-5 w-5 transition-all duration-200',
              sidebarOpen ? 'mr-3' : 'mx-auto',
              isActiveRoute(item.path) ? 'text-white' : 'text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
            ]"
          />
          <span v-if="sidebarOpen" class="transition-all duration-200">{{ item.name }}</span>
          <div
            v-if="!sidebarOpen"
            class="absolute left-16 bg-gray-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50"
          >
            {{ item.name }}
          </div>
        </router-link>
      </nav>

      <div class="p-4 border-t border-gray-200 dark:border-gray-700">
        <div v-if="sidebarOpen" class="flex items-center space-x-3">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center"
            :style="{ backgroundColor: settingsStore.preferences.theme.accentColor }"
          >
            <span class="text-white text-sm font-medium">{{ authStore.user?.first_name?.charAt(0) }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ authStore.user?.first_name }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ authStore.user?.email }}</p>
          </div>
        </div>
        <div v-else class="flex justify-center">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center"
            :style="{ backgroundColor: settingsStore.preferences.theme.accentColor }"
          >
            <span class="text-white text-sm font-medium">{{ authStore.user?.first_name?.charAt(0) }}</span>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed } from 'vue'
  import { useAuthStore } from '../stores/auth'
  import { useSettingsStore } from '../stores/settings'
  import { useNavigationStore } from '../stores/navigation'
  import { isActiveRoute } from '../utils/navigation'

  import { Bars3Icon } from '@heroicons/vue/24/outline'
  import { XMarkIcon } from '@heroicons/vue/24/outline'

  const authStore = useAuthStore()
  const settingsStore = useSettingsStore()
  const navigationStore = useNavigationStore()

  const sidebarOpen = ref(true)
  const toggleSidebar = () => {
    sidebarOpen.value = !sidebarOpen.value
  }

  const navigationItems = computed(() => navigationStore.navigationItems)

  const filteredNavigationItems = computed(() => {
    return navigationItems.value.filter(item => {
      if (item.name === 'Utilisateurs' && authStore.user?.role !== 'admin') {
        return false
      }
      return true
    })
  })
  </script>
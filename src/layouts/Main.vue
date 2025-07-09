<template>
    <div
      :class="[
        'flex flex-col transition-all duration-300',
        settingsStore.preferences.theme.sidebarPosition === 'left'
          ? sidebarOpen ? 'ml-64' : 'ml-16'
          : sidebarOpen ? 'mr-64' : 'mr-16'
      ]"
    >
      <main class="flex-1 p-4 overflow-y-auto scrollbar-thin">
        <div class="max-w-7xl mx-auto">
          <router-view />
        </div>
      </main>
    </div>
  </template>

  <script setup lang="ts">
  import { ref } from 'vue'
  import { useSettingsStore } from '../stores/settings'

  const settingsStore = useSettingsStore()
  const sidebarOpen = ref(true)
  </script>
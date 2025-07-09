<template>
    <div
      :class="[
        'min-h-screen transition-all duration-300',
        settingsStore.isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50',
        `layout-${settingsStore.preferences.theme.layout}`,
        `sidebar-${settingsStore.preferences.theme.sidebarPosition}`,
        `header-${settingsStore.preferences.theme.headerPosition}`
      ]"
    >
      <Sidebar v-model:sidebar-open="sidebarOpen" />
      <Header
        :sidebar-open="sidebarOpen"
        @toggle-sidebar="toggleSidebar"
        @toggle-theme="toggleTheme"
        @handle-logout="handleLogout"
      />
      <Main :sidebar-open="sidebarOpen" />
      <div
        v-if="showUserMenu || showNotifications"
        @click="closeDropdowns"
        class="fixed inset-0 z-40 bg-black bg-opacity-25 lg:hidden"
      ></div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue'
  import {  useRouter } from 'vue-router'
  import { useAuthStore } from '../stores/auth'
  import { useSettingsStore } from '../stores/settings'
  import Sidebar from './Sidebar.vue'
  import Header from './Header.vue'
  import Main from './Main.vue'

 /*  const route = useRoute() */
  const router = useRouter()
  const authStore = useAuthStore()
  const settingsStore = useSettingsStore()

  const sidebarOpen = ref(true)
  const showUserMenu = ref(false)
  const showNotifications = ref(false)

  const toggleSidebar = () => {
    sidebarOpen.value = !sidebarOpen.value
  }

  const toggleTheme = () => {
    const newMode = settingsStore.isDarkMode ? 'light' : 'dark'
    settingsStore.updateTheme({ mode: newMode })
  }

  const closeDropdowns = () => {
    showUserMenu.value = false
    showNotifications.value = false
  }

  const handleLogout = () => {
    authStore.logout()
    router.push('/login')
  }

  const handleClickOutside = (event: Event) => {
    const target = event.target as HTMLElement
    if (!target.closest('.relative')) {
      closeDropdowns()
    }
  }

  const handleResize = () => {
    if (window.innerWidth < 1024) {
      sidebarOpen.value = false
    } else {
      sidebarOpen.value = true
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
    settingsStore.loadPreferences()
    handleResize()
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
    window.removeEventListener('resize', handleResize)
  })
  </script>

  <style scoped>
  /* Styles globaux hérités */
  ::-webkit-scrollbar {
    width: 6px;
  }

  ::-webkit-scrollbar-track {
    background: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background: rgba(156, 163, 175, 0.5);
    border-radius: 3px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: rgba(156, 163, 175, 0.7);
  }

  .dark ::-webkit-scrollbar-thumb {
    background: rgba(75, 85, 99, 0.5);
  }

  .dark ::-webkit-scrollbar-thumb:hover {
    background: rgba(75, 85, 99, 0.7);
  }

  .layout-compact {
    font-size: 0.9rem;
  }

  .layout-comfortable {
    font-size: 1.1rem;
  }

  .layout-comfortable .card-body {
    padding: 2rem;
  }

  @media (max-width: 1024px) {
    .sidebar-left,
    .sidebar-right {
      position: fixed;
      z-index: 50;
    }
    main {
      -webkit-overflow-scrolling: touch;
      overflow-y: auto !important;
      height: calc(100vh - 4rem);
      scrollbar-width: thin;
      scrollbar-color: rgba(156, 163, 175, 0.5) transparent;
    }
    main::-webkit-scrollbar {
      width: 6px;
    }
    main::-webkit-scrollbar-track {
      background: transparent;
    }
    main::-webkit-scrollbar-thumb {
      background: rgba(156, 163, 175, 0.5);
      border-radius: 3px;
    }
    main::-webkit-scrollbar-thumb:hover {
      background: rgba(156, 163, 175, 0.7);
    }
    .dark main::-webkit-scrollbar-thumb {
      background: rgba(75, 85, 99, 0.5);
    }
    .dark main::-webkit-scrollbar-thumb:hover {
      background: rgba(75, 85, 99, 0.7);
    }
  }
  </style>
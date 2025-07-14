<template>
    <div :class="[
      'min-h-screen transition-all duration-300',
      settingsStore.isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50',
      `layout-${settingsStore.preferences.theme.layout}`,
      `sidebar-${settingsStore.preferences.theme.sidebarPosition}`,
      `header-${settingsStore.preferences.theme.headerPosition}`
    ]">
      <!-- Sidebar -->
      <DashboardSidebar
        :sidebar-open="sidebarOpen"
        :navigation-items="navigationItems"
        @toggle-sidebar="toggleSidebar"
      />

      <!-- Main Content -->
      <div :class="[
        'flex flex-col transition-all duration-300',
        settingsStore.preferences.theme.sidebarPosition === 'left'
          ? (sidebarOpen ? 'ml-64' : 'ml-16')
          : (sidebarOpen ? 'mr-64' : 'mr-16')
      ]">
        <!-- Header -->
        <DashboardHeader
          :current-page-title="currentPageTitle"
          :current-page-description="currentPageDescription"
          :sidebar-open="sidebarOpen"
          @toggle-sidebar="toggleSidebar"
        />

        <!-- Main Content -->
        <MainLayout />

        <!-- Footer -->
        <!-- <DashboardFooter /> -->
      </div>

      <!-- Mobile Overlay -->
        <!-- <div
            v-if="sidebarOpen && window.innerWidth < 1024"
            @click="sidebarOpen = false"
            class="fixed inset-0 z-40 bg-black bg-opacity-25 lg:hidden"
        ></div> -->
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import { useRoute } from 'vue-router'
  /* import { useAuthStore } from '../stores/auth' */
  import { useSettingsStore } from '../stores/settings'
  import DashboardSidebar from './DashboardSidebar.vue'
  import DashboardHeader from './DashboardHeader.vue'
  /* import DashboardFooter from './DashboardFooter.vue' */
  import MainLayout from './MainLayout.vue'
  import {
    HomeIcon,
    UsersIcon,
    DocumentTextIcon,
    CurrencyDollarIcon,
    ChartBarIcon,
    CogIcon,
    /* ClockIcon, */
    UserGroupIcon,
    CalendarIcon,
    BuildingOfficeIcon
  } from '@heroicons/vue/24/outline'

  const route = useRoute()
  /* const authStore = useAuthStore() */
  const settingsStore = useSettingsStore()

  const sidebarOpen = ref(true)

  const navigationItems = [
    { name: 'Tableau de bord', path: '/dashboard', icon: HomeIcon },

    /* { name: 'Feuilles de temps', path: '/timesheets', icon: ClockIcon }, */
    { name: 'Clients', path: '/clients', icon: UsersIcon },
    { name: 'Factures', path: '/invoices', icon: DocumentTextIcon },
    { name: 'Dépenses', path: '/expenses', icon: CurrencyDollarIcon },
    { name: 'Calendrier', path: '/calendar', icon: CalendarIcon },
    {
      name: 'Rapports',
      path: '/reports',
      icon: ChartBarIcon,
      isDropdown: true,
      children: [
        { name: ' Financiers', path: '/reports/financial', icon: ChartBarIcon },
         { name: ' Factures', path: '/reports/invoices', icon: DocumentTextIcon }
        /* { name: ' Dépenses', path: '/reports/expenses', icon: CurrencyDollarIcon },
        { name: ' Clients', path: '/reports/clients', icon: UsersIcon },
        { name: ' Temps', path: '/reports/timesheets', icon: ClockIcon } */
      ]
    },
    { name: 'Utilisateurs', path: '/users', icon: UserGroupIcon },
    { name: 'Mon entreprise', path: '/company', icon: BuildingOfficeIcon },
    { name: 'Paramètres', path: '/settings', icon: CogIcon },
  ]

  const pageConfig = {
    '/dashboard': {
      title: 'Tableau de bord',
      description: 'Vue d\'ensemble de votre activité'
    },
    '/calendar': {
      title: 'Calendrier',
      description: 'Planifiez et gérez vos événements'
    },
    '/timesheets': {
      title: 'Feuilles de temps',
      description: 'Gestion de vos heures de travail'
    },
    '/clients': {
      title: 'Clients',
      description: 'Gestion de vos clients'
    },
    '/invoices': {
      title: 'Factures',
      description: 'Gestion de vos factures'
    },
    '/expenses': {
      title: 'Dépenses',
      description: 'Gestion de vos dépenses'
    },
    '/reports': {
      title: 'Rapports',
      description: 'Rapports financiers et analyses'
    },
    '/reports/financial': {
      title: 'Rapports Financiers',
      description: 'Analyse financière complète'
    },
    '/reports/invoices': {
      title: 'Rapport Factures',
      description: 'Analyse des factures'
    },
    '/reports/expenses': {
      title: 'Rapports Dépenses',
      description: 'Analyse des dépenses'
    },
    '/reports/clients': {
      title: 'Rapport Clients',
      description: 'Analyse des clients'
    },
    '/reports/timesheets': {
      title: 'Rapport Temps',
      description: 'Analyse du temps travaillé'
    },
    '/users': {
      title: 'Utilisateurs',
      description: 'Gestion des utilisateurs et permissions'
    },
    '/company': {
      title: 'Mon entreprise',
      description: 'Gestion de votre entreprise et collaborateurs'
    },
    '/settings': {
      title: 'Paramètres',
      description: 'Configuration de votre compte'
    }
  }

  /* const getUserRolesDisplay = computed(() => {
    if (!authStore.user?.roles || authStore.user.roles.length === 0) {
    return 'Aucun rôle'
    }
    return authStore.user.roles.join(', ')
  }) */

    const handleResize = () => {
    if (window.innerWidth < 1024) {
    sidebarOpen.value = false
    } else {
    sidebarOpen.value = true
    }
    }

  const currentPageTitle = computed(() => {
    const config = pageConfig[route.path as keyof typeof pageConfig]
    return config?.title || 'PL'
  })

  const currentPageDescription = computed(() => {
    const config = pageConfig[route.path as keyof typeof pageConfig]
    return config?.description || ''
  })

  const toggleSidebar = () => {
    sidebarOpen.value = !sidebarOpen.value
  }

  onMounted(() => {
    settingsStore.loadPreferences()

    // Handle responsive sidebar
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        sidebarOpen.value = false
      } else {
        sidebarOpen.value = true
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })
  </script>

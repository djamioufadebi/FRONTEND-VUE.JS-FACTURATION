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
      :navigation-items="filteredNavigationItems"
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
    </div>
    <!-- Mobile Overlay -->
    <div
      v-if="sidebarOpen && isMobile"
      @click="sidebarOpen = false"
      class="fixed inset-0 z-40 bg-black bg-opacity-25 lg:hidden"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useSettingsStore } from '../stores/settings'
import DashboardSidebar from './DashboardSidebar.vue'
import DashboardHeader from './DashboardHeader.vue'
import MainLayout from './MainLayout.vue'
import { onBeforeMount } from 'vue'
import {
  HomeIcon,
  UsersIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  ClockIcon,
  UserGroupIcon,
  BuildingOfficeIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const authStore = useAuthStore()
const settingsStore = useSettingsStore()

const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false
  return authStore.getUserRoles.includes('admin')
})

const isMobile = ref(false)
const sidebarOpen = ref(true)

const navigationItems = [
  { name: 'Tableau de bord', path: '/dashboard', icon: HomeIcon },
  { name: 'Clients', path: '/clients', icon: UsersIcon },
  { name: 'Factures', path: '/invoices', icon: DocumentTextIcon },
  { name: 'Dépenses', path: '/expenses', icon: CurrencyDollarIcon },
  { name: 'Feuilles de temps', path: '/timesheets', icon: ClockIcon },
  {
    name: 'Rapports',
    path: '/reports',
    icon: ChartBarIcon,
    isDropdown: true,
    children: [
      { name: 'Financiers', path: '/reports/financial', icon: ChartBarIcon },
      { name: 'Factures', path: '/reports/invoices', icon: DocumentTextIcon }
    ]
  },
  { name: 'Utilisateurs', path: '/users', icon: UserGroupIcon, roles: ['admin'] },
  { name: 'Mon entreprise', path: '/company', icon: BuildingOfficeIcon },
  { name: 'Paramètres', path: '/settings', icon: CogIcon }
]

const filteredNavigationItems = computed(() => {
  return navigationItems.filter(item => {
    // Si l'item a une propriété roles, vérifier que l'utilisateur a au moins un rôle autorisé
    if (item.roles && !isAdmin.value) {
      return false
    }
    // Si c'est un dropdown, filtrer aussi les enfants
    /* if (item.isDropdown && item.children) {
      item.children = item.children.filter(child => !child.roles || isAdmin.value)
      return item.children.length > 0
    } */
    return true
  })
})

const pageConfig = {
  '/dashboard': { title: 'Tableau de bord', description: 'Vue d\'ensemble de votre activité' },
  '/timesheets': { title: 'Feuilles de temps', description: 'Gestion de vos heures de travail' },
  '/clients': { title: 'Clients', description: 'Gestion de vos clients' },
  '/invoices': { title: 'Factures', description: 'Gestion de vos factures' },
  '/expenses': { title: 'Dépenses', description: 'Gestion de vos dépenses' },
  '/reports': { title: 'Rapports', description: 'Rapports financiers et analyses' },
  '/reports/financial': { title: 'Rapports Financiers', description: 'Analyse financière complète' },
  '/reports/invoices': { title: 'Rapport Factures', description: 'Analyse des factures' },
  '/users': { title: 'Utilisateurs', description: 'Gestion des utilisateurs et permissions' },
  '/company': { title: 'Mon entreprise', description: 'Gestion de votre entreprise et collaborateurs' },
  '/settings': { title: 'Paramètres', description: 'Configuration de votre compte' }
}

const handleResize = () => {
  if (window.innerWidth < 1024) {
    sidebarOpen.value = false
    isMobile.value = true
  } else {
    sidebarOpen.value = true
    isMobile.value = false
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

onBeforeMount(() => {
  handleResize()
})

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

onMounted(() => {
  settingsStore.loadPreferences()
  handleResize()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>
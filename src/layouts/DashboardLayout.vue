<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Sidebar -->
    <div class="w-64 bg-white shadow-lg">
      <div class="p-6 border-b border-gray-200">
        <h1 class="text-2xl font-bold text-primary-600">PL</h1>
        <p class="text-sm text-gray-600">Plateforme de facturation</p>
      </div>
      
      <nav class="mt-6">
        <div class="px-4 space-y-2">
          <router-link
            v-for="item in navigationItems"
            :key="item.name"
            :to="item.path"
            class="flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
            :class="isActiveRoute(item.path) 
              ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500' 
              : 'text-gray-700 hover:bg-gray-100'"
          >
            <component :is="item.icon" class="h-5 w-5 mr-3" />
            {{ item.name }}
          </router-link>
        </div>
      </nav>
    </div>
    
    <!-- Main Content -->
    <div class="flex-1 flex flex-col">
      <!-- Header -->
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="flex items-center justify-between px-6 py-4">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">{{ currentPageTitle }}</h2>
            <p class="text-sm text-gray-600">{{ currentPageDescription }}</p>
          </div>
          
          <div class="flex items-center space-x-4">
            <!-- Notifications -->
            <button class="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
              <BellIcon class="h-5 w-5" />
            </button>
            
            <!-- User Menu -->
            <div class="relative">
              <button 
                @click="showUserMenu = !showUserMenu"
                class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div class="h-8 w-8 bg-primary-500 rounded-full flex items-center justify-center">
                  <span class="text-white text-sm font-medium">
                    {{ authStore.user?.name?.charAt(0) }}
                  </span>
                </div>
                <span class="text-sm font-medium text-gray-700">{{ authStore.user?.name }}</span>
                <ChevronDownIcon class="h-4 w-4 text-gray-400" />
              </button>
              
              <div 
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
              >
                <router-link 
                  to="/settings"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Paramètres
                </router-link>
                <button 
                  @click="handleLogout"
                  class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <!-- Page Content -->
      <main class="flex-1 p-6">
        <router-view />
      </main>
    </div>
  </div>
  
  <!-- Mobile Menu Overlay -->
  <div 
    v-if="showUserMenu"
    @click="showUserMenu = false"
    class="fixed inset-0 z-40 bg-black bg-opacity-25 lg:hidden"
  ></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import {
  HomeIcon,
  UsersIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CogIcon,
  BellIcon,
  ChevronDownIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showUserMenu = ref(false)

const navigationItems = [
  { name: 'Tableau de bord', path: '/dashboard', icon: HomeIcon },
  { name: 'Clients', path: '/clients', icon: UsersIcon },
  { name: 'Factures', path: '/invoices', icon: DocumentTextIcon },
  { name: 'Dépenses', path: '/expenses', icon: CurrencyDollarIcon },
  { name: 'Rapports', path: '/reports', icon: ChartBarIcon },
  { name: 'Paramètres', path: '/settings', icon: CogIcon },
]

const pageConfig = {
  '/dashboard': {
    title: 'Tableau de bord',
    description: 'Vue d\'ensemble de votre activité'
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
  '/settings': {
    title: 'Paramètres',
    description: 'Configuration de votre compte'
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

const isActiveRoute = (path: string) => {
  return route.path === path || route.path.startsWith(path + '/')
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const handleClickOutside = (event: Event) => {
  const target = event.target as HTMLElement
  if (!target.closest('.relative')) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
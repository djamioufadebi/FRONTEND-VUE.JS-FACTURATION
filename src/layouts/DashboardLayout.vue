<template>
    <div :class="[
      'min-h-screen transition-all duration-300',
      settingsStore.isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50',
      `layout-${settingsStore.preferences.theme.layout}`,
      `sidebar-${settingsStore.preferences.theme.sidebarPosition}`,
      `header-${settingsStore.preferences.theme.headerPosition}`
    ]">
      <!-- Sidebar -->
      <div :class="[
        'fixed inset-y-0 z-50 flex flex-col transition-all duration-300',
        settingsStore.preferences.theme.sidebarPosition === 'left' ? 'left-0' : 'right-0',
        sidebarOpen ? 'w-64' : 'w-16',
        'bg-white dark:bg-gray-800 shadow-lg border-r border-gray-200 dark:border-gray-700'
      ]">
        <!-- Sidebar Header -->
        <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div v-if="sidebarOpen" class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                 :style="{ backgroundColor: settingsStore.preferences.theme.primaryColor }">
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

        <!-- Navigation -->
        <nav class="flex-1 p-4 space-y-2 overflow-y-auto">
          <router-link
            v-for="item in navigationItems"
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

            <!-- Tooltip for collapsed sidebar -->
            <div v-if="!sidebarOpen" class="absolute left-16 bg-gray-900 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
              {{ item.name }}
            </div>
          </router-link>
        </nav>

        <!-- Sidebar Footer -->
        <div class="p-4 border-t border-gray-200 dark:border-gray-700">
          <div v-if="sidebarOpen" class="flex items-center space-x-3">
            <div class="w-8 h-8 rounded-full flex items-center justify-center"
                 :style="{ backgroundColor: settingsStore.preferences.theme.accentColor }">
              <span class="text-white text-sm font-medium">
                {{ authStore.user?.first_name?.charAt(0) }}
              </span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
                {{ authStore.user?.first_name }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
                {{ authStore.user?.email }}
              </p>
            </div>
          </div>
          <div v-else class="flex justify-center">
            <div class="w-8 h-8 rounded-full flex items-center justify-center"
                 :style="{ backgroundColor: settingsStore.preferences.theme.accentColor }">
              <span class="text-white text-sm font-medium">
                {{ authStore.user?.first_name?.charAt(0) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div :class="[
        'flex flex-col transition-all duration-300',
        settingsStore.preferences.theme.sidebarPosition === 'left'
          ? (sidebarOpen ? 'ml-64' : 'ml-16')
          : (sidebarOpen ? 'mr-64' : 'mr-16')
      ]">
        <!-- Header -->
        <header :class="[
          'bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-all duration-300',
          settingsStore.preferences.theme.headerPosition === 'fixed' ? 'sticky top-0 z-40' : ''
        ]">
          <div class="flex items-center justify-between px-6 py-4">
            <div class="flex items-center space-x-4">
              <!-- Mobile menu button -->
              <button
                @click="toggleSidebar"
                class="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Bars3Icon class="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </button>

              <div>
                <h2 class="text-xl font-semibold text-gray-900 dark:text-white">{{ currentPageTitle }}</h2>
                <p v-if="currentPageDescription" class="text-sm text-gray-600 dark:text-gray-400">{{ currentPageDescription }}</p>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <!-- Theme Toggle -->
              <button
                @click="toggleTheme"
                class="p-2 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <SunIcon v-if="settingsStore.isDarkMode" class="h-5 w-5" />
                <MoonIcon v-else class="h-5 w-5" />
              </button>

              <!-- Notifications -->
              <div class="relative">
                <button
                  @click="showNotifications = !showNotifications"
                  class="p-2 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors relative"
                >
                  <BellIcon class="h-5 w-5" />
                  <span v-if="unreadNotifications > 0" class="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {{ unreadNotifications }}
                  </span>
                </button>

                <!-- Notifications Dropdown -->
                <div v-if="showNotifications" class="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                  <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <h3 class="text-sm font-medium text-gray-900 dark:text-white">Notifications</h3>
                  </div>
                  <div class="max-h-64 overflow-y-auto">
                    <div v-if="notifications.length === 0" class="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      Aucune notification
                    </div>
                    <div v-else>
                      <div v-for="notification in notifications" :key="notification.id"
                           class="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-600 last:border-b-0">
                        <div class="flex items-start space-x-3">
                          <div class="flex-shrink-0">
                            <div :class="[
                              'w-2 h-2 rounded-full mt-2',
                              notification.read ? 'bg-gray-300' : 'bg-blue-500'
                            ]"></div>
                          </div>
                          <div class="flex-1 min-w-0">
                            <p class="text-sm font-medium text-gray-900 dark:text-white">{{ notification.title }}</p>
                            <p class="text-sm text-gray-500 dark:text-gray-400">{{ notification.message }}</p>
                            <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">{{ formatNotificationTime(notification.created_at) }}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                    <button class="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-500">
                      Voir toutes les notifications
                    </button>
                  </div>
                </div>
              </div>

              <!-- User Menu -->
              <div class="relative">
                <button
                  @click="showUserMenu = !showUserMenu"
                  class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div class="h-8 w-8 rounded-full flex items-center justify-center"
                       :style="{ backgroundColor: settingsStore.preferences.theme.primaryColor }">
                    <span class="text-white text-sm font-medium">
                      {{ authStore.user?.first_name?.charAt(0) }}
                    </span>
                  </div>
                  <div class="hidden md:block text-left">
                    <div class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ authStore.user?.first_name }}</div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">{{ authStore.user?.roles }}</div>
                  </div>
                  <ChevronDownIcon class="h-4 w-4 text-gray-400" />
                </button>

                <!-- User Dropdown -->
                <div v-if="showUserMenu" class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
                  <router-link
                    to="/company"
                    class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    @click="showUserMenu = false"
                  >
                    <BuildingOfficeIcon class="h-4 w-4 mr-3" />
                    Mon entreprise
                  </router-link>
                  <router-link
                    to="/settings"
                    class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    @click="showUserMenu = false"
                  >
                    <CogIcon class="h-4 w-4 mr-3" />
                    Paramètres
                  </router-link>
                  <router-link
                    to="/profile"
                    class="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    @click="showUserMenu = false"
                  >
                    <UserIcon class="h-4 w-4 mr-3" />
                    Profil
                  </router-link>
                  <div class="border-t border-gray-200 dark:border-gray-700 my-1"></div>
                  <button
                    @click="handleLogout"
                    class="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <ArrowRightOnRectangleIcon class="h-4 w-4 mr-3" />
                    Déconnexion
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="flex-1 p-6 overflow-y-auto">
          <div class="max-w-7xl mx-auto">
            <router-view />
          </div>
        </main>
      </div>

      <!-- Mobile Overlay -->
      <div
        v-if="showUserMenu || showNotifications"
        @click="closeDropdowns"
        class="fixed inset-0 z-40 bg-black bg-opacity-25 lg:hidden"
      ></div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useAuthStore } from '../stores/auth'
  import { useSettingsStore } from '../stores/settings'
  import {
    HomeIcon,
    UsersIcon,
    DocumentTextIcon,
    CurrencyDollarIcon,
    ChartBarIcon,
    CogIcon,
    BellIcon,
    ChevronDownIcon,
    ClockIcon,
    UserGroupIcon,
    CalendarIcon,
    Bars3Icon,
    XMarkIcon,
    SunIcon,
    MoonIcon,
    UserIcon,
    ArrowRightOnRectangleIcon,
    BuildingOfficeIcon
  } from '@heroicons/vue/24/outline'

  const route = useRoute()
  const router = useRouter()
  const authStore = useAuthStore()
  const settingsStore = useSettingsStore()

  const sidebarOpen = ref(true)
  const showUserMenu = ref(false)
  const showNotifications = ref(false)

  // Mock notifications
  const notifications = ref([
    {
      id: 1,
      title: 'Nouvelle facture',
      message: 'Facture FAC-001 créée avec succès',
      created_at: new Date(),
      read: false
    },
    {
      id: 2,
      title: 'Paiement reçu',
      message: 'Paiement de 1,500$ reçu pour FAC-002',
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
      read: true
    }
  ])

  const unreadNotifications = computed(() =>
    notifications.value.filter(n => !n.read).length
  )

  const navigationItems = [
    { name: 'Tableau de bord', path: '/dashboard', icon: HomeIcon },

    { name: 'Clients', path: '/clients', icon: UsersIcon },
    { name: 'Factures', path: '/invoices', icon: DocumentTextIcon },
    { name: 'Dépenses', path: '/expenses', icon: CurrencyDollarIcon },
    { name: 'Calendrier', path: '/calendar', icon: CalendarIcon },
    { name: 'Feuilles de temps', path: '/timesheets', icon: ClockIcon },
    { name: 'Rapports', path: '/reports', icon: ChartBarIcon },

    { name: 'Utilisateurs', path: '/users', icon: UserGroupIcon },
    { name: 'Mon entreprise', path: '/company', icon: BuildingOfficeIcon },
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
    '/calendar': {
      title: 'Calendrier',
      description: 'Planifiez et gérez vos événements'
    },
    '/timesheets': {
      title: 'Feuilles de temps',
      description: 'Gestion de vos heures de travail'
    },
    '/reports': {
      title: 'Rapports',
      description: 'Rapports financiers et analyses'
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

  const formatNotificationTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`
    if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`
    if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`
    return 'À l\'instant'
  }

  const handleClickOutside = (event: Event) => {
    const target = event.target as HTMLElement
    if (!target.closest('.relative')) {
      closeDropdowns()
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClickOutside)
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
    document.removeEventListener('click', handleClickOutside)
    window.removeEventListener('resize', handleResize)
  })
  </script>

  <style scoped>
  /* Custom scrollbar */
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

  /* Dark mode scrollbar */
  .dark ::-webkit-scrollbar-thumb {
    background: rgba(75, 85, 99, 0.5);
  }

  .dark ::-webkit-scrollbar-thumb:hover {
    background: rgba(75, 85, 99, 0.7);
  }

  /* Layout transitions */
  .layout-compact {
    font-size: 0.9rem;
  }

  .layout-comfortable {
    font-size: 1.1rem;
  }

  .layout-comfortable .card-body {
    padding: 2rem;
  }

  /* Responsive adjustments */
  @media (max-width: 1024px) {
    .sidebar-left,
    .sidebar-right {
      position: fixed;
      z-index: 50;
    }
  }


  </style>
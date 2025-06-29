<template>
    <header
      class="bg-white shadow-md border-b border-gray-200 fixed top-0 left-0 w-full z-50 transition-all duration-300"
      :class="{ 'pl-60': isOpen && !isCollapsed, 'pl-16': isOpen && isCollapsed }"
    >
      <div class="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div class="flex items-center space-x-4">
          <button
            v-if="isMobile"
            @click="toggleSidebar"
            class="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Ouvrir/fermer la sidebar"
          >
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
          <div>
            <h2 class="text-xl font-semibold text-gray-900">{{ currentPageTitle }}</h2>
            <p class="text-sm text-gray-600">{{ currentPageDescription }}</p>
          </div>
        </div>
        <div class="flex items-center space-x-4">
          <button
            class="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Notifications"
          >
            <BellIcon class="h-5 w-5" />
          </button>
          <div class="relative">
            <button
              @click="toggleUserMenu"
              class="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Ouvrir le menu utilisateur"
              :aria-expanded="showUserMenu ? 'true' : 'false'"
            >
              <div class="h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center">
                <span class="text-white text-sm font-medium">{{ userInitial }}</span>
              </div>
              <span class="text-sm font-medium text-gray-700 hidden md:inline">{{ userName }}</span>
              <ChevronDownIcon class="h-4 w-4 text-gray-400" />
            </button>
            <div
              v-if="showUserMenu"
              class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
              @click.stop
            >
              <router-link
                to="/settings"
                class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                @click="showUserMenu = false"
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
  </template>

  <script setup lang="ts">
  import { ref, computed, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../stores/auth';
  import { ChevronDownIcon} from '@heroicons/vue/24/outline';
  import { BellIcon} from '@heroicons/vue/24/outline';
  import { useSidebarStore } from '../stores/sidebar';

  const router = useRouter();
  const authStore = useAuthStore();
  const sidebarStore = useSidebarStore();
  const showUserMenu = ref(false);

  const userName = computed(() => authStore.user?.first_name || 'Utilisateur');
  const userInitial = computed(() => authStore.user?.first_name?.charAt(0) || 'U');
  const isOpen = computed(() => sidebarStore.isOpen);
  const isCollapsed = computed(() => sidebarStore.isCollapsed);
  const isMobile = computed(() => window.innerWidth < 1024);

  const toggleSidebar = () => {
    sidebarStore.toggle();
  };

  const toggleUserMenu = () => {
    showUserMenu.value = !showUserMenu.value;
  };

  const handleLogout = () => {
    authStore.logout(router);
    showUserMenu.value = false;
  };

  watch(showUserMenu, (newValue) => {
    if (newValue) {
      document.addEventListener('click', handleClickOutside);
    } else {
      document.removeEventListener('click', handleClickOutside);
    }
  });

  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (!target.closest('.relative')) {
      showUserMenu.value = false;
    }
  };

  defineProps<{
    currentPageTitle?: string;
    currentPageDescription?: string;
  }>();
  defineExpose({ showUserMenu });
  </script>
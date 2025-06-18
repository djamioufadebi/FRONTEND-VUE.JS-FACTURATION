<template>
  <div
    class="bg-white shadow-lg fixed top-0 bottom-0 transition-all duration-300 z-40"
    :class="{
      'w-64': isOpen,
      'w-16': !isOpen,
      '-translate-x-full': !isOpen && !isMobile,
      'translate-x-0': isOpen || isMobile
    }">
    <div class="p-6 border-b border-gray-200">
      <h1 class="text-2xl font-bold text-primary-600">PL</h1>
      <p class="text-sm text-gray-600 truncate">{{ isOpen ? 'Plateforme de facturation' : '' }}</p>
    </div>
    <nav class="mt-6">
      <div class="px-2 space-y-2">
        <router-link
          v-for="item in navigationItems"
          :key="item.name"
          :to="item.path"
          class="flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200"
          :class="[
            isActiveRoute(item.path)
              ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500'
              : 'text-gray-700 hover:bg-gray-100',
            isOpen ? 'justify-start' : 'justify-center'
          ]">
          <component :is="item.icon" class="h-5 w-5 mr-3" :class="{ 'mr-0': !isOpen }"/>
          <span class="truncate" :class="{ 'hidden': !isOpen }">{{ item.name }}</span>
        </router-link>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useNavigationStore } from '../stores/navigation'
import { useSidebarStore } from '../stores/sidebar'

const route = useRoute()
const navigationStore = useNavigationStore()
const sidebarStore = useSidebarStore()

const navigationItems = computed(() => navigationStore.navigationItems)
const isOpen = computed(() => sidebarStore.isOpen)
const isMobile = computed(() => window.innerWidth < 1024) // Breakpoint lg

const isActiveRoute = (path: string) => {
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<style scoped>
/* Pas de styles supplémentaires nécessaires, Tailwind gère tout */
</style>
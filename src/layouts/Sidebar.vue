<template>
  <div
    class="bg-white shadow-lg fixed top-0 bottom-0 transition-all duration-300 z-40"
    :class="[
      isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-16 lg:translate-x-0',
      isCollapsed ? 'w-16 hover:w-64' : 'w-64'
    ]"
    @mouseover="handleMouseOver"
    @mouseleave="handleMouseLeave"
  >
    <div class="p-6 border-b border-gray-200 flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-primary-600">PL</h1>
        <p class="text-sm text-gray-600 truncate">{{ isOpen && !isCollapsed ? 'Plateforme de facturation' : '' }}</p>
      </div>
      <button
        v-if="!isMobile"
        @click="toggleCollapse"
        class="p-2 text-gray-400 hover:text-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label="Réduire/élargir la sidebar"
      >
        <svg
          class="h-5 w-5"
          :class="{ 'rotate-180': isCollapsed }"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>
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
            isCollapsed ? 'justify-center' : 'justify-start'
          ]"
        >
          <component :is="item.icon" class="h-5 w-5 mr-3" :class="{ 'mr-0': isCollapsed }" />
          <span class="truncate" :class="{ 'hidden': isCollapsed }">{{ item.name }}</span>
        </router-link>
      </div>
    </nav>
  </div>
  <div
    v-if="isMobile && isOpen"
    @click="toggleSidebar"
    class="fixed inset-0 bg-black bg-opacity-50 z-30"
    aria-hidden="true"
  ></div>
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
const isOpen = computed({
  get: () => sidebarStore.isOpen,
  set: (value) => sidebarStore.setOpen(value),
})
const isCollapsed = computed({
  get: () => sidebarStore.isCollapsed,
  set: (value) => sidebarStore.setCollapsed(value),
})
const isMobile = computed(() => window.innerWidth < 1024)

const isActiveRoute = (path: string) => {
  return route.path === path || route.path.startsWith(path + '/')
}

const toggleSidebar = () => {
  sidebarStore.toggle()
}

const toggleCollapse = () => {
  sidebarStore.toggleCollapse()
}

const handleMouseOver = () => {
  if (isCollapsed.value && !isMobile.value) {
    sidebarStore.setCollapsed(false) // Affiche temporairement
  }
}

const handleMouseLeave = () => {
  if (isCollapsed.value && !isMobile.value) {
    sidebarStore.setCollapsed(true) // Rétracte à nouveau
  }
}
</script>
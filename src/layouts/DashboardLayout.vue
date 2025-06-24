<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <Sidebar />
    <div class="flex-1 flex flex-col" :class="{ 'ml-0': !isOpen || isMobile, 'ml-64': isOpen && !isCollapsed, 'ml-16': isOpen && isCollapsed }">
      <Header :current-page-title="pageConfig[$route.path]?.title" :current-page-description="pageConfig[$route.path]?.description" />
      <main class="flex-1 p-6 ml-3 mt-16 pb-16"> <!-- Ajusté pour éviter le chevauchement -->
        <router-view />
      </main>
        <!-- <Footer /> -->
    </div>
    <div
      v-if="isMobile && isOpen"
      @click="toggleSidebar"
      class="fixed inset-0 z-30 bg-black bg-opacity-50"
      aria-hidden="true"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
import Footer from './Footer.vue'
import { useSidebarStore } from '../stores/sidebar'

const sidebarStore = useSidebarStore()
const route = useRoute()

const isOpen = computed(() => sidebarStore.isOpen)
const isCollapsed = computed(() => sidebarStore.isCollapsed)
const isMobile = computed(() => window.innerWidth < 1024)

const toggleSidebar = () => {
  sidebarStore.toggle()
}

interface PageConfigEntry {
  title: string
  description: string
}
const pageConfig: Record<string, PageConfigEntry> = {
  '/dashboard': { title: 'Tableau de bord', description: 'Vue d\'ensemble de votre activité' },
  '/timesheets': { title: 'Feuilles de temps', description: 'Gestion de vos heures de travail' },
  '/clients': { title: 'Clients', description: 'Gestion de vos clients' },
  '/invoices': { title: 'Factures', description: 'Gestion de vos factures' },
  '/expenses': { title: 'Dépenses', description: 'Gestion de vos dépenses' },
  '/reports': { title: 'Rapports', description: 'Rapports financiers et analyses' },
  '/users': { title: 'Utilisateurs', description: 'Gestion des utilisateurs et permissions' },
  '/settings': { title: 'Paramètres', description: 'Configuration de votre compte' },
}
</script>
<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <Sidebar />
    <div class="flex-1 flex flex-col ml-0 lg:ml-64 transition-all duration-300">
      <Header :current-page-title="pageConfig[$route.path]?.title" :current-page-description="pageConfig[$route.path]?.description" />
      <main class="flex-1 p-6 py-10 mt-8">
        <router-view />
      </main>
      <!-- <Footer/> -->
    </div>
    <div
      v-if="showUserMenu"
      @click="showUserMenu = false"
      class="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './Sidebar.vue'
import Header from './Header.vue'
/* import Footer from './Footer.vue' */

const showUserMenu = ref(false)
const route = useRoute()

interface PageConfigEntry {
  title: string
  description: string
}

const pageConfig: { [key: string]: PageConfigEntry } = {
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
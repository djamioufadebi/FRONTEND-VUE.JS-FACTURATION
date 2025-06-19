<template>
  <div class="flex items-center justify-between py-6">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Factures</h1>
      <p class="text-gray-600 mt-1">Gérez vos factures et suivez vos paiements</p>
    </div>
    <router-link
      to="/invoices/create"
      class="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
    >
      <PlusIcon class="h-5 w-5 sm:h-6 sm:w-6 mr-2" />
      Ajouter
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon } from '@heroicons/vue/24/outline'
</script>
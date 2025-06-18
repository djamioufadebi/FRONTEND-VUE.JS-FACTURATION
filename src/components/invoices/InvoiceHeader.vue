<template>
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">Factures</h1>
      <p class="text-gray-600">Gérez vos factures et suivez vos paiements</p>
    </div>
    <router-link to="/invoices/create" class="btn-primary">
      <PlusIcon class="h-5 w-5 sm:h-6 sm:w-6 mr-1 sm:mr-2" />
      Nouvelle 
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { PlusIcon } from '@heroicons/vue/24/outline'
</script>
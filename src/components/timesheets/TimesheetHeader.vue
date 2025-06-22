<template>
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Feuilles de temps</h1>
      <p class="text-gray-600">Gérez vos heures de travail et générez des factures</p>
    </div>
    <div class="flex flex-col sm:flex-row gap-2">
      <button @click="$emit('show-quick-invoice-modal')" class="btn-secondary">
        <BoltIcon class="h-5 w-5 mr-2" />
        Facture rapide
      </button>
      <button @click="$emit('create-new-timesheet')" class="btn-primary">
        <PlusIcon class="h-5 w-5 mr-2" />
        Nouvelle semaine
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BoltIcon, PlusIcon } from '@heroicons/vue/24/outline'
defineEmits(['show-quick-invoice-modal', 'create-new-timesheet'])
</script>
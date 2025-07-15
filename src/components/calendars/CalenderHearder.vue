<template>
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Calendrier des feuilles de temps</h1>
      <p class="text-gray-600 dark:text-gray-400">Gérez vos heures par semaine et par client</p>
    </div>
    <div class="flex items-center space-x-3">
      <button @click="$emit('add-time')" :disabled="disabled" class="btn-primary">
        <ClockIcon class="h-5 w-5 mr-2" /> Ajouter une feuille de temps
      </button>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ClockIcon } from '@heroicons/vue/24/outline'
defineProps<{ disabled: boolean }>()
defineEmits(['add-time'])
</script>
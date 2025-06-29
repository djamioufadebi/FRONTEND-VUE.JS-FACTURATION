<template>
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">{{ client.name }}</h1>
      <p class="text-gray-600">Détails du client</p>
    </div>
    <div class="flex items-center space-x-2 sm:space-x-4">
      <button @click="$emit('toggle-edit', !editMode)" class="btn-secondary">
        <PencilIcon class="h-5 w-5 sm:h-6 sm:w-6 mr-1 sm:mr-2" />
        {{ editMode ? 'Annuler' : 'Modifier' }}
      </button>
      <router-link :to="`/invoices/create?client=${client.id}`" class="btn-primary">
        <DocumentTextIcon class="h-5 w-5 sm:h-6 sm:w-6 mr-1 sm:mr-2" />
        Nouveau
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PencilIcon } from '@heroicons/vue/24/outline'
import {  DocumentTextIcon } from '@heroicons/vue/24/outline'

defineProps<{
  client: any
  editMode: boolean
}>()

defineEmits(['toggle-edit'])
</script>
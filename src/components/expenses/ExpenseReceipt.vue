<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Reçu</h3>
    </div>
    <div class="card-body">
      <div v-if="expense.picture_path" class="text-center">
        <img :src="getImageUrl(expense.picture_path)" alt="Reçu" class="max-w-full h-auto rounded-lg shadow-md" />
        <div class="mt-4">
          <a :href="getImageUrl(expense.picture_path)" target="_blank" class="btn-secondary">
            <ArrowTopRightOnSquareIcon class="h-5 w-5 mr-2" />
            Ouvrir
          </a>
        </div>
      </div>
      <div v-else class="text-center py-8">
        <PhotoIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-sm text-gray-500">Aucun reçu disponible</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from 'vue'
import { ArrowTopRightOnSquareIcon } from '@heroicons/vue/24/outline'
import { PhotoIcon } from '@heroicons/vue/24/outline'
 import { ImageUrl} from '../../services/api'

/* const props = */
 defineProps<{
  expense: any
}>()

// Utiliser une variable d'environnement pour construire l'URL
const getImageUrl = computed(() => {
  //const baseUrl =  'http://127.0.0.1:8000'
  const baseUrl =  ImageUrl
  return (path: string) => `${baseUrl}${path}`
})
</script>
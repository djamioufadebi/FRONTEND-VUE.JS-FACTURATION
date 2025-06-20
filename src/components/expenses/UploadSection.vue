<template>
  <div v-if="mode === 'auto'" class="bg-gray-50 p-6 rounded-lg">
    <h3 class="text-lg font-medium text-gray-900 mb-4">Importer une facture</h3>
    <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-gray-300 rounded-md hover:border-gray-400 transition-colors">
      <div class="space-y-1 text-center">
        <PhotoIcon class="mx-auto h-12 w-12 text-gray-400" />
        <div class="flex text-sm text-gray-600">
          <label
            for="picture-upload"
            class="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500"
          >
            <span>Télécharger une facture</span>
            <input
              id="picture-upload"
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              class="sr-only"
              @change="$emit('picture-upload', $event)"
              :disabled="isProcessing"
            />
          </label>
          <p class="pl-1">ou glisser-déposer</p>
        </div>
        <p class="text-xs text-gray-500">JPG, PNG, PDF jusqu'à 2MB</p>
      </div>
    </div>
    <div v-if="picturePreview" class="mt-4">
      <div class="relative inline-block">
        <img
          v-if="isImage(picturePreview)"
          :src="picturePreview"
          alt="Aperçu de la facture"
          class="h-32 w-auto rounded-lg shadow-md"
        />
        <div v-else class="h-32 w-auto bg-gray-200 flex items-center justify-center rounded-lg shadow-md">
          <span class="text-gray-600">Fichier PDF</span>
        </div>
        <button
          type="button"
          @click="$emit('remove-picture')"
          class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
          :disabled="isProcessing"
        >
          <XMarkIcon class="h-4 w-4" />
        </button>
      </div>
    </div>
    <p v-if="errors.picture" class="mt-2 text-sm text-red-600">{{ errors.picture }}</p>
  </div>
</template>

<script setup lang="ts">
import { PhotoIcon, XMarkIcon } from '@heroicons/vue/24/outline'
defineProps<{ mode: 'manual' | 'auto'; isProcessing: boolean; picturePreview: string | null; errors: { [key: string]: string } }>()
defineEmits(['picture-upload', 'remove-picture'])
</script>
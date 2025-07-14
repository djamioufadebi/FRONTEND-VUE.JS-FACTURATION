<template>
  <div v-if="mode === 'auto'" class="bg-white p-6 rounded-xl shadow-md border border-gray-100 transition-all duration-300 hover:shadow-lg">
    <h3 class="text-lg font-semibold text-gray-900 mb-6 flex items-center">
      <svg class="h-6 w-6 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
      </svg>
      Importer une facture
    </h3>
    <div
      class="mt-6 flex justify-center px-6 pt-6 pb-6 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50 hover:border-blue-300 transition-all duration-200 hover:bg-blue-50/80"
      @dragover.prevent="handleDragOver"
      @dragleave.prevent="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <div class="space-y-3 text-center w-full">
        <div class="flex justify-center">
          <div class="rounded-full bg-blue-100 p-3">
            <PhotoIcon class="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div class="flex text-sm text-gray-600 justify-center items-center space-x-2">
          <label
            for="picture-upload"
            class="relative cursor-pointer bg-white px-4 py-2 rounded-md font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            <span>Télécharger un fichier</span>
            <input
              id="picture-upload"
              ref="fileInput"
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              class="sr-only"
              @change="handlePictureUpload"
              :disabled="isProcessing"
            />
          </label>
          <span class="text-gray-400">ou glisser-déposer</span>
        </div>
        <p class="text-xs text-gray-500">JPG, PNG, PDF jusqu'à 5MB</p>
        <p v-if="isDragging" class="text-xs text-blue-600 animate-pulse">Déposez le fichier ici...</p>
      </div>
    </div>

    <div v-if="localPicturePreview" class="mt-6">
      <div class="preview-container relative">
        <img
          v-if="isImageFile"
          :src="localPicturePreview"
          alt="Aperçu de la facture"
          class="preview-image"
          @error="handleImageError"
        />
        <div v-else class="preview-pdf">
          <span>Fichier PDF</span>
        </div>
        <button
          type="button"
          @click="handleRemovePicture"
          class="remove-button"
          :disabled="isProcessing"
          aria-label="Supprimer l'aperçu"
        >
          <XMarkIcon class="h-5 w-5 text-white" />
        </button>
        <div v-if="isProcessing" class="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center rounded-lg">
          <svg class="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
      <p v-if="errors.picture" class="mt-2 text-sm text-red-600">{{ errors.picture }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits, defineProps, watch, computed } from 'vue'
import { PhotoIcon } from '@heroicons/vue/24/outline'
import {  XMarkIcon } from '@heroicons/vue/24/outline'
import { useExpenseStore } from '../../stores/expenses'

const emit = defineEmits(['remove-picture', 'update:picture-preview'])
const props = defineProps<{
  mode: 'manual' | 'auto'
  isProcessing: boolean
  picturePreview: string | null
  errors: { [key: string]: string }
}>()
const expenseStore = useExpenseStore()

const localPicturePreview = ref<string | null>(props.picturePreview)
const fileInput = ref<HTMLInputElement | null>(null)
const isDragging = ref(false)
let objectUrl = ref<string | null>(null)

watch(() => props.picturePreview, (newValue) => {
  localPicturePreview.value = newValue
  console.log('Parent updated localPicturePreview:', newValue)
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value)
    objectUrl.value = null
  }
})

watch(() => localPicturePreview.value, (newValue) => {
  console.log('Local picture preview updated:', newValue)
})

const isImageFile = computed(() => localPicturePreview.value && /\.(jpg|jpeg|png)$/i.test(localPicturePreview.value))

const handlePictureUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      props.errors.picture = 'La taille du fichier ne doit pas dépasser 5MB.'
      return
    }
    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
      props.errors.picture = 'Le fichier doit être une image (JPEG, PNG) ou un PDF.'
      return
    }

    objectUrl.value = URL.createObjectURL(file)
    localPicturePreview.value = objectUrl.value
    console.log('Generated object URL:', objectUrl.value)
    emit('update:picture-preview', objectUrl.value)

    try {
      await expenseStore.processReceiptOCR(file)
      if (expenseStore.error) {
        props.errors.picture = expenseStore.error
      }
    } catch (err) {
      props.errors.picture = 'Erreur lors du traitement de l’OCR.'
    }
  }
  if (fileInput.value) fileInput.value.value = ''
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
  const file = event.dataTransfer?.files[0]
  if (file && fileInput.value) {
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(file)
    fileInput.value.files = dataTransfer.files
    handlePictureUpload({ target: fileInput.value } as unknown as Event)
  }
}

const handleRemovePicture = () => {
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value)
    objectUrl.value = null
  }
  localPicturePreview.value = null
  emit('remove-picture')
  props.errors.picture = ''
}

const handleImageError = () => {
  props.errors.picture = 'Erreur lors du chargement de l\'image.'
  localPicturePreview.value = null
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
}
</script>

<style scoped>
.preview-container {
  @apply relative w-full max-w-md mx-auto mt-4;
}
.preview-image-wrapper {
  @apply w-full h-64 overflow-hidden rounded-lg shadow-md transition-all duration-300;
}
.preview-image {
  @apply w-full h-full object-cover hover:scale-105;
}
.preview-pdf {
  @apply w-full h-64 bg-gray-200 flex items-center justify-center rounded-lg shadow-md text-gray-600 text-lg;
}
.remove-button {
  @apply absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500;
}
</style>

<template>
  <div>
    <h3 class="text-lg font-semibold text-gray-800 mb-2">Importer une facture</h3>
    
    <div
      v-if="!picturePreview"
      class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:border-blue-500 transition-colors"
      @click="openFilePicker"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleFileDrop"
    >
      <div class="space-y-1 text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <div class="flex text-sm text-gray-600">
          <span class="relative font-medium text-blue-600 hover:text-blue-500">Télécharger un fichier</span>
          <p class="pl-1">ou glisser-déposer</p>
        </div>
        <p class="text-xs text-gray-500">JPG, PNG, PDF jusqu'à 5MB</p>
        <input ref="fileInput" type="file" class="sr-only" @change="handleFileChange" accept="image/jpeg,image/png,application/pdf">
      </div>
    </div>

    <div v-if="picturePreview" class="mt-4 relative p-4 border rounded-lg">
      <div class="relative w-full h-48 rounded-md overflow-hidden bg-gray-100">
        <img v-if="isImage" :src="picturePreview" alt="Aperçu de la facture" class="w-full h-full object-contain">
        <div v-else class="flex flex-col items-center justify-center h-full text-gray-500">
          <DocumentTextIcon class="h-16 w-16" />
          <span class="mt-2 text-sm font-medium">{{ fileName }}</span>
        </div>
        
        <div v-if="expenseStore.ocrLoading" class="absolute inset-0 bg-white/80 flex flex-col items-center justify-center">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p class="mt-2 text-sm text-blue-600">Analyse en cours...</p>
        </div>
      </div>
      
      <button @click="removePicture" type="button" class="absolute top-1 right-1 bg-white/50 text-gray-700 rounded-full p-1.5 hover:bg-white hover:text-red-600 transition-all">
        <XMarkIcon class="h-5 w-5" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { useExpenseStore } from '../../stores/expenses';
import { DocumentTextIcon, XMarkIcon } from '@heroicons/vue/24/outline';

const expenseStore = useExpenseStore();
const fileInput = ref<HTMLInputElement | null>(null);
const picturePreview = ref<string | null>(null);
const isDragging = ref(false);
const fileName = ref('');
const isImage = ref(false);

const openFilePicker = () => fileInput.value?.click();

const handleFileDrop = (event: DragEvent) => {
  isDragging.value = false;
  const file = event.dataTransfer?.files[0];
  if (file) processFile(file);
};

const handleFileChange = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) processFile(file);
};

const processFile = (file: File) => {
  // You can add file validation here (size, type)
  fileName.value = file.name;
  isImage.value = file.type.startsWith('image/');
  
  const objectURL = URL.createObjectURL(file);
  picturePreview.value = objectURL;

  expenseStore.processReceiptOCR(file);
};

const removePicture = () => {
  if (picturePreview.value) {
    URL.revokeObjectURL(picturePreview.value);
  }
  picturePreview.value = null;
  fileName.value = '';
  isImage.value = false;
  expenseStore.resetFormData();
};

onUnmounted(() => {
  if (picturePreview.value) {
    URL.revokeObjectURL(picturePreview.value);
  }
});
</script>

<style scoped>
.preview-container {
  @apply relative w-full max-w-md mx-auto;
}
.preview-image-wrapper {
  @apply w-full h-24 overflow-hidden rounded-lg shadow-sm transition-all duration-200;
}
.preview-image {
  @apply w-full h-full object-cover hover:scale-105;
}
.preview-pdf {
  @apply w-full h-24 bg-gray-200 flex items-center justify-center rounded-lg shadow-sm text-gray-600 text-sm;
}
.remove-button {
  @apply absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500;
}
</style>



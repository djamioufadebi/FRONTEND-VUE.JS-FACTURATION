<template>
    <div v-if="mode === 'auto'" class="bg-gray-50 p-6 rounded-xl">
      <h3 class="text-lg font-semibold text-gray-900 mb-6">Importer une facture</h3>
      <div
        class="mt-4 flex justify-center px-8 pt-6 pb-6 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50 hover:border-blue-300 transition-colors duration-200"
      >
        <div class="space-y-2 text-center">
          <PhotoIcon class="mx-auto h-12 w-12 text-blue-400" />
          <div class="flex text-sm text-gray-600">
            <label
              for="picture-upload"
              class="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <span>Télécharger une facture</span>
              <input
                id="picture-upload"
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                class="sr-only"
                @change="handlePictureUpload"
                :disabled="isProcessing"
              />
            </label>
            <p class="pl-2">ou glisser-déposer</p>
          </div>
          <p class="text-xs text-gray-500">JPG, PNG, PDF jusqu'à 2MB</p>
        </div>
      </div>
      <div v-if="localPicturePreview" class="mt-6">
        <div class="preview-container">
          <img
            v-if="isImage(localPicturePreview)"
            :src="localPicturePreview"
            alt="Aperçu de la facture"
            class="preview-image"
          />
          <div v-else class="preview-pdf">
            <span>Fichier PDF</span>
          </div>
          <button
            type="button"
            @click="$emit('remove-picture')"
            class="remove-button"
            :disabled="isProcessing"
          >
            <XMarkIcon class="h-5 w-5" />
          </button>
        </div>
      </div>
      <p v-if="errors.picture" class="mt-2 text-sm text-red-600">{{ errors.picture }}</p>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, defineEmits, defineProps, watch } from 'vue';
  import { PhotoIcon, XMarkIcon } from '@heroicons/vue/24/outline';
  import { useExpenseStore } from '../../stores/expenses';

  const emit = defineEmits(['remove-picture', 'update:picture-preview']);
  const props = defineProps<{ mode: 'manual' | 'auto'; isProcessing: boolean; picturePreview: string | null; errors: { [key: string]: string } }>();
  const expenseStore = useExpenseStore();

  // Variable locale pour la prévisualisation
  const localPicturePreview = ref<string | null>(props.picturePreview);

  // Synchronisation avec la prop
  watch(() => props.picturePreview, (newValue) => {
    localPicturePreview.value = newValue;
  });

  const isImage = (url: string) => /\.(jpg|jpeg|png)$/.test(url.toLowerCase());

  const handlePictureUpload = async (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];

    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        props.errors.picture = 'La taille du fichier ne doit pas dépasser 2MB.';
        return;
      }
      if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
        props.errors.picture = 'Le fichier doit être une image (JPEG, PNG) ou un PDF.';
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        localPicturePreview.value = result; // Mettre à jour la variable locale
        emit('update:picture-preview', result); // Émettre un événement pour le parent
      };
      reader.readAsDataURL(file);

      await expenseStore.processReceiptOCR(file);
      if (expenseStore.error) {
        props.errors.picture = expenseStore.error;
      }
    }
  };
  </script>

  <style scoped>
  .preview-container {
    @apply relative w-full max-w-md mx-auto mt-4;
  }
  .preview-image {
    @apply w-full h-48 object-cover rounded-lg shadow-md transition-transform duration-300 hover:scale-105;
  }
  .preview-pdf {
    @apply w-full h-48 bg-gray-200 flex items-center justify-center rounded-lg shadow-md text-gray-600 text-lg;
  }
  .remove-button {
    @apply absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors;
  }
  </style>




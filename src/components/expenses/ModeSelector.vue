<template>
  <div>
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">Mode de saisie</label>
      <div class="flex space-x-2 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          @click="setMode('manual')"
          :class="['w-full py-2 px-4 rounded-md text-sm font-semibold transition-all', mode === 'manual' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-slate-200']"
        >
          Saisie Manuelle
        </button>

        <FileUploadButton 
          @file-selected="handleFile" 
          :buttonClasses="[mode === 'auto' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-slate-200', 'w-full', 'py-2', 'px-4', 'rounded-md', 'text-sm', 'font-semibold', 'transition-all', 'flex', 'items-center', 'justify-center']"
        >
          <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" /></svg>
          Importer un fichier
        </FileUploadButton>
      </div>
    </div>

    <transition
      enter-active-class="transition ease-out duration-300"
      enter-from-class="transform opacity-0 -translate-y-4"
      enter-to-class="transform opacity-100 translate-y-0"
    >
      <div v-if="picturePreview" class="mt-6 relative p-4 border rounded-lg bg-slate-50">
        <div class="relative w-full h-48 rounded-md overflow-hidden bg-gray-100 border">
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
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { useExpenseStore } from '../../stores/expenses';
import { DocumentTextIcon, XMarkIcon } from '@heroicons/vue/24/outline';
import FileUploadButton from '../ui/FileUploadButton.vue'; // Importer le nouveau composant

const props = defineProps<{ mode: "manual" | "auto" }>();
const emit = defineEmits(["update:mode"]);

const expenseStore = useExpenseStore();
const picturePreview = ref<string | null>(null);
const fileName = ref('');
const isImage = ref(false);

const setMode = (newMode: 'manual' | 'auto') => {
  emit('update:mode', newMode);
  // Si on repasse en manuel, on supprime l'aperçu et on réinitialise le formulaire
  if (newMode === 'manual' && picturePreview.value) {
    removePicture();
  }
};

const handleFile = (file: File) => {
  // Dès qu'un fichier est sélectionné, on passe en mode 'auto'
  emit('update:mode', 'auto');
  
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
  // On peut choisir de rester en mode 'auto' ou de revenir en 'manual'
  emit('update:mode', 'manual');
};

onUnmounted(() => {
  if (picturePreview.value) {
    URL.revokeObjectURL(picturePreview.value);
  }
});
</script>
<template>
  <div
    v-if="mode === 'auto'"
    class="bg-white p-2 sm:p-3 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md"
  >
    <h3 class="text-base font-semibold text-gray-900 mb-4 flex items-center">
      <svg
        class="h-5 w-5 text-blue-600 mr-1"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
        />
      </svg>
      Importer une facture
    </h3>
    <div class="flex flex-col sm:flex-row items-start gap-4">
      <div
        class="mt-4 flex-1 px-2 pt-2 pb-2 border-2 border-dashed border-blue-200 rounded-lg bg-blue-50 hover:border-blue-300 transition-all duration-200 hover:bg-blue-50/80"
        @dragover.prevent="handleDragOver"
        @dragleave.prevent="handleDragLeave"
        @drop.prevent="handleDrop"
      >
        <div class="space-y-2 text-center w-full">
          <div class="flex justify-center">
            <div class="rounded-full bg-blue-100 p-2">
              <PhotoIcon class="h-6 w-6 text-blue-500" />
            </div>
          </div>
          <div
            class="flex text-xs text-gray-600 justify-center items-center space-x-1"
          >
            <label
              for="picture-upload"
              class="relative cursor-pointer bg-white px-3 py-1 rounded-md font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <span>Télécharger</span>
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
          <p v-if="isDragging" class="text-xs text-blue-600 animate-pulse">
            Déposez ici...
          </p>
        </div>
      </div>
      <div v-if="localPicturePreview" class="mt-2 sm:mt-0 flex-1 z-10">
        <div class="preview-container relative">
          <div v-if="isImageFile" class="preview-image-wrapper">
            <img
              :src="localPicturePreview"
              alt="Aperçu de la facture"
              class="preview-image"
              @error="handleImageError"
              @load="console.log('Image loaded:', localPicturePreview)"
            />
            />
          </div>
          <div v-else-if="isPdfFile" class="preview-pdf">
            <iframe
              :src="pdfViewerUrl"
              class="w-full h-24 border rounded-lg"
              title="Aperçu PDF"
              @load="console.log('PDF loaded:', pdfViewerUrl)"
            >
              @error="console.log('PDF error:', $event)" ></iframe
            >
          </div>
          <button
            type="button"
            @click="handleRemovePicture"
            class="remove-button"
            :disabled="isProcessing"
            aria-label="Supprimer l'aperçu"
          >
            <XMarkIcon class="h-4 w-4 text-white" />
          </button>
          <div
            v-if="isProcessing"
            class="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center rounded-lg"
          >
            <svg
              class="animate-spin h-6 w-6 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-10"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-60"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        </div>
        <p v-if="errors.picture" class="mt-1 text-sm text-red-600">
          {{ errors.picture }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits, defineProps, watch, computed, onMounted } from "vue";
import { PhotoIcon, XMarkIcon } from "@heroicons/vue/24/outline";
import { useExpenseStore } from "../../stores/expenses";

const emit = defineEmits([
  "remove-picture",
  "update:picture-preview",
  "picture-upload",
]);
const props = defineProps<{
  mode: "manual" | "auto";
  isProcessing: boolean;
  picturePreview: string | null;
  errors: { [key: string]: string };
}>();
const expenseStore = useExpenseStore();
const localPicturePreview = ref<string | null>(props.picturePreview);
const fileInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
let objectUrl = ref<string | null>(null);

watch(
  () => props.picturePreview,
  (newValue) => {
    localPicturePreview.value = newValue;
    if (newValue && !objectUrl.value) {
      objectUrl.value = newValue;
    } else if (!newValue && objectUrl.value) {
      URL.revokeObjectURL(objectUrl.value);
      objectUrl.value = null;
    }
    console.log("Props picturePreview updated:", newValue);
  }
);

watch(
  () => localPicturePreview.value,
  (newValue) => {
    if (newValue) console.log("Local preview updated:", newValue);
  }
);

const isImageFile = computed(
  () =>
    localPicturePreview.value &&
    /\.(jpg|jpeg|png)$/i.test(localPicturePreview.value)
);
const isPdfFile = computed(
  () => localPicturePreview.value && /\.pdf$/i.test(localPicturePreview.value)
);
const pdfViewerUrl = computed(() =>
  isPdfFile.value && localPicturePreview.value
    ? `https://docs.google.com/viewer?url=${encodeURIComponent(
        localPicturePreview.value
      )}&embedded=true`
    : ""
);

const handlePictureUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      props.errors.picture = "Taille max 5MB.";
      return;
    }
    if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      props.errors.picture = "Seulement JPEG, PNG ou PDF.";
      return;
    }
    const objectURL = URL.createObjectURL(file);
    localPicturePreview.value = objectURL;
    objectUrl.value = objectURL;
    emit("update:picture-preview", objectURL);
    try {
      const ocrData = await expenseStore.processReceiptOCR(file);
      if (expenseStore.error) {
        props.errors.picture = expenseStore.error;
      } else {
        emit("picture-upload", {
          picture: objectURL,
          ...ocrData,
        });
      }
    } catch (err) {
      props.errors.picture = "Erreur OCR.";
    } finally {
      if (fileInput.value) fileInput.value.value = "";
    }
  }
};

const handleDragOver = (event: DragEvent) => {
  event.preventDefault();
  isDragging.value = true;
};

const handleDragLeave = (event: DragEvent) => {
  event.preventDefault();
  isDragging.value = false;
};

const handleDrop = (event: DragEvent) => {
  event.preventDefault();
  isDragging.value = false;
  const file = event.dataTransfer?.files[0];
  if (file && fileInput.value) {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    fileInput.value.files = dataTransfer.files;
    handlePictureUpload({ target: fileInput.value } as unknown as Event);
  }
};

const handleRemovePicture = () => {
  if (objectUrl.value) {
    URL.revokeObjectURL(objectUrl.value);
    objectUrl.value = null;
  }
  localPicturePreview.value = null;
  emit("remove-picture");
  props.errors.picture = "";
};

const handleImageError = () => {
  props.errors.picture = "Erreur chargement image.";
  localPicturePreview.value = null;
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
};

onMounted(() => {
  console.log("Mounted with picturePreview:", props.picturePreview);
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

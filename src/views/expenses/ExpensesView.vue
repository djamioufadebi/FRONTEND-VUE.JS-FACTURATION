<template>
  <div class="space-y-4">
    <ExpenseStats />
    <ExpenseList
      v-model:show-camera-modal="showCameraModal"
      v-model:show-receipt-modal="showReceiptModal"
      v-model:selected-receipt="selectedReceipt"
      @view-receipt="viewReceipt"
    />
    <!-- Modal de la caméra pour prendre photo et l'envoyer pour extraction -->
    <div v-if="showCameraModal" class="fixed inset-0 z-20 overflow-y-auto flex items-center justify-center">
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showCameraModal = false"></div>
      <div class="inline-block bg-white rounded-xl shadow-2xl p-6 transform transition-all duration-300 ease-in-out max-w-md w-full max-h-[80vh] overflow-y-auto">
        <div class="sm:flex sm:items-start">
          <div class="w-full">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-semibold text-gray-900">Scanner une facture</h3>
              <button
                v-if="uploadedFileType"
                @click="showCameraModal = false"
                class="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Importer image/fichier (png, jpg, jpeg, pdf)</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  @change="handleFileUploaded"
                  class="w-full form-input border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div v-if="expenseStore.ocrLoading" class="flex items-center justify-center py-4">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span class="ml-2 text-gray-600">Analyse en cours...</span>
              </div>
              <div v-if="uploadedFileType" class="text-sm text-gray-600">
                Type de fichier détecté : {{ uploadedFileType }}
              </div>
              <button
                v-if="uploadedFileType"
                @click="submitFile"
                class="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-medium"
              >
                Envoyer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal d'affichage du fichier reçu de la dépense -->
    <div
      v-if="showReceiptModal && selectedReceipt"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center"
    >
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showReceiptModal = false"></div>
      <div class="inline-block bg-white rounded-xl shadow-2xl p-6 transform transition-all duration-300 ease-in-out max-w-xl w-full max-h-[85vh] overflow-y-auto">
        <div class="sm:flex sm:items-start">
          <div class="w-full">
            <div class="flex justify-between items-center mb-4">
              <h3 class="text-lg font-semibold text-gray-900">Reçu - {{ selectedReceipt.description }}</h3>
              <button
                @click="showReceiptModal = false"
                class="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div class="text-center">
              <div v-if="isPdf(selectedReceipt.url)" class="p-4">
                <iframe
                  :src="pdfViewerUrl(selectedReceipt.url)"
                  class="w-full h-80 border rounded-lg responsive-iframe"
                  title="PDF Viewer"
                ></iframe>
                <a
                  :href="selectedReceipt.url"
                  download
                  class="mt-2 inline-flex items-center text-primary-600 hover:text-primary-800 hover:underline"
                >
                  <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd" />
                  </svg>
                  Télécharger le PDF
                </a>
              </div>
              <img
                v-else
                :src="selectedReceipt.url"
                alt="Reçu"
                class="max-w-full h-auto rounded-lg shadow-md mx-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useExpenseStore } from "../../stores/expenses";
import { useExpenseView } from "../../composables/useExpenseView";
import ExpenseStats from "../../components/expenses/ExpenseStats.vue";
import ExpenseList from "../../components/expenses/ExpenseList.vue";
import { getImageRealUrl } from "../../services/api";
import router from "../../router";

const expenseStore = useExpenseStore();
const { handleFileUpload } = useExpenseView();
const showCameraModal = ref(false);
const showReceiptModal = ref(false);
const selectedReceipt = ref<{
  url: string;
  description: string;
  type?: string;
} | null>(null);
const uploadedFileType = ref<string | null>(null);

const viewReceipt = (expense: any) => {
  if (expense.picture_path) {
    const url = getImageRealUrl(expense.picture_path);
    const type = expense.picture_path.endsWith(".pdf")
      ? "application/pdf"
      : "image/jpeg";
    selectedReceipt.value = {
      url,
      description: expense.description || "Reçu",
      type,
    };
    showReceiptModal.value = true;
  }
};

const isPdf = (url: string) => url.toLowerCase().endsWith(".pdf");

const pdfViewerUrl = (url: string) => {
  return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
};

const handleFileUploaded = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const file = target.files[0];
    uploadedFileType.value = file.type;
    handleFileUpload(event);
  }
};

// Rediriger vers /expenses/create après soumission
const submitFile = async () => {
  if (uploadedFileType.value) {
    const input = document.querySelector("input[type='file']") as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      await expenseStore.processReceiptOCR(file); 
      showCameraModal.value = false;
      router.push("/expenses/create");
    }
  }
};
</script>

<style scoped>
.responsive-iframe {
  aspect-ratio: 4 / 3;
  @apply w-full;
}
@media (min-width: 640px) {
  .responsive-iframe {
    aspect-ratio: 16 / 9;
  }
}
</style>
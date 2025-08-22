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
    <div v-if="showCameraModal" class="fixed inset-0 z-30 overflow-y-auto">
      <div
        class="flex items-center justify-center min-h-screen pt-4 px-3 pb-10 text-center sm:block sm:p-0"
      >
        <div
          class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          @click="showCameraModal = false"
        ></div>
        <div
          class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full"
        >
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Scanner une facture
                </h3>
                <div class="space-y-4">
                  <div>
                    <label class="form-label"
                      >Importer image/fichier (png, jpg, jpeg, pdf)</label
                    >
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      @change="handleFileUploaded"
                      class="form-input"
                    />
                  </div>
                  <div
                    v-if="expenseStore.ocrLoading"
                    class="flex items-center justify-center py-4"
                  >
                    <div
                      class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
                    ></div>
                    <span class="ml-2 text-gray-600">Analyse en cours...</span>
                  </div>
                  <div v-if="uploadedFileType" class="text-sm text-gray-600">
                    Type de fichier détecté : {{ uploadedFileType }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              @click="showCameraModal = false"
              class="btn-secondary"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal d'affichage du fichier reçu de la dépense -->
    <div
      v-if="showReceiptModal && selectedReceipt"
      class="fixed inset-0 z-50 overflow-y-auto"
    >
      <div
        class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
      >
        <div
          class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          @click="showReceiptModal = false"
        ></div>
        <div
          class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full"
        >
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Reçu - {{ selectedReceipt.description }}
                </h3>
                <div class="text-center">
                  <div v-if="isPdf(selectedReceipt.url)" class="p-4">
                    <iframe
                      :src="pdfViewerUrl(selectedReceipt.url)"
                      class="w-full h-96 border rounded-lg"
                      title="PDF Viewer"
                    ></iframe>
                    <a
                      :href="selectedReceipt.url"
                      download
                      class="mt-2 inline-block text-primary-600 hover:underline"
                      >Télécharger le PDF</a
                    >
                  </div>
                  <img
                    v-else
                    :src="selectedReceipt.url"
                    alt="Reçu"
                    class="max-w-full h-auto rounded-lg shadow-md"
                  />
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              @click="showReceiptModal = false"
              class="btn-secondary"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useExpenseStore } from "../../stores/expenses";
import { useExpenseView } from "../../composables/useExpenseView";
import ExpenseStats from "../../components/expenses/ExpenseStats.vue";
import ExpenseList from "../../components/expenses/ExpenseList.vue";
import { getImageRealUrl } from "../../services/api";

const expenseStore = useExpenseStore();
/* const { handleFileUpload } = useExpenseView(); */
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
  // Utiliser un viewer PDF (ex. : Google Docs Viewer ou un service local)
  return `https://docs.google.com/viewer?url=${encodeURIComponent(
    url
  )}&embedded=true`;
};

onMounted(() => {
  expenseStore.fetchExpenses();
});

// Mettre à jour handleFileUpload pour détecter le type
const handleFileUploaded = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const file = target.files[0];
    uploadedFileType.value = file.type;
    useExpenseView().handleFileUpload(event);
  }
};
</script>

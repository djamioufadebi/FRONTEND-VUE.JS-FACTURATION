<template>
  <div class="space-y-6">
    <ExpenseHeader v-model:show-camera-modal="showCameraModal" />
    <ExpenseStats />
    <ExpenseFilters />
    <ExpenseList
      v-model:show-camera-modal="showCameraModal"
      v-model:show-receipt-modal="showReceiptModal"
      v-model:selected-receipt="selectedReceipt"
    />
    <div v-if="showCameraModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showCameraModal = false"></div>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Scanner une facture
                </h3>
                <div class="space-y-4">
                  <div>
                    <label class="form-label">Importer image/fichier (png, jpg, jpeg, pdf)</label>
                    <input
                      type="file"
                      accept="image/*"
                      @change="handleFileUpload"
                      class="form-input"
                    />
                  </div>
                  <div v-if="expenseStore.ocrLoading" class="flex items-center justify-center py-4">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    <span class="ml-2 text-gray-600">Analyse en cours...</span>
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

    <div v-if="showReceiptModal && selectedReceipt" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showReceiptModal = false"></div>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Reçu - {{ selectedReceipt.description }}
                </h3>
                <div class="text-center">
                  <img :src="selectedReceipt.url" alt="Reçu" class="max-w-full h-auto rounded-lg shadow-md" />
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="type"
              @click="showReceiptModal = false"
              class="btn-secondary"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- <div v-if="showReceiptModal && selectedReceipt" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showReceiptModal = false"></div>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Reçu - {{ selectedReceipt.description }}
                </h3>
                <div class="text-center">
                  <img :src="selectedReceipt.url" alt="Reçu" class="max-w-full h-auto rounded-lg shadow-md" />
                </div>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">

            <button
              type="button"
              @click="showReceiptModal = false"
              class="btn-secondary">
              Fermer
            </button>
            
          </div>
        </div>
      </div>
    </div> -->

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useExpenseStore } from '../../stores/expenses'
import { useExpenseView } from '../../composables/useExpenseView'
import ExpenseHeader from '../../components/expenses/ExpenseHeader.vue'
import ExpenseStats from '../../components/expenses/ExpenseStats.vue'
import ExpenseFilters from '../../components/expenses/ExpenseFilters.vue'
import ExpenseList from '../../components/expenses/ExpenseList.vue'

const expenseStore = useExpenseStore()
const { handleFileUpload } = useExpenseView()

const showCameraModal = ref(false)
const showReceiptModal = ref(false)
const selectedReceipt = ref<{ url: string; description: string } | null>(null)

const viewReceipt = (expense: any) => {
  if (expense.picture_path) {
    selectedReceipt.value = {
      url: getImageRealUrl(expense.picture_path),
      description: expense.description || 'Reçu'
    }
    showReceiptModal.value = true
  }
}

onMounted(() => {
  expenseStore.fetchExpenses()
})

import { getImageRealUrl } from '../../services/api'
</script>

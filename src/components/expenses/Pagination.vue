<template>
    <div v-if="totalPages > 1" class="flex items-center justify-between mt-4 px-4 py-3 sm:px-6">
      <div class="flex-1 flex justify-between sm:hidden">
        <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="btn-pagination">
          Précédent
        </button>
        <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="btn-pagination">
          Suivant
        </button>
      </div>
      <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-gray-700">
            Affichage de
            <span class="font-medium">{{ (currentPage - 1) * perPage + 1 }}</span>
            à
            <span class="font-medium">{{ Math.min(currentPage * perPage, totalItems) }}</span>
            sur
            <span class="font-medium">{{ totalItems }}</span>
            résultats
          </p>
        </div>
        <div>
          <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
            <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="btn-pagination-arrow rounded-l-md">
              <span class="sr-only">Précédent</span>
              <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
            </button>
            
            <button
              v-for="page in pages"
              :key="page"
              @click="changePage(page)"
              :class="[currentPage === page ? 'btn-pagination-active' : 'btn-pagination-number']"
              class="btn-pagination"
            >
              {{ page }}
            </button>
  
            <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="btn-pagination-arrow rounded-r-md">
              <span class="sr-only">Suivant</span>
              <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" /></svg>
            </button>
          </nav>
        </div>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { computed } from 'vue';
  
  const props = defineProps({
    currentPage: { type: Number, required: true },
    totalPages: { type: Number, required: true },
    totalItems: { type: Number, required: true },
    perPage: { type: Number, required: true },
  });
  
  const emit = defineEmits(['page-changed']);
  
  const pages = computed(() => {
    const pagesArray = [];
    for (let i = 1; i <= props.totalPages; i++) {
      pagesArray.push(i);
    }
    // Logique plus complexe pour les "... " peut être ajoutée ici si nécessaire
    return pagesArray;
  });
  
  const changePage = (page: number) => {
    if (page > 0 && page <= props.totalPages) {
      emit('page-changed', page);
    }
  };
  </script>
  
  <style scoped>
  .btn-pagination { @apply relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50; }
  .btn-pagination-arrow { @apply relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50; }
  .btn-pagination-number { @apply bg-white border-gray-300 text-gray-500 hover:bg-gray-50; }
  .btn-pagination-active { @apply z-10 bg-blue-50 border-blue-500 text-blue-600; }
  </style>
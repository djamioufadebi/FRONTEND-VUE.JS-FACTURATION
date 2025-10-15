<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200">
    <div class="p-4 sm:p-6">
      <h3 class="text-lg font-semibold text-slate-800 mb-4">Filtres du rapport</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label for="start-date" class="form-label">Date de début</label>
          <input id="start-date" v-model="localFilters.start_date" type="date" class="form-input" required />
        </div>
        <div>
          <label for="end-date" class="form-label">Date de fin</label>
          <input id="end-date" v-model="localFilters.end_date" type="date" class="form-input" required />
        </div>
        <div>
          <label for="client-id" class="form-label">Client</label>
          <select id="client-id" v-model="localFilters.client_id" class="form-input">
            <option value="">Tous les clients</option>
            <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
          </select>
        </div>
        <div>
          <label for="category" class="form-label">Catégorie de dépense</label>
          <select id="category" v-model="localFilters.category" class="form-input">
            <option value="">Toutes les catégories</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>
      </div>
      <div v-if="hasReport" class="mt-6 flex items-center space-x-3">
        <button @click="$emit('export-pdf')" :disabled="loading" class="btn btn-secondary">
          <DocumentArrowDownIcon class="h-5 w-5 mr-2" />
          Export PDF
        </button>
        <button @click="$emit('export-excel')" :disabled="loading" class="btn btn-secondary">
          <TableCellsIcon class="h-5 w-5 mr-2" />
          Export Excel
        </button>
        <button @click="$emit('show-email-modal')" :disabled="loading" class="btn btn-secondary">
          Envoyer par email
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { DocumentArrowDownIcon, TableCellsIcon } from '@heroicons/vue/24/outline';

const props = defineProps<{
  filters: { start_date: string; end_date: string; client_id: string; category: string };
  clients: any[];
  categories: any[];
  loading: boolean;
  hasReport: boolean;
}>();

const emit = defineEmits(['update:filters', 'export-pdf', 'export-excel', 'show-email-modal']);

// Utilise une computed property pour lier le v-model au parent
const localFilters = computed({
  get: () => props.filters,
  set: (value) => {
    emit('update:filters', value);
  }
});
</script>

<style scoped>
.form-label {
  @apply block text-sm font-medium text-gray-700 mb-1;
}

.form-input {
  @apply block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm;
}

.btn {
  @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.btn-secondary {
  @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-blue-500 disabled:opacity-50;
}
</style>
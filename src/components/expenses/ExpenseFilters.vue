<template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="form-label">Rechercher</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Description, fournisseur..."
              class="pl-10 form-input"
              @input="applyFilters"
            />
          </div>
        </div>
        <div>
          <label class="form-label">Catégorie</label>
          <select v-model="categoryFilter" class="form-input" @change="applyFilters">
            <option value="">Toutes les catégories</option>
            <option v-for="category in expenseStore.categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </div>
        <div>
          <label class="form-label">Statut</label>
          <select v-model="statusFilter" class="form-input" @change="applyFilters">
            <option value="">Tous</option>
            <option value="draft">Brouillon</option>
            <option value="pending">En attente</option>
            <option value="approved">Approuvé</option>
            <option value="paid">Payé</option>
            <option value="rejected">Rejeté</option>
          </select>
        </div>
        <div>
          <label class="form-label">Date de début</label>
          <input v-model="startDate" type="date" class="form-input" @change="applyFilters" />
        </div>
        <div>
          <label class="form-label">Date de fin</label>
          <input v-model="endDate" type="date" class="form-input" @change="applyFilters" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useExpenseStore } from '../../stores/expenses'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'

const expenseStore = useExpenseStore()

const searchQuery = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')
const startDate = ref('')
const endDate = ref()

const applyFilters = () => {
  expenseStore.fetchExpenses({
    search: searchQuery.value,
    category: categoryFilter.value,
    status: statusFilter.value,
    date_from: startDate.value,
    date_to: endDate.value
  })
}

watch([searchQuery, categoryFilter, statusFilter, startDate, endDate], () => {
  applyFilters()
}, { debounce: 300 })
</script>
<template>
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">
          Liste des dépenses ({{ filteredExpenses.length }})
        </h3>
      </div>
      <div v-if="expenseStore.loading" class="card-body">
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      <div v-else-if="filteredExpenses.length === 0" class="card-body">
        <div class="text-center py-8">
          <DocumentTextIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-lg text-gray-900">Aucune dépense trouvée</p>
          <p class="text-gray-500">Commencez par ajouter votre première dépense</p>
          <div class="mt-4 flex items-center justify-center space-x-4">
            <router-link :to="{ name: 'CreateExpense' }" class="btn-primary">
              Ajouter
            </router-link>
            <button @click="$emit('update:show-camera-modal', true)" class="btn-secondary">
              Scanner une facture
            </button>
          </div>
        </div>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Dépense
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Catégorie
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Montant
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Statut
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Reçu
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="expense in filteredExpenses" :key="expense.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ expense.description }}</div>
                  <div v-if="expense.supplier" class="text-sm text-gray-500">{{ expense.supplier }}</div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                  {{ expense.category }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(expense.invoice_date) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{expense.amount}} {{expense.currency }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="getStatusClass(expense.status)"
                >
                  {{ getStatusLabel(expense.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div v-if="expense.picture_path" class="flex items-center">
                  <PhotoIcon class="h-5 w-5 text-green-500 mr-2" />
                  <button
                    @click="handleViewReceipt(expense)"
                    class="text-sm text-primary-600 hover:text-primary-900">
                    Voir
                  </button>
                </div>
                <span v-else class="text-sm text-gray-400">Aucun</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right">
                <DropdownButton
                  button-text="Actions"
                  :items="[
                    { label: 'Voir', type: 'router-link', to: `/expenses/${expense.id}/show`, colorClass: 'text-primary-600' },
                    { label: 'Modifier', type: 'router-link', to: `/expenses/${expense.id}/edit`, colorClass: 'text-yellow-600' },
                    { label: 'Supprimer', action: () => deleteExpense(expense), colorClass: 'text-red-600' }
                  ]"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { computed } from 'vue'
  import { useExpenseStore } from '../../stores/expenses'
  import { PhotoIcon } from '@heroicons/vue/24/outline'
  import {  DocumentTextIcon } from '@heroicons/vue/24/outline'
  import { useExpenseView } from '../../composables/useExpenseView'
  import DropdownButton from '../../components/ui/DropdownButton.vue'
  import { getImageRealUrl } from '../../services/api'

  const expenseStore = useExpenseStore()
  const { deleteExpense} = useExpenseView()
 /*  const {  formatCurrency } = useExpenseView() */
  const { formatDate } = useExpenseView()

  const filteredExpenses = computed(() => expenseStore.expenses)

  const getStatusClass = (status: string) => {
    const classes = {
      draft: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      paid: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    }
    return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      draft: 'Brouillon',
      pending: 'En attente',
      approved: 'Approuvé',
      paid: 'Payé',
      rejected: 'Rejeté'
    }
    return labels[status as keyof typeof labels] || 'Inconnu'
  }

  defineProps<{
    showCameraModal: boolean
    showReceiptModal: boolean
    selectedReceipt: { url: string; description: string } | null
  }>()

  const emit = defineEmits(['update:show-camera-modal', 'update:show-receipt-modal', 'update:selected-receipt'])

  const handleViewReceipt = (expense: any) => {
    const imageUrl = getImageRealUrl(expense.picture_path)
    console.log('URL générée pour le reçu:', imageUrl)
    if (!imageUrl) {
      console.error('URL invalide pour le reçu:', expense.picture_path)
      return
    }
    emit('update:selected-receipt', { url: imageUrl, description: expense.description || 'Reçu' })
    emit('update:show-receipt-modal', true)
  }
  </script>
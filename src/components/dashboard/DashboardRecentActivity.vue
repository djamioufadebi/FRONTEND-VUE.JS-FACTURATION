<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Factures récentes</h3>
          <router-link to="/invoices" class="text-sm text-primary-600 hover:text-primary-500">
            Voir tout
          </router-link>
        </div>
      </div>
      <div class="card-body">
        <div v-if="recentInvoices.length === 0" class="text-center py-8">
          <DocumentTextIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-sm text-gray-500">Aucune facture récente</p>
          <router-link to="/invoices/create" class="mt-2 inline-flex items-center text-sm text-primary-600 hover:text-primary-500">
            Créer une facture
          </router-link>
        </div>
        <div v-else class="space-y-4">
          <div v-for="invoice in recentInvoices" :key="invoice.id" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div>
              <p class="font-medium text-gray-900">{{ invoice.invoice_number }}</p>
              <p class="text-sm text-gray-500">{{ invoice.client?.name }}</p>
            </div>
            <div class="text-right">
              <p class="font-medium text-gray-900">{{ formatCurrency(invoice.total) }}</p>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusClass(invoice.status)">
                {{ getStatusLabel(invoice.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Dépenses récentes</h3>
          <router-link to="/expenses" class="text-sm text-primary-600 hover:text-primary-500">
            Voir tout
          </router-link>
        </div>
      </div>
      <div class="card-body">
        <div v-if="recentExpenses.length === 0" class="text-center py-8">
          <CurrencyDollarIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-sm text-gray-500">Aucune dépense récente</p>
          <router-link to="/expenses/create" class="mt-2 inline-flex items-center text-sm text-primary-600 hover:text-primary-500">
            Ajouter une dépense
          </router-link>
        </div>
        <div v-else class="space-y-4">
          <div v-for="expense in recentExpenses" :key="expense.id" class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div>
              <p class="font-medium text-gray-900">{{ expense.description }}</p>
              <p class="text-sm text-gray-500">{{ expense.supplier || 'Fournisseur non spécifié' }}</p>
            </div>
            <div class="text-right">
              <p class="font-medium text-gray-900">{{ formatCurrency(expense.amount) }}</p>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="getCategoryInfo(expense.category).color">
                {{ getCategoryInfo(expense.category).name }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineProps } from 'vue'
import { useExpenseStore } from '../../stores/expenses'
import {
  DocumentTextIcon,
  CurrencyDollarIcon
} from '@heroicons/vue/24/outline'

const props = defineProps<{
  recentInvoices: any[]
  recentExpenses: any[]
  formatCurrency: (amount: number) => string
  getStatusClass: (status: string) => string
  getStatusLabel: (status: string) => string
  getCategoryInfo: (category: string) => { name: string; color: string }
}>()

const expenseStore = useExpenseStore()
const { getCategoryInfo } = expenseStore
</script>
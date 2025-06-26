<!-- <template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Rapport des factures</h3>
      </div>
      <div class="card-body">
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Total des factures:</span>
            <span class="text-lg font-bold text-gray-900">{{ reportData.invoices?.count ?? 0 }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Montant total:</span>
            <span class="text-lg font-bold text-gray-900">{{ formatCurrency(reportData.invoices?.total ?? 0) }}</span>
          </div>
          <div class="mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Par statut:</h4>
            <div class="space-y-2">
              <div v-for="(data, status) in reportData.invoices?.by_status ?? {}" :key="status" class="flex justify-between items-center text-sm">
                <span class="capitalize">{{ getStatusLabel(status) }}:</span>
                <span>{{ data?.count ?? 0 }} ({{ formatCurrency(data?.total ?? 0) }})</span>
              </div>
            </div>
          </div>
          <div class="mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Par client:</h4>
            <div class="space-y-2 max-h-32 overflow-y-auto">
              <div v-for="client in reportData.invoices?.by_client ?? []" :key="client.client_name" class="flex justify-between items-center text-sm">
                <span>{{ client.client_name }}</span>
                <span>{{ client.count ?? 0 }} ({{ formatCurrency(client.total ?? 0) }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Rapport des dépenses</h3>
      </div>
      <div class="card-body">
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Total des dépenses:</span>
            <span class="text-lg font-bold text-gray-900">{{ reportData.expenses?.count ?? 0 }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Montant total:</span>
            <span class="text-lg font-bold text-gray-900">{{ formatCurrency(reportData.expenses?.total ?? 0) }}</span>
          </div>
          <div class="mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Par catégorie:</h4>
            <div class="space-y-2">
              <div v-for="(data, category) in reportData.expenses?.by_category ?? {}" :key="category" class="flex justify-between items-center text-sm">
                <span>{{ getCategoryName(category) }}:</span>
                <span>{{ data?.count ?? 0 }} ({{ formatCurrency(data?.total ?? 0) }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'
defineProps<{
  reportData: ReportData
}>()
const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
const getStatusLabel = (status: string) => {
  const labels = { draft: 'Brouillon', sent: 'Envoyée', paid: 'Payée', overdue: 'Échue' }
  return labels[status as keyof typeof labels] || status
}
const getCategoryName = (categoryId: string) => categoryId
</script>

<style scoped>

</style> -->
<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Rapport des factures</h3>
      </div>
      <div class="card-body">
        <div class="space-y-4" v-if="reportData.invoices.count > 0">
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Total des factures:</span>
            <span class="text-lg font-bold text-gray-900">{{ reportData.invoices.count }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Montant total:</span>
            <span class="text-lg font-bold text-gray-900">{{ formatCurrency(reportData.invoices.total) }}</span>
          </div>
          <div class="mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Par statut:</h4>
            <div class="space-y-2">
              <div v-for="(data, status) in reportData.invoices.by_status" :key="status" class="flex justify-between items-center text-sm">
                <span class="capitalize">{{ getStatusLabel(status) }}:</span>
                <span>{{ data.count }} ({{ formatCurrency(data.total) }})</span>
              </div>
            </div>
          </div>
          <div class="mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Par client:</h4>
            <div class="space-y-2 max-h-32 overflow-y-auto">
              <div v-for="client in reportData.invoices.by_client" :key="client.client_name" class="flex justify-between items-center text-sm">
                <span>{{ client.client_name }}</span>
                <span>{{ client.count }} ({{ formatCurrency(client.total) }})</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-center text-gray-500 py-4">
          Aucune facture trouvée pour cette période.
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Rapport des dépenses</h3>
      </div>
      <div class="card-body">
        <div class="space-y-4" v-if="reportData.expenses.count > 0">
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Total des dépenses:</span>
            <span class="text-lg font-bold text-gray-900">{{ reportData.expenses.count }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-sm font-medium text-gray-600">Montant total:</span>
            <span class="text-lg font-bold text-gray-900">{{ formatCurrency(reportData.expenses.total) }}</span>
          </div>
          <div class="mt-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Par catégorie:</h4>
            <div class="space-y-2">
              <div v-for="(data, category) in reportData.expenses.by_category" :key="category" class="flex justify-between items-center text-sm">
                <span>{{ getCategoryName(category) }}:</span>
                <span>{{ data.count }} ({{ formatCurrency(data.total) }})</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-center text-gray-500 py-4">
          Aucune dépense trouvée pour cette période.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'
defineProps<{
  reportData: ReportData
}>()
const formatCurrency = (amount: number) => new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' }).format(amount)
const getStatusLabel = (status: string) => {
  const labels = { draft: 'Brouillon', sent: 'Envoyée', paid: 'Payée', overdue: 'Échue' }
  return labels[status as keyof typeof labels] || status
}
const getCategoryName = (categoryId: string) => categoryId // Ajuster si categories sont gérées côté back
</script>

<style scoped>
/* Styles hérités */
</style>
<template>
    <div class="space-y-4 p-4 mb-4">
      <div v-if="loading" class="flex items-center justify-center py-4">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
        <span class="ml-2 text-gray-600">Chargement...</span>
      </div>
      <div v-else-if="invoices.length > 0" class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="py-2 px-4 text-left font-semibold text-gray-900">Numéro</th>
              <th class="py-2 px-4 text-left font-semibold text-gray-900">Client</th>
              <th class="py-2 px-4 text-left font-semibold text-gray-900">Date</th>
              <th class="py-2 px-4 text-left font-semibold text-gray-900">Statut</th>
              <th class="py-2 px-4 text-left font-semibold text-gray-900">Montant</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="invoice in invoices" :key="invoice.id" class="border-t">
              <td class="py-2 px-4 text-gray-900">{{ invoice.invoice_number }}</td>
              <td class="py-2 px-4 text-gray-900">{{ invoice.client.name }}</td>
              <td class="py-2 px-4 text-gray-900">{{ formatDate(invoice.issue_date) }}</td>
              <td class="py-2 px-4 text-gray-900">{{ invoice.status }}</td>
              <td class="py-2 px-4 text-gray-900">{{ invoice.total }}</td>
            </tr>
          </tbody>
        </table>
        <pagination
          :total-items="pagination.total"
          :items-per-page="parseInt(filters.per_page)"
          :current-page="currentPage"
          @update:current-page="fetchInvoices"
        />
      </div>
      <p v-else-if="error" class="text-red-500 text-center py-4">{{ error }}</p>
      <p v-else class="text-gray-500 text-center py-4">Aucune facture trouvée.</p>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, onMounted, watch } from 'vue'
  import { useAuthStore } from '../../stores/auth'
  import Pagination from '../../components/ui/Pagination.vue'

  defineProps<{
    invoiceId?: number
  }>()

  const invoices = ref<any[]>([])
  const pagination = ref<{ links: any[]; total: number; per_page: number; current_page: number }>({
    links: [],
    total: 0,
    per_page: 10,
    current_page: 1,
  })
  const currentPage = ref(1)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filters = ref({
    start_date: '',
    end_date: '',
    issue_date: '',
    due_date: '',
    client_id: '',
    user_id: '',
    status: '',
    min_amount: '',
    max_amount: '',
    type: '',
    per_page: '10',
    sort_by: 'issue_date',
    sort_order: 'desc',
  })

  const fetchInvoices = async (page: number = 1) => {
    loading.value = true
    error.value = null
    let params = new URLSearchParams() // Déclaration en dehors du try-catch
    try {
      Object.entries(filters.value).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })
      params.append('page', page.toString())

      const response = await fetch(`/api/v1/invoices/history?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${useAuthStore().token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`Erreur HTTP: ${response.status} - ${response.statusText} - ${text.substring(0, 100)}`)
      }

      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Réponse non JSON reçue de l\'API')
      }

      const data = await response.json()
      if (!data.data || !data.meta) {
        throw new Error('Structure de réponse inattendue de l\'API')
      }

      invoices.value = data.data
      pagination.value = {
        links: data.links || [],
        total: data.meta.total || 0,
        per_page: data.meta.per_page || 10,
        current_page: data.meta.current_page || 1,
      }
      currentPage.value = data.meta.current_page || 1
    } catch (err: any) {
      error.value = `Erreur lors de la récupération des factures: ${err.message}`
      console.error('Détails de l\'erreur:', err)
      if (err.message.includes('Unexpected token')) {
        const debugResponse = await fetch(`/api/v1/invoices/history?${params.toString()}`, {
          headers: { Authorization: `Bearer ${useAuthStore().token}` },
        })
        console.log('Réponse brute:', await debugResponse.text())
      }
    } finally {
      loading.value = false
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-CA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  watch(() => filters.value, () => fetchInvoices(currentPage.value), { deep: true })
  onMounted(() => fetchInvoices())
  </script>
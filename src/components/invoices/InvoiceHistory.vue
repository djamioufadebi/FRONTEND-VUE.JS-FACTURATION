<template>
  <div class="space-y-4">
    <div v-if="loading" class="flex items-center justify-center py-4">
      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
      <span class="ml-2 text-gray-600">Chargement...</span>
    </div>
    <div v-else-if="history.length > 0" class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="bg-gray-50">
          <tr>
            <th class="py-2 px-4 text-left font-semibold text-gray-900">Date</th>
            <th class="py-2 px-4 text-left font-semibold text-gray-900">Action</th>
            <th class="py-2 px-4 text-left font-semibold text-gray-900">Utilisateur</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in history" :key="entry.id" class="border-t">
            <td class="py-2 px-4 text-gray-900">{{ formatDate(entry.created_at) }}</td>
            <td class="py-2 px-4 text-gray-900">{{ entry.action }}</td>
            <td class="py-2 px-4 text-gray-900">{{ entry.user.name }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="text-gray-500 text-center py-4">Aucun historique disponible.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '../../stores/auth'

const props = defineProps<{
  invoiceId: number
}>()

const history = ref<any[]>([])
const loading = ref(false)

const fetchHistory = async () => {
  loading.value = true
  try {
    const response = await fetch(`/api/v1/history?invoice_id=${props.invoiceId}`, {
      headers: { Authorization: `Bearer ${useAuthStore().token}` },
    })
    if (response.ok) {
      const data = await response.json()
      history.value = data.data || []
    }
  } catch (error) {
    console.error('Erreur lors de la récupération de l’historique:', error)
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

watch(() => props.invoiceId, fetchHistory, { immediate: true })
onMounted(fetchHistory)
</script>
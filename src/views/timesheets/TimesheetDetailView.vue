<template>
  <div class="container mx-auto p-4 sm:p-6 max-w-4xl">
    <div v-if="loading" class="flex items-center justify-center h-64">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <span class="ml-2 text-gray-600">Chargement...</span>
    </div>
    <div v-else-if="error" class="text-center text-red-500 p-4 bg-red-50 rounded-lg">
      {{ error }}
    </div>
    <div v-else-if="timesheet" class="bg-white shadow-lg rounded-lg overflow-hidden">
      <!-- Header -->
      <div class="bg-blue-600 text-white p-4 sm:p-6">
        <h3 class="text-xl sm:text-2xl font-semibold">Détails de la Feuille de Temps #{{ timesheet.id }}</h3>
        <p class="text-sm mt-1">Statut: <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" :class="getStatusClass(timesheet.status)">{{ getStatusLabel(timesheet.status) }}</span></p>
      </div>

      <!-- General Info -->
      <div class="p-4 sm:p-6 space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <h4 class="text-lg font-medium text-gray-700">Informations Générales</h4>
            <div class="mt-2 space-y-2 text-sm text-gray-600">
              <p><strong>Date :</strong> {{ formatDate(timesheet.date) }}</p>
              <p><strong>Heures Totales :</strong> {{ timesheet.total_hours }}h</p>
              <p><strong>Montant Total :</strong> {{ formatCurrency(parseFloat(timesheet.total_amount)) }}</p>
              <p><strong>Facturable :</strong> {{ timesheet.is_billable ? 'Oui' : 'Non' }}</p>
              <p><strong>Description :</strong> {{ timesheet.description || 'Aucune' }}</p>
              <p><strong>Commentaire Global :</strong> {{ timesheet.global_comment || 'Aucun' }}</p>
            </div>
          </div>
          <div>
            <h4 class="text-lg font-medium text-gray-700">Horaires</h4>
            <div class="mt-2 space-y-2 text-sm text-gray-600">
              <p><strong>Début :</strong> {{ timesheet.start_time || 'N/A' }}</p>
              <p><strong>Fin :</strong> {{ timesheet.end_time || 'N/A' }}</p>
              <p><strong>Créé le :</strong> {{ formatDateTime(timesheet.created_at) }}</p>
              <p><strong>Mis à jour le :</strong> {{ formatDateTime(timesheet.updated_at) }}</p>
            </div>
          </div>
        </div>

        <!-- User Info -->
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="text-lg font-medium text-gray-700 mb-2">Utilisateur</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
            <p><strong>Nom :</strong> {{ timesheet.user.first_name }} {{ timesheet.user.last_name }}</p>
            <p><strong>Email :</strong> {{ timesheet.user.email }}</p>
            <p><strong>Comptable :</strong> {{ timesheet.user.accountant_email || 'N/A' }}</p>
            <p><strong>Actif :</strong> {{ timesheet.user.is_active ? 'Oui' : 'Non' }}</p>
          </div>
        </div>

        <!-- Client Info -->
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="text-lg font-medium text-gray-700 mb-2">Client</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
            <p><strong>Nom :</strong> {{ timesheet.client.name }}</p>
            <p><strong>Email :</strong> {{ timesheet.client.email }}</p>
            <p><strong>Téléphone :</strong> {{ timesheet.client.phone }}</p>
            <p><strong>Adresse :</strong> {{ timesheet.client.address }}, {{ timesheet.client.city }}, {{ timesheet.client.postal_code }}, {{ timesheet.client.country }}</p>
            <p><strong>Taux Horaire :</strong> {{ timesheet.client.hourly_rate_formatted }}</p>
            <p><strong>Statut :</strong> {{ timesheet.client.status }}</p>
          </div>
        </div>

        <!-- Entries Section (Collapsible) -->
        <div class="bg-gray-50 p-4 rounded-lg">
          <h4 class="text-lg font-medium text-gray-700 mb-2 flex justify-between items-center cursor-pointer" @click="isEntriesOpen = !isEntriesOpen">
            Entrées ({{ timesheet.entries.length }})
            <span :class="{'transform rotate-180': isEntriesOpen}" class="transition-transform">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </h4>
          <transition name="slide">
            <div v-if="isEntriesOpen" class="mt-4 space-y-4">
              <div v-for="(entry, index) in timesheet.entries" :key="entry.id" class="bg-white p-3 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
                <div class="flex justify-between items-center">
                  <span class="text-sm font-medium text-gray-700">Entrée #{{ index + 1 }}</span>
                  <span class="text-xs text-gray-500">{{ formatDate(entry.date) }}</span>
                </div>
                <div class="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                  <p><strong>Heures :</strong> {{ entry.hours }}h</p>
                  <p><strong>Total :</strong> {{ formatCurrency(parseFloat(entry.total.replace(/,/g, ''))) }}</p>
                  <p><strong>Taux Horaire :</strong> {{ formatCurrency(parseFloat(entry.hourly_rate.replace(/,/g, ''))) }}</p>
                  <p><strong>Facturable :</strong> {{ entry.is_billable ? 'Oui' : 'Non' }}</p>
                  <p><strong>Début :</strong> {{ entry.start_time }}</p>
                  <p><strong>Fin :</strong> {{ entry.end_time }}</p>
                  <p><strong>Statut :</strong> {{ getStatusLabel(entry.status) }}</p>
                </div>
              </div>
            </div>
          </transition>
        </div>

        <!-- Actions -->
        <div class="flex justify-end space-x-4 p-4 bg-gray-50 rounded-lg">
          <button @click="$router.push('/timesheets')" class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Retour</button>
          <button @click="editTimesheet" class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md">Modifier</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTimesheetStore } from '../../stores/timesheets'

const router = useRouter()
const route = useRoute()
const timesheetStore = useTimesheetStore()
const isEntriesOpen = ref(true)
const loading = ref(true)
const error = ref<string | null>(null)
const timesheet = ref<any>(null)

const fetchTimesheet = async (id: number) => {
  loading.value = true
  error.value = null
  try {
    const data = await timesheetStore.fetchTimesheet(id)
    timesheet.value = data
  } catch (err) {
    error.value = 'Erreur lors de la récupération des détails du timesheet'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const id = parseInt(route.params.id as string, 10)
  if (id) {
    fetchTimesheet(id)
  } else {
    error.value = 'ID de timesheet invalide'
    loading.value = false
  }
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatDateTime = (dateTime: string) => {
  return new Date(dateTime).toLocaleString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: timesheet.value?.client.currency || 'XOF'
  }).format(amount)
}

const getStatusClass = (status: string) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    invoiced: 'bg-purple-100 text-purple-800'
  }
  return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const labels = {
    draft: 'Brouillon',
    submitted: 'Soumise',
    approved: 'Approuvée',
    invoiced: 'Facturée'
  }
  return labels[status as keyof typeof labels] || status
}

const editTimesheet = () => {
  router.push(`/timesheets/${timesheet.value.id}/edit`)
}
</script>

<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: max-height 0.3s ease-in-out, opacity 0.3s ease-in-out;
}
.slide-enter-from, .slide-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
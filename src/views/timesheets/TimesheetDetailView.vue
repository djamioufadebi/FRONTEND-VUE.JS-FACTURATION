<template>
  <div class="p-4 sm:p-6 dark:bg-gray-800 dark:text-white">
    <div v-if="loading" class="flex items-center justify-start h-64">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700"></div>
      <span class="ml-3 text-gray-600 font-medium">Chargement en cours...</span>
    </div>
    <div v-else-if="error" class="p-2 sm:p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 dark:text-white">
      {{ error }}
    </div>
    <div v-else-if="timesheet" class="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:text-white">
      <!-- Header -->
      <div class="bg-blue-700 text-white p-2 sm:p-4">
        <h3 class="text-2xl sm:text-lg font-semibold tracking-tight dark:text-white">Détails de la Feuille de Temps #{{ timesheet.id }}</h3>
        <p class="text-sm mt-2 dark:text-white">Statut: <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold dark:text-white" :class="getStatusClass(timesheet.status)">{{ getStatusLabel(timesheet.status) }}</span></p>
      </div>
      <!-- General Info -->
      <div class="p-2 sm:p-4 space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h4 class="text-xl font-semibold text-gray-800 dark:text-white">Informations Générales</h4>
            <div class="mt-2 space-y-2 text-sm text-gray-600">
              <p><strong class="text-gray-900 dark:text-white">Date :</strong> {{ formatDate(timesheet.date) }}</p>
              <p><strong class="text-gray-900 dark:text-white">Heures Totales :</strong> {{ timesheet.total_hours }}h</p>
              <p><strong class="text-gray-900 dark:text-white">Montant Total :</strong> {{ formatCurrency(parseFloat(timesheet.total_amount)) }}</p>
              <p><strong class="text-gray-900 dark:text-white">Facturable :</strong> {{ timesheet.is_billable ? 'Oui' : 'Non' }}</p>
              <p><strong class="text-gray-900 dark:text-white">Facturée :</strong> {{ timesheet.invoiced ? 'Oui' : 'Non' }}</p>
              <p><strong class="text-gray-900 dark:text-white">Description :</strong> {{ timesheet.description || 'Aucune' }}</p>
              <p><strong class="text-gray-900 dark:text-white">Commentaire Global :</strong> {{ timesheet.global_comment || 'Aucun' }}</p>
            </div>
          </div>
          <div>
            <h4 class="text-xl font-semibold text-gray-800 dark:text-white">Horaires</h4>
            <div class="mt-2 space-y-2 text-sm text-gray-600">
              <p><strong class="text-gray-900 dark:text-white">Début :</strong> {{ timesheet.start_time || 'N/A' }}</p>
              <p><strong class="text-gray-900 dark:text-white">Fin :</strong> {{ timesheet.end_time || 'N/A' }}</p>
              <p><strong class="text-gray-900 dark:text-white">Créé le :</strong> {{ formatDateTime(timesheet.created_at) }}</p>
            </div>
          </div>
        </div>
        <!-- User Info -->
        <div class="bg-gray-50 p-2 sm:p-4 rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white">
          <h4 class="text-xl font-semibold text-gray-800 mb-3 dark:text-white">Utilisateur</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
            <p><strong class="text-gray-900 dark:text-white">Nom :</strong> {{ timesheet.user.first_name }} {{ timesheet.user.last_name }}</p>
            <p><strong class="text-gray-900 dark:text-white">Email :</strong> {{ timesheet.user.email }}</p>
            <p><strong class="text-gray-900 dark:text-white">Comptable :</strong> {{ timesheet.user.accountant_email || 'N/A' }}</p>
            <p><strong class="text-gray-900 dark:text-white">Actif :</strong> {{ timesheet.user.is_active ? 'Oui' : 'Non' }}</p>
          </div>
        </div>
        <!-- Client Info -->
        <div class="bg-gray-50 p-2 sm:p-4 rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white">
          <h4 class="text-xl font-semibold text-gray-800 mb-3 dark:text-white">Client</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
            <p><strong class="text-gray-900 dark:text-white">Nom :</strong> {{ timesheet.client.name }}</p>
            <p><strong class="text-gray-900 dark:text-white">Email :</strong> {{ timesheet.client.email }}</p>
            <p><strong class="text-gray-900 dark:text-white">Téléphone :</strong> {{ timesheet.client.phone }}</p>
            <p><strong class="text-gray-900 dark:text-white">Adresse :</strong> {{ timesheet.client.address }}, {{ timesheet.client.city }}, {{ timesheet.client.postal_code }}, {{ timesheet.client.country }}</p>
            <p><strong class="text-gray-900 dark:text-white">Taux Horaire :</strong> {{ timesheet.client.hourly_rate_formatted }}</p>
            <p><strong class="text-gray-900 dark:text-white">Statut :</strong> {{ timesheet.client.status }}</p>
          </div>
        </div>
        <!-- Entries Section (Collapsible) -->
        <div class="bg-gray-50 p-2 sm:p-4 rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white">
          <h4 class="text-xl font-semibold text-gray-800 mb-3 flex justify-between items-center cursor-pointer dark:text-white" @click="isEntriesOpen = !isEntriesOpen">
            Entrées ({{ timesheet.entries.length }})
            <span :class="{'transform rotate-180': isEntriesOpen}" class="transition-transform duration-200">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </h4>
          <transition name="slide">
            <div v-if="isEntriesOpen" class="mt-5 space-y-5">
              <div v-for="(entry, index) in timesheet.entries" :key="entry.id" class="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-700 hover:bg-gray-50 transition-colors duration-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                <div class="flex justify-between items-center">
                  <span class="text-base font-medium text-gray-800 dark:text-white">Entrée #{{ index + 1 }}</span>
                  <span class="text-xs sm:text-sm text-gray-500 dark:text-white">{{ formatDate(entry.date) }}</span>
                </div>
                <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600">
                  <p><strong class="text-gray-900 dark:text-white">Heures :</strong> {{ entry.hours }}h</p>
                  <p><strong class="text-gray-900 dark:text-white">Total :</strong> {{ formatCurrency(parseFloat(entry.total.replace(/,/g, ''))) }}</p>
                  <p><strong class="text-gray-900 dark:text-white">Taux Horaire :</strong> {{ formatCurrency(parseFloat(entry.hourly_rate.replace(/,/g, ''))) }}</p>
                  <p><strong class="text-gray-900 dark:text-white">Facturable :</strong> {{ entry.is_billable ? 'Oui' : 'Non' }}</p>
                </div>
              </div>
            </div>
          </transition>
        </div>
        <!-- Actions -->
        <div class="p-2 sm:p-4 bg-gray-50 rounded-lg border-t border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-white">
          <div class="flex justify-end space-x-6">
            <button @click="$router.push('/timesheets')" class="px-5 py-2.5 text-sm font-semibold text-gray-800 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200">Retour</button>
            <!-- <button @click="editTimesheet" class="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm transition-colors duration-200">Modifier</button> -->
            <button v-if="!timesheet.invoiced && timesheet.is_billable" @click="generateInvoice" class="px-5 py-2.5 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-sm transition-colors duration-200">Facturer</button>
            <button v-if="timesheet.invoiced" @click="downloadPDF" class="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors duration-200">Télécharger facture</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useTimesheetStore } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'
import { api } from '../../services/api'
/* import { api } from '../../services/api' */

/* const router = useRouter() */
const route = useRoute()
const timesheetStore = useTimesheetStore()
const toastStore = useToastStore()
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
    invoiced: 'bg-amber-100 text-amber-800'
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

const generateInvoice = async () => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    try {
      const invoice = await timesheetStore.generateTimesheetInvoice(timesheet.value.id, false)
      if (invoice && invoice.id) {
        timesheet.value.invoiced = true   
        toastStore.showToast('Facture générée avec succès !', 'success')
        await timesheetStore.fetchTimesheet(timesheet.value.id)   
      } else {
        toastStore.showToast('Échec de la génération de la facture', 'error')
      }

    } catch (err) {
      toastStore.showToast('Erreur lors de la génération de la facture', 'error')
    }
  }
}

const downloadPDF = async () => {
  try {
    // Vérifier si une facture est associée (via timesheet.invoiced)
    if (!timesheet.value.invoiced) {
      toastStore.showToast('Aucune facture générée pour ce timesheet', 'error');
      return;
    }

    // Récupérer l'ID de la facture (via la relation ou une API dédiée si nécessaire)
    const response = await api.get(`/timesheets/${timesheet.value.id}/invoice`, {
      responseType: 'json',
    });
    const invoice = response.data.data;
    if (!invoice || !invoice.id) {
      throw new Error('Aucune facture associée trouvée');
    }

    // Télécharger le PDF
    const pdfResponse = await api.get(`/timesheets/invoice/${invoice.id}/download`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice_${invoice.invoice_number || invoice.id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toastStore.showToast('Téléchargement de la facture réussi !', 'success');
  } catch (err: any) {
    console.error('Erreur lors du téléchargement:', err);
    toastStore.showToast(`Échec du téléchargement de la facture: ${err.response?.data?.message || err.message || 'Erreur inconnue'}`, 'error');
  }
};

// const downloadPDF = async () => {
//   try {
//     const response = await api.get(`/timesheets/${timesheet.value.id}/invoice`, {
//       responseType: 'json',
//     })
//     const invoice = response.data.data
//     if (!invoice || !invoice.id) {
//       throw new Error('Aucune facture associée trouvée')
//     }

//     const pdfResponse = await api.get(`/timesheets/invoice/${invoice.id}/download`, {
//       responseType: 'blob',
//     })
//     const url = window.URL.createObjectURL(new Blob([pdfResponse.data]))
//     const link = document.createElement('a')
//     link.href = url
//     link.setAttribute('download', `invoice_${invoice.invoice_number || invoice.id}.pdf`)
//     document.body.appendChild(link)
//     link.click()
//     link.remove()
//     toastStore.showToast('Téléchargement de la facture réussi !', 'success')
//   } catch (err: any) {
//     console.error('Erreur lors du téléchargement:', err)
//     toastStore.showToast(`Échec du téléchargement de la facture: ${err.message || 'Erreur inconnue'}`, 'error')
//   }
// } 
</script>

<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: max-height 0.4s ease-in-out, opacity 0.4s ease-in-out;
}
.slide-enter-from, .slide-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
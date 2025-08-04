<template>
  <div class="card w-full">
    <div class="card-header flex justify-between items-center p-4 sm:p-6">
      <h3 class="text-lg font-medium text-gray-900">
        Feuilles de temps ({{ filteredTimesheets.length }})
      </h3>
      <button
        @click="navigateToCreate"
        class="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 ease-in-out disabled:opacity-50"
        :disabled="loading"
        aria-label="Créer une nouvelle feuille de temps"
      >
        <PlusIcon class="h-5 w-5 mr-2" />
        Nouvelle Feuille
      </button>
    </div>
    <div class="p-1 sm:p-6">
      <!-- Permanent Filters Section -->
      <div class="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
        <TimesheetFilters />
      </div>
      <!-- Content Section -->
      <div v-if="loading" class="card-body p-0">
        <div class="flex items-center justify-center py-4 sm:py-6" role="status">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Chargement...</span>
        </div>
      </div>
      <div v-else-if="filteredTimesheets.length === 0" class="card-body p-0 text-center">
        <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-lg text-gray-900">Aucune feuille de temps</p>
        <p class="text-gray-500">Créez votre première feuille de temps</p>
        <button
          @click="navigateToCreate"
          class="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
          aria-label="Créer une feuille de temps"
        >
          Créer feuille de temps
        </button>
      </div>
      <div v-else class="overflow-x-auto">
        <div class="card-body p-0">
          <table class="min-w-full divide-y divide-gray-100">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-3 py-1 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th class="px-3 py-1 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  Heures totales
                </th>
                <th class="px-3 py-1 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th class="px-3 py-1 text-left text-xs font-normal text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th class="px-3 py-1 text-right text-xs font-normal text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-100">
              <tr v-for="timesheet in filteredTimesheets" :key="timesheet.id" class="hover:bg-gray-50 transition-colors">
                <td class="px-3 py-2 whitespace-nowrap">
                  <div class="text-xs font-medium text-gray-900">
                    <router-link
                      :to="`/timesheets/${timesheet.id}/show`"
                      class="text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {{ timesheet.date }}
                    </router-link>
                  </div>
                  <div class="text-xs text-gray-500">
                    {{ timesheet.entries.length }} entrée{{ timesheet.entries.length === 1 ? '' : 's' }}
                  </div>
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-xs text-gray-900">
                  {{ timesheet.total_hours }}h
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                  {{ formatCurrency(timesheet.is_billable ? timesheet.total_amount : 0) }}
                </td>
                <td class="px-3 py-2 whitespace-nowrap">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                    :class="getStatusClass(timesheet.status)"
                  >
                    {{ getStatusLabel(timesheet.status) }}
                  </span>
                </td>
                <td class="px-3 py-2 whitespace-nowrap text-right">
                  <div class="flex items-center justify-end space-x-2">
                     <DropdownButton
                        button-text="Actions"
                        :items="[
                            { label: 'Voir', type: 'router-link', to: `/timesheets/${timesheet.id}/show` },
                            { label: 'Supprimer', action: () => deleteTimesheet(timesheet.id), colorClass: 'text-red-600' },
                            ...(timesheet.status !== 'paid' && timesheet.is_billable && !timesheet.invoiced
                            ? [{ label: 'Facturer', action: () => generateInvoice(timesheet), colorClass: 'text-green-600' }]
                            : []),
                        ]"
                        class="w-28"
                        />
                    <!-- <DropdownButton
                        button-text="Actions"
                        :items="[
                            { label: 'Voir', type: 'router-link', to: `/timesheets/${timesheet.id}/show` },
                            { label: 'Supprimer', action: () => deleteTimesheet(timesheet.id), colorClass: 'text-red-600' },
                            ...(timesheet.status !== 'paid' && timesheet.is_billable && !timesheet.invoiced
                            ? [{ label: 'Facturer', action: () => generateInvoice(timesheet), colorClass: 'text-green-600' }]
                            : []),
                            ...(timesheet.invoiced
                            ? [{ label: 'Télécharger facture', action: () => downloadPDF(timesheet.id), colorClass: 'text-blue-600' }]
                            : []),
                        ]"
                        class="w-28"
                    /> -->
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="flex justify-between items-center mt-3">
            <select
              v-model="perPage"
              @change="setPerPage(perPage)"
              class="border-gray-300 rounded-md shadow-sm text-xs focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            >
              <option v-for="pageSize in [5, 10, 20, 50]" :key="pageSize" :value="pageSize">{{ pageSize }} par page</option>
            </select>
            <div class="flex space-x-1">
              <button
                @click="setPage(currentPage - 1)"
                :disabled="currentPage === 1"
                class="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                aria-label="Page précédente"
              >
                Précédent
              </button>
              <button
                @click="setPage(currentPage + 1)"
                :disabled="filteredTimesheets.length < perPage"
                class="px-2 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
                aria-label="Page suivante"
              >
                Suivant
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ClockIcon } from '@heroicons/vue/24/outline'
import { PlusIcon } from '@heroicons/vue/24/outline'
import { defineProps, defineEmits } from 'vue'
import DropdownButton from '../ui/DropdownButton.vue'
import TimesheetFilters from './TimesheetFilters.vue'
import { useRouter } from 'vue-router'
import { useTimesheetStore } from '../../stores/timesheets'
import { TimesheetEntry } from '../../stores/timesheets'
import { useToastStore } from '../../stores/toast'
/* import { api } from '../../services/api' */

const router = useRouter()
const timesheetStore = useTimesheetStore()
const toastStore = useToastStore()

defineProps<{
  filteredTimesheets: {
    id: number
    date: string
    total_hours: number
    is_billable: boolean
    invoiced: boolean
    total_amount: number
    status: string
    client: { hourly_rate?: number; name?: string }
    entries: TimesheetEntry[]
  }[]
  loading: boolean
  formatCurrency: (amount: number) => string
  getStatusClass: (status: string) => string
  getStatusLabel: (status: string) => string
}>()

const emit = defineEmits(['create-new-timesheet', 'generate-invoice'])
const { currentPage } = timesheetStore
const { perPage } = timesheetStore
const { setPage } = timesheetStore
const { setPerPage } = timesheetStore
const { generateTimesheetInvoice } = timesheetStore

const navigateToCreate = () => {
  router.push({ name: 'createTimesheet' })
}

const deleteTimesheet = async (timesheetId: number) => {
  if (confirm('Voulez-vous vraiment supprimer cette feuille de temps ?')) {
    await timesheetStore.deleteTimesheet(timesheetId)
    toastStore.showToast('Feuille de temps supprimée avec succès !', 'success')
  }
}

/* const downloadPDF = async (timesheetId: number) => {
  try {
    // Récupérer l'invoice associée au timesheet
    const response = await api.get(`/timesheets/${timesheetId}/invoice`, {
      responseType: 'json', // Récupérer les détails de l'invoice
    });
    const invoice = response.data.data;
    if (!invoice || !invoice.id) {
      throw new Error('Aucune facture associée trouvée pour ce timesheet');
    }

    // Télécharger le PDF avec l'invoiceId
    const pdfResponse = await api.get(`/timesheets/invoice/${invoice.id}/download`, {
      responseType: 'blob', // Pour gérer le fichier PDF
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
    toastStore.showToast(`Échec du téléchargement de la facture: ${err.message || 'Erreur inconnue'}`, 'error');
  }
}; */


const generateInvoice = async (timesheet: any) => {
  if (confirm('Générer une facture pour cette feuille de temps ?')) {
    const invoice = await generateTimesheetInvoice(timesheet.id, false);
    if (invoice && invoice.id) {
      toastStore.showToast('Facture générée avec succès !', 'success');
      // Rafraîchir la liste des timesheets
      await timesheetStore.fetchTimesheets();
      toastStore.showToast('Facture générée avec succès !', 'success');
    }
    toastStore.showToast('Facture générée avec succès !', 'success');
    /*else {
      toastStore.showToast('Échec de la génération de la facture', 'error');
    }*/
  }
};

</script>



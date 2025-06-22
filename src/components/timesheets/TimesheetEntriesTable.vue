<!-- <template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">Entrées de temps</h3>
        <button @click="addNewEntry" class="btn-primary">
          <PlusIcon class="h-5 w-5 mr-2" />
          Ajouter une entrée
        </button>
      </div>
    </div>
    <div class="card-body">
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 font-medium text-gray-900">Date</th>
              <th class="text-left py-3 px-4 font-medium text-gray-900">Client</th>
              <th class="text-left py-3 px-4 font-medium text-gray-900">Projet</th>
              <th class="text-left py-3 px-4 font-medium text-gray-900">Description</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Heures</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Taux</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Total</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Facturable</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(entry, index) in timesheet.entries" :key="entry.id || index" class="border-b border-gray-100 hover:bg-gray-50">
              <td class="py-3 px-4">
                <input v-if="editingEntry === index" v-model="editForm.date" type="date" class="form-input text-sm" />
                <span v-else class="text-sm text-gray-900">{{ formatDate(entry.date) }}</span>
              </td>
              <td class="py-3 px-4">
                <select v-if="editingEntry === index" v-model="editForm.client_id" class="form-input text-sm" @change="updateHourlyRate">
                  <option value="">Sélectionner</option>
                  <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
                </select>
                <span v-else class="text-sm text-gray-900">{{ getClientName(entry.client_id) }}</span>
              </td>
              <td class="py-3 px-4">
                <input v-if="editingEntry === index" v-model="editForm.project_name" type="text" class="form-input text-sm" placeholder="Nom du projet" />
                <span v-else class="text-sm text-gray-900">{{ entry.project_name || '-' }}</span>
              </td>
              <td class="py-3 px-4">
                <textarea v-if="editingEntry === index" v-model="editForm.description" rows="2" class="form-input text-sm" placeholder="Description du travail"></textarea>
                <span v-else class="text-sm text-gray-900">{{ entry.description }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-if="editingEntry === index" v-model.number="editForm.hours" type="number" min="0" step="0.25" class="form-input text-sm w-20" @input="updateTotal" />
                <span v-else class="text-sm font-medium text-gray-900">{{ entry.hours }}h</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-if="editingEntry === index" v-model.number="editForm.hourly_rate" type="number" min="0" step="0.01" class="form-input text-sm w-24" @input="updateTotal" />
                <span v-else class="text-sm text-gray-900">{{ formatCurrency(entry.hourly_rate) }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(entry.total) }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-if="editingEntry === index" v-model="editForm.is_billable" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                <span v-else>
                  <CheckIcon v-if="entry.is_billable" class="h-5 w-5 text-green-500 mx-auto" />
                  <XMarkIcon v-else class="h-5 w-5 text-red-500 mx-auto" />
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <div v-if="editingEntry === index" class="flex items-center justify-center space-x-1">
                  <button @click="saveEntry" class="text-green-600 hover:text-green-900">
                    <CheckIcon class="h-4 w-4" />
                  </button>
                  <button @click="cancelEdit" class="text-gray-600 hover:text-gray-900">
                    <XMarkIcon class="h-4 w-4" />
                  </button>
                </div>
                <div v-else class="flex items-center justify-center space-x-1">
                  <button @click="editEntry(index)" class="text-primary-600 hover:text-primary-900">
                    <PencilIcon class="h-4 w-4" />
                  </button>
                  <button @click="deleteEntry(index)" class="text-red-600 hover:text-red-900">
                    <TrashIcon class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="showNewEntryForm" class="border-b border-gray-100 bg-blue-50">
              <td class="py-3 px-4">
                <input v-model="newEntry.date" type="date" class="form-input text-sm" />
              </td>
              <td class="py-3 px-4">
                <select v-model="newEntry.client_id" class="form-input text-sm" @change="updateNewEntryRate">
                  <option value="">Sélectionner</option>
                  <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
                </select>
              </td>
              <td class="py-3 px-4">
                <input v-model="newEntry.project_name" type="text" class="form-input text-sm" placeholder="Projet" />
              </td>
              <td class="py-3 px-4">
                <textarea v-model="newEntry.description" rows="2" class="form-input text-sm" placeholder="Description"></textarea>
              </td>
              <td class="py-3 px-4">
                <input v-model.number="newEntry.hours" type="number" min="0" step="0.25" class="form-input text-sm w-20" @input="updateNewEntryTotal" />
              </td>
              <td class="py-3 px-4">
                <input v-model.number="newEntry.hourly_rate" type="number" min="0" step="0.01" class="form-input text-sm w-24" @input="updateNewEntryTotal" />
              </td>
              <td class="py-3 px-4 text-center">
                <span class="text-sm font-medium">{{ formatCurrency(newEntry.total) }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-model="newEntry.is_billable" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center space-x-1">
                  <button @click="saveNewEntry" class="text-green-600 hover:text-green-900">
                    <CheckIcon class="h-4 w-4" />
                  </button>
                  <button @click="cancelNewEntry" class="text-gray-600 hover:text-gray-900">
                    <XMarkIcon class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="timesheet.entries.length === 0 && !showNewEntryForm" class="text-center py-8">
        <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-gray-500">Aucune entrée de temps</p>
        <button @click="addNewEntry" class="mt-2 btn-primary">
          Ajouter la première entrée
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/vue/24/outline'

defineProps<{
  timesheet: any
  clients: any[]
  currentUser: any
  editingEntry: number | null
  showNewEntryForm: boolean
  editForm: any
  newEntry: any
  formatCurrency: (amount: number) => string
  formatDate: (dateString: string) => string
  getClientName: (clientId: number) => string
}>()

const emit = defineEmits([
  'add-new-entry',
  'cancel-new-entry',
  'update-new-entry-rate',
  'update-new-entry-total',
  'save-new-entry',
  'edit-entry',
  'cancel-edit',
  'update-hourly-rate',
  'update-total',
  'save-entry',
  'delete-entry'
])

const addNewEntry = () => emit('add-new-entry')
const cancelNewEntry = () => emit('cancel-new-entry')
const updateNewEntryRate = () => emit('update-new-entry-rate')
const updateNewEntryTotal = () => emit('update-new-entry-total')
const saveNewEntry = () => emit('save-new-entry')
const editEntry = (index: number) => emit('edit-entry', index)
const cancelEdit = () => emit('cancel-edit')
const updateHourlyRate = () => emit('update-hourly-rate')
const updateTotal = () => emit('update-total')
const saveEntry = () => emit('save-entry')
const deleteEntry = (index: number) => emit('delete-entry', index)
</script> -->
<template>
  <div class="card">
    <div class="card-header">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">Entrées de temps</h3>
        <button @click="addNewEntry" class="btn-primary">
          <PlusIcon class="h-5 w-5 mr-2" />
          Ajouter une entrée
        </button>
      </div>
    </div>
    <div class="card-body">
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 font-medium text-gray-900">Date</th>
              <th class="text-left py-3 px-4 font-medium text-gray-900">Client</th>
              <th class="text-left py-3 px-4 font-medium text-gray-900">Projet</th>
              <th class="text-left py-3 px-4 font-medium text-gray-900">Description</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Heures</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Taux</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Total</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Facturable</th>
              <th class="text-center py-3 px-4 font-medium text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(entry, index) in timesheet.entries || []" :key="entry.id || index" class="border-b border-gray-100 hover:bg-gray-50">
              <td class="py-3 px-4">
                <input v-if="editingEntry === index" v-model="editForm.date" type="date" class="form-input text-sm" />
                <span v-else class="text-sm text-gray-900">{{ formatDate(entry.date) }}</span>
              </td>
              <td class="py-3 px-4">
                <select v-if="editingEntry === index" v-model="editForm.client_id" class="form-input text-sm" @change="updateHourlyRate">
                  <option value="">Sélectionner</option>
                  <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
                </select>
                <span v-else class="text-sm text-gray-900">{{ getClientName(entry.client_id) }}</span>
              </td>
              <td class="py-3 px-4">
                <input v-if="editingEntry === index" v-model="editForm.project_name" type="text" class="form-input text-sm" placeholder="Nom du projet" />
                <span v-else class="text-sm text-gray-900">{{ entry.project_name || '-' }}</span>
              </td>
              <td class="py-3 px-4">
                <textarea v-if="editingEntry === index" v-model="editForm.description" rows="2" class="form-input text-sm" placeholder="Description du travail"></textarea>
                <span v-else class="text-sm text-gray-900">{{ entry.description }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-if="editingEntry === index" v-model.number="editForm.hours" type="number" min="0" step="0.25" class="form-input text-sm w-20" @input="updateTotal" />
                <span v-else class="text-sm font-medium text-gray-900">{{ entry.hours }}h</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-if="editingEntry === index" v-model.number="editForm.hourly_rate" type="number" min="0" step="0.01" class="form-input text-sm w-24" @input="updateTotal" :disabled="!currentUser" />
                <span v-else class="text-sm text-gray-900">{{ formatCurrency(entry.hourly_rate) }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(entry.total) }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-if="editingEntry === index" v-model="editForm.is_billable" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                <span v-else>
                  <CheckIcon v-if="entry.is_billable" class="h-5 w-5 text-green-500 mx-auto" />
                  <XMarkIcon v-else class="h-5 w-5 text-red-500 mx-auto" />
                </span>
              </td>
              <td class="py-3 px-4 text-center">
                <div v-if="editingEntry === index" class="flex items-center justify-center space-x-1">
                  <button @click="saveEntry" class="text-green-600 hover:text-green-900">
                    <CheckIcon class="h-4 w-4" />
                  </button>
                  <button @click="cancelEdit" class="text-gray-600 hover:text-gray-900">
                    <XMarkIcon class="h-4 w-4" />
                  </button>
                </div>
                <div v-else class="flex items-center justify-center space-x-1">
                  <button @click="editEntry(index)" class="text-primary-600 hover:text-primary-900">
                    <PencilIcon class="h-4 w-4" />
                  </button>
                  <button @click="deleteEntry(index)" class="text-red-600 hover:text-red-900">
                    <TrashIcon class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="showNewEntryForm" class="border-b border-gray-100 bg-blue-50">
              <td class="py-3 px-4">
                <input v-model="newEntry.date" type="date" class="form-input text-sm" />
              </td>
              <td class="py-3 px-4">
                <select v-model="newEntry.client_id" class="form-input text-sm" @change="updateNewEntryRate">
                  <option value="">Sélectionner</option>
                  <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
                </select>
              </td>
              <td class="py-3 px-4">
                <input v-model="newEntry.project_name" type="text" class="form-input text-sm" placeholder="Projet" />
              </td>
              <td class="py-3 px-4">
                <textarea v-model="newEntry.description" rows="2" class="form-input text-sm" placeholder="Description"></textarea>
              </td>
              <td class="py-3 px-4">
                <input v-model.number="newEntry.hours" type="number" min="0" step="0.25" class="form-input text-sm w-20" @input="updateNewEntryTotal" />
              </td>
              <td class="py-3 px-4">
                <input v-model.number="newEntry.hourly_rate" type="number" min="0" step="0.01" class="form-input text-sm w-24" @input="updateNewEntryTotal" :disabled="!currentUser" />
              </td>
              <td class="py-3 px-4 text-center">
                <span class="text-sm font-medium">{{ formatCurrency(newEntry.total) }}</span>
              </td>
              <td class="py-3 px-4 text-center">
                <input v-model="newEntry.is_billable" type="checkbox" class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
              </td>
              <td class="py-3 px-4 text-center">
                <div class="flex items-center justify-center space-x-1">
                  <button @click="saveNewEntry" class="text-green-600 hover:text-green-900">
                    <CheckIcon class="h-4 w-4" />
                  </button>
                  <button @click="cancelNewEntry" class="text-gray-600 hover:text-gray-900">
                    <XMarkIcon class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="(timesheet.entries || []).length === 0 && !showNewEntryForm" class="text-center py-8">
        <ClockIcon class="mx-auto h-12 w-12 text-gray-400" />
        <p class="mt-2 text-gray-500">Aucune entrée de temps</p>
        <button @click="addNewEntry" class="mt-2 btn-primary">
          Ajouter la première entrée
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, defineProps, defineEmits } from 'vue'
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/vue/24/outline'

defineProps<{
  timesheet: { entries?: any[]; client_id?: number }
  clients: any[]
  currentUser: { hourly_rate?: number } | null
  editingEntry: number | null
  showNewEntryForm: boolean
  editForm: any
  newEntry: any
  formatCurrency: (amount: number) => string
  formatDate: (dateString: string) => string
  getClientName: (clientId: number) => string
}>()

const emit = defineEmits([
  'add-new-entry',
  'cancel-new-entry',
  'update-new-entry-rate',
  'update-new-entry-total',
  'save-new-entry',
  'edit-entry',
  'cancel-edit',
  'update-hourly-rate',
  'update-total',
  'save-entry',
  'delete-entry'
])

const addNewEntry = () => emit('add-new-entry')
const cancelNewEntry = () => emit('cancel-new-entry')
const updateNewEntryRate = () => emit('update-new-entry-rate')
const updateNewEntryTotal = () => emit('update-new-entry-total')
const saveNewEntry = () => emit('save-new-entry')
const editEntry = (index: number) => emit('edit-entry', index)
const cancelEdit = () => emit('cancel-edit')
const updateHourlyRate = () => emit('update-hourly-rate')
const updateTotal = () => emit('update-total')
const saveEntry = () => emit('save-entry')
const deleteEntry = (index: number) => emit('delete-entry', index)

/* onMounted(() => {
  console.log('Props dans TimesheetEntriesTable:', $props)
}) */
</script>

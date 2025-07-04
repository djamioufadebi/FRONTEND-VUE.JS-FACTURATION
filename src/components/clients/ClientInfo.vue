<template>
    <div class="card">
      <div class="card-header border-b border-gray-200 pb-4">
        <h3 class="text-lg sm:text-xl font-medium text-gray-900">Informations</h3>
      </div>
      <div class="card-body p-4 sm:p-6">
        <form v-if="editMode" @submit.prevent="handleUpdate" class="space-y-8">

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="type" class="block text-sm font-medium text-gray-700">Type *</label>
                <select
                    id="type"
                    v-model="editForm.type"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"

                >
                    <option value="">Sélectionner un type</option>
                    <option value="person">Personne</option>
                    <option value="company">Entreprise</option>
                    <option value="other">Autre</option>
                </select>
                </div>
                <div>
                <label for="name" class="block text-sm font-medium text-gray-700">Nom de l'entreprise *</label>
                <input
                    id="name"
                    v-model="editForm.name"
                    type="text"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                    required
                />
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
                <input
                    id="email"
                    v-model="editForm.email"
                    type="email"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                    required
                />
                </div>
                <div>
                <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone</label>
                <input
                    id="phone"
                    v-model="editForm.phone"
                    type="tel"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
                <input
                    id="hourly_rate"
                    v-model.number="editForm.hourly_rate"
                    type="number"
                    step="0.01"
                    min="0"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
                <div>
                <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
                <input
                    id="currency"
                    v-model="editForm.currency"
                    type="text"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="default_weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo par défaut</label>
                <input
                    id="default_weekly_working_hours"
                    v-model.number="editForm.default_weekly_working_hours"
                    type="number"
                    min="0"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
                <div>
                <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo actuelles</label>
                <input
                    id="weekly_working_hours"
                    v-model.number="editForm.weekly_working_hours"
                    type="number"
                    min="0"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
                <select
                    id="status"
                    v-model="editForm.status"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                >
                    <option value="">Sélectionner un statut</option>
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                </select>
                </div>
                <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse</label>
                <input
                    id="address"
                    v-model="editForm.address"
                    type="text"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                />
                </div>
            </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="city" class="block text-sm font-medium text-gray-700">Ville</label>
              <input
                id="city"
                v-model="editForm.city"
                type="text"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
            <div>
              <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
              <input
                id="postal_code"
                v-model="editForm.postal_code"
                type="text"
                class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
              />
            </div>
          </div>

          <div>
            <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
            <input
              id="country"
              v-model="editForm.country"
              type="text"
              class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
            />
          </div>

          <div class="flex items-center justify-end space-x-4 pt-8">
            <button
              type="button"
              @click="$emit('toggle-edit', false)"
              class="btn-secondary px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="btn-primary px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Sauvegarder
            </button>
          </div>
        </form>

        <div v-else class="space-y-6">
          <dl class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <dt class="text-sm font-medium text-gray-500">Type</dt>
              <dd class="mt-1 text-sm text-gray-900">
                <span v-if="client.type === 'person'">Personne</span>
                <span v-else-if="client.type === 'company'">Entreprise</span>
                <span v-else-if="client.type === 'other'">Autre</span>
                <span v-else class="text-gray-500">Non renseigné</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Nom</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.name || 'Non renseigné' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Email</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.email || 'Non renseigné' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.phone || 'Non renseigné' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Taux horaire</dt>
              <dd class="mt-1 text-sm text-gray-900">
                {{ client.hourly_rate !== null && client.hourly_rate !== undefined ? `${client.hourly_rate} ${client.currency || ''}` : 'Non renseigné' }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Devise</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.currency || 'Non renseignée' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Heures hebdo actuelles</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ client.weekly_working_hours || 'Non renseigné' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Statut</dt>
              <dd class="mt-1 text-sm text-gray-900">
                <span v-if="client.status === 'active'">Actif</span>
                <span v-else-if="client.status === 'inactive'">Inactif</span>
                <span v-else class="text-gray-500">Non renseigné</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Adresse</dt>
              <dd class="mt-1 text-sm text-gray-900">
                <div v-if="client.address">
                  {{ client.address }}<br>
                  {{ client.city }}, {{ client.postal_code }}<br>
                  {{ client.country }}
                </div>
                <span v-else class="text-gray-500">Non renseignée</span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Créé le</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(client.created_at) }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
</template>

  <script setup lang="ts">
  import { ref, watch } from 'vue'
  import { formatDate } from '../../utils/date'

  const props = defineProps<{
    client: any
    editMode: boolean
  }>()

  const emit = defineEmits(['update', 'toggle-edit'])

  const editForm = ref({
    type: '',
    name: '',
    email: '',
    phone: '',
    hourly_rate: null as number | null,
    currency: '',
    default_weekly_working_hours: null as number | null,
    weekly_working_hours: null as number | null,
    status: '',
    address: '',
    city: '',
    postal_code: '',
    country: ''
  })

  watch(() => props.editMode, (newEditMode) => {
    if (newEditMode) {
      editForm.value = {
        type: props.client.type || '',
        name: props.client.name || '',
        email: props.client.email || '',
        phone: props.client.phone || '',
        hourly_rate: props.client.hourly_rate || null,
        currency: props.client.currency || '',
        default_weekly_working_hours: props.client.default_weekly_working_hours || null,
        weekly_working_hours: props.client.weekly_working_hours || null,
        status: props.client.status || '',
        address: props.client.address || '',
        city: props.client.city || '',
        postal_code: props.client.postal_code || '',
        country: props.client.country || ''
      }
      console.log('editForm initialisé:', editForm.value)
    }
  })

  const handleUpdate = () => {
    console.log('Validation en cours...', editForm.value)
    if (!editForm.value.name || !editForm.value.email || !editForm.value.type) {
      console.error('Erreur : Les champs Nom, Email et Type sont requis')
      return
    }
    console.log('Données envoyées à l\'émission:', editForm.value)
    emit('update', editForm.value)
    emit('toggle-edit', false)
  }
  </script>

  <style scoped>
  .card {
    @apply bg-white shadow-md rounded-lg border border-gray-200;
  }

  .card-header {
    @apply px-4 py-5 sm:px-6;
  }

  .card-body {
    @apply space-y-6;
  }

  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500;
  }

  .btn-secondary {
    @apply bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }
  </style>

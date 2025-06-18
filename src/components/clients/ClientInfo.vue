<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg sm:text-xl font-medium text-gray-900">Informations</h3>
    </div>
    <div class="card-body">
      <form v-if="editMode" @submit.prevent="$emit('update')" class="space-y-4">
        <div>
          <label class="form-label">Type</label>
          <select v-model="editForm.type" class="form-input" required>
            <option value="">Sélectionner un type</option>
            <option value="Person">Personne</option>
            <option value="Company">Entreprise</option>
          </select>
        </div>
        <div>
          <label class="form-label">Nom de l'entreprise</label>
          <input v-model="editForm.name" type="text" class="form-input" required />
        </div>
        <div>
          <label class="form-label">Email</label>
          <input v-model="editForm.email" type="email" class="form-input" required />
        </div>
        <div>
          <label class="form-label">Téléphone</label>
          <input v-model="editForm.phone" type="tel" class="form-input" />
        </div>
        <div>
          <label class="form-label">Taux horaire</label>
          <input v-model.number="editForm.hourly_rate" type="number" step="0.01" min="0" class="form-input" />
        </div>
        <div>
          <label class="form-label">Heures de travail hebdo par défaut</label>
          <input v-model.number="editForm.default_weekly_working_hours" type="number" min="0" class="form-input" />
        </div>
        <div>
          <label class="form-label">Heures de travail hebdo</label>
          <input v-model.number="editForm.weekly_working_hours" type="number" min="0" class="form-input" />
        </div>
        <div>
          <label class="form-label">Devise</label>
          <input v-model="editForm.currency" type="text" class="form-input" />
        </div>
        <div>
          <label class="form-label">Statut</label>
          <select v-model="editForm.status" class="form-input">
            <option value="">Sélectionner un statut</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </select>
        </div>
        <div>
          <label class="form-label">Adresse</label>
          <input v-model="editForm.address" type="text" class="form-input" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Ville</label>
            <input v-model="editForm.city" type="text" class="form-input" />
          </div>
          <div>
            <label class="form-label">Code postal</label>
            <input v-model="editForm.postal_code" type="text" class="form-input" />
          </div>
        </div>
        <div>
          <label class="form-label">Pays</label>
          <input v-model="editForm.country" type="text" class="form-input" />
        </div>
        <div class="flex items-center space-x-2 sm:space-x-4 pt-4">
          <button type="submit" class="btn-primary">Sauvegarder</button>
          <button type="button" @click="$emit('toggle-edit', false)" class="btn-secondary">Annuler</button>
        </div>
      </form>
      <div v-else class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">Type</dt>
            <dd class="mt-1 text-sm text-gray-900">
              <span v-if="client.type === 'Person'">Personne</span>
              <span v-else-if="client.type === 'Company'">Entreprise</span>
              <span v-else class="text-gray-500">Non renseigné</span>
            </dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Nom</dt>
            <dd class="mt-1 text-sm text-gray-900">
              <span v-if="client.name">{{ client.name }}</span>
              <span v-else class="text-gray-500">Non renseigné</span>
            </dd>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt class="text-sm font-medium text-gray-500">Email</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ client.email }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ client.phone || 'Non renseigné' }}</dd>
          </div>
        </div>

        <div>
          <dt class="text-sm font-medium text-gray-500">Taux horaire</dt>
          <dd class="mt-1 text-sm text-gray-900">
            <span v-if="client.hourly_rate !== null && client.hourly_rate !== undefined">
              {{ client.hourly_rate }} {{ client.currency || '' }}
            </span>
            <span v-else class="text-gray-500">Non renseigné</span>
          </dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500">Heures de travail hebdo par défaut</dt>
          <dd class="mt-1 text-sm text-gray-900">
            <span v-if="client.default_weekly_working_hours !== null && client.default_weekly_working_hours !== undefined">
              {{ client.default_weekly_working_hours }}
            </span>
            <span v-else class="text-gray-500">Non renseigné</span>
          </dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500">Heures de travail hebdo</dt>
          <dd class="mt-1 text-sm text-gray-900">
            <span v-if="client.weekly_working_hours !== null && client.weekly_working_hours !== undefined">
              {{ client.weekly_working_hours }}
            </span>
            <span v-else class="text-gray-500">Non renseigné</span>
          </dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500">Devise</dt>
          <dd class="mt-1 text-sm text-gray-900">
            <span v-if="client.currency">{{ client.currency }}</span>
            <span v-else class="text-gray-500">Non renseignée</span>
          </dd>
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatDate } from '../../utils/date'

defineProps<{
  client: any
  editMode: boolean
  editForm: any
}>()

defineEmits(['update', 'toggle-edit'])
</script>
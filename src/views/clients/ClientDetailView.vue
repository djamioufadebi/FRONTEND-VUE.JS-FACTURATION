<template>
  <div v-if="clientStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>
  
  <div v-else-if="client" class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">{{ client.name }}</h1>
        <p class="text-gray-600">Détails du client</p>
      </div>
      <div class="flex items-center space-x-4">
        <button @click="editMode = !editMode" class="btn-secondary">
          <PencilIcon class="h-5 w-5 mr-2" />
          {{ editMode ? 'Annuler' : 'Modifier' }}
        </button>
        <router-link :to="`/invoices/create?client=${client.id}`" class="btn-primary">
          <DocumentTextIcon class="h-5 w-5 mr-2" />
          Nouvelle Facture
        </router-link>
      </div>
    </div>
    
    <!-- Client Information -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations</h3>
        </div>
        <div class="card-body">
          <form v-if="editMode" @submit.prevent="handleUpdate" class="space-y-4">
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
              <label class="form-label">Adresse</label>
              <input v-model="editForm.address" type="text" class="form-input" />
            </div>
            <div class="grid grid-cols-2 gap-4">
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
              <select v-model="editForm.country" class="form-input">
                <option value="">Sélectionner un pays</option>
                <option value="Canada">Canada</option>
                <option value="France">France</option>
                <option value="Belgique">Belgique</option>
                <option value="Suisse">Suisse</option>
              </select>
            </div>
            <div class="flex items-center space-x-4 pt-4">
              <button type="submit" class="btn-primary">Sauvegarder</button>
              <button type="button" @click="editMode = false" class="btn-secondary">Annuler</button>
            </div>
          </form>
          
          <div v-else class="space-y-4">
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
      
      <!-- Statistics -->
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Statistiques</h3>
        </div>
        <div class="card-body">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-500">Factures totales</span>
              <span class="text-lg font-bold text-gray-900">0</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-500">Montant total</span>
              <span class="text-lg font-bold text-gray-900">0,00 $</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-500">Dernière facture</span>
              <span class="text-sm text-gray-900">Aucune</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Recent Invoices -->
    <div class="card">
      <div class="card-header">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medium text-gray-900">Factures récentes</h3>
          <router-link :to="`/invoices/create?client=${client.id}`" class="btn-primary">
            Nouvelle facture
          </router-link>
        </div>
      </div>
      <div class="card-body">
        <div class="text-center py-8">
          <DocumentTextIcon class="mx-auto h-12 w-12 text-gray-400" />
          <p class="mt-2 text-sm text-gray-500">Aucune facture pour ce client</p>
        </div>
      </div>
    </div>
  </div>
  
  <div v-else class="text-center py-8">
    <p class="text-gray-500">Client introuvable</p>
    <router-link to="/clients" class="mt-4 btn-primary">
      Retour aux clients
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClientStore } from '../../stores/clients'
import {
  PencilIcon,
  DocumentTextIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const clientStore = useClientStore()

const editMode = ref(false)
const editForm = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postal_code: '',
  country: ''
})

const client = computed(() => clientStore.currentClient)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-CA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const handleUpdate = async () => {
  if (!client.value) return
  
  const updated = await clientStore.updateClient(client.value.id, editForm)
  if (updated) {
    editMode.value = false
  }
}

onMounted(async () => {
  const clientId = parseInt(route.params.id as string)
  const clientData = await clientStore.fetchClient(clientId)
  
  if (clientData) {
    Object.assign(editForm, {
      name: clientData.name,
      email: clientData.email,
      phone: clientData.phone || '',
      address: clientData.address || '',
      city: clientData.city || '',
      postal_code: clientData.postal_code || '',
      country: clientData.country || ''
    })
  }
})
</script>
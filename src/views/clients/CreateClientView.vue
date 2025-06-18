<!-- <template>
  <div class="max-w-2xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Nouveau Client</h1>
      <p class="text-gray-600">Ajoutez un nouveau client à votre liste</p>
    </div>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations du client</h3>
        </div>
        
        <div class="card-body space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="name" class="form-label">Nom de l'entreprise *</label>
              <input
                id="name"
                v-model="form.name"
                type="text"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.name }"
              />
              <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
            </div>
            
            <div>
              <label for="email" class="form-label">Email *</label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.email }"
              />
              <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="phone" class="form-label">Téléphone</label>
              <input
                id="phone"
                v-model="form.phone"
                type="tel"
                class="form-input"
                :class="{ 'border-red-500': errors.phone }"
              />
              <p v-if="errors.phone" class="mt-1 text-sm text-red-600">{{ errors.phone }}</p>
            </div>
          </div>
          
          <div>
            <label for="address" class="form-label">Adresse</label>
            <input
              id="address"
              v-model="form.address"
              type="text"
              class="form-input"
              :class="{ 'border-red-500': errors.address }"
            />
            <p v-if="errors.address" class="mt-1 text-sm text-red-600">{{ errors.address }}</p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="city" class="form-label">Ville</label>
              <input
                id="city"
                v-model="form.city"
                type="text"
                class="form-input"
                :class="{ 'border-red-500': errors.city }"
              />
              <p v-if="errors.city" class="mt-1 text-sm text-red-600">{{ errors.city }}</p>
            </div>
            
            <div>
              <label for="postal_code" class="form-label">Code postal</label>
              <input
                id="postal_code"
                v-model="form.postal_code"
                type="text"
                class="form-input"
                :class="{ 'border-red-500': errors.postal_code }"
              />
              <p v-if="errors.postal_code" class="mt-1 text-sm text-red-600">{{ errors.postal_code }}</p>
            </div>
          </div>
          
          <div>
            <label for="country" class="form-label">Pays</label>
            <select
              id="country"
              v-model="form.country"
              class="form-input"
              :class="{ 'border-red-500': errors.country }"
            >
              <option value="">Sélectionner un pays</option>
              <option value="Canada">Canada</option>
              <option value="France">France</option>
              <option value="Belgique">Belgique</option>
              <option value="Suisse">Suisse</option>
            </select>
            <p v-if="errors.country" class="mt-1 text-sm text-red-600">{{ errors.country }}</p>
          </div>
        </div>
      </div>
      
      <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ clientStore.error }}</p>
      </div>
      
      <div class="flex items-center justify-end space-x-4">
        <router-link to="/clients" class="btn-secondary">
          Annuler
        </router-link>
        <button
          type="submit"
          :disabled="clientStore.loading"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': clientStore.loading }"
        >
          <span v-if="clientStore.loading">Création...</span>
          <span v-else>Créer le client</span>
        </button>
      </div>
    </form>
  </div>
</template>
 -->

<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Nouveau Client</h1>
      <p class="text-gray-600 mt-1">Ajoutez un nouveau client à votre liste avec tous les détails nécessaires</p>
    </div>
    
    <form @submit.prevent="handleSubmit" class="space-y-6 bg-white shadow-md rounded-lg p-6 border border-gray-200">
      <div class="card">
        <div class="card-header border-b border-gray-200 pb-3">
          <h3 class="text-lg font-medium text-gray-900">Informations du client</h3>
        </div>
        
        <div class="card-body space-y-6 pt-4">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label for="name" class="block text-sm font-medium text-gray-700">Nom de l'entreprise *</label>
              <input
                id="name"
                v-model="form.name"
                type="text"
                required
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.name }"
                aria-label="Nom de l'entreprise"
              />
              <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
            </div>
            
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                required
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.email }"
                aria-label="Email du client"
              />
              <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
            </div>
            
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone</label>
              <input
                id="phone"
                v-model="form.phone"
                type="tel"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.phone }"
                aria-label="Téléphone du client"
              />
              <p v-if="errors.phone" class="mt-1 text-sm text-red-600">{{ errors.phone }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="address" class="block text-sm font-medium text-gray-700">Adresse</label>
              <input
                id="address"
                v-model="form.address"
                type="text"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.address }"
                aria-label="Adresse du client"
              />
              <p v-if="errors.address" class="mt-1 text-sm text-red-600">{{ errors.address }}</p>
            </div>
            
            <div>
              <label for="city" class="block text-sm font-medium text-gray-700">Ville</label>
              <input
                id="city"
                v-model="form.city"
                type="text"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.city }"
                aria-label="Ville du client"
              />
              <p v-if="errors.city" class="mt-1 text-sm text-red-600">{{ errors.city }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
              <input
                id="postal_code"
                v-model="form.postal_code"
                type="text"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.postal_code }"
                aria-label="Code postal du client"
              />
              <p v-if="errors.postal_code" class="mt-1 text-sm text-red-600">{{ errors.postal_code }}</p>
            </div>
            
            <div>
              <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
              <select
                id="country"
                v-model="form.country"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.country }"
                aria-label="Pays du client"
              >
                <option value="">Sélectionner un pays</option>
                <option value="Canada">Canada</option>
                <option value="France">France</option>
                <option value="Belgique">Belgique</option>
                <option value="Suisse">Suisse</option>
                <option value="Benin">Bénin</option>
              </select>
              <p v-if="errors.country" class="mt-1 text-sm text-red-600">{{ errors.country }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
              <select
                id="status"
                v-model="form.status"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.status }"
                aria-label="Statut du client"
              >
                <option value="">Sélectionner un statut</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
              </select>
              <p v-if="errors.status" class="mt-1 text-sm text-red-600">{{ errors.status }}</p>
            </div>
            
            <div v-if="isAdmin">
              <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
              <select
                id="user_id"
                v-model="form.user_id"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.user_id }"
                aria-label="Utilisateur associé au client"
              >
                <option value="">Sélectionner un utilisateur</option>
                <option v-for="user in users" :key="user.id" :value="user.id">
                  {{ user.name }}
                </option>
              </select>
              <p v-if="errors.user_id" class="mt-1 text-sm text-red-600">{{ errors.user_id }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
              <input
                id="hourly_rate"
                v-model.number="form.hourly_rate"
                type="number"
                step="0.01"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.hourly_rate }"
                aria-label="Taux horaire du client"
              />
              <p v-if="errors.hourly_rate" class="mt-1 text-sm text-red-600">{{ errors.hourly_rate }}</p>
            </div>
            
            <div>
              <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
              <select
                id="currency"
                v-model="form.currency"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.currency }"
                aria-label="Devise du client"
              >
                <option value="">Sélectionner une devise</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="XOF">CFA</option>
              </select>
              <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
            </div>
            
            <div>
              <label for="default_weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo par défaut</label>
              <input
                id="default_weekly_working_hours"
                v-model.number="form.default_weekly_working_hours"
                type="number"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.default_weekly_working_hours }"
                aria-label="Heures hebdomadaires par défaut"
              />
              <p v-if="errors.default_weekly_working_hours" class="mt-1 text-sm text-red-600">{{ errors.default_weekly_working_hours }}</p>
            </div>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo actuelles</label>
              <input
                id="weekly_working_hours"
                v-model.number="form.weekly_working_hours"
                type="number"
                class="mt-1 form-input w-full"
                :class="{ 'border-red-500': errors.weekly_working_hours }"
                aria-label="Heures hebdomadaires actuelles"
              />
              <p v-if="errors.weekly_working_hours" class="mt-1 text-sm text-red-600">{{ errors.weekly_working_hours }}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ clientStore.error }}</p>
      </div>
      
      <div class="flex items-center justify-end space-x-4">
        <router-link to="/clients" class="btn-secondary px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          Annuler
        </router-link>
        <button
          type="submit"
          :disabled="clientStore.loading"
          class="btn-primary px-4 py-2 text-white rounded-lg transition-colors flex items-center"
          :class="{ 'opacity-50 cursor-not-allowed': clientStore.loading }"
        >
          <svg v-if="clientStore.loading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
          </svg>
          <span v-if="clientStore.loading">Création...</span>
          <span v-else>Créer le client</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useClientStore } from '../../stores/clients'
import { useAuthStore } from '../../stores/auth' 
import type { Client } from '../../stores/clients'

const router = useRouter()
const clientStore = useClientStore()
const authStore = useAuthStore()

  // Initialisation du formulaire avec des types explicites
  const form = ref<Partial<Client>>({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    country: '',
    status: '',
    user_id: null,
    hourly_rate: null,
    currency: '',
    default_weekly_working_hours: 0,
    weekly_working_hours: 0
  })

  const errors = ref<{ [key: string]: string }>({})
  const users = ref<{ id: number; name: string }[]>([])
  const loading = ref(false)

  // Calcul si l'utilisateur est admin avec une vérification robuste
  const isAdmin = computed(() => {
    const user = authStore.user
    if (!user || !user.roles) return false
    return Array.isArray(user.roles) ? user.roles.includes('admin') : false
  })

  // Récupération des utilisateurs (uniquement pour les admins)
  const fetchUsers = async () => {
    if (isAdmin.value) {
      try {
        // Remplacez par une vraie API si disponible
        // Exemple : users.value = await authStore.fetchUsers()
        users.value = [{ id: 1, name: 'Utilisateur 1' }, { id: 2, name: 'Utilisateur 2' }] // Placeholder
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error)
      }
    }
  }

  // Validation du formulaire
  const validateForm = () => {
    errors.value = {}

    if (!form.value.name?.trim()) {
      errors.value.name = 'Le nom est requis'
    }

    if (!form.value.email?.trim()) {
      errors.value.email = 'L\'email est requis'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
      errors.value.email = 'L\'email doit être valide'
    }

    if (
      form.value.hourly_rate !== null &&
      ((form.value.hourly_rate ?? NaN) < 0 || isNaN(form.value.hourly_rate ?? NaN))
    ) {
      errors.value.hourly_rate = 'Le taux horaire doit être un nombre positif'
    }

    if (
      form.value.default_weekly_working_hours !== null &&
      ((form.value.default_weekly_working_hours as number) < 0 ||
        isNaN(form.value.default_weekly_working_hours ?? NaN))
    ) {
      errors.value.default_weekly_working_hours = 'Les heures par défaut doivent être un nombre positif'
    }

    if (
      form.value.weekly_working_hours !== null &&
      typeof form.value.weekly_working_hours === 'number' &&
      (form.value.weekly_working_hours < 0 || isNaN(form.value.weekly_working_hours))
    ) {
      errors.value.weekly_working_hours = 'Les heures actuelles doivent être un nombre positif'
    }

    if (isAdmin.value && form.value.user_id === null) {
      errors.value.user_id = 'L\'utilisateur associé est requis pour un admin'
    }

    return Object.keys(errors.value).length === 0
  }

  // Gestion de la soumission
  const handleSubmit = async () => {
    if (!validateForm()) return

    loading.value = true
    try {
      const clientData = { ...form.value }
      const result = await clientStore.createClient(clientData)
      if (result) {
        router.push('/clients')
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        errors.value = err.response.data.errors
      } else {
        clientStore.error = 'Une erreur est survenue lors de la création du client'
      }
    } finally {
      loading.value = false
    }
  }


  // Chargement initial et initialisation de l'auth
  onMounted(() => {
    if (!authStore.isInitialized) {
      authStore.initialize() 
    }
    fetchUsers()
  }) 
/*   onMounted(async () => {
    if (!authStore.isInitialized) {
      await authStore.initialize()
    }
    fetchUsers()
  }) */
</script>

<style scoped>
    .card {
      @apply bg-white rounded-lg shadow-sm;
    }
    .card-header {
      @apply px-6 py-4 border-b border-gray-200;
    }
    .card-body {
      @apply px-6 py-4;
    }
    .form-input {
      @apply w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors;
    }
    .form-label {
      @apply block text-sm font-medium text-gray-700 mb-1;
    }
    .btn-primary {
      @apply bg-primary-600 hover:bg-primary-700 focus:ring-2 focus:ring-offset-2 focus:ring-primary-500;
    }
    .btn-secondary {
      @apply bg-white border border-gray-300 hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 focus:ring-gray-200;
    }
</style>
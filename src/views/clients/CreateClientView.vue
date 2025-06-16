<template>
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

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useClientStore } from '../../stores/clients'

const router = useRouter()
const clientStore = useClientStore()

const form = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postal_code: '',
  country: 'Canada'
})

const errors = ref<{[key: string]: string}>({})

const validateForm = () => {
  errors.value = {}
  
  if (!form.name.trim()) {
    errors.value.name = 'Le nom est requis'
  }
  
  if (!form.email.trim()) {
    errors.value.email = 'L\'email est requis'
  } else if (!form.email.includes('@')) {
    errors.value.email = 'L\'email doit être valide'
  }
  
  return Object.keys(errors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return
  
  const client = await clientStore.createClient(form)
  
  if (client) {
    router.push('/clients')
  }
}
</script>
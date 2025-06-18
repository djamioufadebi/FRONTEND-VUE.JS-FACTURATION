<!-- <template>
  <div class="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative py-5 mb-4" style="background-image: url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80');">
    <div class="absolute inset-0 bg-gradient-to-br from-gray-900/50 to-blue-900/50"></div>
    <div class="max-w-5xl w-full space-y-8 z-10 relative bg-white bg-opacity-90 p-8 rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-3xl transition-all duration-300">
      <div class="text-center">
        <h1 class="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600 mb-4 animate-pulse">
          Accelerate PL
        </h1>
        <h2 class="mt-2 text-2xl font-semibold text-gray-900">Créer un nouveau compte</h2>
        <p class="mt-1 text-sm text-gray-600">Rejoignez notre plateforme de facturation</p>
      </div>

      <form class="mt-6 space-y-6" @submit.prevent="handleRegister" enctype="multipart/form-data">
        <div class="flex flex-col md:flex-row gap-6">

          <div class="bg-white p-6 rounded-lg border border-gray-200 flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 border-b border-blue-200 pb-2">Informations de l'Utilisateur</h3>
            <div class="space-y-4">
              <div>
                <label for="contact_first_name" class="block text-sm font-medium text-gray-700">Prénom *</label>
                <input v-model="form.contact_first_name" type="text" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="contact_last_name" class="block text-sm font-medium text-gray-700">Nom *</label>
                <input v-model="form.contact_last_name" type="text" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
                <input v-model="form.email" type="email" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="password" class="block text-sm font-medium text-gray-700">Mot de passe *</label>
                <input v-model="form.password" type="password" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="password_confirmation" class="block text-sm font-medium text-gray-700">Confirmer le mot de passe *</label>
                <input v-model="form.password_confirmation" type="password" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
            </div>
          </div>
          
          <div class="bg-white p-6 rounded-lg border border-gray-200 flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 border-b border-blue-200 pb-2">Informations de l'Entreprise</h3>
            <div class="space-y-4">
              <div>
                <label for="company_name" class="block text-sm font-medium text-gray-700">Nom de l'entreprise *</label>
                <input v-model="form.company_name" type="text" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200" />
              </div>
              <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse *</label>
                <textarea v-model="form.address" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows="3"></textarea>
              </div>
              <div>
                <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone *</label>
                <input v-model="form.phone" type="tel" required class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              
              
              
              <details class="group">
                <summary class="text-sm font-medium text-blue-600 cursor-pointer mb-2">Informations supplémentaires (facultatif)</summary>
                <div class="space-y-4 mt-2 pl-4 border-l border-gray-300">
                    
                    <div>
                        <label for="logo" class="block text-sm font-medium text-gray-700">Logo</label>
                        <input type="file" accept="image/*" @change="handleFileChange" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                        <label for="website" class="block text-sm font-medium text-gray-700">Site web</label>
                        <input v-model="form.website" type="url" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                    </div>

                  <div>
                    <label for="gst_number" class="block text-sm font-medium text-gray-700">Numéro GST</label>
                    <input v-model="form.gst_number" type="text" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="qst_number" class="block text-sm font-medium text-gray-700">Numéro QST</label>
                    <input v-model="form.qst_number" type="text" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="country_code" class="block text-sm font-medium text-gray-700">Code pays</label>
                    <input v-model="form.country_code" type="text" placeholder="ex: FR" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="tax_id" class="block text-sm font-medium text-gray-700">ID Fiscal</label>
                    <input v-model="form.tax_id" type="text" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="notes" class="block text-sm font-medium text-gray-700">Notes</label>
                    <textarea v-model="form.notes" class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows="3"></textarea>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <p class="text-sm text-red-600">{{ error }}</p>
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gradient-to-r from-blue-600 to-primary-600 text-white px-6 py-3 rounded-lg shadow-md hover:from-blue-700 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:-translate-y-1"
            :class="{ 'opacity-50 cursor-not-allowed': loading }"
          >
            <span v-if="loading" class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Inscription...
            </span>
            <span v-else>S'inscrire</span>
          </button>
        </div>

        <div class="text-center">
          <p class="text-sm text-gray-600">
            Déjà un compte ? 
            <router-link to="/login" class="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
              Connectez-vous ici
            </router-link>
          </p>
        </div>
      </form>
    </div>
  </div>
</template> -->


<template>
  <div class="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative py-5 mb-4" style="background-image: url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80');">
    <div class="absolute inset-0 bg-gradient-to-br from-gray-900/50 to-blue-900/50"></div>
    <div class="max-w-5xl w-full space-y-8 z-10 relative bg-white bg-opacity-90 p-8 rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-3xl transition-all duration-300">
      <div class="text-center">
        <h1 class="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600 mb-4 animate-pulse">
          Accelerate PL
        </h1>
        <h2 class="mt-2 text-2xl font-semibold text-gray-900">Créer un nouveau compte</h2>
        <p class="mt-1 text-sm text-gray-600">Rejoignez notre plateforme de facturation</p>
      </div>

      <form class="mt-6 space-y-6" @submit.prevent="handleRegister" enctype="multipart/form-data">
        <div class="flex flex-col md:flex-row gap-6">
          <!-- Section : Informations de l'Utilisateur -->
          <div class="bg-white p-6 rounded-lg border border-gray-200 flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 border-b border-blue-200 pb-2">Informations de l'Utilisateur</h3>
            <div class="space-y-4">
              <div>
                <label for="contact_first_name" class="block text-sm font-medium text-gray-700">Prénom *</label>
                <input v-model="form.contact_first_name" type="text" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="contact_last_name" class="block text-sm font-medium text-gray-700">Nom *</label>
                <input v-model="form.contact_last_name" type="text" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
                <input v-model="form.email" type="email" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="password" class="block text-sm font-medium text-gray-700">Mot de passe *</label>
                <input v-model="form.password" type="password" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="password_confirmation" class="block text-sm font-medium text-gray-700">Confirmer le mot de passe *</label>
                <input v-model="form.password_confirmation" type="password" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
            </div>
          </div>
          <!-- Section : Informations de l'Entreprise -->
          <div class="bg-white p-6 rounded-lg border border-gray-200 flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-4 border-b border-blue-200 pb-2">Informations de l'Entreprise</h3>
            <div class="space-y-4">
              <div>
                <label for="company_name" class="block text-sm font-medium text-gray-700">Nom de l'entreprise *</label>
                <input v-model="form.company_name" type="text" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse *</label>
                <textarea v-model="form.address" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows="3"></textarea>
              </div>
              <div>
                <label for="phone" class="block text-sm font-medium text-gray-700">Téléphone *</label>
                <input v-model="form.phone" type="tel" required class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <details class="group">
                <summary class="text-sm font-medium text-blue-600 cursor-pointer mb-2">Informations supplémentaires (facultatif)</summary>
                <div class="space-y-4 mt-2 pl-4 border-l border-gray-300">
                  <div>
                    <label for="logo" class="block text-sm font-medium text-gray-700">Logo</label>
                    <input type="file" accept="image/*" @change="handleFileChange" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="website" class="block text-sm font-medium text-gray-700">Site web</label>
                    <input v-model="form.website" type="url" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="gst_number" class="block text-sm font-medium text-gray-700">Numéro GST</label>
                    <input v-model="form.gst_number" type="text" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="qst_number" class="block text-sm font-medium text-gray-700">Numéro QST</label>
                    <input v-model="form.qst_number" type="text" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="country_code" class="block text-sm font-medium text-gray-700">Code pays</label>
                    <input v-model="form.country_code" type="text" placeholder="ex: FR" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="tax_id" class="block text-sm font-medium text-gray-700">ID Fiscal</label>
                    <input v-model="form.tax_id" type="text" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                  </div>
                  <div>
                    <label for="notes" class="block text-sm font-medium text-gray-700">Notes</label>
                    <textarea v-model="form.notes" class="mt-1 block w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" rows="3"></textarea>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <p class="text-sm text-red-600">{{ error }}</p>
        </div>

        <div>
          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
            :class="{ 'opacity-50 cursor-not-allowed': loading }"
          >
            <span v-if="loading" class="flex items-center justify-center">
              <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Inscription...
            </span>
            <span v-else>S'inscrire</span>
          </button>
        </div>

        <div class="text-center">
          <p class="text-sm text-gray-600">
            Déjà un compte ? 
            <router-link to="/login" class="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
              Connectez-vous ici
            </router-link>
          </p>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const loading = ref(false)
const error = ref('')

const form = ref({
  company_name: '',
  contact_first_name: '',
  contact_last_name: '',
  address: '',
  phone: '',
  email: '',
  password: '',
  password_confirmation: '',
  gst_number: '',
  qst_number: '',
  logo: null as File | null,
  website: '',
  country_code: '',
  tax_id: '',
  currency_code: '',
  language_code: '',
  legal_status: '',
  registration_number: '',
  billing_email: '',
  notes: '',
  time_zone: '',
  manager_id: null,
  founded_at: '',
  employee_count: null,
  industry: '',
  vat_number: '',
  parent_company_id: null,
  user_id: null,
})

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files) {
    form.value.logo = target.files[0]
  }
}

const validateForm = () => {
  error.value = ''
  if (!form.value.company_name) {
    error.value = 'Le nom de l\'entreprise est requis'
    return false
  }
  if (!form.value.contact_first_name) {
    error.value = 'Le prénom du contact est requis'
    return false
  }
  if (!form.value.contact_last_name) {
    error.value = 'Le nom du contact est requis'
    return false
  }
  if (!form.value.email || !form.value.email.includes('@')) {
    error.value = 'Un email valide est requis'
    return false
  }
  if (!form.value.password || form.value.password.length < 8) {
    error.value = 'Le mot de passe doit contenir au moins 8 caractères'
    return false
  }
  if (form.value.password !== form.value.password_confirmation) {
    error.value = 'Les mots de passe ne correspondent pas'
    return false
  }
  return true
}

const handleRegister = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    const formData = new FormData()
    for (const key in form.value) {
      formData.append(key, form.value[key as keyof typeof form.value] || '')
    }
    if (form.value.logo) {
      formData.append('logo', form.value.logo)
    }
    const response = await authStore.register(formData)
    if (response) {
      router.push('/login')
    } else {
      error.value = 'Échec de l\'inscription. Veuillez réessayer.'
    }
  } catch (err) {
    error.value = 'Une erreur s\'est produite. Veuillez vérifier vos données.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.form-label {
  display: block;
  margin-bottom: 0.5rem;
}
</style>
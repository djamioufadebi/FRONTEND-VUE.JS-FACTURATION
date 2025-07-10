<template>
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div class="text-center">
          <div class="mx-auto h-12 w-12 bg-primary-100 rounded-full flex items-center justify-center">
            <UserPlusIcon class="h-6 w-6 text-primary-600" />
          </div>
          <h2 class="mt-6 text-center text-3xl font-bold text-gray-900">
            Accepter l'invitation
          </h2>
          <p class="mt-2 text-center text-sm text-gray-600">
            Vous avez été invité à rejoindre une entreprise
          </p>
        </div>

        <div v-if="loading" class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span class="ml-2 text-gray-600">Vérification de l'invitation...</span>
        </div>

        <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex">
            <ExclamationTriangleIcon class="h-5 w-5 text-red-400" />
            <div class="ml-3">
              <h3 class="text-sm font-medium text-red-800">Erreur</h3>
              <p class="mt-1 text-sm text-red-700">{{ error }}</p>
            </div>
          </div>
          <div class="mt-4">
            <router-link to="/login" class="btn-primary">
              Retour à la connexion
            </router-link>
          </div>
        </div>

        <form v-else @submit.prevent="handleAcceptInvitation" class="mt-8 space-y-6">
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex">
              <InformationCircleIcon class="h-5 w-5 text-blue-400" />
              <div class="ml-3">
                <h3 class="text-sm font-medium text-blue-800">Invitation reçue</h3>
                <p class="mt-1 text-sm text-blue-700">
                  Vous avez été invité à rejoindre <strong>{{ invitationData?.company_name }}</strong>
                  en tant que <strong>{{ invitationData?.role }}</strong>.
                </p>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <div>
              <label for="first_name" class="form-label">Nom *</label>
              <input
                id="first_name"
                v-model="form.first_name"
                type="text"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.first_name }"
                placeholder="Votre nom complet"
              />
              <p v-if="errors.first_name" class="mt-1 text-sm text-red-600">{{ errors.first_name }}</p>
            </div>
            <div>
              <label for="last_name" class="form-label">Prénom(s) *</label>
              <input
                id="last_name"
                v-model="form.last_name"
                type="text"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.last_name }"
                placeholder="Votre nom complet"
              />
              <p v-if="errors.last_name" class="mt-1 text-sm text-red-600">{{ errors.last_name }}</p>
            </div>

            <div>
              <label for="password" class="form-label">Mot de passe *</label>
              <div class="relative">
                <input
                  id="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  class="form-input pr-10"
                  :class="{ 'border-red-500': errors.password }"
                  placeholder="Choisissez un mot de passe"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <EyeIcon v-if="!showPassword" class="h-5 w-5 text-gray-400" />
                  <EyeSlashIcon v-else class="h-5 w-5 text-gray-400" />
                </button>
              </div>
              <p v-if="errors.password" class="mt-1 text-sm text-red-600">{{ errors.password }}</p>

              <!-- Password Strength Indicator -->
              <div class="mt-2">
                <div class="flex space-x-1">
                  <div v-for="i in 4" :key="i"
                       class="h-1 flex-1 rounded-full transition-colors"
                       :class="i <= passwordStrength ? getPasswordStrengthColor() : 'bg-gray-200'">
                  </div>
                </div>
                <p class="text-xs mt-1" :class="getPasswordStrengthColor().replace('bg-', 'text-')">
                  {{ getPasswordStrengthText() }}
                </p>
              </div>
            </div>

            <div>
              <label for="password_confirmation" class="form-label">Confirmer le mot de passe *</label>
              <input
                id="password_confirmation"
                v-model="form.password_confirmation"
                type="password"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.password_confirmation }"
                placeholder="Confirmez votre mot de passe"
              />
              <p v-if="errors.password_confirmation" class="mt-1 text-sm text-red-600">{{ errors.password_confirmation }}</p>
            </div>
          </div>

          <div class="flex items-center">
            <input
              id="accept_terms"
              v-model="acceptTerms"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label for="accept_terms" class="ml-2 block text-sm text-gray-900">
              J'accepte les
              <a href="#" class="text-primary-600 hover:text-primary-500">conditions d'utilisation</a>
              et la
              <a href="#" class="text-primary-600 hover:text-primary-500">politique de confidentialité</a>
            </label>
          </div>

          <div v-if="submitError" class="bg-red-50 border border-red-200 rounded-lg p-4">
            <p class="text-sm text-red-600">{{ submitError }}</p>
          </div>

          <div>
            <button
              type="submit"
              :disabled="!canSubmit || submitting"
              class="w-full btn-primary"
              :class="{ 'opacity-50 cursor-not-allowed': !canSubmit || submitting }"
            >
              <span v-if="submitting">Acceptation en cours...</span>
              <span v-else>Accepter l'invitation</span>
            </button>
          </div>

          <div class="text-center">
            <p class="text-sm text-gray-600">
              Vous avez déjà un compte ?
              <router-link to="/login" class="font-medium text-primary-600 hover:text-primary-500">
                Se connecter
              </router-link>
            </p>
          </div>
        </form>
      </div>
    </div>
</template>

  <script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { api } from '../../services/api'
  import {
    UserPlusIcon,
    InformationCircleIcon,
    ExclamationTriangleIcon,
    EyeIcon,
    EyeSlashIcon
  } from '@heroicons/vue/24/outline'

  const route = useRoute()
  const router = useRouter()

  const loading = ref(true)
  const submitting = ref(false)
  const error = ref('')
  const submitError = ref('')
  const showPassword = ref(false)
  const acceptTerms = ref(false)
  const invitationData = ref<any>(null)

  const form = reactive({
    first_name: '',
    last_name: '',
    password: '',
    password_confirmation: '',
    token: ''
  })

  const errors = ref<{[key: string]: string}>({})

  const passwordStrength = computed(() => {
    const password = form.password
    let strength = 0

    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++

    return strength
  })

  const canSubmit = computed(() => {
    return form.first_name &&
           form.last_name &&
           form.password &&
           form.password_confirmation &&
           form.password === form.password_confirmation &&
           acceptTerms.value
  })

  const getPasswordStrengthColor = () => {
    switch (passwordStrength.value) {
      case 1: return 'bg-red-500'
      case 2: return 'bg-yellow-500'
      case 3: return 'bg-blue-500'
      case 4: return 'bg-green-500'
      default: return 'bg-gray-200'
    }
  }

  const getPasswordStrengthText = () => {
    switch (passwordStrength.value) {
      case 1: return 'Faible'
      case 2: return 'Moyen'
      case 3: return 'Fort'
      case 4: return 'Très fort'
      default: return 'Trop faible'
    }
  }

  const validateForm = () => {
    errors.value = {}

    if (!form.first_name.trim()) {
      errors.value.first_name = 'Le nom est requis'
    }

    if (!form.last_name.trim()) {
      errors.value.first_name = 'Le nom est requis'
    }

    if (!form.password) {
      errors.value.password = 'Le mot de passe est requis'
    } else if (form.password.length < 8) {
      errors.value.password = 'Le mot de passe doit contenir au moins 8 caractères'
    }

    if (form.password !== form.password_confirmation) {
      errors.value.password_confirmation = 'Les mots de passe ne correspondent pas'
    }

    return Object.keys(errors.value).length === 0
  }

  const handleAcceptInvitation = async () => {
    if (!validateForm()) return

    submitting.value = true
    submitError.value = ''

    try {
      const response = await api.post('/accept-invitation', {
        ...form,
        token: route.query.token
      })

      // Store the token and user data
      localStorage.setItem('token', response.data.token)

      // Redirect to dashboard
      router.push('/dashboard')
    } catch (err: any) {
      submitError.value = err.response?.data?.message || 'Erreur lors de l\'acceptation de l\'invitation'
    } finally {
      submitting.value = false
    }
  }

  onMounted(async () => {
    const token = route.query.token as string

    if (!token) {
      error.value = 'Token d\'invitation manquant'
      loading.value = false
      return
    }

    form.token = token

    try {
      // Verify invitation token and get invitation details
      const response = await api.get(`/verify-invitation?token=${token}`)
      invitationData.value = response.data
      loading.value = false
    } catch (err: any) {
      error.value = err.response?.data?.message || 'Invitation invalide ou expirée'
      loading.value = false
    }
  })
  </script>
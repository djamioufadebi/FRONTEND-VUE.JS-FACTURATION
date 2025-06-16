<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h1 class="text-center text-3xl font-bold text-primary-600 mb-2">PL</h1>
        <h2 class="mt-6 text-center text-2xl font-bold text-gray-900">
          Connexion à votre compte
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Accédez à votre plateforme de facturation
        </p>
      </div>
      
      <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
        <div class="space-y-4">
          <div>
            <label for="email" class="form-label">
              Adresse email
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              required
              class="form-input"
              :class="{ 'border-red-500': emailError }"
              placeholder="votre@email.com"
            />
            <p v-if="emailError" class="mt-1 text-sm text-red-600">{{ emailError }}</p>
          </div>
          
          <div>
            <label for="password" class="form-label">
              Mot de passe
            </label>
            <input
              id="password"
              v-model="password"
              type="password"
              required
              class="form-input"
              :class="{ 'border-red-500': passwordError }"
              placeholder="Votre mot de passe"
            />
            <p v-if="passwordError" class="mt-1 text-sm text-red-600">{{ passwordError }}</p>
          </div>
        </div>
        
        <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <p class="text-sm text-red-600">{{ error }}</p>
        </div>
        
        <div>
          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full btn-primary"
            :class="{ 'opacity-50 cursor-not-allowed': authStore.loading }"
          >
            <span v-if="authStore.loading" class="inline-flex items-center">
              <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Connexion...
            </span>
            <span v-else>Se connecter</span>
          </button>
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

const email = ref('')
const password = ref('')
const error = ref('')
const emailError = ref('')
const passwordError = ref('')

const validateForm = () => {
  emailError.value = ''
  passwordError.value = ''
  error.value = ''
  
  if (!email.value) {
    emailError.value = 'L\'email est requis'
    return false
  }
  
  if (!email.value.includes('@')) {
    emailError.value = 'L\'email doit être valide'
    return false
  }
  
  if (!password.value) {
    passwordError.value = 'Le mot de passe est requis'
    return false
  }
  
  if (password.value.length < 6) {
    passwordError.value = 'Le mot de passe doit contenir au moins 6 caractères'
    return false
  }
  
  return true
}

const handleLogin = async () => {
  if (!validateForm()) return
  
  const success = await authStore.login(email.value, password.value)
  
  if (success) {
    router.push('/')
  } else {
    error.value = 'Email ou mot de passe incorrect'
  }
}
</script>
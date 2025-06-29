<template>
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-100 py-12 px-4 sm:px-6 lg:px-8 transition-all duration-300">
      <div class="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-2xl transform hover:scale-105 hover:shadow-3xl transition-all duration-300">
        <div class="text-center">
          <h1 class="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-blue-600 mb-4 animate-pulse">
            Accelerate PL
          </h1>
          <h2 class="mt-2 text-2xl font-semibold text-gray-900">Connexion à votre compte</h2>
          <p class="mt-1 text-sm text-gray-600">Accédez à votre plateforme de facturation</p>
        </div>

        <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
          <div class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">Adresse email</label>
              <input
                id="email"
                v-model="email"
                type="email"
                required
                class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                :class="{ 'border-red-500': emailError }"
                placeholder="votre@email.com"
              />
              <p v-if="emailError" class="mt-1 text-sm text-red-600">{{ emailError }}</p>
            </div>

            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">Mot de passe</label>
              <input
                id="password"
                v-model="password"
                type="password"
                required
                class="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                :class="{ 'border-red-500': passwordError }"
                placeholder="Votre mot de passe"
              />
              <p v-if="passwordError" class="mt-1 text-sm text-red-600">{{ passwordError }}</p>
            </div>
          </div>

          <div v-if="authStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
            <p class="text-sm text-red-600">{{ authStore.error }}</p>
          </div>

          <div v-if="success" class="bg-green-50 border border-green-200 rounded-lg p-4 text-center text-sm text-green-600">
            Connexion réussie ! Redirection...
          </div>

          <div class="flex items-center justify-between">
            <button
              type="submit"
              :disabled="authStore.loading"
              class="w-full bg-gradient-to-r from-blue-600 to-primary-600 text-white px-6 py-3 rounded-lg shadow-md hover:from-blue-700 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 transform hover:-translate-y-1"
              :class="{ 'opacity-50 cursor-not-allowed': authStore.loading }"
            >
              <span v-if="authStore.loading" class="flex items-center justify-center">
                <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Connexion...
              </span>
              <span v-else>Se connecter</span>
            </button>
          </div>

          <!-- <div class="mt-4">
            <button
              type="button"
              @click="goToLanding"
              class="w-full bg-gradient-to-r from-gray-400 to-gray-600 text-white px-6 py-3 rounded-lg shadow-md hover:from-gray-500 hover:to-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200 transform hover:-translate-y-1"
            >
              Retour à la page d'accueil
            </button>
          </div> -->

          <div class="text-center">
            <p class="text-sm text-gray-600">
              Pas encore de compte ?
              <router-link to="/register" class="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
                Inscrivez-vous ici
              </router-link>
            </p>
          </div>
        </form>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../../stores/auth';

  const router = useRouter();
  const authStore = useAuthStore();

  const email = ref('');
  const password = ref('');
  const emailError = ref('');
  const passwordError = ref('');
  const success = ref(false);

  const validateForm = () => {
    emailError.value = '';
    passwordError.value = '';

    if (!email.value) {
      emailError.value = 'L\'email est requis';
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
      emailError.value = 'Veuillez entrer un email valide (ex. : exemple@domaine.com)';
      return false;
    }

    if (!password.value) {
      passwordError.value = 'Le mot de passe est requis';
      return false;
    }
    if (password.value.length < 6) {
      passwordError.value = 'Le mot de passe doit contenir au moins 6 caractères';
      return false;
    }
    if (!/[A-Za-z]/.test(password.value) || !/\d/.test(password.value)) {
      passwordError.value = 'Le mot de passe doit contenir au moins une lettre et un chiffre';
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    const successLogin = await authStore.login(email.value, password.value, router);
        if (successLogin) {
            email.value = '';
            password.value = '';
            success.value = true;

        }
 };


  /* const goToLanding = () => {
    router.push('/landing');
  }; */
  </script>

  <style scoped>
  .form-label {
    display: block;
    margin-bottom: 0.5rem;
  }
  .form-input {
    @apply w-full;
  }
  .btn-primary {
    @apply w-full text-white font-semibold rounded-lg py-2 focus:outline-none;
  }
  </style>
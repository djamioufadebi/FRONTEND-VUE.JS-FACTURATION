<!-- <template>
  <div class="max-w-2xl">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">Nouvel utilisateur</h1>
      <p class="text-gray-600">Créez un nouveau compte utilisateur</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Informations personnelles</h3>
        </div>

        <div class="card-body space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="first_name" class="form-label">Nom </label>
              <input
                id="first_name"
                v-model="form.first_name"
                type="text"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.first_name }"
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
              />
              <p v-if="errors.last_name" class="mt-1 text-sm text-red-600">{{ errors.last_name }}</p>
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

            <div>
              <label for="password" class="form-label">Mot de passe</label>
              <input
                id="password"
                v-model="form.phone"
                type="password"
                class="form-input"
              />
            </div>

          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div>
              <label for="hourly_rate" class="form-label">Taux horaire (CAD)</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                <input
                  id="hourly_rate"
                  v-model.number="form.hourly_rate"
                  type="number"
                  min="0"
                  step="0.01"
                  class="pl-8 form-input"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Rôle et permissions</h3>
        </div>

        <div class="card-body space-y-4">
          <div>
            <label for="role" class="form-label">Rôle *</label>
            <select
              id="role"
              v-model="form.role"
              required
              class="form-input"
              :class="{ 'border-red-500': errors.role }"
            >
              <option value="">Sélectionner un rôle</option>
              <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
            <p v-if="errors.role" class="mt-1 text-sm text-red-600">{{ errors.role }}</p>

            <div v-if="selectedRole" class="mt-2 p-3 bg-gray-50 rounded-lg">
              <p class="text-sm text-gray-700">{{ selectedRole.description }}</p>
            </div>
          </div>

          <div class="flex items-center">
            <input
              id="is_active"
              v-model="form.is_active"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label for="is_active" class="ml-2 block text-sm text-gray-900">
              Compte actif
            </label>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="text-lg font-medium text-gray-900">Préférences du tableau de bord</h3>
        </div>

        <div class="card-body space-y-4">
          <div>
            <label class="form-label">Widgets à afficher</label>
            <div class="grid grid-cols-2 gap-2 mt-2">
              <label v-for="widget in availableWidgets" :key="widget.id" class="flex items-center">
                <input
                  v-model="form.dashboard_preferences.widgets"
                  :value="widget.id"
                  type="checkbox"
                  class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span class="ml-2 text-sm text-gray-700">{{ widget.name }}</span>
              </label>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label for="theme" class="form-label">Thème</label>
              <select id="theme" v-model="form.dashboard_preferences.theme" class="form-input">
                <option value="light">Clair</option>
                <option value="dark">Sombre</option>
              </select>
            </div>

            <div>
              <label for="language" class="form-label">Langue</label>
              <select id="language" v-model="form.dashboard_preferences.language" class="form-input">
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div v-if="userStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-sm text-red-600">{{ userStore.error }}</p>
      </div>

      <div class="flex items-center justify-end space-x-4">
        <router-link to="/users" class="btn-secondary">
          Annuler
        </router-link>
        <button
          type="submit"
          :disabled="userStore.loading"
          class="btn-primary"
          :class="{ 'opacity-50 cursor-not-allowed': userStore.loading }"
        >
          <span v-if="userStore.loading">Création...</span>
          <span v-else>Créer l'utilisateur</span>
        </button>
      </div>
    </form>
  </div>
</template> -->

<!-- <script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/users'

const router = useRouter()
const userStore = useUserStore()

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  role: '',
  hourly_rate: 0,
  is_active: true,
  dashboard_preferences: {
    widgets: ['stats', 'recent-invoices', 'recent-expenses'],
    theme: 'light' as 'light' | 'dark',
    language: 'fr' as 'fr' | 'en'
  }
})

const errors = ref<{[key: string]: string}>({})

const availableWidgets = [
  { id: 'stats', name: 'Statistiques' },
  { id: 'recent-invoices', name: 'Factures récentes' },
  { id: 'recent-expenses', name: 'Dépenses récentes' },
  { id: 'charts', name: 'Graphiques' },
  { id: 'timesheet', name: 'Feuille de temps' },
  { id: 'quick-actions', name: 'Actions rapides' }
]

const selectedRole = computed(() => {
  return userStore.roles.find(r => r.id === form.role)
})

const validateForm = () => {
  errors.value = {}

  if (!form.first_name.trim()) {
    errors.value.name = 'Le nom est requis'
  }
  if (!form.last_name.trim()) {
    errors.value.name = 'Le nom est requis'
  }

  if (!form.email.trim()) {
    errors.value.email = 'L\'email est requis'
  } else if (!form.email.includes('@')) {
    errors.value.email = 'L\'email doit être valide'
  }

  if (!form.role) {
    errors.value.role = 'Le rôle est requis'
  }

  return Object.keys(errors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  const userData = {
    ...form,
    permissions: selectedRole.value?.permissions || []
  }

  const user = await userStore.createUser(userData)

  if (user) {
    router.push('/users')
  }
}
</script> -->

<template>
    <div class="max-w-2xl">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-gray-900">Nouvel utilisateur</h1>
        <p class="text-gray-600">Créez un nouveau compte utilisateur</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6" aria-label="Formulaire d'enregistrement utilisateur">
        <div class="card">
          <div class="card-header">
            <h3 class="text-lg font-medium text-gray-900">Informations personnelles</h3>
          </div>

          <div class="card-body space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="first_name" class="form-label">Nom</label>
                <input
                  id="first_name"
                  v-model="form.first_name"
                  type="text"
                  required
                  class="form-input"
                  :class="{ 'border-red-500': errors.first_name }"
                  aria-describedby="first_name_error"
                />
                <p v-if="errors.first_name" id="first_name_error" class="mt-1 text-sm text-red-600">{{ errors.first_name }}</p>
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
                  aria-describedby="last_name_error"
                />
                <p v-if="errors.last_name" id="last_name_error" class="mt-1 text-sm text-red-600">{{ errors.last_name }}</p>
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
                  aria-describedby="email_error"
                />
                <p v-if="errors.email" id="email_error" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
              </div>
              <div>
                <label for="accountant_email" class="form-label">Email du comptable</label>
                <input
                  id="accountant_email"
                  v-model="form.accountant_email"
                  type="email"
                  class="form-input"
                  :class="{ 'border-red-500': errors.accountant_email }"
                  aria-describedby="accountant_email_error"
                />
                <p v-if="errors.accountant_email" id="accountant_email_error" class="mt-1 text-sm text-red-600">{{ errors.accountant_email }}</p>
              </div>
              <div>
                <label for="password" class="form-label">Mot de passe *</label>
                <input
                  id="password"
                  v-model="form.password"
                  type="password"
                  required
                  class="form-input"
                  :class="{ 'border-red-500': errors.password }"
                  aria-describedby="password_error"
                />
                <p v-if="errors.password" id="password_error" class="mt-1 text-sm text-red-600">{{ errors.password }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="hourly_rate" class="form-label">Taux horaire (CAD)</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    id="hourly_rate"
                    v-model.number="form.hourly_rate"
                    type="number"
                    min="0"
                    step="0.01"
                    class="pl-8 form-input"
                    placeholder="0.00"
                    :class="{ 'border-red-500': errors.hourly_rate }"
                    aria-describedby="hourly_rate_error"
                  />
                  <p v-if="errors.hourly_rate" id="hourly_rate_error" class="mt-1 text-sm text-red-600">{{ errors.hourly_rate }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="text-lg font-medium text-gray-900">Rôle et permissions</h3>
          </div>

          <div class="card-body space-y-4">
            <div>
              <label for="role" class="form-label">Rôle *</label>
              <select
                id="role"
                v-model="form.role"
                required
                class="form-input"
                :class="{ 'border-red-500': errors.role }"
                aria-describedby="role_error"
              >
                <option value="">Sélectionner un rôle</option>
                <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
              <p v-if="errors.role" id="role_error" class="mt-1 text-sm text-red-600">{{ errors.role }}</p>
              <div v-if="selectedRole" class="mt-2 p-3 bg-gray-50 rounded-lg">
                <p class="text-sm text-gray-700">{{ selectedRole.description }}</p>
              </div>
            </div>

            <div>
              <label class="form-label">Statut du compte</label>
              <div class="flex space-x-6">
                <label class="flex items-center">
                  <input
                    v-model="form.is_active"
                    type="radio"
                    value="1"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    aria-label="Compte actif"
                  />
                  <span class="ml-2 text-sm text-gray-900">Actif</span>
                </label>
                <label class="flex items-center">
                  <input
                    v-model="form.is_active"
                    type="radio"
                    value="0"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    aria-label="Compte inactif"
                  />
                  <span class="ml-2 text-sm text-gray-900">Inactif</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="text-lg font-medium text-gray-900">Préférences du tableau de bord</h3>
          </div>

          <div class="card-body space-y-4">
            <div>
              <label class="form-label">Widgets à afficher</label>
              <div class="grid grid-cols-2 gap-2 mt-2">
                <label v-for="widget in availableWidgets" :key="widget.id" class="flex items-center">
                  <input
                    v-model="form.dashboard_preferences.widgets"
                    :value="widget.id"
                    type="checkbox"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    :aria-label="`Afficher ${widget.name}`"
                  />
                  <span class="ml-2 text-sm text-gray-700">{{ widget.name }}</span>
                </label>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="theme" class="form-label">Thème</label>
                <select id="theme" v-model="form.dashboard_preferences.theme" class="form-input">
                  <option value="light">Clair</option>
                  <option value="dark">Sombre</option>
                </select>
              </div>
              <div>
                <label for="language" class="form-label">Langue</label>
                <select id="language" v-model="form.dashboard_preferences.language" class="form-input">
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div v-if="userStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <p class="text-sm text-red-600">{{ userStore.error }}</p>
        </div>

        <div class="flex items-center justify-end space-x-4">
          <router-link to="/users" class="btn-secondary">
            Annuler
          </router-link>
          <button
            type="submit"
            :disabled="userStore.loading"
            class="btn-primary"
            :class="{ 'opacity-50 cursor-not-allowed': userStore.loading }"
          >
            <span v-if="userStore.loading">Création...</span>
            <span v-else>Créer l'utilisateur</span>
          </button>
        </div>
      </form>
    </div>
  </template>
<!--
  <script setup lang="ts">
  import { ref, reactive, computed } from 'vue'
  import { useRouter } from 'vue-router'
  import { useUserStore } from '../../stores/users'

  const router = useRouter()
  const userStore = useUserStore()

  const form = reactive({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    accountant_email: '',
    role: '',
    hourly_rate: 0,
    is_active: '1',
    dashboard_preferences: {
      widgets: ['stats', 'recent-invoices', 'recent-expenses'],
      theme: 'light' as 'light' | 'dark',
      language: 'fr' as 'fr' | 'en'
    }
  })

  const errors = ref<{ [key: string]: string }>({})

  const availableWidgets = [
    { id: 'stats', name: 'Statistiques' },
    { id: 'recent-invoices', name: 'Factures récentes' },
    { id: 'recent-expenses', name: 'Dépenses récentes' },
    { id: 'charts', name: 'Graphiques' },
    { id: 'timesheet', name: 'Feuille de temps' },
    { id: 'quick-actions', name: 'Actions rapides' }
  ]

  const selectedRole = computed(() => {
    return userStore.roles.find(r => r.id === form.role)
  })

  const validateForm = () => {
    errors.value = {}

    if (!form.first_name.trim()) {
      errors.value.first_name = 'Le nom est requis'
    } else if (form.first_name.length > 50) {
      errors.value.first_name = 'Le nom ne doit pas dépasser 50 caractères'
    }

    if (!form.last_name.trim()) {
      errors.value.last_name = 'Le prénom est requis'
    } else if (form.last_name.length > 50) {
      errors.value.last_name = 'Le prénom ne doit pas dépasser 50 caractères'
    }

    if (!form.email.trim()) {
      errors.value.email = 'L\'email est requis'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.value.email = 'L\'email doit être valide'
    } else if (form.email.length > 255) {
      errors.value.email = 'L\'email ne doit pas dépasser 255 caractères'
    }

    if (!form.password) {
      errors.value.password = 'Le mot de passe est requis'
    } else if (form.password.length < 8) {
      errors.value.password = 'Le mot de passe doit comporter au moins 8 caractères'
    } else if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      errors.value.password = 'Le mot de passe doit contenir au moins une majuscule et un chiffre'
    }

    if (form.accountant_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.accountant_email)) {
      errors.value.accountant_email = 'L\'email du comptable doit être valide'
    } else if (form.accountant_email && form.accountant_email.length > 255) {
      errors.value.accountant_email = 'L\'email du comptable ne doit pas dépasser 255 caractères'
    }

    if (!form.role) {
      errors.value.role = 'Le rôle est requis'
    }

    if (form.hourly_rate < 0) {
      errors.value.hourly_rate = 'Le taux horaire ne peut pas être négatif'
    }

    return Object.keys(errors.value).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    const userData = {
      ...form,
      is_active: form.is_active === '1',
      permissions: selectedRole.value?.permissions || []
    }

    const user = await userStore.createUser(userData)

    if (user) {
      router.push('/users')
    }
  }
  </script>
 -->

 <script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../stores/users'

const router = useRouter()
const userStore = useUserStore()

const form = reactive({
  first_name: '',
  last_name: '',
  email: '',
  password: '', // Assuré d’être présent
  accountant_email: '',
  role: '',
  hourly_rate: 0,
  is_active: '1', // Valeur par défaut pour radio
  dashboard_preferences: {
    widgets: ['stats', 'recent-invoices', 'recent-expenses'],
    theme: 'light' as 'light' | 'dark',
    language: 'fr' as 'fr' | 'en'
  }
})

const errors = ref<{ [key: string]: string }>({})

const availableWidgets = [
  { id: 'stats', name: 'Statistiques' },
  { id: 'recent-invoices', name: 'Factures récentes' },
  { id: 'recent-expenses', name: 'Dépenses récentes' },
  { id: 'charts', name: 'Graphiques' },
  { id: 'timesheet', name: 'Feuille de temps' },
  { id: 'quick-actions', name: 'Actions rapides' }
]

const selectedRole = computed(() => {
  return userStore.roles.find(r => r.id === form.role)
})

const validateForm = () => {
  errors.value = {}

  if (!form.first_name.trim()) {
    errors.value.first_name = 'Le nom est requis'
  } else if (form.first_name.length > 50) {
    errors.value.first_name = 'Le nom ne doit pas dépasser 50 caractères'
  }

  if (!form.last_name.trim()) {
    errors.value.last_name = 'Le prénom est requis'
  } else if (form.last_name.length > 50) {
    errors.value.last_name = 'Le prénom ne doit pas dépasser 50 caractères'
  }

  if (!form.email.trim()) {
    errors.value.email = 'L\'email est requis'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.value.email = 'L\'email doit être valide'
  } else if (form.email.length > 255) {
    errors.value.email = 'L\'email ne doit pas dépasser 255 caractères'
  }

  if (!form.password) {
    errors.value.password = 'Le mot de passe est requis'
  } else if (form.password.length < 8) {
    errors.value.password = 'Le mot de passe doit comporter au moins 8 caractères'
  } else if (!/[A-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
    errors.value.password = 'Le mot de passe doit contenir au moins une majuscule et un chiffre'
  }

  if (form.accountant_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.accountant_email)) {
    errors.value.accountant_email = 'L\'email du comptable doit être valide'
  } else if (form.accountant_email && form.accountant_email.length > 255) {
    errors.value.accountant_email = 'L\'email du comptable ne doit pas dépasser 255 caractères'
  }

  if (!form.role) {
    errors.value.role = 'Le rôle est requis'
  }

  if (form.hourly_rate < 0) {
    errors.value.hourly_rate = 'Le taux horaire ne peut pas être négatif'
  }

  return Object.keys(errors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  const userData = {
    ...form,
    is_active: form.is_active === '1', // Convertir en boolean
    permissions: selectedRole.value?.permissions || [], // Passer les permissions associées au rôle
  }

  const user = await userStore.createUser(userData)

  if (user) {
    router.push('/users')
  }
}
</script>

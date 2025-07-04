<!-- <template>
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-10">
        <h1 class="text-3xl font-bold text-gray-900 tracking-tight">Modifier le Client</h1>
        <p class="text-gray-600 mt-2 text-lg">Mettez à jour les informations du client sélectionné</p>
      </div>
      <div class="bg-white shadow-xl rounded-xl p-6 sm:p-8 border border-gray-100">
        <div class="card-header border-b border-gray-200 pb-5">
          <h3 class="text-xl font-semibold text-gray-900">Informations du Client</h3>
        </div>
        <div class="card-body space-y-8 pt-6">

          <form @submit.prevent="handleSubmit" class="space-y-8">

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <div>
                <label for="type" class="block text-sm font-medium text-gray-700">Type *</label>
                <select
                    id="type"
                     v-model="form.type"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white">
                    <option value="">Sélectionner un type</option>
                    <option value="person">Personne</option>
                    <option value="company">Entreprise</option>
                    <option value="other">Autre</option>
                </select>
                </div>
            </div>


            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">

                <div>
                    <label for="name" class="block text-sm font-medium text-gray-700">Nom de l'entreprise *</label>
                    <input
                    id="name"
                    v-model="form.name"
                    type="text"
                    required
                    class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                    :class="{ 'border-red-500': errors.name }"
                    aria-label="Nom de l'entreprise"
                    />
                    <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
                </div>

                <div v-if="isAdmin">
                    <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
                    <select id="user_id"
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
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <div>
                    <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
                    <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    required
                    class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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
                    class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                    :class="{ 'border-red-500': errors.phone }"
                    aria-label="Téléphone du client"
                    />
                    <p v-if="errors.phone" class="mt-1 text-sm text-red-600">{{ errors.phone }}</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label for="address" class="block text-sm font-medium text-gray-700">Adresse</label>
                    <input
                    id="address"
                    v-model="form.address"
                    type="text"
                    class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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
                    class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                    :class="{ 'border-red-500': errors.city }"
                    aria-label="Ville du client"
                    />
                    <p v-if="errors.city" class="mt-1 text-sm text-red-600">{{ errors.city }}</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
                <input
                  id="postal_code"
                  v-model="form.postal_code"
                  type="text"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.postal_code }"
                  aria-label="Code postal du client"
                />
                <p v-if="errors.postal_code" class="mt-1 text-sm text-red-600">{{ errors.postal_code }}</p>
              </div>
              <div>
                <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
                <input
                  id="country"
                  v-model="form.country"
                  type="text"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.country }"
                  aria-label="Pays du client"
                />
                <p v-if="errors.country" class="mt-1 text-sm text-red-600">{{ errors.country }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div v-if="isAdmin">
                <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
                <select
                  id="user_id"
                  v-model="form.user_id"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
                <input
                  id="hourly_rate"
                  v-model.number="form.hourly_rate"
                  type="number"
                  step="0.01"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.hourly_rate }"
                  aria-label="Taux horaire du client"
                />
                <p v-if="errors.hourly_rate" class="mt-1 text-sm text-red-600">{{ errors.hourly_rate }}</p>
              </div>
              <div>
                <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
                <input
                  id="currency"
                  v-model="form.currency"
                  type="text"
                  placeholder="Ex: EUR, USD, XOF..."
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.currency }"
                  aria-label="Devise du client (ex: EUR, USD, XOF)"
                />
                <p class="text-xs text-gray-500 mt-1">Entrez le code ISO de la devise (ex: EUR, USD, XOF...)</p>
                <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
              </div>

            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo actuelles</label>
                <input
                  id="weekly_working_hours"
                  v-model.number="form.weekly_working_hours"
                  type="number"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.weekly_working_hours }"
                  aria-label="Heures hebdomadaires actuelles"
                />
                <p v-if="errors.weekly_working_hours" class="mt-1 text-sm text-red-600">{{ errors.weekly_working_hours }}</p>
              </div>
              <div>
                <label for="default_weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo par défaut</label>
                <input
                  id="default_weekly_working_hours"
                  v-model.number="form.default_weekly_working_hours"
                  type="number"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.default_weekly_working_hours }"
                  aria-label="Heures hebdomadaires par défaut"
                />
                <p v-if="errors.default_weekly_working_hours" class="mt-1 text-sm text-red-600">{{ errors.default_weekly_working_hours }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
                <select
                  id="status"
                  v-model="form.status"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.status }"
                  aria-label="Statut du client"
                >
                  <option value="">Sélectionner un statut</option>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
                <p v-if="errors.status" class="mt-1 text-sm text-red-600">{{ errors.status }}</p>
              </div>
            </div>

            <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 mt-6">
              <p class="text-sm text-red-600">{{ clientStore.error }}</p>
            </div>

            <div class="flex items-center justify-end space-x-4 mt-8">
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
                <span v-if="clientStore.loading">Modification...</span>
                <span v-else>Enregistrer</span>
              </button>
            </div>



          </form>
        </div>
      </div>
    </div>
</template> -->

<!--   <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useClientStore } from '../../stores/clients'
  import { useAuthStore } from '../../stores/auth'
  import type { Client } from '../../stores/clients'

  const router = useRouter()
  const route = useRoute()
  const clientStore = useClientStore()
  const authStore = useAuthStore()

  const form = ref<Partial<Client>>({
    type : '',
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

const isAdmin = computed(() => {
  if (!authStore.isInitialized) return false
  const roles = authStore.getUserRoles.values
  console.log('Roles disponibles dans isAdmin:', roles)
  return Array.isArray(roles) && roles.includes('admin')
})

  const fetchUsers = async () => {
    if (isAdmin.value) {
      try {

        users.value = await fetchUsersFromApi() // À implémenter avec votre API
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error)
      }
    }
  }

  const fetchUsersFromApi = async () => {
    // Simulation ou appel réel à votre API
    return [{ id: 1, name: 'Utilisateur 1' }, { id: 2, name: 'Utilisateur 2' }]
  }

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

  const loadClient = async () => {
    const id = route.params.id as string
    if (!id) {
      router.push('/clients')
      return
    }
    try {
      const client = await clientStore.fetchClient(Number(id))
      if (client) {
        form.value = { ...client }
        console.log('Client chargé:', form.value)
      } else {
        clientStore.error = 'Client introuvable'
        router.push('/clients')
      }
    } catch (err) {
      clientStore.error = 'Erreur lors du chargement du client'
      router.push('/clients')
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const id = Number(route.params.id)
      console.log('Soumission des données:', { id, ...form.value })
      const result = await clientStore.updateClient(id, form.value as Partial<Client>)
      if (result) {
        console.log('Mise à jour réussie:', result)
        router.push('/clients')
      }
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour:', err.response?.data || err)
      if (err.response?.data?.errors) {
        errors.value = err.response.data.errors
      } else {
        clientStore.error = 'Une erreur est survenue lors de la modification'
      }
    }
  }

  onMounted(async () => {
    if (!authStore.isInitialized) await authStore.initialize()
    await fetchUsers()
    await loadClient()
  })
  </script>

  <style scoped>
  .form-input {
    @apply border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors;
  }

  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .btn-secondary {
    @apply bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }
  </style>
 -->
 <template>
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-10">
        <h1 class="text-3xl font-bold text-gray-900 tracking-tight">Modifier le Client</h1>
        <p class="text-gray-600 mt-2 text-lg">Mettez à jour les informations du client sélectionné</p>
      </div>
      <div class="bg-white shadow-xl rounded-xl p-6 sm:p-8 border border-gray-100">
        <div class="card-header border-b border-gray-200 pb-5">
          <h3 class="text-xl font-semibold text-gray-900">Informations du Client</h3>
        </div>
        <div class="card-body space-y-8 pt-6">
          <form @submit.prevent="handleSubmit" class="space-y-8">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              <div>
                <label for="type" class="block text-sm font-medium text-gray-700">Type *</label>
                <select
                  id="type"
                  v-model="form.type"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2 bg-white"
                >
                  <option value="">Sélectionner un type</option>
                  <option value="person">Personne</option>
                  <option value="company">Entreprise</option>
                  <option value="other">Autre</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              <div>
                <label for="name" class="block text-sm font-medium text-gray-700">Nom de l'entreprise *</label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  required
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.name }"
                  aria-label="Nom de l'entreprise"
                />
                <p v-if="errors.name" class="mt-1 text-sm text-red-600">{{ errors.name }}</p>
              </div>
              <div v-if="isAdmin">
                <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
                <select
                  id="user_id"
                  v-model="form.user_id"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">Email *</label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  required
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.phone }"
                  aria-label="Téléphone du client"
                />
                <p v-if="errors.phone" class="mt-1 text-sm text-red-600">{{ errors.phone }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="address" class="block text-sm font-medium text-gray-700">Adresse</label>
                <input
                  id="address"
                  v-model="form.address"
                  type="text"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.city }"
                  aria-label="Ville du client"
                />
                <p v-if="errors.city" class="mt-1 text-sm text-red-600">{{ errors.city }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="postal_code" class="block text-sm font-medium text-gray-700">Code postal</label>
                <input
                  id="postal_code"
                  v-model="form.postal_code"
                  type="text"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.postal_code }"
                  aria-label="Code postal du client"
                />
                <p v-if="errors.postal_code" class="mt-1 text-sm text-red-600">{{ errors.postal_code }}</p>
              </div>
              <div>
                <label for="country" class="block text-sm font-medium text-gray-700">Pays</label>
                <input
                  id="country"
                  v-model="form.country"
                  type="text"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.country }"
                  aria-label="Pays du client"
                />
                <p v-if="errors.country" class="mt-1 text-sm text-red-600">{{ errors.country }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div v-if="isAdmin">
                <label for="user_id" class="block text-sm font-medium text-gray-700">Utilisateur associé</label>
                <select
                  id="user_id"
                  v-model="form.user_id"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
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

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="hourly_rate" class="block text-sm font-medium text-gray-700">Taux horaire</label>
                <input
                  id="hourly_rate"
                  v-model.number="form.hourly_rate"
                  type="number"
                  step="0.01"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.hourly_rate }"
                  aria-label="Taux horaire du client"
                />
                <p v-if="errors.hourly_rate" class="mt-1 text-sm text-red-600">{{ errors.hourly_rate }}</p>
              </div>
              <div>
                <label for="currency" class="block text-sm font-medium text-gray-700">Devise</label>
                <input
                  id="currency"
                  v-model="form.currency"
                  type="text"
                  placeholder="Ex: EUR, USD, XOF..."
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.currency }"
                  aria-label="Devise du client (ex: EUR, USD, XOF)"
                />
                <p class="text-xs text-gray-500 mt-1">Entrez le code ISO de la devise (ex: EUR, USD, XOF...)</p>
                <p v-if="errors.currency" class="mt-1 text-sm text-red-600">{{ errors.currency }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo actuelles</label>
                <input
                  id="weekly_working_hours"
                  v-model.number="form.weekly_working_hours"
                  type="number"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.weekly_working_hours }"
                  aria-label="Heures hebdomadaires actuelles"
                />
                <p v-if="errors.weekly_working_hours" class="mt-1 text-sm text-red-600">{{ errors.weekly_working_hours }}</p>
              </div>
              <div>
                <label for="default_weekly_working_hours" class="block text-sm font-medium text-gray-700">Heures hebdo par défaut</label>
                <input
                  id="default_weekly_working_hours"
                  v-model.number="form.default_weekly_working_hours"
                  type="number"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.default_weekly_working_hours }"
                  aria-label="Heures hebdomadaires par défaut"
                />
                <p v-if="errors.default_weekly_working_hours" class="mt-1 text-sm text-red-600">{{ errors.default_weekly_working_hours }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="status" class="block text-sm font-medium text-gray-700">Statut</label>
                <select
                  id="status"
                  v-model="form.status"
                  class="mt-2 block w-full border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors"
                  :class="{ 'border-red-500': errors.status }"
                  aria-label="Statut du client"
                >
                  <option value="">Sélectionner un statut</option>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </select>
                <p v-if="errors.status" class="mt-1 text-sm text-red-600">{{ errors.status }}</p>
              </div>
            </div>

            <div v-if="clientStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 mt-6">
              <p class="text-sm text-red-600">{{ clientStore.error }}</p>
            </div>

            <div class="flex items-center justify-end space-x-4 mt-8">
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
                <span v-if="clientStore.loading">Modification...</span>
                <span v-else>Enregistrer</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useClientStore } from '../../stores/clients'
  import { useAuthStore } from '../../stores/auth'
  import type { Client } from '../../stores/clients'

  const router = useRouter()
  const route = useRoute()
  const clientStore = useClientStore()
  const authStore = useAuthStore()

  const form = ref<Partial<Client>>({
    type: '',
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

  const isAdmin = computed(() => {
    if (!authStore.isInitialized) return false
    const roles = authStore.getUserRoles?.values
    console.log('Rôles vérifiés dans isAdmin:', roles)
    return Array.isArray(roles) && roles.includes('admin')
  })

  const fetchUsers = async () => {
    if (isAdmin.value) {
      try {
        users.value = await fetchUsersFromApi()
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs:', error)
      }
    }
  }

  const fetchUsersFromApi = async () => {
    return [{ id: 1, name: 'Utilisateur 1' }, { id: 2, name: 'Utilisateur 2' }]
  }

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

  const loadClient = async () => {
    const id = route.params.id as string
    if (!id) {
      router.push('/clients')
      return
    }
    try {
      const client = await clientStore.fetchClient(Number(id))
      if (client) {
        form.value = { ...client }
        console.log('Client chargé:', form.value)
      } else {
        clientStore.error = 'Client introuvable'
        router.push('/clients')
      }
    } catch (err) {
      clientStore.error = 'Erreur lors du chargement du client'
      router.push('/clients')
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const id = Number(route.params.id)
      console.log('Soumission des données:', { id, ...form.value })
      const result = await clientStore.updateClient(id, form.value as Partial<Client>)
      if (result) {
        console.log('Mise à jour réussie, rechargement des données:', result)
        // Resynchroniser les données après la mise à jour
        await loadClient()
        router.push('/clients')
      }
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour:', err.response?.data || err)
      if (err.response?.data?.errors) {
        errors.value = err.response.data.errors
      } else {
        clientStore.error = 'Une erreur est survenue lors de la modification'
      }
    }
  }

  onMounted(async () => {
    if (!authStore.isInitialized) await authStore.initialize()
    await fetchUsers()
    await loadClient()
  })
  </script>

  <style scoped>
  .form-input {
    @apply border-2 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 p-3 text-sm bg-white transition-colors;
  }

  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .btn-secondary {
    @apply bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }
  </style>
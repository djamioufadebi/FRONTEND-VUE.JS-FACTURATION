<template>
  <div class="space-y-6">
    <CompanyManagementHeader />

    <!-- Tabs Container -->
    <div class="card">
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex space-x-8" aria-label="Tabs">
          <button
            @click="activeTab = 'company-info'"
            :class="[
              activeTab === 'company-info' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ml-6'
            ]"
            :aria-current="activeTab === 'company-info' ? 'page' : undefined"
          >
            Informations de l'entreprise
          </button>
          <button
            @click="activeTab = 'collaborators'"
            :class="[
              activeTab === 'collaborators' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ml-6'
            ]"
            :aria-current="activeTab === 'collaborators' ? 'page' : undefined"
          >
            Gestion des collaborateurs
          </button>
        </nav>
      </div>

      <!-- Tab Panels -->
      <div class="p-6">
        <!-- Company Information Tab -->
        <div v-if="activeTab === 'company-info'">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Informations de l'entreprise</h3>
            <button @click="editMode = !editMode" class="btn-secondary">
              {{ editMode ? 'Annuler' : 'Modifier' }}
            </button>
          </div>

          <div class="card-body mt-4">
            <form v-if="editMode" @submit.prevent="handleUpdateCompany" class="grid gap-6">
              <div class="flex items-center gap-6">
                <div class="flex-shrink-0">
                  <div class="h-24 w-24 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                    <img
                      v-if="logoPreview || authStore.user?.company_detail?.logo_path"
                      :src="logoPreview || authStore.user?.company_detail?.logo_path"
                      alt="Logo"
                      class="h-full w-full object-cover"
                    />
                    <BuildingOfficeIcon v-else class="h-10 w-10 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label class="btn-secondary cursor-pointer flex items-center gap-2">
                    <PhotoIcon class="h-5 w-5" />
                    Changer le logo
                    <input type="file" @change="handleLogoUpload" accept="image/*" class="hidden" />
                  </label>
                  <p class="text-sm text-gray-500 mt-1">PNG, JPG jusqu'à 2MB</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Nom de l'entreprise *</label>
                  <input v-model="editForm.company_name" type="text" required class="form-input" />
                </div>
                <div>
                  <label class="form-label">Secteur d'activité</label>
                  <Select2 v-model="editForm.industry" :options="industries" placeholder="Sélectionnez votre secteur" searchable />
                </div>
                <div>
                  <label class="form-label">Prénom du contact *</label>
                  <input v-model="editForm.contact_first_name" type="text" required class="form-input" />
                </div>
                <div>
                  <label class="form-label">Nom du contact *</label>
                  <input v-model="editForm.contact_last_name" type="text" required class="form-input" />
                </div>
                <div>
                  <label class="form-label">Téléphone *</label>
                  <input v-model="editForm.phone" type="tel" required class="form-input" />
                </div>
                <div>
                  <label class="form-label">Email de facturation</label>
                  <input v-model="editForm.billing_email" type="email" class="form-input" />
                </div>
              </div>

              <div>
                <label class="form-label">Adresse *</label>
                <textarea v-model="editForm.address" required rows="3" class="form-input"></textarea>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Statut juridique</label>
                  <Select2 v-model="editForm.legal_status" :options="legalStatuses" placeholder="Statut de l'entreprise" />
                </div>
                <div>
                  <label class="form-label">Numéro d'enregistrement</label>
                  <input v-model="editForm.registration_number" type="text" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Numéro TPS/GST</label>
                  <input v-model="editForm.gst_number" type="text" class="form-input" maxlength="15" />
                </div>
                <div>
                  <label class="form-label">Numéro TVQ/QST</label>
                  <input v-model="editForm.qst_number" type="text" class="form-input" maxlength="15" />
                </div>
                <div>
                  <label class="form-label">Site web</label>
                  <input v-model="editForm.website" type="url" class="form-input" />
                </div>
                <div>
                  <label class="form-label">Nombre d'employés</label>
                  <input v-model.number="editForm.employee_count" type="number" min="0" class="form-input" />
                </div>
              </div>

              <div>
                <label class="form-label">Notes</label>
                <textarea v-model="editForm.notes" rows="3" class="form-input" placeholder="Notes additionnelles..."></textarea>
              </div>

              <div class="flex items-center gap-4">
                <button type="submit" :disabled="companyStore.loading" class="btn-primary">
                  <span v-if="companyStore.loading">Sauvegarde...</span>
                  <span v-else>Sauvegarder</span>
                </button>
                <button type="button" @click="editMode = false" class="btn-secondary">Annuler</button>
              </div>
            </form>

            <div v-else class="grid gap-6">
              <div class="flex items-center gap-6">
                <div class="h-24 w-24 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                  <img
                    v-if="authStore.user?.company_detail?.logo_path"
                    :src="authStore.user?.company_detail?.logo_path"
                    alt="Logo"
                    class="h-full w-full object-cover"
                  />
                  <BuildingOfficeIcon v-else class="h-10 w-10 text-gray-400" />
                </div>
                <div>
                  <h2 class="text-2xl font-bold text-gray-900">{{ authStore.user?.company_detail?.company_name }}</h2>
                  <p class="text-gray-600">{{ authStore.user?.company_detail?.industry || 'Secteur non spécifié' }}</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <dt class="text-sm font-medium text-gray-500">Contact principal</dt>
                  <dd class="mt-1 text-sm text-gray-900">
                    {{ authStore.user?.company_detail?.contact_first_name }} {{ authStore.user?.company_detail?.contact_last_name }}
                  </dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-gray-500">Téléphone</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.phone }}</dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-gray-500">Email de facturation</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.billing_email || 'Non défini' }}</dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-gray-500">Statut juridique</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.legal_status || 'Non défini' }}</dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-gray-500">Numéro TPS/GST</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.gst_number || 'Non défini' }}</dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-gray-500">Numéro TVQ/QST</dt>
                  <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.qst_number || 'Non défini' }}</dd>
                </div>
              </div>

              <div>
                <dt class="text-sm font-medium text-gray-500">Adresse</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.address }}</dd>
              </div>

              <div v-if="authStore.user?.company_detail?.notes">
                <dt class="text-sm font-medium text-gray-500">Notes</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ authStore.user?.company_detail?.notes }}</dd>
              </div>
            </div>
          </div>
        </div>

        <!-- Collaborators Management Tab -->
        <div v-if="activeTab === 'collaborators'">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medium text-gray-900">Gestion des collaborateurs</h3>
            <button @click="showInviteModal = true" class="btn-primary">
              <UserPlusIcon class="h-5 w-5 mr-2" />
              Inviter un collaborateur
            </button>
          </div>

          <div class="card-body mt-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div class="bg-blue-50 p-4 rounded-lg">
                <div class="flex items-center">
                  <UsersIcon class="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <p class="text-sm font-medium text-blue-600">Total collaborateurs</p>
                    <p class="text-2xl font-bold text-blue-900">{{ companyStore.totalCollaborators }}</p>
                  </div>
                </div>
              </div>
              <div class="bg-green-50 p-4 rounded-lg">
                <div class="flex items-center">
                  <CheckCircleIcon class="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p class="text-sm font-medium text-green-600">Actifs</p>
                    <p class="text-2xl font-bold text-green-900">{{ companyStore.activeCollaborators.length }}</p>
                  </div>
                </div>
              </div>
              <div class="bg-yellow-50 p-4 rounded-lg">
                <div class="flex items-center">
                  <ClockIcon class="h-8 w-8 text-yellow-600 mr-3" />
                  <div>
                    <p class="text-sm font-medium text-yellow-600">Invitations en attente</p>
                    <p class="text-2xl font-bold text-yellow-900">{{ companyStore.pendingInvitations.length }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Filters Collapse -->
            <details class="group relative mb-4">
              <summary
                class="flex items-center justify-between border-b border-gray-300 pb-1 text-gray-700 transition-colors hover:border-gray-400 hover:text-gray-900 [&::-webkit-details-marker]:hidden"
              >
                <span class="text-sm font-medium">Filtres</span>
                <span class="transition-transform group-open:-rotate-180">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="size-5"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                    />
                  </svg>
                </span>
              </summary>
              <div
                class="mt-2 p-4 border border-gray-300 rounded bg-white shadow-md transition-all duration-300 ease-in-out group-open:max-h-96 group-open:opacity-100 group-closed:max-h-0 group-closed:opacity-0 overflow-y-auto"
              >
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="form-label">Statut</label>
                    <select v-model="filterStatus" class="form-input" @change="applyFilters">
                      <option value="">Tous</option>
                      <option value="active">Actif</option>
                      <option value="pending">En attente</option>
                      <option value="inactive">Inactif</option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label">Rôle</label>
                    <select v-model="filterRole" class="form-input" @change="applyFilters">
                      <option value="">Tous</option>
                      <option v-for="role in roleOptions" :key="role.value" :value="role.value">
                        {{ role.label }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </details>

            <!-- Collaborators Table -->
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Nom
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="collaborator in filteredCollaborators" :key="collaborator.id" class="hover:bg-gray-50">
                    <td class="px-4 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900">
                        {{ collaborator.user?.last_name }} {{ collaborator.user?.first_name }}
                      </div>
                    </td>
                    <td class="px-4 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900">
                        {{ collaborator.user?.email }}
                      </div>
                    </td>
                    <td class="px-4 py-4 whitespace-nowrap">
                      <span
                        class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                        :class="{
                          'bg-green-100 text-green-800': collaborator.accepted === true,
                          'bg-yellow-100 text-yellow-800': collaborator.accepted === false,
                          'bg-red-100 text-red-800': collaborator.accepted === null
                        }"
                      >
                        {{ collaborator.accepted ? 'Actif' : collaborator.accepted === false ? 'En attente' : 'Inactif' }}
                      </span>
                    </td>
                    <td class="px-4 py-4 whitespace-nowrap">
                      <div class="relative">
                        <button
                          @click="toggleDropdown(collaborator.id)"
                          class="btn-secondary px-3 py-1 text-sm flex items-center"
                        >
                          Actions
                          <svg
                            class="ml-2 h-4 w-4"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              stroke-width="2"
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                        <div
                          v-if="activeDropdown === collaborator.id"
                          class="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10"
                        >
                          <a
                            href="#"
                            @click.prevent="viewCollaborator(collaborator)"
                            class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                          >
                            <EyeIcon class="h-4 w-4 mr-2" /> Voir
                          </a>
                          <a
                            v-if="!collaborator.accepted"
                            href="#"
                            @click.prevent="resendInvitation(collaborator)"
                            class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                          >
                            <ArrowPathIcon class="h-4 w-4 mr-2" /> Renvoyer invitation
                          </a>
                          <a
                            href="#"
                            @click.prevent="removeCollaborator(collaborator)"
                            class="block px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center"
                          >
                            <TrashIcon class="h-4 w-4 mr-2" /> Supprimer
                          </a>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            <div v-if="companyStore.totalCollaborators > companyStore.perPage" class="mt-4 flex justify-between items-center">
              <button
                @click="handlePageChange(companyStore.currentPage - 1)"
                :disabled="companyStore.currentPage === 1"
                class="btn-secondary px-4 py-2"
              >
                Précédent
              </button>
              <span class="text-sm text-gray-700">
                Page {{ companyStore.currentPage }} sur {{ Math.ceil(companyStore.totalCollaborators / companyStore.perPage) }}
              </span>
              <button
                @click="handlePageChange(companyStore.currentPage + 1)"
                :disabled="companyStore.currentPage * companyStore.perPage >= companyStore.totalCollaborators"
                class="btn-secondary px-4 py-2"
              >
                Suivant
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Invite Collaborator Modal -->
    <div v-if="showInviteModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showInviteModal = false"></div>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">Inviter un collaborateur</h3>
                <form id="inviteForm" @submit.prevent="handleInviteCollaborator" class="space-y-4">
                  <div>
                    <label class="form-label">Adresse email *</label>
                    <input
                      v-model="inviteForm.email"
                      type="email"
                      required
                      class="form-input"
                      :class="{ 'border-red-500': inviteErrors.email }"
                      placeholder="collaborateur@email.com"
                    />
                    <p v-if="inviteErrors.email" class="mt-1 text-sm text-red-600">{{ inviteErrors.email }}</p>
                  </div>
                  <div>
                    <label class="form-label">Rôle</label>
                    <Select2 v-model="inviteForm.role" :options="roleOptions" placeholder="Sélectionnez un rôle" />
                  </div>
                  <div>
                    <label class="form-label">Message personnalisé (optionnel)</label>
                    <textarea
                      v-model="inviteForm.message"
                      rows="3"
                      class="form-input"
                      placeholder="Message d'invitation personnalisé..."
                    ></textarea>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="submit"
              form="inviteForm"
              :disabled="companyStore.loading"
              class="btn-primary mr-3"
            >
              <span v-if="companyStore.loading">Envoi...</span>
              <span v-else>Envoyer l'invitation</span>
            </button>
            <button type="button" @click="showInviteModal = false" class="btn-secondary me-2">Annuler</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="companyStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4">
      <p class="text-sm text-red-600">{{ companyStore.error.message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useCompanyStore } from '../../stores/company'
import { useAuthStore } from '../../stores/auth'
import Select2 from '../../components/ui/Select2.vue'
import CompanyManagementHeader from '../../components/company/CompanyHeader.vue'
import { BuildingOfficeIcon, PhotoIcon, UserPlusIcon, UsersIcon, CheckCircleIcon, ClockIcon, TrashIcon, ArrowPathIcon, EyeIcon } from '@heroicons/vue/24/outline'
import { useToastStore } from '../../stores/toast'

const companyStore = useCompanyStore()
const authStore = useAuthStore()
const toastStore = useToastStore()

const activeTab = ref('company-info')
const editMode = ref(false)
const showInviteModal = ref(false)
const logoPreview = ref<string | null>(null)
const activeDropdown = ref<number | null>(null)
const filterStatus = ref('')
const filterRole = ref('')

const editForm = reactive({
  company_name: '',
  contact_first_name: '',
  contact_last_name: '',
  address: '',
  phone: '',
  gst_number: '',
  qst_number: '',
  website: '',
  billing_email: '',
  legal_status: '',
  registration_number: '',
  industry: '',
  employee_count: 0,
  notes: '',
  logo: undefined as File | undefined
})

const inviteForm = reactive({
  email: '',
  role: 'collaborator',
  message: ''
})

const inviteErrors = ref<{ email?: string }>({})

const industries = [
  { value: 'technology', label: 'Technologie' },
  { value: 'consulting', label: 'Conseil' },
  { value: 'finance', label: 'Finance' },
  { value: 'manufacturing', label: 'Fabrication' },
  { value: 'construction', label: 'Construction' },
  { value: 'other', label: 'Autre' }
]

const legalStatuses = [
  { value: 'sole_proprietorship', label: 'Entreprise individuelle' },
  { value: 'partnership', label: 'Société de personnes' },
  { value: 'corporation', label: 'Corporation' },
  { value: 'cooperative', label: 'Coopérative' },
  { value: 'other', label: 'Autre' }
]

const roleOptions = [
  { value: 'collaborator', label: 'Collaborateur', description: 'Accès standard' },
  { value: 'accountant', label: 'Comptable', description: 'Accès financier' }
]

// Computed filtered collaborators
const filteredCollaborators = computed(() => {
  const collaborators = companyStore.collaborators || []
  let filtered = [...collaborators]
  if (filterStatus.value) {
    filtered = filtered.filter(c => (c.accepted ? 'Actif' : c.accepted === false ? 'En attente' : 'Inactif') === filterStatus.value)
  }
  if (filterRole.value) {
    filtered = filtered.filter(c => c.role === filterRole.value)
  }
  return filtered
})

const toggleDropdown = (id: number) => {
  activeDropdown.value = activeDropdown.value === id ? null : id
}

const applyFilters = () => {
  // Réévalue les filtres via le computed
}

const handleLogoUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    editForm.logo = file
    const reader = new FileReader()
    reader.onload = (e) => { logoPreview.value = e.target?.result as string }
    reader.readAsDataURL(file)
  }
}

const handleUpdateCompany = async () => {
  if (!authStore.user?.company_detail?.id) return
  const updated = await companyStore.updateCompany(authStore.user.company_detail.id, editForm)
  if (updated) {
    editMode.value = false
    logoPreview.value = null
    await companyStore.fetchCompany(authStore.user.company_detail.id)
  }
}

const handleInviteCollaborator = async () => {
  inviteErrors.value = {}
  if (!inviteForm.email) {
    inviteErrors.value.email = 'L\'email est requis'
    return
  }
  companyStore.loading = true
  try {
    const result = await companyStore.inviteCollaborator({
      email: inviteForm.email,
      role: inviteForm.role || 'collaborator',
      message: inviteForm.message || ''
    })
    if (result) {
      toastStore.showToast('Invitation envoyée avec succès!', 'success')
      showInviteModal.value = false
      Object.assign(inviteForm, { email: '', role: 'collaborator', message: '' })
      await companyStore.fetchCollaborators(companyStore.currentPage)
    }
  } catch (error) {
    console.error('Invite Error:', error)
  } finally {
    companyStore.loading = false
  }
}

const viewCollaborator = (collaborator: any) => { console.log('View:', collaborator) }
const resendInvitation = async (collaborator: any) => {
  if (confirm(`Renvoyer à ${collaborator.user?.email || 'l\'utilisateur'}?`)) {
    await companyStore.resendInvitation(collaborator.id)
    await companyStore.fetchCollaborators(companyStore.currentPage)
    toastStore.showToast('Invitation renvoyée avec succès', 'success')
  }
}
const removeCollaborator = async (collaborator: any) => {
  if (confirm(`Supprimer ${collaborator.user?.first_name || 'ce collaborateur'}?`)) {
    await companyStore.removeCollaborator(collaborator.id)
    await companyStore.fetchCollaborators(companyStore.currentPage)
    toastStore.showToast('Collaborateur supprimé avec succès', 'success')
  }
}
const handlePageChange = async (page: number) => {
  await companyStore.fetchCollaborators(page)
}

onMounted(async () => {
  await authStore.ensureAuthenticated()
  if (authStore.user?.company_detail?.id) {
    await Promise.all([
      companyStore.fetchCompany(authStore.user.company_detail.id),
      companyStore.fetchCollaborators()
    ])
    if (companyStore.company) {
      Object.assign(editForm, {
        company_name: companyStore.company.company_name,
        contact_first_name: companyStore.company.contact_first_name,
        contact_last_name: companyStore.company.contact_last_name,
        address: companyStore.company.address,
        phone: companyStore.company.phone,
        gst_number: companyStore.company.gst_number || '',
        qst_number: companyStore.company.qst_number || '',
        website: companyStore.company.website || '',
        billing_email: companyStore.company.billing_email || '',
        legal_status: companyStore.company.legal_status || '',
        registration_number: companyStore.company.registration_number || '',
        industry: companyStore.company.industry || '',
        employee_count: companyStore.company.employee_count || 0,
        notes: companyStore.company.notes || ''
      })
    }
  }
})
</script>
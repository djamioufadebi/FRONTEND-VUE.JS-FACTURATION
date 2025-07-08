
<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-4xl mx-auto">

        <div class="text-center mb-8">
          <router-link to="/" class="inline-block mb-4">
            <h1 class="text-3xl font-bold text-primary-600">PL</h1>
          </router-link>
          <h2 class="text-3xl font-bold text-gray-900">Créer votre compte</h2>
          <p class="mt-2 text-gray-600">Rejoignez des milliers de professionnels qui font confiance à PL</p>
        </div>

        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div v-for="(step, index) in steps" :key="index" class="flex items-center">
              <div class="flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300"
                   :class="[
                     currentStep > index
                       ? 'bg-primary-600 border-primary-600 text-white'
                       : currentStep === index
                         ? 'border-primary-600 text-primary-600 bg-white'
                         : 'border-gray-300 text-gray-400 bg-white'
                   ]">
                <CheckIcon v-if="currentStep > index" class="h-5 w-5" />
                <span v-else class="text-sm font-medium">{{ index + 1 }}</span>
              </div>
              <div v-if="index < steps.length - 1" class="flex-1 h-0.5 mx-4 transition-all duration-300"
                   :class="currentStep > index ? 'bg-primary-600' : 'bg-gray-300'"></div>
            </div>
          </div>
          <div class="flex justify-between mt-2">
            <span v-for="(step, index) in steps" :key="index"
                  class="text-xs font-medium transition-colors duration-300"
                  :class="currentStep >= index ? 'text-primary-600' : 'text-gray-400'">
              {{ step.title }}
            </span>
          </div>
        </div>

        <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
          <form @submit.prevent="handleSubmit" class="p-8">

            <div v-if="currentStep === 0" class="space-y-6 animate-fadeInUp">
              <div class="text-center mb-6">
                <UserIcon class="mx-auto h-12 w-12 text-primary-600 mb-4" />
                <h3 class="text-xl font-semibold text-gray-900">Informations de contact</h3>
                <p class="text-gray-600">Commençons par vos informations personnelles</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Prénom *</label>
                  <input
                    v-model="formData.contact_first_name"
                    type="text"
                    required
                    class="form-input"
                    :class="{ 'border-red-500': errors.contact_first_name }"
                    placeholder="Votre prénom"
                  />
                  <p v-if="errors.contact_first_name" class="mt-1 text-sm text-red-600">{{ errors.contact_first_name }}</p>
                </div>

                <div>
                  <label class="form-label">Nom *</label>
                  <input
                    v-model="formData.contact_last_name"
                    type="text"
                    required
                    class="form-input"
                    :class="{ 'border-red-500': errors.contact_last_name }"
                    placeholder="Votre nom"
                  />
                  <p v-if="errors.contact_last_name" class="mt-1 text-sm text-red-600">{{ errors.contact_last_name }}</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Email *</label>
                  <input
                    v-model="formData.email"
                    type="email"
                    required
                    class="form-input"
                    :class="{ 'border-red-500': errors.email }"
                    placeholder="votre@email.com"
                  />
                  <p v-if="errors.email" class="mt-1 text-sm text-red-600">{{ errors.email }}</p>
                </div>

                <div>
                  <label class="form-label">Téléphone *</label>
                  <input
                    v-model="formData.phone"
                    type="tel"
                    required
                    class="form-input"
                    :class="{ 'border-red-500': errors.phone }"
                    placeholder="+1 (555) 123-4567"
                  />
                  <p v-if="errors.phone" class="mt-1 text-sm text-red-600">{{ errors.phone }}</p>
                </div>
              </div>

              <div>
                <label class="form-label">Email de facturation</label>
                <input
                  v-model="formData.billing_email"
                  type="email"
                  class="form-input"
                  placeholder="facturation@entreprise.com (optionnel)"
                />
                <p class="mt-1 text-sm text-gray-500">Si différent de l'email principal</p>
              </div>
            </div>

            <div v-if="currentStep === 1" class="space-y-6 animate-fadeInUp">
              <div class="text-center mb-6">
                <BuildingOfficeIcon class="mx-auto h-12 w-12 text-primary-600 mb-4" />
                <h3 class="text-xl font-semibold text-gray-900">Informations de l'entreprise</h3>
                <p class="text-gray-600">Parlez-nous de votre entreprise</p>
              </div>

              <div>
                <label class="form-label">Nom de l'entreprise *</label>
                <input
                  v-model="formData.company_name"
                  type="text"
                  required
                  class="form-input"
                  :class="{ 'border-red-500': errors.company_name }"
                  placeholder="Nom de votre entreprise"
                />
                <p v-if="errors.company_name" class="mt-1 text-sm text-red-600">{{ errors.company_name }}</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Secteur d'activité</label>
                  <Select2
                    v-model="formData.industry"
                    :options="industries"
                    placeholder="Sélectionnez votre secteur"
                    searchable
                  />
                </div>

                <div>
                  <label class="form-label">Statut juridique</label>
                  <Select2
                    v-model="formData.legal_status"
                    :options="legalStatuses"
                    placeholder="Statut de l'entreprise"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Date de fondation</label>
                  <input
                    v-model="formData.founded_at"
                    type="date"
                    class="form-input"
                  />
                </div>

                <div>
                  <label class="form-label">Nombre d'employés</label>
                  <Select2
                    v-model="formData.employee_count"
                    :options="employeeCounts"
                    placeholder="Taille de l'entreprise"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Site web</label>
                  <input
                    v-model="formData.website"
                    type="url"
                    class="form-input"
                    placeholder="https://www.entreprise.com"
                  />
                </div>

                <div>
                  <label class="form-label">Numéro d'enregistrement</label>
                  <input
                    v-model="formData.registration_number"
                    type="text"
                    class="form-input"
                    placeholder="Numéro d'entreprise"
                  />
                </div>
              </div>

              <div>
                <label class="form-label">Logo de l'entreprise</label>
                <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-gray-400 transition-colors">
                  <div class="space-y-1 text-center">
                    <PhotoIcon class="mx-auto h-12 w-12 text-gray-400" />
                    <div class="flex text-sm text-gray-600">
                      <label for="logo-upload" class="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                        <span>Télécharger un fichier</span>
                        <input
                          id="logo-upload"
                          type="file"
                          accept="image/*"
                          class="sr-only"
                          @change="handleLogoUpload"
                        />
                      </label>
                      <p class="pl-1">ou glisser-déposer</p>
                    </div>
                    <p class="text-xs text-gray-500">PNG, JPG, GIF jusqu'à 2MB</p>
                  </div>
                </div>

                <div v-if="logoPreview" class="mt-4">
                  <div class="relative inline-block">
                    <img :src="logoPreview" alt="Aperçu du logo" class="h-20 w-auto rounded-lg shadow-md" />
                    <button
                      type="button"
                      @click="removeLogo"
                      class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <XMarkIcon class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="currentStep === 2" class="space-y-6 animate-fadeInUp">
              <div class="text-center mb-6">
                <MapPinIcon class="mx-auto h-12 w-12 text-primary-600 mb-4" />
                <h3 class="text-xl font-semibold text-gray-900">Adresse et localisation</h3>
                <p class="text-gray-600">Où se trouve votre entreprise ?</p>
              </div>

              <div>
                <label class="form-label">Adresse complète *</label>
                <textarea
                  v-model="formData.address"
                  required
                  rows="3"
                  class="form-input"
                  :class="{ 'border-red-500': errors.address }"
                  placeholder="123 Rue Principale, Suite 100"
                ></textarea>
                <p v-if="errors.address" class="mt-1 text-sm text-red-600">{{ errors.address }}</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Pays</label>
                  <Select2
                    v-model="formData.country_code"
                    :options="countries"
                    placeholder="Sélectionnez votre pays"
                    searchable
                  />
                </div>

                <div>
                  <label class="form-label">Fuseau horaire</label>
                  <Select2
                    v-model="formData.time_zone"
                    :options="timeZones"
                    placeholder="Sélectionnez votre fuseau horaire"
                    searchable
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Devise</label>
                  <Select2
                    v-model="formData.currency_code"
                    :options="currencies"
                    placeholder="Devise principale"
                  />
                </div>

                <div>
                  <label class="form-label">Langue</label>
                  <Select2
                    v-model="formData.language_code"
                    :options="languages"
                    placeholder="Langue préférée"
                  />
                </div>
              </div>
            </div>


            <div v-if="currentStep === 3" class="space-y-6 animate-fadeInUp">
              <div class="text-center mb-6">
                <DocumentTextIcon class="mx-auto h-12 w-12 text-primary-600 mb-4" />
                <h3 class="text-xl font-semibold text-gray-900">Informations fiscales</h3>
                <p class="text-gray-600">Informations pour la facturation et les taxes</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Numéro TPS/GST</label>
                  <input
                    v-model="formData.gst_number"
                    type="text"
                    class="form-input"
                    placeholder="123456789RT0001"
                    maxlength="15"
                  />
                  <p class="mt-1 text-sm text-gray-500">Numéro de TPS/GST canadien</p>
                </div>

                <div>
                  <label class="form-label">Numéro TVQ/QST</label>
                  <input
                    v-model="formData.qst_number"
                    type="text"
                    class="form-input"
                    placeholder="1234567890TQ0001"
                    maxlength="15"
                  />
                  <p class="mt-1 text-sm text-gray-500">Numéro de TVQ/QST québécois</p>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Numéro d'identification fiscale</label>
                  <input
                    v-model="formData.tax_id"
                    type="text"
                    class="form-input"
                    placeholder="Numéro fiscal"
                  />
                </div>

                <div>
                  <label class="form-label">Numéro de TVA</label>
                  <input
                    v-model="formData.vat_number"
                    type="text"
                    class="form-input"
                    placeholder="Numéro de TVA européen"
                  />
                </div>
              </div>
            </div>


            <div v-if="currentStep === 4" class="space-y-6 animate-fadeInUp">
              <div class="text-center mb-6">
                <LockClosedIcon class="mx-auto h-12 w-12 text-primary-600 mb-4" />
                <h3 class="text-xl font-semibold text-gray-900">Sécurité et finalisation</h3>
                <p class="text-gray-600">Créez votre mot de passe et finalisez votre compte</p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="form-label">Mot de passe *</label>
                  <div class="relative">
                    <input
                      v-model="formData.password"
                      :type="showPassword ? 'text' : 'password'"
                      required
                      class="form-input pr-10"
                      :class="{ 'border-red-500': errors.password }"
                      placeholder="Votre mot de passe"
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
                  <label class="form-label">Confirmer le mot de passe *</label>
                  <input
                    v-model="formData.password_confirmation"
                    type="password"
                    required
                    class="form-input"
                    :class="{ 'border-red-500': errors.password_confirmation }"
                    placeholder="Confirmez votre mot de passe"
                  />
                  <p v-if="errors.password_confirmation" class="mt-1 text-sm text-red-600">{{ errors.password_confirmation }}</p>
                </div>
              </div>

              <div>
                <label class="form-label">Notes additionnelles</label>
                <textarea
                  v-model="formData.notes"
                  rows="3"
                  class="form-input"
                  placeholder="Informations supplémentaires sur votre entreprise..."
                ></textarea>
              </div>

              <div class="space-y-4">
                <div class="flex items-start">
                  <input
                    v-model="acceptTerms"
                    type="checkbox"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-1"
                  />
                  <label class="ml-2 block text-sm text-gray-900">
                    J'accepte les
                    <a href="#" class="text-primary-600 hover:text-primary-500">conditions d'utilisation</a>
                    et la
                    <a href="#" class="text-primary-600 hover:text-primary-500">politique de confidentialité</a>
                    *
                  </label>
                </div>

                <div class="flex items-start">
                  <input
                    v-model="acceptNewsletter"
                    type="checkbox"
                    class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded mt-1"
                  />
                  <label class="ml-2 block text-sm text-gray-900">
                    Je souhaite recevoir des nouvelles et des mises à jour par email
                  </label>
                </div>
              </div>
            </div>


            <div class="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-gray-200">
              <button
                v-if="currentStep > 0"
                type="button"
                @click="previousStep"
                class="inline-flex items-center px-6 py-2 rounded-lg border border-primary-200 bg-white text-primary-700 font-semibold shadow-sm hover:bg-primary-50 hover:border-primary-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-2"
              >
                <ChevronLeftIcon class="h-5 w-5 mr-2 -ml-1" />
                Précédent
              </button>
              <div v-else class="flex-1"></div>
              <button
                v-if="currentStep < steps.length - 1"
                type="button"
                @click="nextStep"
                :disabled="!canProceed"
                class="inline-flex items-center px-8 py-2 rounded-lg bg-primary-600 text-white font-semibold shadow-md hover:bg-primary-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                :class="{ 'opacity-50 cursor-not-allowed': !canProceed }"
              >
                Suivant
                <ChevronRightIcon class="h-5 w-5 ml-2 -mr-1" />
              </button>

              <!-- Submit Button -->
              <button
                v-else
                type="submit"
                :disabled="!canSubmit || loading"
                class="inline-flex items-center px-8 py-2 rounded-lg bg-gradient-to-r from-primary-600 to-blue-600 text-white font-bold shadow-lg hover:from-primary-700 hover:to-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                :class="{ 'opacity-50 cursor-not-allowed': !canSubmit || loading }"
              >
                <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span v-if="loading">Création du compte...</span>
                <span v-else>Créer mon compte</span>
              </button>
            </div>
          </form>
        </div>

        <div class="text-center mt-8">
          <p class="text-sm text-gray-600">
            Vous avez déjà un compte ?
            <router-link to="/login" class="font-medium text-primary-600 hover:text-primary-500">
              Se connecter
            </router-link>
          </p>
        </div>
      </div>
    </div>
</template>

  <script setup lang="ts">
  import { ref, reactive, computed } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '../../stores/auth'
  import Select2 from '../../components/ui/Select2.vue'
  import {
    CheckIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    UserIcon,
    BuildingOfficeIcon,
    MapPinIcon,
    DocumentTextIcon,
    LockClosedIcon,
    PhotoIcon,
    XMarkIcon,
    EyeIcon,
    EyeSlashIcon
  } from '@heroicons/vue/24/outline'

  const router = useRouter()
  const authStore = useAuthStore()

  const currentStep = ref(0)
  const loading = ref(false)
  const showPassword = ref(false)
  const acceptTerms = ref(false)
  const acceptNewsletter = ref(false)
  const logoPreview = ref<string | null>(null)

  const steps = [
    { title: 'Contact', icon: UserIcon },
    { title: 'Entreprise', icon: BuildingOfficeIcon },
    { title: 'Adresse', icon: MapPinIcon },
    { title: 'Fiscal', icon: DocumentTextIcon },
    { title: 'Sécurité', icon: LockClosedIcon }
  ]

  const formData = reactive({
    // Contact
    contact_first_name: '',
    contact_last_name: '',
    email: '',
    phone: '',
    billing_email: '',

    // Company
    company_name: '',
    industry: '',
    legal_status: '',
    founded_at: '',
    employee_count: '',
    website: '',
    registration_number: '',
    logo: null as File | null,

    // Address
    address: '',
    country_code: 'CA',
    time_zone: 'America/Toronto',
    currency_code: 'CAD',
    language_code: 'fr-CA',

    // Tax
    gst_number: '',
    qst_number: '',
    tax_id: '',
    vat_number: '',

    // Security
    password: '',
    password_confirmation: '',
    notes: ''
  })

  const errors = ref<{[key: string]: string}>({})

  // Options data
  const industries = [
    { value: 'technology', label: 'Technologie', icon: '💻' },
    { value: 'consulting', label: 'Conseil', icon: '🎯' },
    { value: 'finance', label: 'Finance', icon: '💰' },
    { value: 'healthcare', label: 'Santé', icon: '🏥' },
    { value: 'hospitality', label: 'Hôtellerie', icon: '🏨' },
    { value: 'transportation', label: 'Transport', icon: '🚚' },
    { value: 'education', label: 'Éducation', icon: '🎓' },

    { value: 'retail', label: 'Commerce de détail', icon: '🛍️' },
    { value: 'manufacturing', label: 'Fabrication', icon: '🏭' },
    { value: 'construction', label: 'Construction', icon: '🏗️' },
    { value: 'real_estate', label: 'Immobilier', icon: '🏠' },
    { value: 'marketing', label: 'Marketing', icon: '📈' },
    { value: 'legal', label: 'Juridique', icon: '⚖️' },
    { value: 'other', label: 'Autre', icon: '📋' }
  ]

  const legalStatuses = [
    { value: 'sole_proprietorship', label: 'Entreprise individuelle' },
    { value: 'partnership', label: 'Société de personnes' },
    { value: 'corporation', label: 'Corporation' },
    { value: 'cooperative', label: 'Coopérative' },
    { value: 'non_profit', label: 'Organisme sans but lucratif' },
    { value: 'other', label: 'Autre' }
  ]

  const employeeCounts = [
    { value: '1', label: '1 employé (moi seulement)' },
    { value: '2-5', label: '2-5 employés' },
    { value: '6-10', label: '6-10 employés' },
    { value: '11-25', label: '11-25 employés' },
    { value: '26-50', label: '26-50 employés' },
    { value: '51-100', label: '51-100 employés' },
    { value: '100+', label: 'Plus de 100 employés' }
  ]

  const countries = [
    { value: 'MA', label: 'Maroc', icon: '🇲🇦' },
    { value: 'DZ', label: 'Algérie', icon: '🇩🇿' },
    { value: 'TN', label: 'Tunisie', icon: '🇹🇳' },
    { value: 'SN', label: 'Sénégal', icon: '🇸🇳' },
    { value: 'CI', label: 'Côte d\'Ivoire', icon: '🇨🇮' },
    { value: 'BJ', label: 'Bénin', icon: '🇧🇯' },
    { value: 'CM', label: 'Cameroun', icon: '🇨🇲' },
    { value: 'NG', label: 'Nigéria', icon: '🇳🇬' },
    { value: 'EG', label: 'Égypte', icon: '🇪🇬' },
    { value: 'ZA', label: 'Afrique du Sud', icon: '🇿🇦' },
    { value: 'KE', label: 'Kenya', icon: '🇰🇪' },
    { value: 'GH', label: 'Ghana', icon: '🇬🇭' },
    { value: 'MG', label: 'Madagascar', icon: '🇲🇬' },
    { value: 'CA', label: 'Canada', icon: '🇨🇦' },
    { value: 'US', label: 'États-Unis', icon: '🇺🇸' },
    { value: 'FR', label: 'France', icon: '🇫🇷' },
    { value: 'BE', label: 'Belgique', icon: '🇧🇪' },
    { value: 'CH', label: 'Suisse', icon: '🇨🇭' },
    { value: 'AU', label: 'Australie', icon: '🇦🇺' },
    { value: 'NZ', label: 'Nouvelle-Zélande', icon: '🇳🇿' },
    { value: 'IN', label: 'Inde', icon: '🇮🇳' },
    { value: 'CN', label: 'Chine', icon: '🇨🇳' },
    { value: 'JP', label: 'Japon', icon: '🇯🇵' },
    { value: 'MX', label: 'Mexique', icon: '🇲🇽' },
    { value: 'GB', label: 'Royaume-Uni', icon: '🇬🇧' },
    { value: 'DE', label: 'Allemagne', icon: '🇩🇪' },
    { value: 'ES', label: 'Espagne', icon: '🇪🇸' },
    { value: 'IT', label: 'Italie', icon: '🇮🇹' },
    { value: 'BE', label: 'Belgique', icon: '🇧🇪' },
    { value: 'CH', label: 'Suisse', icon: '🇨🇭' }
  ]

  const timeZones = [
    { value: 'Africa/Casablanca', label: 'Casablanca (Maroc)' },
    { value: 'Africa/Algiers', label: 'Alger (Algérie)' },
    { value: 'Africa/Tunis', label: 'Tunis (Tunisie)' },
    { value: 'Africa/Dakar', label: 'Dakar (Sénégal)' },
    { value: 'Africa/Abidjan', label: 'Abidjan (Côte d\'Ivoire)' },
    { value: 'Africa/Porto-Novo', label: 'Porto-Novo (Bénin)' },
    { value: 'Africa/Douala', label: 'Douala (Cameroun)' },
    { value: 'Africa/Lagos', label: 'Lagos (Nigéria)' },
    { value: 'Africa/Cairo', label: 'Le Caire (Égypte)' },
    { value: 'Africa/Johannesburg', label: 'Johannesburg (Afrique du Sud)' },
    { value: 'Africa/Nairobi', label: 'Nairobi (Kenya)' },
    { value: 'Africa/Accra', label: 'Accra (Ghana)' },
    { value: 'Indian/Antananarivo', label: 'Antananarivo (Madagascar)' },
    { value: 'America/New_York', label: 'New York (EST/EDT)' },
    { value: 'America/Los_Angeles', label: 'Los Angeles (PST/PDT)' },
    { value: 'America/Chicago', label: 'Chicago (CST/CDT)' },
    { value: 'America/Denver', label: 'Denver (MST/MDT)' },
    { value: 'America/Toronto', label: 'Toronto (EST/EDT)' },
    { value: 'America/Montreal', label: 'Montréal (EST/EDT)' },
    { value: 'America/Vancouver', label: 'Vancouver (PST/PDT)' },
    { value: 'America/Edmonton', label: 'Edmonton (MST/MDT)' },
    { value: 'America/Winnipeg', label: 'Winnipeg (CST/CDT)' },
    { value: 'America/Halifax', label: 'Halifax (AST/ADT)' },
    { value: 'America/St_Johns', label: 'St. John\'s (NST/NDT)' },
    { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
    { value: 'Europe/London', label: 'Londres (GMT/BST)' }
  ]

  const currencies = [
    { value: 'CAD', label: 'Dollar canadien (CAD)', icon: '🇨🇦' },
    { value: 'EUR', label: 'Euro (EUR)', icon: '🇪🇺' },
    { value: 'XOF', label: 'Franc CFA BCEAO (XOF)', icon: '🌍' },
    { value: 'XAF', label: 'Franc CFA BEAC (XAF)', icon: '🌍' }
  ]

  const languages = [
    { value: 'fr-CA', label: 'Français (Canada)', icon: '🇨🇦' },
    { value: 'en-CA', label: 'English (Canada)', icon: '🇨🇦' },
    { value: 'fr-FR', label: 'Français (France)', icon: '🇫🇷' },
    { value: 'en-US', label: 'English (US)', icon: '🇺🇸' },
    { value: 'es-ES', label: 'Español', icon: '🇪🇸' },
    { value: 'de-DE', label: 'Deutsch', icon: '🇩🇪' }
  ]

  // Computed properties
  const passwordStrength = computed(() => {
    const password = formData.password
    let strength = 0

    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    return strength
  })

  const canProceed = computed(() => {
    switch (currentStep.value) {
      case 0:
        return formData.contact_first_name && formData.contact_last_name &&
               formData.email && formData.phone
      case 1:
        return formData.company_name
      case 2:
        return formData.address
      case 3:
        return true // Tax info is optional
      case 4:
        return formData.password && formData.password_confirmation &&
               formData.password === formData.password_confirmation && acceptTerms.value
      default:
        return false
    }
  })

  const canSubmit = computed(() => {
    return canProceed.value && acceptTerms.value
  })

  // Methods
  const nextStep = () => {
    if (validateCurrentStep() && currentStep.value < steps.length - 1) {
      currentStep.value++
    }
  }

  const previousStep = () => {
    if (currentStep.value > 0) {
      currentStep.value--
    }
  }

  const validateCurrentStep = () => {
    errors.value = {}

    switch (currentStep.value) {
      case 0:
        if (!formData.contact_first_name) errors.value.contact_first_name = 'Le prénom est requis'
        if (!formData.contact_last_name) errors.value.contact_last_name = 'Le nom est requis'
        if (!formData.email) errors.value.email = 'L\'email est requis'
        if (!formData.phone) errors.value.phone = 'Le téléphone est requis'
        break
      case 1:
        if (!formData.company_name) errors.value.company_name = 'Le nom de l\'entreprise est requis'
        break
      case 2:
        if (!formData.address) errors.value.address = 'L\'adresse est requise'
        break
      case 4:
        if (!formData.password) errors.value.password = 'Le mot de passe est requis'
        if (formData.password.length < 8) errors.value.password = 'Le mot de passe doit contenir au moins 8 caractères'
        if (formData.password !== formData.password_confirmation) {
          errors.value.password_confirmation = 'Les mots de passe ne correspondent pas'
        }
        break
    }

    return Object.keys(errors.value).length === 0
  }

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

  const handleLogoUpload = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]

    if (file) {
      formData.logo = file

      const reader = new FileReader()
      reader.onload = (e) => {
        logoPreview.value = e.target?.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  const removeLogo = () => {
    formData.logo = null
    logoPreview.value = null
  }

  const handleSubmit = async () => {
    if (!validateCurrentStep() || !canSubmit.value) {
        console.log('Validation échouée:', { errors: errors.value, canSubmit: canSubmit.value });
        return;
    }

    loading.value = true;
    try {
        const registrationData = new FormData();
        for (const key in formData) {
        const value = formData[key as keyof typeof formData];
        if (value !== null && value !== '') {
            if (key === 'logo' && value instanceof File) {
            registrationData.append(key, value);
            } else {
            registrationData.append(key, value.toString());
            }
        }
        }
        registrationData.append('accept_terms', acceptTerms.value.toString());
        registrationData.append('accept_newsletter', acceptNewsletter.value.toString());

        // Affichage du contenu de FormData pour debug
        const formDataDebug: any[] = [];
        registrationData.forEach((value, key) => {
          formDataDebug.push([key, value]);
        });

        const response = await authStore.register(registrationData, router);
        if (response) {
        console.log('Inscription réussie, redirection vers:', '/login?message=Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
        router.push('/login?message=Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
        } else {
        errors.value.general = 'Échec de l\'inscription. Veuillez réessayer.';
        }
    } catch (err) {
        errors.value.general = 'Une erreur s\'est produite. Veuillez vérifier vos données.';
        console.error('Erreur inattendue:', err);
    } finally {
        loading.value = false;
    }
  };

  </script>

  <style scoped>
  .animate-fadeInUp {
    animation: fadeInUp 0.6s ease-out;
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  </style>

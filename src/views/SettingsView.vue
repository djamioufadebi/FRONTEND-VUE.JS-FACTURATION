<template>
  <div class="max-w-2xl space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Paramètres</h1>
      <p class="text-gray-600">Configurez votre compte et vos préférences</p>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Profil utilisateur</h3>
      </div>
      <div class="card-body space-y-4">
        <div>
          <label class="form-label">Nom</label>
          <input
            v-model="profileForm.first_name"
            type="text"
            class="form-input"
            readonly
          />
        </div>

         <div>
          <label class="form-label">Prénom (s)</label>
          <input
            v-model="profileForm.last_name"
            type="text"
            class="form-input"
            readonly
          />
        </div>

       <div>
          <label class="form-label">Email</label>
          <input
            v-model="profileForm.email"
            type="email"
            class="form-input"
            readonly
          />
        </div>
        <!-- :value="authStore.user?.email" -->

        <div>
          <button class="btn-primary" disabled>
            Sauvegarder les modifications
          </button>
          <p class="text-sm text-gray-500 mt-2">
            Modification du profil sera disponible dans une prochaine version
          </p>
        </div>
      </div>
    </div>

    <!-- Company Settings -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Informations de l'entreprise</h3>
      </div>
      <div class="card-body space-y-4">
        <div>
          <label class="form-label">Nom de l'entreprise</label>
          <input
            v-model="companyForm.company_name"
            type="text"
            class="form-input"
            placeholder="Votre entreprise"
          />
        </div>

        <div>
          <label class="form-label">Adresse</label>
          <textarea
            v-model="companyForm.address"
            class="form-input"
            rows="3"
            placeholder="Adresse complète de votre entreprise"
          ></textarea>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Téléphone</label>
            <input
              v-model="companyForm.phone"
              type="tel"
              class="form-input"
              placeholder="+1 (555) 123-4567"
            />
          </div>

          <div>
            <label class="form-label">Email</label>
            <input
              v-model="companyForm.email"
              type="email"
              class="form-input"
              placeholder="contact@entreprise.com"
            />
          </div>
        </div>

        <div>
          <button class="btn-primary" disabled>
            Sauvegarder les informations
          </button>
          <p class="text-sm text-gray-500 mt-2">
            Configuration de l'entreprise sera disponible dans une prochaine version
          </p>
        </div>
      </div>
    </div>

    <!-- Tax Settings -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Configuration des taxes</h3>
      </div>
      <div class="card-body space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="form-label">TPS (%)</label>
            <input
              v-model.number="taxForm.tps"
              type="number"
              min="0"
              step="0.01"
              class="form-input"
            />
          </div>

          <div>
            <label class="form-label">TVQ (%)</label>
            <input
              v-model.number="taxForm.tvq"
              type="number"
              min="0"
              step="0.001"
              class="form-input"
            />
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <span class="text-sm font-medium text-gray-700">Taux total:</span>
            <span class="text-sm font-bold text-gray-900">{{ totalTaxRate }}%</span>
          </div>
        </div>

        <div>
          <button class="btn-primary" disabled>
            Sauvegarder les taux
          </button>
          <p class="text-sm text-gray-500 mt-2">
            Configuration des taxes sera disponible dans le Sprint 3
          </p>
        </div>
      </div>
    </div>

    <!-- Notification Settings -->
    <div class="card">
      <div class="card-header">
        <h3 class="text-lg font-medium text-gray-900">Notifications</h3>
      </div>
      <div class="card-body space-y-4">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-700">
              Notifications par email
            </span>
            <input
              v-model="notificationForm.email"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              disabled
            />
          </div>

          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-700">
              Rappels de factures échues
            </span>
            <input
              v-model="notificationForm.overdue_reminders"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              disabled
            />
          </div>

          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-700">
              Rapports mensuels
            </span>
            <input
              v-model="notificationForm.monthly_reports"
              type="checkbox"
              class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              disabled
            />
          </div>
        </div>

        <div>
          <button class="btn-primary" disabled>
            Sauvegarder les préférences
          </button>
          <p class="text-sm text-gray-500 mt-2">
            Gestion des notifications sera disponible dans une prochaine version
          </p>
        </div>
      </div>
    </div>

    <!-- Danger Zone -->
    <div class="card border-red-200">
      <div class="card-header bg-red-50">
        <h3 class="text-lg font-medium text-red-900">Zone de danger</h3>
      </div>
      <div class="card-body">
        <p class="text-sm text-gray-600 mb-4">
          Les actions suivantes sont irréversibles. Procédez avec prudence.
        </p>

        <div class="space-y-3">
          <button class="btn-danger" disabled>
            Supprimer toutes les données
          </button>

          <button class="btn-danger ml-3" disabled>
            Supprimer le compte
          </button>
        </div>

        <p class="text-sm text-gray-500 mt-2">
          Actions de suppression seront disponibles dans une prochaine version
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';

const profileForm = reactive({
  first_name: '',
  last_name: '',
  email: '',
});

const companyForm = reactive({
  company_name: '',
  address: '',
  phone: '',
  email: '',
  gst_number : '',
  qst_number : '',
  billing_email : '',
  founded_at : '',
  employee_count : '',
  industry : ''
});

const taxForm = reactive({
  tps: 5.0,
  tvq: 9.975,
});

const notificationForm = reactive({
  email: true,
  overdue_reminders: true,
  monthly_reports: false,
});

const totalTaxRate = computed(() => {
  return (taxForm.tps + taxForm.tvq).toFixed(3);
});
</script>
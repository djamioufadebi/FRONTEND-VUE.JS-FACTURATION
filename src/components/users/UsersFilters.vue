<!-- <template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="form-label">Rechercher (Nom, Email, Comptable)</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              :value="searchQuery"
              type="text"
              placeholder="Nom, email, comptable..."
              class="pl-10 form-input"
              @input="(event: Event) => $emit('update:search-query', (event.target as HTMLInputElement).value || '')"
            />
          </div>
        </div>

        <div>
          <label class="form-label">Rôle</label>
          <select
            :value="roleFilter"
            class="form-input"
            @change="(event: Event) => $emit('update:role-filter', (event.target as HTMLSelectElement).value || '')"
          >
            <option value="">Tous les rôles</option>
            <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
              {{ role.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="form-label">Statut</label>
          <select
            :value="statusFilter"
            class="form-input"
            @change="(event: Event) => $emit('update:status-filter', (event.target as HTMLSelectElement).value || '')"
          >
            <option value="">Tous</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
        </div>

        <div>
          <label class="form-label">Détail Entreprise</label>
          <input
            :value="companyDetailFilter"
            type="text"
            placeholder="Nom de l'entreprise..."
            class="form-input"
            @input="(event: Event) => $emit('update:company-detail-filter', (event.target as HTMLInputElement).value || '')"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUserStore } from '../../stores/users';
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';

withDefaults(defineProps<{
  searchQuery: string;
  roleFilter: string;
  statusFilter: string;
  companyDetailFilter: string;
}>(), {
  searchQuery: '',
  roleFilter: '',
  statusFilter: '',
  companyDetailFilter: '',
});

defineEmits(['update:search-query', 'update:role-filter', 'update:status-filter', 'update:company-detail-filter']);

const userStore = useUserStore();
</script> -->

<template>
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="form-label">Rechercher (Nom, Email, Comptable)</label>
            <div class="relative">
              <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                :value="searchQuery"
                type="text"
                placeholder="Nom, email, comptable..."
                class="pl-10 form-input"
                @input="handleSearchInput"
              />
            </div>
          </div>

          <div>
            <label class="form-label">Rôle</label>
            <select
              :value="roleFilter"
              class="form-input"
              @change="handleRoleChange"
            >
              <option value="">Tous les rôles</option>
              <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="form-label">Statut</label>
            <select
              :value="statusFilter"
              class="form-input"
              @change="handleStatusChange"
            >
              <option value="">Tous</option>
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
          </div>

          <div>
            <label class="form-label">Détail Entreprise</label>
            <input
              :value="companyDetailFilter"
              type="text"
              placeholder="Nom de l'entreprise..."
              class="form-input"
              @input="handleCompanyDetailInput"
            />
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { useUserStore } from '../../stores/users';
  import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';
  import { defineProps, defineEmits } from 'vue';

  withDefaults(defineProps<{
    searchQuery: string;
    roleFilter: string;
    statusFilter: string;
    companyDetailFilter: string;
  }>(), {
    searchQuery: '',
    roleFilter: '',
    statusFilter: '',
    companyDetailFilter: '',
  });

  const emit = defineEmits<{
    (e: 'update:search-query', value: string): void;
    (e: 'update:role-filter', value: string): void;
    (e: 'update:status-filter', value: string): void;
    (e: 'update:company-detail-filter', value: string): void;
  }>();

  const userStore = useUserStore();

  const handleSearchInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    emit('update:search-query', target.value || '');
  };

  const handleRoleChange = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    emit('update:role-filter', target.value || '');
  };

  const handleStatusChange = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    emit('update:status-filter', target.value || '');
  };

  const handleCompanyDetailInput = (event: Event) => {
    const target = event.target as HTMLInputElement;
    emit('update:company-detail-filter', target.value || '');
  };
  </script>
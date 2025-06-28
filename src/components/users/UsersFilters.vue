<!-- <template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="form-label">Rechercher (Nom, Prénom Email, Comptable)</label>
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />

            <input
                 :value="searchQuery"
                type="text"
                placeholder="Nom, email, comptable..."
                class="pl-10 form-input"
                :disabled="!isSearchActive"
            />
          </div>
        </div>

        <div>
          <label class="form-label">Rôle</label>
          <select
            v-model="roleFilter"
            class="form-input"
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
            v-model="statusFilter"
            class="form-input"
          >
            <option value="">Tous</option>
            <option value="active">Actifs</option>
            <option value="inactive">Inactifs</option>
          </select>
        </div>

        <div>
          <label class="form-label">Détail Entreprise</label>
          <input
            v-model="companyDetailFilter"
            type="text"
            placeholder="Nom de l'entreprise..."
            class="form-input"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '../../stores/users';
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline';

const props = withDefaults(defineProps<{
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

const isSearchActive = computed(() => props.searchQuery.length > 0);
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
</script>
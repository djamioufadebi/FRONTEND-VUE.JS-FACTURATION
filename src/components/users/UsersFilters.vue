<template>
  <div class="relative p-3 flex flex-col gap-4 mt-2 dark:text-white" @click="handleOutsideClick">
    <div class="flex flex-col sm:flex-row gap-4 items-end justify-end dark:hover:text-gray-300">
      <!-- Groupe Recherche et Bouton Filtres -->
      <div class="relative flex items-end gap-4">
        <div class="relative flex-1 min-w-0 sm:w-auto sm:flex-shrink-0 z-10">
          <input
            v-model="searchQuery"
            type="text"
            id="searchQuery"
            placeholder="Nom, email, comptable..."
            class="pl-8 pr-1 py-1 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            aria-label="Rechercher un utilisateur"
            @input="debounceEmit"
          />
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        </div>
        <button
          @click.stop="toggleFilterPanel"
          class="btn-secondary flex items-center gap-2"
          :class="{ 'bg-primary-600 text-white': isFilterPanelOpen }"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="size-5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
          </svg>
          Filtres
        </button>
      </div>
      <!-- Bouton Réinitialiser -->
      <div class="mt-2 sm:mt-0">
        <button @click="resetFilters" class="btn-secondary">Réinitialiser</button>
      </div>
    </div>
    <!-- Panneau flottant des filtres -->
    <div
      v-if="isFilterPanelOpen"
      ref="filterPanel"
      class="absolute top-16 right-4 z-50 bg-white p-4 rounded-lg shadow-lg w-full max-w-md max-h-[60vh] overflow-y-auto"
      :class="{ 'opacity-0 scale-95': !isFilterPanelOpen, 'opacity-100 scale-100': isFilterPanelOpen }"
      @click.stop
      style="transition: opacity 0.3s ease, transform 0.3s ease;"
    >
      <div class="accordion divide-neutral/20 divide-y">
        <!-- Catégorie Recherche -->
        <div class="accordion-item" :id="'search-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'search-filter-collapse'"
            :aria-expanded="activeAccordion === 'search'"
            @click.stop="setActiveAccordion('search')"
          >
            Recherche
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'search' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'search-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'search' }"
            :aria-labelledby="'search-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="searchQueryInput" class="block text-xs font-medium text-gray-500 mb-1">Rechercher (Nom, Email, Comptable)</label>
                <input
                  v-model="searchQuery"
                  type="text"
                  id="searchQueryInput"
                  placeholder="Nom, email, comptable..."
                  class="form-input w-full"
                  aria-label="Rechercher un utilisateur"
                  @input="debounceEmit"
                />
              </div>
            </div>
          </div>
        </div>
        <!-- Catégorie Rôle -->
        <div class="accordion-item" :id="'role-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'role-filter-collapse'"
            :aria-expanded="activeAccordion === 'role'"
            @click.stop="setActiveAccordion('role')"
          >
            Rôle
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'role' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'role-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'role' }"
            :aria-labelledby="'role-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="roleFilterSelect" class="block text-xs font-medium text-gray-500 mb-1">Rôle</label>
                <select
                  v-model="roleFilter"
                  id="roleFilterSelect"
                  class="form-select w-full"
                  aria-label="Filtrer par rôle"
                  @change="debounceEmit"
                >
                  <option value="">Tous les rôles</option>
                  <option v-for="role in userStore.roles" :key="role.id" :value="role.id">
                    {{ role.name }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <!-- Catégorie Statut -->
        <div class="accordion-item" :id="'status-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'status-filter-collapse'"
            :aria-expanded="activeAccordion === 'status'"
            @click.stop="setActiveAccordion('status')"
          >
            Statut
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'status' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'status-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'status' }"
            :aria-labelledby="'status-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="statusFilterSelect" class="block text-xs font-medium text-gray-500 mb-1">Statut</label>
                <select
                  v-model="statusFilter"
                  id="statusFilterSelect"
                  class="form-select w-full"
                  aria-label="Filtrer par statut"
                  @change="debounceEmit"
                >
                  <option value="">Tous</option>
                  <option value="active">Actifs</option>
                  <option value="inactive">Inactifs</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <!-- Catégorie Entreprise -->
        <div class="accordion-item" :id="'company-filter'">
          <button
            class="accordion-toggle inline-flex items-center gap-x-4 text-start w-full text-sm font-medium text-gray-700 hover:text-gray-900"
            :aria-controls="'company-filter-collapse'"
            :aria-expanded="activeAccordion === 'company'"
            @click.stop="setActiveAccordion('company')"
          >
            Détail Entreprise
            <span
              class="ml-auto transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'company' }"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-4"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            :id="'company-filter-collapse'"
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'company' }"
            :aria-labelledby="'company-filter'"
            role="region"
          >
            <div class="p-3">
              <div>
                <label for="companyDetailInput" class="block text-xs font-medium text-gray-500 mb-1">Détail Entreprise</label>
                <input
                  v-model="companyDetailFilter"
                  type="text"
                  id="companyDetailInput"
                  placeholder="Nom de l'entreprise..."
                  class="form-input w-full"
                  aria-label="Filtrer par détail de l'entreprise"
                  @input="debounceEmit"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { debounce } from 'lodash';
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
const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

const searchQuery = defineModel<string>('searchQuery');
const roleFilter = defineModel<string>('roleFilter');
const statusFilter = defineModel<string>('statusFilter');
const companyDetailFilter = defineModel<string>('companyDetailFilter');

const toggleFilterPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value;
  if (!isFilterPanelOpen.value) {
    activeAccordion.value = null;
  }
};

const setActiveAccordion = (key: string) => {
  activeAccordion.value = activeAccordion.value === key ? null : key;
};

const handleOutsideClick = (event: MouseEvent) => {
  if (isFilterPanelOpen.value && filterPanel.value) {
    const panel = filterPanel.value;
    if (!panel.contains(event.target as Node)) {
      toggleFilterPanel();
    }
  }
};

const resetFilters = () => {
  searchQuery.value = '';
  roleFilter.value = '';
  statusFilter.value = '';
  companyDetailFilter.value = '';
  if (isFilterPanelOpen.value) {
    toggleFilterPanel();
  }
};

const debounceEmit = debounce(() => {
  emit('update:search-query', searchQuery.value || '');
  emit('update:role-filter', roleFilter.value || '');
  emit('update:status-filter', statusFilter.value || '');
  emit('update:company-detail-filter', companyDetailFilter.value || '');
}, 300);

onMounted(() => {
  document.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});
</script>

<style scoped>
.accordion {
  @apply divide-y divide-neutral-200;
}
.accordion-item {
  @apply py-2;
}
.accordion-toggle {
  @apply w-full text-sm font-medium text-gray-700 hover:text-gray-900;
}
.accordion-toggle::after {
  content: '';
  width: 0;
  height: 0;
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 6px solid currentColor;
  transition: transform 0.3s ease;
}
.accordion-toggle[aria-expanded="true"]::after {
  transform: rotate(180deg);
}
.accordion-content {
  @apply w-full;
}
.form-input,
.form-select {
  @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
.btn-secondary {
  @apply px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors;
}
</style>
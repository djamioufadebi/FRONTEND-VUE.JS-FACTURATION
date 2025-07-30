<template>
  <div class="relative p-3 rounded-lg shadow flex flex-col gap-4 mt-1">
    <!-- Zone de recherche doit être reduite et boutons -->
    <div class="flex items-start justify-end gap-2">
      <input
        v-model="globalSearch"
        type="text"
        placeholder="Rechercher..."
        class="form-input text-[14px] w-full sm:max-w-xs z-8"
        @input="applyGlobalSearch"
      />
      <button
        ref="filterButton"
        @click.stop="toggleFilterPanel"
        class="btn-secondary flex items-center gap-1 text-[14px] px-3 py-2"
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
      <button @click="resetFilters" class="btn-secondary text-[14px] px-3 py-2">Réinitialiser</button>
    </div>

    <!-- Panneau flottant des filtres -->
    <div
      v-if="isFilterPanelOpen"
      ref="filterPanel"
      class="absolute top-16 right-2 z-50 bg-white p-3 rounded-lg shadow-lg w-full max-w-md max-h-[60vh] overflow-y-auto"
      :class="{ 'opacity-0 scale-95': !isFilterPanelOpen, 'opacity-100 scale-100': isFilterPanelOpen }"
      @click.stop
      style="transition: opacity 0.4s ease-out, transform 0.4s ease-out;"
    >
      <div class="accordion divide-y divide-gray-200">
        <!-- Sous-catégorie Période -->
        <div class="accordion-item">
          <button
            class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
            :aria-expanded="activeAccordion === 'period'"
            @click.stop="setActiveAccordion('period')"
          >
            Période
            <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'period' }">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-5"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'period' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 gap-3">
                <div>
                  <label class="form-label text-[12px]">Période</label>
                  <select v-model="periodFilter" class="form-input text-[14px] py-2" @change="applyFilters">
                    <option value="current">Semaine actuelle</option>
                    <option value="last">Semaine dernière</option>
                    <option value="month">Ce mois</option>
                    <option value="custom">Personnalisée</option>
                  </select>
                </div>
                <div v-if="periodFilter === 'custom'">
                  <label class="form-label text-[12px]">Date de début</label>
                  <input
                    v-model="customStartDate"
                    type="date"
                    class="form-input text-[14px] py-2"
                    :class="{ 'border-red-500': !isValidStartDate }"
                    @change="validateAndApplyFilters"
                  />
                  <p v-if="!isValidStartDate" class="text-[10px] text-red-500 mt-1">Date de début invalide ou postérieure à la fin</p>
                </div>
                <div v-if="periodFilter === 'custom'">
                  <label class="form-label text-[12px]">Date de fin</label>
                  <input
                    v-model="customEndDate"
                    type="date"
                    class="form-input text-[14px] py-2"
                    :class="{ 'border-red-500': !isValidEndDate }"
                    @change="validateAndApplyFilters"
                  />
                  <p v-if="!isValidEndDate" class="text-[10px] text-red-500 mt-1">Date de fin invalide ou antérieure au début</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sous-catégorie Statut -->
        <div class="accordion-item">
          <button
            class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
            :aria-expanded="activeAccordion === 'status'"
            @click.stop="setActiveAccordion('status')"
          >
            Statut
            <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'status' }">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-5"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'status' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 gap-3">
                <div>
                  <label class="form-label text-[12px]">Statut</label>
                  <select v-model="statusFilter" class="form-input text-[14px] py-2" @change="applyFilters">
                    <option value="">Tous</option>
                    <option value="draft">Brouillon</option>
                    <option value="submitted">Soumise</option>
                    <option value="approved">Approuvée</option>
                    <option value="invoiced">Facturée</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sous-catégorie Client -->
        <div class="accordion-item">
          <button
            class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
            :aria-expanded="activeAccordion === 'client'"
            @click.stop="setActiveAccordion('client')"
          >
            Client
            <span class="transition-transform duration-300" :class="{ 'rotate-180': activeAccordion === 'client' }">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                class="size-5"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </span>
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ 'hidden': activeAccordion !== 'client' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 gap-3">
                <div>
                  <label class="form-label text-[12px]">Client</label>
                  <select v-model="clientFilter" class="form-input text-[14px] py-2" @change="applyFilters">
                    <option value="">Tous</option>
                    <option v-for="client in clientsStore.clients" :key="client.id" :value="client.id">
                      {{ client.name }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue';
import { debounce } from 'lodash';
import { useTimesheetStore } from '../../stores/timesheets';
import { useClientStore } from '../../stores/clients'; // Ajout du store des clients

const timesheetStore = useTimesheetStore();
const clientsStore = useClientStore(); // Initialisation du store des clients

const periodFilter = ref('current');
const statusFilter = ref('');
const clientFilter = ref(''); // Nouveau filtre pour le client
const customStartDate = ref('');
const customEndDate = ref('');
const globalSearch = ref(''); // Champ de recherche globale
const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterButton = ref<HTMLElement | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

// Validation des dates
const isValidStartDate = computed(() => {
  if (!customStartDate.value) return true;
  const start = new Date(customStartDate.value);
  const end = customEndDate.value ? new Date(customEndDate.value) : new Date();
  return !isNaN(start.getTime()) && start <= end;
});

const isValidEndDate = computed(() => {
  if (!customEndDate.value) return true;
  const end = new Date(customEndDate.value);
  const start = customStartDate.value ? new Date(customStartDate.value) : new Date(0);
  return !isNaN(end.getTime()) && end >= start;
});

const applyFilters = () => {
  const filters: Record<string, string> = {};
  if (statusFilter.value) filters['status'] = statusFilter.value;
  if (clientFilter.value) filters['client_id'] = clientFilter.value; // Filtre par client
  if (periodFilter.value === 'custom' && customStartDate.value && customEndDate.value && isValidStartDate.value && isValidEndDate.value) {
    filters['start_date'] = customStartDate.value;
    filters['end_date'] = customEndDate.value;
  } else {
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
    const startOfLastWeek = new Date(new Date(startOfWeek).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    switch (periodFilter.value) {
      case 'current':
        filters['start_date'] = startOfWeek;
        filters['end_date'] = new Date(startOfWeek).toISOString().split('T')[0];
        break;
      case 'last':
        filters['start_date'] = startOfLastWeek;
        filters['end_date'] = new Date(startOfLastWeek).toISOString().split('T')[0];
        break;
      case 'month':
        filters['start_date'] = startOfMonth;
        filters['end_date'] = new Date(now).toISOString().split('T')[0];
        break;
    }
  }
  timesheetStore.fetchTimesheets(filters);
};

const validateAndApplyFilters = () => {
  if (periodFilter.value === 'custom' && customStartDate.value && customEndDate.value) {
    if (isValidStartDate.value && isValidEndDate.value) {
      applyFilters();
    }
  } else {
    applyFilters();
  }
};

const applyGlobalSearch = debounce(() => {
  const filters: Record<string, string> = {};
  if (globalSearch.value) filters['search'] = globalSearch.value; // Filtre global
  timesheetStore.fetchTimesheets(filters);
}, 300);

const resetFilters = () => {
  periodFilter.value = 'current';
  statusFilter.value = '';
  clientFilter.value = ''; // Réinitialisation du filtre client
  customStartDate.value = '';
  customEndDate.value = '';
  globalSearch.value = ''; // Réinitialisation de la recherche globale
  if (isFilterPanelOpen.value) {
    toggleFilterPanel();
  }
  applyFilters();
};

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
    const isFilterButtonClick = filterButton.value?.contains(event.target as Node);
    if (!panel.contains(event.target as Node) && !isFilterButtonClick) {
      toggleFilterPanel();
    }
  }
};

// Chargement initial des clients
onMounted(async () => {
  await clientsStore.fetchClients({
    searchQuery: '',
    statusFilter: '',
    dateFilter: '',
    contractDateFilter: '',
    contractEndDateFilter: '',
    hourlyRateFilter: null,
    currencyFilter: '',
    cityFilter: '',
    postalCodeFilter: '',
    countryFilter: '',
    typeFilter: ''
  }, 1, 50); // Ajustez les paramètres selon vos besoins
  document.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});

watch(
  [periodFilter, statusFilter, clientFilter, customStartDate, customEndDate],
  debounce(() => {
    validateAndApplyFilters();
  }, 300)
);
</script>

<style scoped>
.accordion {
  @apply divide-y divide-gray-200;
}
.accordion-item {
  @apply py-2;
}
.accordion-toggle {
  @apply w-full text-[14px] font-medium text-gray-700 hover:text-gray-900;
}
.accordion-content {
  @apply w-full;
}
.form-input {
  @apply w-full px-3 py-2 border border-gray-300 rounded text-[14px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
.form-label {
  @apply block text-[12px] font-medium text-gray-500 mb-1;
}
.btn-secondary {
  @apply bg-gray-200 text-gray-700 hover:bg-gray-300 rounded px-3 py-2 transition-colors;
}
</style>
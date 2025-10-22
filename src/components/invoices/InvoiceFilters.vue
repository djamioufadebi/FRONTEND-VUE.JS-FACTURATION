<template>
  <div>
    <div class="relative">
      <div class="flex flex-col sm:flex-row gap-2 items-center justify-end">
        <div class="w-full sm:w-auto sm:max-w-xs relative">
          <input 
            v-model="searchQuery" 
            type="text"
            placeholder="Numéro, client..." 
            class="form-input w-full pr-10"
          />
          <button 
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button 
            ref="filterButton"
            @click.stop="toggleFilterPanel"
            class="btn btn-secondary flex items-center gap-1.5"
            :class="{ 'bg-blue-600 text-white hover:bg-blue-700': isFilterPanelOpen || activeFilters.length > 0 }"
          >
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M12 3c...z" /></svg>
            Filtres
            <span v-if="activeFilters.length > 0" class="bg-white text-blue-600 text-xs rounded-full h-4 w-4 flex items-center justify-center">
              {{ activeFilters.length }}
            </span>
          </button>
          <button @click="resetFilters" class="btn btn-secondary bg-gray-200 hover:bg-gray-300">Réinitialiser</button>
        </div>
      </div>

      <transition
        enter-active-class="transition ease-out duration-200"
        leave-active-class="transition ease-in duration-75"
      >
        <div
          v-if="isFilterPanelOpen"
          ref="filterPanel"
          class="absolute top-full mt-2 right-0 z-50 bg-white p-4 rounded-xl shadow-lg border w-full max-w-lg">
          <div class="max-h-[60vh] overflow-y-auto pr-2">
            <div class="accordion divide-y divide-gray-200">
              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('status')">
                  <span>Statut</span>
                  <svg class="h-5 w-5" :class="{ 'rotate-180': activeAccordion === 'status' }" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M12 3c...z" /></svg>
                </button>
                <div v-show="activeAccordion === 'status'" class="accordion-content">
                  <select v-model="statusFilter" class="form-input mt-2">
                    <option value="">Tous les statuts</option>
                    <option value="draft">Brouillon</option>
                    <option value="sent">Envoyée</option>
                    <option value="paid">Payée</option>
                    <option value="overdue">Échue</option>
                  </select>
                </div>
              </div>

              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('date')">
                  <span>Date</span>
                  <svg class="h-5 w-5" :class="{ 'rotate-180': activeAccordion === 'date' }" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path d="M12 3c...z" /></svg>
                </button>
                <div v-show="activeAccordion === 'date'" class="accordion-content">
                  <div class="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <label class="form-label">Date de début</label>
                      <input v-model="dateFrom" type="date" class="form-input" />
                    </div>
                    <div>
                      <label class="form-label">Date d'échéance</label>
                      <input v-model="dueDate" type="date" class="form-input" />
                    </div>
                  </div>
                </div>
              </div>

              <div class="accordion-item">
                <button class="accordion-toggle" @click.stop="setActiveAccordion('client')">
                  <span>Client & Utilisateur</span>
                  <svg class="h-5 w-5" :class="{ 'rotate-180': activeAccordion === 'client' }" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3c...z" /></svg>
                </button>
                <div v-show="activeAccordion === 'client'" class="accordion-content">
                  <div class="space-y-4 pt-2">
                    <div>
                      <label class="form-label">Client</label>
                      <select v-model="clientId" class="form-input">
                        <option :value="null">Tous les clients</option>
                        <option v-for="client in clients" :key="client.id" :value="client.id">{{ client.name }}</option>
                      </select>
                    </div>
                    <div v-if="isAdmin">
                      <label class="form-label">Utilisateur</label>
                      <select v-model="userId" class="form-input">
                        <option :value="null">Tous les utilisateurs</option>
                        <option v-for="user in users" :key="user.id" :value="user.id">{{ user.first_name }} {{ user.last_name }}</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </div>
      </transition>
    </div>

    <ActiveFiltersDisplay
      :filters="activeFilters"
      @remove-filter="handleRemoveFilter"
      @remove-all-filters="resetFilters"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { debounce } from 'lodash';
import ActiveFiltersDisplay, { type ActiveFilter } from '../ui/ActiveFiltersDisplay.vue';

// Le script est correct et reste inchangé.
const props = defineProps<{
  clients: { id: number; name: string }[];
  users: { id: number; first_name: string; last_name: string }[];
}>();

const emit = defineEmits(['update-filters']);
const authStore = useAuthStore();

const searchQuery = ref('');
const statusFilter = ref('');
const clientId = ref<number | null>(null);
const dateFrom = ref('');
const dueDate = ref('');
const userId = ref<number | null>(null);

const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterButton = ref<HTMLElement | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

const isAdmin = computed(() => authStore.user?.roles?.includes('admin'));

const statusLabels: Record<string, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  paid: "Payée",
  overdue: "Échue",
};

const activeFilters = computed<ActiveFilter[]>(() => {
  const filters: ActiveFilter[] = [];
  if (searchQuery.value) filters.push({ key: 'search_query', label: 'Recherche', value: searchQuery.value });
  if (statusFilter.value) filters.push({ key: 'status_filter', label: 'Statut', value: statusLabels[statusFilter.value] || statusFilter.value });
  if (dateFrom.value) filters.push({ key: 'date_from', label: 'Créée depuis', value: dateFrom.value });
  if (dueDate.value) filters.push({ key: 'due_date', label: 'Échéance avant', value: dueDate.value });
  if (clientId.value) {
    const client = props.clients.find(c => c.id === clientId.value);
    filters.push({ key: 'client_id', label: 'Client', value: client ? client.name : `ID: ${clientId.value}` });
  }
  if (isAdmin.value && userId.value) {
    const user = props.users.find(u => u.id === userId.value);
    const userName = user ? `${user.first_name} ${user.last_name}` : `ID: ${userId.value}`;
    filters.push({ key: 'user_id', label: 'Utilisateur', value: userName });
  }
  return filters;
});

const handleRemoveFilter = (key: string) => {
  switch (key) {
    case 'search_query': searchQuery.value = ''; break;
    case 'status_filter': statusFilter.value = ''; break;
    case 'client_id': clientId.value = null; break;
    case 'date_from': dateFrom.value = ''; break;
    case 'due_date': dueDate.value = ''; break;
    case 'user_id': userId.value = null; break;
  }
};

const applyFilters = () => {
  const filters = {
    search_query: searchQuery.value || undefined,
    status_filter: statusFilter.value || undefined,
    client_id: clientId.value || undefined,
    date_from: dateFrom.value || undefined,
    due_date: dueDate.value || undefined,
    user_id: isAdmin.value && userId.value ? userId.value : undefined,
  };
  emit('update-filters', filters);
};

const resetFilters = () => {
  searchQuery.value = '';
  statusFilter.value = '';
  clientId.value = null;
  dateFrom.value = '';
  dueDate.value = '';
  userId.value = null;
  applyFilters();
};

const toggleFilterPanel = () => { isFilterPanelOpen.value = !isFilterPanelOpen.value; };
const setActiveAccordion = (key: string) => { activeAccordion.value = activeAccordion.value === key ? null : key; };
const closeFilterPanel = () => {
  if (isFilterPanelOpen.value) {
    isFilterPanelOpen.value = false;
    activeAccordion.value = null;
  }
};

const closeOnClickOutside = (event: MouseEvent) => {
  if (
    isFilterPanelOpen.value &&
    filterButton.value && !filterButton.value.contains(event.target as Node) &&
    filterPanel.value && !filterPanel.value.contains(event.target as Node)
  ) {
    isFilterPanelOpen.value = false;
  }
};

onMounted(() => document.addEventListener('click', closeOnClickOutside));
onUnmounted(() => document.removeEventListener('click', closeOnClickOutside));

watch(
  [searchQuery, statusFilter, clientId, dateFrom, dueDate, userId],
  debounce(applyFilters, 500)
);

defineExpose({ closeFilterPanel });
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
  @apply w-full px-3 py-2 border border-gray-300 text-[12px] focus:ring-2 focus:ring-primary-500 focus:border-primary-500;
}
.form-label {
  @apply block text-[8px] font-medium text-gray-500 mb-1;
}
.btn-secondary {
  @apply bg-gray-200 text-gray-700 hover:bg-gray-300 rounded px-2 py-1 transition-colors;
}
</style>

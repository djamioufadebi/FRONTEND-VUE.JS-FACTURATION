<template>
  <div
    class="relative p-4 rounded-lg shadow flex flex-col gap-3 mt-3"
    @click="handleOutsideClick"
  >
    <!-- Ligne avec champ de recherche et boutons -->
    <div class="flex flex-col sm:flex-row gap-2 items-start justify-end">
      <!-- Conteneur des boutons à droite (avec champ de recherche) -->
      <div class="flex items-start gap-2 z-20">
        <div class="relative w-full sm:max-w-xs z-10">
          <div class="relative">
            <input
              v-model="filters.search_query"
              type="text"
              placeholder="Numéro, client..."
              class="pl-6 pr-3 py-0 form-input text-[14px]"
              @input="debounceSearch"
            />
          </div>
        </div>
        <!-- Bouton Filtres -->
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
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z"
            />
          </svg>
          Filtres
        </button>
        <!-- Bouton Réinitialiser -->
        <div class="ml-1 sm:ml-0">
        <button
          @click="resetFilters"
          class="btn-secondary text-[12px] py-1"
        >
          Réinitialiser
        </button>
        </div>
      </div>
    </div>
    <!-- Panneau flottant des filtres -->
    <div
      ref="filterPanel"
      v-if="isFilterPanelOpen"
      class="absolute top-16 right-2 z-50 bg-white p-3 rounded-lg shadow-lg w-full max-w-md max-h-[60vh] overflow-y-auto"
      :class="{
        'opacity-0 scale-95': !isFilterPanelOpen,
        'opacity-100 scale-100': isFilterPanelOpen,
      }"
      @click.stop
      style="transition: opacity 0.4s ease-out, transform 0.4s ease-out"
    >
      <div class="accordion divide-y divide-gray-200">
        <!-- Sous-catégorie Statut -->
        <div class="accordion-item">
          <button
            class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
            :aria-expanded="activeAccordion === 'status'"
            @click.stop="setActiveAccordion('status')"
          >
            Statut
            <span
              class="transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'status' }"
            >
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
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ hidden: activeAccordion !== 'status' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 gap-3">
                <div>
                  <label class="form-label text-[12px]">Statut</label>
                  <select
                    v-model="filters.status_filter"
                    class="form-input text-[14px] py-2"
                    @change="emitUpdate"
                  >
                    <option value="">Tous les statuts</option>
                    <option value="draft">Brouillon</option>
                    <option value="sent">Envoyée</option>
                    <option value="paid">Payée</option>
                    <option value="overdue">Échue</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Sous-catégorie Date -->
        <div class="accordion-item">
          <button
            class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
            :aria-expanded="activeAccordion === 'date'"
            @click.stop="setActiveAccordion('date')"
          >
            Date
            <span
              class="transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'date' }"
            >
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
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ hidden: activeAccordion !== 'date' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="form-label text-[12px]">Date de début</label>
                  <input
                    v-model="filters.date_from"
                    type="date"
                    class="form-input text-[14px] py-2"
                    @change="emitUpdate"
                  />
                </div>
                <div>
                  <label class="form-label text-[12px]">Date d'échéance</label>
                  <input
                    v-model="filters.due_date"
                    type="date"
                    class="form-input text-[14px] py-2"
                    @change="emitUpdate"
                  />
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
            <span
              class="transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'client' }"
            >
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
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ hidden: activeAccordion !== 'client' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 gap-3">
                <div>
                  <label class="form-label text-[12px]">Client</label>
                  <select
                    v-model="filters.client_id"
                    class="form-input text-[14px] py-2"
                    @change="emitUpdate"
                  >
                    <option value="">Tous les clients</option>
                    <option
                      v-for="client in clients"
                      :key="client.id"
                      :value="client.id"
                    >
                      {{ client.name }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- Sous-catégorie Autres -->
        <div class="accordion-item">
          <button
            class="accordion-toggle inline-flex items-center justify-between w-full px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-gray-900"
            :aria-expanded="activeAccordion === 'others'"
            @click.stop="setActiveAccordion('others')"
          >
            Autres
            <span
              class="transition-transform duration-300"
              :class="{ 'rotate-180': activeAccordion === 'others' }"
            >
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
          </button>
          <div
            class="accordion-content w-full overflow-hidden transition-[height] duration-300"
            :class="{ hidden: activeAccordion !== 'others' }"
          >
            <div class="p-3">
              <div class="grid grid-cols-1 gap-3">
                <div v-if="isAdmin">
                  <label class="form-label text-[12px]">Utilisateur</label>
                  <select
                    v-model="filters.user_id"
                    class="form-input text-[14px] py-2"
                    :disabled="!isAdmin"
                    @change="emitUpdate"
                  >
                    <option value="">Tous les utilisateurs</option>
                    <option
                      v-for="user in users"
                      :key="user.id"
                      :value="user.id"
                    >
                      {{ user.first_name }} {{ user.last_name }}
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
import {
  ref,
  computed,
  defineProps,
  defineEmits,
  onMounted,
  onUnmounted,
} from "vue";
import { useAuthStore } from "../../stores/auth";
import { debounce } from "lodash";

const props = defineProps<{
  filters: {
    search_query?: string;
    status_filter?: string;
    period_filter?: string;
    client_id?: number | null;
    date_from?: string | null;
    due_date?: string | null;
    user_id?: number | null;
  };
  clients: { id: number; name: string }[];
  users: { id: number; first_name: string; last_name: string }[];
}>();
const emit = defineEmits(["update-filters"]);
const filters = ref({ ...props.filters });
const authStore = useAuthStore();
const isAdmin = computed(() => authStore.getUserRoles.includes("admin"));
const isFilterPanelOpen = ref(false);
const activeAccordion = ref<string | null>(null);
const filterButton = ref<HTMLElement | null>(null);
const filterPanel = ref<HTMLElement | null>(null);

onMounted(() => {
  const handleResize = () => {};
  window.addEventListener("resize", handleResize);
  document.addEventListener("click", handleDocumentClick);
});

onUnmounted(() => {
  document.removeEventListener("click", handleDocumentClick);
});

const toggleFilterPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value;
  if (!isFilterPanelOpen.value) {
    activeAccordion.value = null;
  }
};

const setActiveAccordion = (key: string) => {
  activeAccordion.value = activeAccordion.value === key ? null : key;
};

const closeFilterPanel = () => {
  if (isFilterPanelOpen.value) {
    toggleFilterPanel();
  }
};

const handleOutsideClick = (event: MouseEvent) => {
  const filterContainer = (event.target as HTMLElement).closest(".relative");
  const isFilterButtonClick = filterButton.value?.contains(
    event.target as Node
  );
  if (
    isFilterPanelOpen.value &&
    !filterContainer?.contains(event.target as Node) &&
    !isFilterButtonClick
  ) {
    toggleFilterPanel();
  }
};

const handleDocumentClick = (event: MouseEvent) => {
  if (
    filterPanel.value &&
    !filterPanel.value.contains(event.target as Node) &&
    !filterButton.value?.contains(event.target as Node)
  ) {
    closeFilterPanel();
  }
};

const debounceSearch = debounce(() => {
  emit("update-filters", filters.value);
}, 300);

const emitUpdate = () => {
  emit("update-filters", filters.value);
};

const resetFilters = () => {
  filters.value = {
    search_query: undefined,
    status_filter: undefined,
    period_filter: undefined,
    client_id: null,
    date_from: null,
    due_date: null,
    user_id: null,
  };
  if (isFilterPanelOpen.value) {
    toggleFilterPanel();
  }
  emit("update-filters", filters.value);
};

// Expose methods to parent components
defineExpose({
  toggleFilterPanel,
  closeFilterPanel,
});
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

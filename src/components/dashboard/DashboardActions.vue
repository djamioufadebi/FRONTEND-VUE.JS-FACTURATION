<template>
  <div class="container mx-auto p-2" ref="componentContainer">
    <div class="flex flex-wrap gap-6">
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <div class="relative">
          <select
            id="filter-by"
            v-model="filterBy"
            class="w-full lg:w-48 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
            aria-label="Filtrer par mois ou semaine"
            @change="handleFilterByChange"
          >
            <option value="week">Semaine en cours</option>
            <option value="last-week">Semaine Dernière</option>
            <option value="month">Mois en cours</option>
            <option value="last-month">Mois dernier</option>
            <option value="last-3-months">3 Mois</option>
            <option value="year">Année en cours</option>
            <option value="last-year">Année Dernière</option>
            <option value="custom">Personnalisé</option>
          </select>
          <div
            v-if="filterBy === 'custom'"
            class="absolute z-50 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg p-3"
            :style="{ top: '100%', left: '0' }"
            ref="customFilterContainer"
            @click.stop
          >
            <div class="space-y-2">
              <div class="border-b border-gray-200">
                <button
                  @click="toggleAccordion"
                  class="w-full text-left p-2 font-semibold text-gray-700 hover:bg-gray-100 focus:outline-none flex justify-between items-center"
                >
                  Filtres personnalisés
                  <i :class="['fas', accordionOpen ? 'fa-chevron-up' : 'fa-chevron-down', 'float-right']"></i>
                </button>
                <transition
                  enter-active-class="transition duration-300 ease-out"
                  enter-from-class="transform opacity-0 scale-95"
                  enter-to-class="transform opacity-100 scale-100"
                  leave-active-class="transition duration-200 ease-in"
                  leave-from-class="transform opacity-100 scale-100"
                  leave-to-class="transform opacity-0 scale-95"
                >
                  <div v-if="accordionOpen" class="p-2">
                    <div class="grid grid-cols-2 gap-2">
                      <div>
                        <label class="block text-sm font-medium text-gray-700">Date de début</label>
                        <input
                          v-model="customStartDate"
                          type="date"
                          class="w-full mt-1 p-1 border rounded"
                          @change="handleCustomFilterChange"
                        />
                      </div>
                      <div>
                        <label class="block text-sm font-medium text-gray-700">Date de fin</label>
                        <input
                          v-model="customEndDate"
                          type="date"
                          class="w-full mt-1 p-1 border rounded"
                          @change="handleCustomFilterChange"
                        />
                      </div>
                    </div>
                    <div class="flex justify-end mt-2 space-x-2">
                      <button
                        @click="resetCustomFilters"
                        class="px-3 py-1 text-sm text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
                      >
                        Réinitialiser
                      </button>
                      <button
                        @click="closeAccordion"
                        class="px-3 py-1 text-sm text-white bg-red-500 rounded hover:bg-red-600"
                      >
                        Fermer
                      </button>
                    </div>
                  </div>
                </transition>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select
          id="client"
          v-model="client"
          class="w-full lg:w-64 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Sélectionner un client"
          @change="handleClientChange"
        >
          <option value="">Tous les clients</option>
          <option v-for="client in clients" :key="client.id" :value="client.id.toString()">
            {{ client.name }}
          </option>
        </select>
      </div>
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select
          id="currency"
          v-model="currency"
          class="w-full lg:w-48 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Sélectionner une devise"
          @change="handleCurrencyChange"
        >
          <option value="CAD">CAD</option>
          <option value="USD">USD</option>
          <option value="XOF">XOF</option>
        </select>
      </div>
      <button
        @click="downloadSummary"
        class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold hover:from-blue-600 hover:to-indigo-700 transition focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
      >
        Télécharger ce résumé
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, watch, onMounted, onUnmounted } from "vue";
import { Client } from "../../types";
import { useFilterStore } from "../../stores/filters";
import { useToastStore } from "../../stores/toast";
import { api } from "../../services/api";

defineProps<{
  clients: Client[];
}>();

const filterStore = useFilterStore();
const toastStore = useToastStore();
const filterBy = ref(filterStore.filterBy);
const client = ref(filterStore.client?.toString() || "");
const currency = ref(filterStore.currency);
const customStartDate = ref(filterStore.customFilter.startDate);
const customEndDate = ref(filterStore.customFilter.endDate);
const customFilterContainer = ref<HTMLElement | null>(null);
const componentContainer = ref<HTMLElement | null>(null);
const accordionOpen = ref(false);

const emit = defineEmits(["filterByChanged", "clientChanged", "currencyChanged"]);

// Synchronisation bidirectionnelle avec le store
watch(filterBy, (newValue) => {
  filterStore.setFilterBy(newValue);
  emit("filterByChanged", newValue);
  if (newValue !== "custom") {
    customStartDate.value = "";
    customEndDate.value = "";
    filterStore.setCustomFilter({ startDate: "", endDate: "" });
    accordionOpen.value = false;
  }
});

watch(client, (newValue) => {
  filterStore.setClient(newValue);
  emit("clientChanged", newValue);
});

watch(currency, (newValue) => {
  filterStore.setCurrency(newValue);
  emit("currencyChanged", newValue);
});

watch(
  () => filterStore.customFilter,
  (newValue) => {
    customStartDate.value = newValue.startDate;
    customEndDate.value = newValue.endDate;
  },
  { deep: true }
);

watch(
  () => filterStore.last3Months,
  (newValue) => {
    customStartDate.value = newValue.startDate;
    customEndDate.value = newValue.endDate;
  },
  { deep: true }
);

watch(
  () => filterStore.last6Months,
  (newValue) => {
    customStartDate.value = newValue.startDate;
    customEndDate.value = newValue.endDate;
  },
  { deep: true }
);

watch(
  () => filterStore.last12Months,
  (newValue) => {
    customStartDate.value = newValue.startDate;
    customEndDate.value = newValue.endDate;
  },
  { deep: true }
);

const handleFilterByChange = () => {
  if (filterBy.value === "custom" && !customStartDate.value && !customEndDate.value) {
    const now = new Date();
    customStartDate.value = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    customEndDate.value = now.toISOString().split("T")[0];
    filterStore.setCustomFilter({ startDate: customStartDate.value, endDate: customEndDate.value });
  }
  emit("filterByChanged", filterBy.value);
};

const handleCustomFilterChange = () => {
  const start = customStartDate.value ? new Date(customStartDate.value) : null;
  const end = customEndDate.value ? new Date(customEndDate.value) : null;
  if (start && end && start > end) {
    toastStore.showToast("La date de début doit être antérieure à la date de fin.", "error");
    return;
  }
  filterStore.setCustomFilter({ startDate: customStartDate.value, endDate: customEndDate.value });
  emit("filterByChanged", "custom");
};

const handleClientChange = () => {
  emit("clientChanged", client.value);
};

const handleCurrencyChange = () => {
  emit("currencyChanged", currency.value);
};

const toggleAccordion = () => {
  accordionOpen.value = !accordionOpen.value;
};

const resetCustomFilters = () => {
  customStartDate.value = "";
  customEndDate.value = "";
  filterStore.setCustomFilter({ startDate: "", endDate: "" });
  handleCustomFilterChange();
};

const closeAccordion = () => {
  accordionOpen.value = false;
};



const downloadSummary = async () => {
  try {
    const params: {
      filter_by: string;
      client: string;
      currency: string;
      start_date?: string;
      end_date?: string;
    } = {
      filter_by: filterBy.value,
      client: client.value,
      currency: currency.value,
    };
    if (filterBy.value === "custom") {
      params.start_date = customStartDate.value;
      params.end_date = customEndDate.value;
    }
    const response = await api.get('/dashboard/summary', {
      params,
      responseType: 'blob',
    });

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dashboard_summary_${new Date().toISOString().slice(0, 10)}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    toastStore.showToast('Résumé téléchargé avec succès', 'success');
  } catch (error) {
    console.error('Erreur:', error);
    toastStore.showToast('Erreur lors du téléchargement du résumé', 'error');
  }
};

// Fermer l'accordéon en cliquant en dehors de l'accordéon uniquement
const handleClickOutside = (event: MouseEvent) => {
  if (customFilterContainer.value && !customFilterContainer.value.contains(event.target as Node)) {
    accordionOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<style scoped>
.custom-filter-container {
  position: absolute;
  z-index: 100;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 0.5rem;
  width: 25rem;
}

.grid-cols-2 > div {
  display: flex;
  flex-direction: column;
}
</style>
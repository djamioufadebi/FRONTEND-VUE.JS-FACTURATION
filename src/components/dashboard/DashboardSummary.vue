<template>
  <div class="container mx-auto">
    <div
      id="dashboard-cards"
      class="grid grid-cols-1 gap-6"
      style="min-height: 0"
    >
      <div
        v-for="card in visibleCards"
        :key="card"
        class="card transition-all duration-300 ease-in-out transform"
        :class="{
          minimized: isMinimized[card],
          'opacity-0': isCollapsed[card],
        }"
        :style="{ order: visibleCards.indexOf(card) }"
        draggable="true"
        @dragstart="onDragStart($event, card)"
        @dragover.prevent
        @drop="onDrop($event, card)"
      >
        <div
          class="card-header flex items-center justify-between bg-gradient-to-r from-gray-100 to-white p-2 rounded-t-lg border-b-2 border-gray-200"
        >
          <h3 class="text-xl font-semibold text-gray-900 me-3">
            <span
              class="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm"
            >
              {{ card === "summary" ? "Hebdomadaire" : "Financier" }}
            </span>
            {{
              card === "summary"
                ? "Activités hebdomadaires"
                : "Résumé financier"
            }}
          </h3>
          <div class="space-x-3 me-3">
            <router-link
              v-if="card === 'summary'"
              to="/timesheets"
              class="text-sm text-primary-800 hover:text-primary-700 underline font-medium"
            >
              Voir tout
            </router-link>
            <button
              @click="toggleCollapse(card)"
              class="p-1 hover:bg-gray-200 rounded-full transition-colors"
            >
              <i
                v-if="isCollapsed[card]"
                class="fas fa-times text-gray-500 hover:text-gray-700"
                style="font-size: 12px"
              ></i>
              <i
                v-else
                class="fas fa-chevron-down text-gray-500 hover:text-gray-700"
                style="font-size: 12px"
              ></i>
            </button>
            <button
              @click="toggleMinimize(card)"
              class="p-1 hover:bg-gray-200 rounded-full transition-colors"
            >
              <i
                v-if="isMinimized[card]"
                class="fas fa-chevron-up text-gray-500 hover:text-gray-700"
                style="font-size: 12px"
              ></i>
              <i
                v-else
                class="fas fa-chevron-down text-gray-500 hover:text-gray-700"
                style="font-size: 12px"
              ></i>
            </button>
          </div>
        </div>
        <transition name="fade">
          <div
            class="card-body p-4 bg-white rounded-b-lg border-2 border-gray-100"
            v-show="!isCollapsed[card]"
          >
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'summary'"
              >
                <div class="text-2xl font-bold text-blue-700 mb-1">
                  {{ totalHoursThisWeek }}h
                </div>
                <div class="text-md text-gray-600 font-medium">
                  Heures travaillées
                </div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'summary'"
              >
                <div class="text-2xl font-bold text-green-600 mb-1">
                  {{ totalBillableHoursThisWeek }}h
                </div>
                <div class="text-md text-gray-600 font-medium">
                  Heures facturables
                </div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'summary'"
              >
                <div class="text-2xl font-bold text-primary-700 mb-1">
                  {{ formatCurrency(totalAmountThisWeek) }}
                </div>
                <div class="text-md text-gray-600 font-medium">À facturer</div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'summary'"
              >
                <div class="text-2xl font-bold text-primary-700 mb-1">
                  {{ totalClients }}
                </div>
                <div class="text-md text-gray-600 font-medium">
                  Total Clients actifs
                </div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'financial'"
              >
                <div class="text-xl font-bold text-green-700 mb-1">
                  {{ formatCurrency(totalRevenue) }}
                </div>
                <div class="text-md text-gray-600 font-medium">Revenu TTC</div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'financial'"
              >
                <div class="text-xl font-bold text-red-700 mb-1">
                  {{ formatCurrency(totalExpenses) }}
                </div>
                <div class="text-md text-gray-600 font-medium">
                  Dépenses Totales
                </div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'financial'"
              >
                <div
                  class="text-xl font-bold mb-1"
                  :class="profit >= 0 ? 'text-green-700' : 'text-red-700'"
                >
                  {{ formatCurrency(profit) }}
                </div>
                <div class="text-md text-gray-600 font-medium">Profit net</div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'financial'"
              >
                <div class="text-md text-gray-600 font-medium">
                  <div
                    class="text-xl font-bold mb-1"
                    :class="totalTaxes >= 0 ? 'text-green-700' : 'text-red-700'"
                  >
                    {{ formatCurrency(totalTaxes) }}
                  </div>
                  Taxes Perçues ({{ TOTAL_TAX_RATE }}%)
                </div>
              </div>
              <div
                class="p-4 bg-gradient-to-br from-white to-gray-50 border-r border-gray-200 last:border-r-0 rounded-lg shadow-md"
                v-if="card === 'financial'"
              >
                <div class="text-xl font-bold text-green-700 mb-1">
                  {{ formatCurrency(totalRevenueWithoutTax) }}
                </div>
                <div class="text-md text-gray-600 font-medium">Revenus HT</div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, computed, watch } from "vue";
import { useFilterStore } from "../../stores/filters";
import { useInvoiceStore } from "../../stores/invoices";
import { useExpenseStore } from "../../stores/expenses";
import { useTimesheetStore } from "../../stores/timesheets";

defineProps<{
  totalHoursThisWeek: number;
  totalBillableHoursThisWeek: number;
  totalAmountThisWeek: number;
  totalRevenue: number;
  totalExpenses: number;
  profit: number;
  totalTaxes: number;
  totalRevenueWithoutTax: number;
  totalClients: number;
  TOTAL_TAX_RATE: number;
  profitAfterTaxes: number;
  formatCurrency: (amount: number) => string;
}>();

const filterStore = useFilterStore();
const invoiceStore = useInvoiceStore();
const expenseStore = useExpenseStore();
const timesheetStore = useTimesheetStore();

type CardType = "summary" | "financial";
const isCollapsed = ref<Record<CardType, boolean>>({
  summary: false,
  financial: false,
});
const isMinimized = ref<Record<CardType, boolean>>({
  summary: false,
  financial: false,
});
const cardOrder = ref<CardType[]>(["summary", "financial"]);
<<<<<<< HEAD
const visibleCards = computed(() => cardOrder.value.filter((card) => !isCollapsed.value[card]));
=======

// Calcul des cartes visibles
const visibleCards = computed(() =>
  cardOrder.value.filter((card) => !isCollapsed.value[card])
);
>>>>>>> main

const toggleCollapse = (card: CardType) => {
  isCollapsed.value[card] = !isCollapsed.value[card];
  dispatchCardEvents();
};

const toggleMinimize = (card: CardType) => {
  isMinimized.value[card] = !isMinimized.value[card];
};

const draggedCard = ref<CardType | null>(null);
const onDragStart = (event: DragEvent, card: CardType) => {
  draggedCard.value = card;
  event.dataTransfer?.setData("text/plain", card);
};

const onDrop = (event: DragEvent, targetCard: CardType) => {
  event.preventDefault();
  if (draggedCard.value && draggedCard.value !== targetCard) {
    const draggedIndex = cardOrder.value.indexOf(draggedCard.value);
    const targetIndex = cardOrder.value.indexOf(targetCard);
    if (draggedIndex !== -1 && targetIndex !== -1) {
      const newOrder = [...cardOrder.value];
      newOrder.splice(draggedIndex, 1);
      newOrder.splice(targetIndex, 0, draggedCard.value);
      cardOrder.value = newOrder;
    }
  }
  draggedCard.value = null;
};

<<<<<<< HEAD
const dispatchCardEvents = () => {
  if (Object.values(isCollapsed.value).every((c) => c)) {
    window.dispatchEvent(new Event("allCardsCollapsed-summary"));
  } else {
    window.dispatchEvent(new Event("someCardsVisible-summary"));
  }
};
=======
// Synchronisation avec le parent
watch(
  visibleCards,
  (newVisibleCards) => {
    if (newVisibleCards.length === 0) {
      window.dispatchEvent(new Event("allCardsCollapsed-summary"));
    } else {
      window.dispatchEvent(new Event("someCardsVisible-summary"));
    }
  },
  { immediate: true }
);
>>>>>>> main

watch(
<<<<<<< HEAD
  () => [filterStore.filterBy, filterStore.client, filterStore.currency, filterStore.customFilter],
  async (newValues, oldValues) => {
    if (JSON.stringify(newValues) !== JSON.stringify(oldValues)) {
      await Promise.all([
        invoiceStore.fetchInvoices({
          client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
          filter_by: filterStore.filterBy,
          date_from: filterStore.customFilter.startDate,
          date_to: filterStore.customFilter.endDate,
        }),
        expenseStore.fetchExpenses({
          client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
          filter_by: filterStore.filterBy,
          start_date: filterStore.customFilter.startDate,
          end_date: filterStore.customFilter.endDate,
        }),
        timesheetStore.fetchTimesheets({
          client_id: filterStore.client ? parseInt(filterStore.client) : undefined,
          date_from: filterStore.customFilter.startDate,
          date_to: filterStore.customFilter.endDate,
        }),
      ]);
    }
=======
  () => [filterStore.filterBy, filterStore.client, filterStore.currency],
  async () => {
    await Promise.all([
      invoiceStore.fetchInvoices({
        client_id: filterStore.client
          ? parseInt(filterStore.client)
          : undefined,
      }),
      expenseStore.fetchExpenses({
        client_id: filterStore.client
          ? parseInt(filterStore.client)
          : undefined,
      }),
      timesheetStore.fetchTimesheets({
        client_id: filterStore.client
          ? parseInt(filterStore.client)
          : undefined,
      }),
    ]);
>>>>>>> main
  },
  { immediate: true, deep: true }
);
</script>
<<<<<<< HEAD
=======

<style scoped>
.card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease-in-out, opacity 0.3s ease;
  padding: 1rem;
  min-height: 250px;
}

.minimized {
  max-width: 350px;
  padding: 0.4rem;
}

.minimized .card-body div {
  font-size: 0.775rem;
  margin: 0.25rem 0;
}

.card-header {
  border-bottom: 1px solid #e5e7eb;
}

.card-body {
  padding: 1rem 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 640px) {
  .card {
    min-height: 200px;
  }
  .card-body .grid {
    grid-template-columns: 1fr;
    gap: 2;
  }
  .card-header h3 {
    font-size: 1rem;
  }
  .card-header .space-x-3 {
    margin-left: 0.75rem;
  }
}

@media (min-width: 1024px) {
  .card-body .grid {
    gap: 6px;
  }
}
</style>
>>>>>>> main

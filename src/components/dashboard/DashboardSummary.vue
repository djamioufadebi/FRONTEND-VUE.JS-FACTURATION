<template>
  <div class="container mx-auto">
    <div
      id="dashboard-cards"
      class="grid grid-cols-1 gap-4"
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
          class="card-header flex items-center justify-between p-1 rounded-t-lg border-b-2"
          :class="{
            'bg-gray-120 border-gray-200': card === 'summary',
            'bg-gray-100 border-gray-200': card === 'financial',
          }"
        >
          <h3 class="text-lg font-semibold text-gray-900 me-2">
            <span
              class="px-1 py-0.5 rounded-full text-xs"
              :class="{
                'bg-gray-120 text-gray-800': card === 'summary',
                'bg-gray-100 text-gray-800': card === 'financial',
              }"
            >
            
            </span>
            {{
              card === "summary"
                ? "Activités hebdomadaires"
                : "Résumé financier"
            }}
          </h3>
          <div class="space-x-2 me-2">
            <router-link
              v-if="card === 'summary'"
              to="/timesheets"
              class="text-xs text-blue-800 hover:text-blue-700 underline font-medium"
            >
              Voir tout
            </router-link>
            <button
              @click="toggleCollapse(card)"
              class="p-0.5 hover:bg-gray-200 rounded-full transition-colors"
            >
              <i
                v-if="isCollapsed[card]"
                class="fas fa-times text-gray-500 hover:text-gray-700"
                style="font-size: 10px"
              ></i>
              <i
                v-else
                class="fas fa-chevron-down text-gray-500 hover:text-gray-700"
                style="font-size: 10px"
              ></i>
            </button>
            <button
              @click="toggleMinimize(card)"
              class="p-0.5 hover:bg-gray-200 rounded-full transition-colors"
            >
              <i
                v-if="isMinimized[card]"
                class="fas fa-chevron-up text-gray-500 hover:text-gray-700"
                style="font-size: 10px"
              ></i>
              <i
                v-else
                class="fas fa-chevron-down text-gray-500 hover:text-gray-700"
                style="font-size: 10px"
              ></i>
            </button>
          </div>
        </div>
        <transition name="fade">
          <div
            class="card-body p-1 bg-white rounded-b-lg border"
            :class="{
              'border-blue-100': card === 'summary',
              'border-gray-100': card === 'financial',
            }"
            v-show="!isCollapsed[card]">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <!-- Activités hebdomadaires -->
              <div
                v-if="card === 'summary'"
                class="p-1 rounded-lg shadow-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-blue-700">
                  <span class="text-xs text-gray-600 font-medium">Heures travaillées :</span>
                  <strong class="ml-1">{{ totalHoursThisWeek }}h</strong>
                </div>
              </div>
              <div
                v-if="card === 'summary'"
                class="p-1 rounded-lg shadow-lg border border-green-200 bg-gradient-to-br from-green-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-green-700">
                  <span class="text-xs text-gray-600 font-medium">Heures facturables :</span>
                  <strong class="ml-1">{{ totalBillableHoursThisWeek }}h</strong>
                </div>
              </div>
              <div
                v-if="card === 'summary'"
                class="p-1 rounded-lg shadow-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-blue-700">
                  <span class="text-xs text-gray-600 font-medium">À facturer :</span>
                  <strong class="ml-1">{{ formatCurrency(totalAmountThisWeek) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'summary'"
                class="p-1 rounded-lg shadow-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-blue-700">
                  <span class="text-xs text-gray-600 font-medium">Total Clients actifs :</span>
                  <strong class="ml-1">{{ totalClients }}</strong>
                </div>
              </div>
              <!-- Résumé financier -->
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-green-200 bg-gradient-to-br from-green-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-green-700">
                  <span class="text-xs text-gray-600 font-medium">Revenus HT :</span>
                  <strong class="ml-1">{{ formatCurrency(totalRevenueWithoutTax) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-red-200 bg-gradient-to-br from-red-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-red-700">
                  <span class="text-xs text-gray-600 font-medium">Dépenses :</span>
                  <strong class="ml-1">{{ formatCurrency(totalExpenses) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-white"
              >
                <div class="flex items-center text-sm font-bold" :class="profit >= 0 ? 'text-green-700' : 'text-red-700'">
                  <span class="text-xs text-gray-600 font-medium">Profit net :</span>
                  <strong class="ml-1">{{ formatCurrency(profit) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-yellow-700">
                  <span class="text-xs text-gray-600 font-medium">Marge :</span>
                  <strong class="ml-1">{{ (margin * 100).toFixed(2) }}%</strong>
                </div>
              </div>
             
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-green-200 bg-gradient-to-br from-green-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-green-700">
                  <span class="text-xs text-gray-600 font-medium">Revenus TTC :</span>
                  <strong class="ml-1">{{ formatCurrency(totalRevenue) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-green-200 bg-gradient-to-br from-green-50 to-white">
                <div class="flex items-center text-sm font-bold text-green-700">
                  <span class="text-xs text-gray-600 font-medium">Taxe :</span>
                  <strong class="ml-1">{{ formatCurrency(totalTaxes) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-green-200 bg-gradient-to-br from-green-50 to-white">
                <div class="flex items-center text-sm font-bold text-green-700">
                  <span class="text-xs text-gray-600 font-medium">TPS :</span>
                  <strong class="ml-1">{{ formatCurrency(tps) }}</strong>
                </div>
              </div>
              <div
                v-if="card === 'financial'"
                class="p-1 rounded-lg shadow-lg border border-green-200 bg-gradient-to-br from-green-50 to-white"
              >
                <div class="flex items-center text-sm font-bold text-green-700">
                  <span class="text-xs text-gray-600 font-medium">TVQ :</span>
                  <strong class="ml-1">{{ formatCurrency(tvq) }}</strong>
                </div>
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
  margin: number;
  tps: number;
  tvq: number;
  formatCurrency: (amount: number) => string;
}>();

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

const visibleCards = computed(() =>
  cardOrder.value.filter((card) => !isCollapsed.value[card])
);

const toggleCollapse = (card: CardType) => {
  isCollapsed.value[card] = !isCollapsed.value[card];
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
</script>

<!-- <script setup lang="ts">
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
  margin: number;
  tps: number;
  tvq: number;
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

const visibleCards = computed(() =>
  cardOrder.value.filter((card) => !isCollapsed.value[card])
);

const toggleCollapse = (card: CardType) => {
  isCollapsed.value[card] = !isCollapsed.value[card];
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

watch(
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
  },
  { immediate: true, deep: true }
);
</script> -->

<style scoped>
.card {
  background-color: white;
  border-radius: 0.375rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease-in-out, opacity 0.3s ease;
  padding: 0.5rem;
  min-height: 80px;
}

.minimized {
  max-width: 550px;
  padding: 0.25rem;
}

.minimized .card-body div {
  font-size: 0.5rem;
  margin: 0.0625rem 0;
}

.card-body {
  padding: 0.5rem 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 640px) {
  .card {
    min-height: 150px;
  }
  .card-body .grid {
    grid-template-columns: 1fr;
    gap: 1;
  }
  .card-header h3 {
    font-size: 0.875rem;
  }
  .card-header .space-x-2 {
    margin-left: 0.5rem;
  }
}

@media (min-width: 1024px) {
  .card-body .grid {
    gap: 4px;
  }
}
</style>
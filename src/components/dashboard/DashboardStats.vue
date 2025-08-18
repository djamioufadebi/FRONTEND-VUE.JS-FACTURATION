<template>
  <div class="container mx-auto">
    <div
      id="dashboard-cards"
      class="grid grid-cols-1 md:grid-cols-3 gap-8"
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
          class="card-header flex items-center justify-between bg-gradient-to-r from-gray-100 to-white p-4 rounded-t-lg border-b-2 border-gray-200"
        >
          <h3 class="text-xl font-semibold text-gray-900">
            <span
              class="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm"
            >
              {{ cardLabels[card] }}
            </span>
          </h3>
          <div class="flex items-center space-x-2">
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
            <div class="flex flex-col items-start">
              <div
                v-if="card === 'clients'"
                class="flex items-center justify-between w-full"
              >
                <div>
                  <p class="text-sm font-medium text-gray-600 ml-3">
                    {{ cardDescriptions[card].title }}
                  </p>
                  <p class="text-2xl font-bold text-gray-900 ml-3">
                    {{ clientsCount }}
                  </p>
                </div>
                <div
                  class="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4"
                >
                  <component
                    :is="cardIcons[card]"
                    class="h-6 w-6 text-primary-800"
                  />
                </div>
              </div>
              <div
                v-if="card === 'invoices'"
                class="flex items-center justify-between w-full"
              >
                <div>
                  <p class="text-sm font-medium text-gray-600 ml-3">
                    {{ cardDescriptions[card].title }}
                  </p>
                  <p class="text-xl font-bold text-gray-900 ml-3">
                    {{ invoicesCount }}
                  </p>
                </div>
                <div
                  class="h-12 w-12 bg-success-300 rounded-lg flex items-center justify-center mr-4"
                >
                  <component
                    :is="cardIcons[card]"
                    class="h-6 w-6 text-success-800"
                  />
                </div>
              </div>
              <!-- <div v-if="card === 'finances'" class="flex items-center justify-between w-full">

                <div class="flex items-center justify-between w-full">
                  <div>
                    <p class="text-sm font-medium text-gray-600 ml-3">Dépenses</p>
                  <p class="text-xl font-bold text-red-400 ml-3">{{ formatCurrency(totalExpenses) }}</p>
                  </div>
                  <div class="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
                    <ArrowTrendingDownIcon class="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </div> -->
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, ref, computed, watch } from "vue";
import { UsersIcon, DocumentTextIcon } from "@heroicons/vue/24/outline";
/*   ArrowTrendingDownIcon, */
defineProps<{
  clientsCount: number;
  invoicesCount: number;
  totalRevenue: number;
  totalExpenses: number;
  formatCurrency: (amount: number) => string;
}>();

// États pour gérer collapse, minimization et ordre des cartes
type CardType = "clients" | "invoices";
const isCollapsed = ref<Record<CardType, boolean>>({
  clients: false,
  invoices: false,
});
const isMinimized = ref<Record<CardType, boolean>>({
  clients: false,
  invoices: false,
});
const cardOrder = ref<CardType[]>(["clients", "invoices"]);

// Données statiques pour les cartes
const cardLabels = {
  clients: "Clients",
  invoices: "Factures",
  /*   finances: "Finances", */
};

const cardIcons = {
  clients: UsersIcon,
  invoices: DocumentTextIcon,
};
const cardDescriptions = {
  clients: { title: "Total Clients" },
  invoices: { title: "Factures" },
};

// Calcul des cartes visibles
const visibleCards = computed(() =>
  cardOrder.value.filter((card) => !isCollapsed.value[card])
);

// Fonctions pour basculer les états
const toggleCollapse = (card: CardType) => {
  isCollapsed.value[card] = !isCollapsed.value[card];
  if (Object.values(isCollapsed.value).every((c) => c)) {
    window.dispatchEvent(new Event("allCardsCollapsed-stats"));
  } else {
    window.dispatchEvent(new Event("someCardsVisible-stats"));
  }
};

const toggleMinimize = (card: CardType) => {
  isMinimized.value[card] = !isMinimized.value[card];
};

// Gestion du drag-and-drop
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

// Synchronisation avec le parent
watch(
  visibleCards,
  (newVisibleCards) => {
    if (newVisibleCards.length === 0) {
      window.dispatchEvent(new Event("allCardsCollapsed-stats"));
    } else {
      window.dispatchEvent(new Event("someCardsVisible-stats"));
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease-in-out, opacity 0.3s ease;
  padding: 0.1rem;
  min-height: 100px;
}

.minimized {
  max-width: 150px;
  padding: 0.5rem;
}

.minimized .card-body div {
  font-size: 0.75rem;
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
    min-height: 80px;
  }
  .card-body .flex {
    flex-direction: column;
    align-items: center;
  }
  .card-body .grid {
    grid-template-columns: 1fr;
  }
  .card-header .space-x-2 {
    margin-top: 0.5rem;
  }
}

@media (min-width: 768px) {
  .card-body .grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>

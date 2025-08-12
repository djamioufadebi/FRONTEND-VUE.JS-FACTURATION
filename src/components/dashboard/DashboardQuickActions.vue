<template>
  <div class="container mx-auto">
    <div id="dashboard-cards" class="grid grid-cols-1 md:grid-cols-3 gap-6" style="min-height: 0;">
      <div
        v-for="(card) in visibleCards"
        :key="card"
        class="card transition-all duration-300 ease-in-out transform"
        :class="{ 'minimized': isMinimized[card], 'opacity-0': isCollapsed[card] }"
        :style="{ order: visibleCards.indexOf(card) }"
        draggable="true"
        @dragstart="onDragStart($event, card)"
        @dragover.prevent
        @drop="onDrop($event, card)"
      >
        <div class="card-header flex items-center justify-between bg-gradient-to-r from-gray-100 to-white p-2 rounded-t-lg border-b-2 border-gray-200">
          <h3 class="text-xl font-semibold text-gray-900">
            <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm">
              {{ cardLabels[card] }}
            </span>
          </h3>
          <div class="flex items-center space-x-2">
            <button
              v-if="card === 'quickInvoice'"
              @click.stop="$emit('show-quick-invoice')"
              class="text-sm text-primary-800 hover:text-primary-700 font-medium px-2 py-1 rounded hover:bg-gray-200"
            >
              Créer
            </button>
            <button @click.stop="toggleCollapse(card)" class="p-1 hover:bg-gray-200 rounded-full transition-colors">
              <i v-if="isCollapsed[card]" class="fas fa-times text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
              <i v-else class="fas fa-chevron-down text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
            </button>
            <button @click.stop="toggleMinimize(card)" class="p-1 hover:bg-gray-200 rounded-full transition-colors">
              <i v-if="isMinimized[card]" class="fas fa-chevron-up text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
              <i v-else class="fas fa-chevron-down text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
            </button>
          </div>
        </div>
        <transition name="fade">
          <div class="card-body p-4 bg-white rounded-b-lg border-2 border-gray-100" v-show="!isCollapsed[card]">
            <div class="flex items-center">
              <div :class="['h-10 w-10 rounded-lg flex items-center justify-center ml-3', cardColors[card]]">
                <component :is="cardIcons[card]" class="h-6 w-6" :class="cardTextColors[card]" />
              </div>
              <div class="cursor-pointer" @click="handleCardClick(card, $event)">
                <p class="text-sm font-medium text-gray-600">{{ cardDescriptions[card].title }}</p>
                <p v-if="card === 'timesheets'" class="text-lg font-bold text-gray-900">{{ totalHoursThisWeek }}</p>
                <p v-else class="text-sm text-gray-500">{{ cardDescriptions[card].subtitle }}</p>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ClockIcon, BoltIcon, PlusIcon } from '@heroicons/vue/24/outline'

 defineProps<{
  totalHoursThisWeek: number
}>()
const emit = defineEmits(['show-quick-invoice'])
const router = useRouter()

// États pour gérer collapse, minimization et ordre des cartes
type CardType = 'timesheets' | 'quickInvoice' | 'createExpense'
const isCollapsed = ref<Record<CardType, boolean>>({
  timesheets: false,
  quickInvoice: false,
  createExpense: false,
})
const isMinimized = ref<Record<CardType, boolean>>({
  timesheets: false,
  quickInvoice: false,
  createExpense: false,
})
const cardOrder = ref<CardType[]>(['timesheets', 'quickInvoice', 'createExpense'])

// Données statiques pour les cartes
const cardLabels = {
  timesheets: 'Temps',
  quickInvoice: 'Facture',
  createExpense: 'Dépense',
}
const cardColors = {
  timesheets: 'bg-blue-100',
  quickInvoice: 'bg-green-100',
  createExpense: 'bg-red-100',
}
const cardTextColors = {
  timesheets: 'text-blue-800',
  quickInvoice: 'text-green-800',
  createExpense: 'text-red-700',
}
const cardIcons = {
  timesheets: ClockIcon,
  quickInvoice: BoltIcon,
  createExpense: PlusIcon,
}
const cardDescriptions = {
  timesheets: { title: 'Temps cette semaine', subtitle: '' },
  quickInvoice: { title: 'Facture rapide', subtitle: 'Créer maintenant' },
  createExpense: { title: 'Nouvelle dépense', subtitle: 'Ajouter' },
}

// Calcul des cartes visibles
const visibleCards = computed(() => cardOrder.value.filter(card => !isCollapsed.value[card]))

// Fonctions pour basculer les états
const toggleCollapse = (card: CardType) => {
  isCollapsed.value[card] = !isCollapsed.value[card]
  if (Object.values(isCollapsed.value).every(c => c)) {
    window.dispatchEvent(new Event('allCardsCollapsed-quickActions'))
  } else {
    window.dispatchEvent(new Event('someCardsVisible-quickActions'))
  }
}

const toggleMinimize = (card: CardType) => {
  isMinimized.value[card] = !isMinimized.value[card]
}

// Gestion du drag-and-drop
const draggedCard = ref<CardType | null>(null)

const onDragStart = (event: DragEvent, card: CardType) => {
  draggedCard.value = card
  event.dataTransfer?.setData('text/plain', card)
}

const onDrop = (event: DragEvent, targetCard: CardType) => {
  event.preventDefault()
  if (draggedCard.value && draggedCard.value !== targetCard) {
    const draggedIndex = cardOrder.value.indexOf(draggedCard.value)
    const targetIndex = cardOrder.value.indexOf(targetCard)
    if (draggedIndex !== -1 && targetIndex !== -1) {
      const newOrder = [...cardOrder.value]
      newOrder.splice(draggedIndex, 1)
      newOrder.splice(targetIndex, 0, draggedCard.value)
      cardOrder.value = newOrder
    }
  }
  draggedCard.value = null
}

// Gestion du clic sur le texte
const handleCardClick = (card: CardType, event: MouseEvent) => {
  // Empêcher la propagation si le clic est sur un élément non textuel
  if ((event.target as HTMLElement).tagName === 'BUTTON' || (event.target as HTMLElement).tagName === 'I') return

  switch (card) {
    case 'timesheets':
      router.push('/timesheets')
      break
    case 'quickInvoice':
      emit('show-quick-invoice')
      break
    case 'createExpense':
      router.push('/expenses/create')
      break
  }
}

// Synchronisation avec le parent
watch(visibleCards, (newVisibleCards) => {
  if (newVisibleCards.length === 0) {
    window.dispatchEvent(new Event('allCardsCollapsed-quickActions'))
  } else {
    window.dispatchEvent(new Event('someCardsVisible-quickActions'))
  }
}, { immediate: true })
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
  max-width: 210px;
  padding: 0.4rem;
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
    align-items: flex-start;
  }
  .card-header .space-x-2 {
    margin-top: 0.5rem;
  }
}

@media (min-width: 768px) {
  .card-body .flex {
    gap: 1rem;
  }
}
</style>
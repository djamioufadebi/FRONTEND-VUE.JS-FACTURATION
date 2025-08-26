<template>
  <div class="container mx-auto">
    <div id="dashboard-cards" class="grid grid-cols-1 lg:grid-cols-2 gap-6" style="min-height: 0;">
      <div
        v-for="(card) in visibleCards"
        :key="card"
        class="card transition-all duration-300 ease-in-out transform"
        :class="{ 'minimized': isMinimized[card], 'opacity-0': isCollapsed[card] }"
        :style="{ order: visibleCards.indexOf(card) }"
        draggable="true"
        @dragstart="onDragStart($event, card)"
        @dragover.prevent
        @drop="onDrop($event, card)">
        <div class="card-header flex items-center justify-between bg-gradient-to-r from-gray-100 to-white p-2 rounded-t-lg border-b-2 border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">
            <span class="bg-blue-100 text-blue-800 px-1 py-1 rounded-full text-sm">
              {{ cardLabels[card] }}
            </span>
          </h3>
          <div class="flex items-center space-x-2">
            <button @click="toggleCollapse(card)" class="p-1 hover:bg-gray-200 rounded-full transition-colors">
              <i v-if="isCollapsed[card]" class="fas fa-times text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
              <i v-else class="fas fa-chevron-down text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
            </button>
            <button @click="toggleMinimize(card)" class="p-1 hover:bg-gray-200 rounded-full transition-colors">
              <i v-if="isMinimized[card]" class="fas fa-chevron-up text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
              <i v-else class="fas fa-chevron-down text-gray-500 hover:text-gray-700" style="font-size: 12px;"></i>
            </button>
          </div>
        </div>
        <transition name="fade">
          <div class="card-body p-2 bg-white rounded-b-lg border-2 border-gray-100" v-show="!isCollapsed[card]">
            <div class="flex flex-col items-start">
              <div v-if="card === 'revenueExpense'">
                <canvas ref="revenueExpenseChart" width="400" height="200"></canvas>
              </div>
              <div v-if="card === 'profitEvolution'">
                <canvas ref="profitEvolutionChart" width="400" height="200"></canvas>
              </div>
              <div v-if="card === 'expenseCategory'">
                <canvas ref="expenseCategoryChart" width="400" height="200"></canvas>
              </div>
              <div v-if="card === 'revenueTop3Client'">
                <canvas ref="revenueTop3ClientChart" width="400" height="200"></canvas>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)
import { useInvoiceStore } from '../../stores/invoices'
import { useExpenseStore } from '../../stores/expenses'
import { useClientStore } from '../../stores/clients'
import { Client } from '../../types'
import type { Invoice } from '../../stores/invoices'
import type { Expense } from '../../stores/expenses'

const props = defineProps<{
  initializeCharts: () => void
  formatCurrency: (amount: number) => string
  client: string
  clients: Client[]
  currency: string
  filterBy: string
  totalClients: number
  invoicesCount: number
  totalExpenses: number
  totalRevenue: number
}>()

const invoiceStore = useInvoiceStore()
const expenseStore = useExpenseStore()
const clientStore = useClientStore()
const revenueExpenseChart = ref<HTMLCanvasElement | null>(null)
const expenseCategoryChart = ref<HTMLCanvasElement | null>(null)
const profitEvolutionChart = ref<HTMLCanvasElement | null>(null)
const revenueTop3ClientChart = ref<HTMLCanvasElement | null>(null)
let revenueExpenseChartInstance: Chart | null = null
let expenseCategoryChartInstance: Chart | null = null
let profitEvolutionChartInstance: Chart | null = null
let revenueTop3ClientChartInstance: Chart | null = null

type CardType = 'revenueExpense' | 'expenseCategory' | 'profitEvolution' | 'revenueTop3Client'
const isCollapsed = ref<Record<CardType, boolean>>({
  revenueExpense: false,
  expenseCategory: false,
  profitEvolution: false,
  revenueTop3Client: false,
})
const isMinimized = ref<Record<CardType, boolean>>({
  revenueExpense: false,
  expenseCategory: false,
  profitEvolution: false,
  revenueTop3Client: false,
})

const cardOrder = ref<CardType[]>(['revenueExpense', 'expenseCategory', 'profitEvolution', 'revenueTop3Client'])

const cardLabels = {
  revenueExpense: 'Revenus vs Dépenses',
  expenseCategory: 'Dépenses par catégorie',
  profitEvolution: 'Évolution du Profit',
  revenueTop3Client: 'Top 3 Client (Revenus HT)',
}

const visibleCards = computed(() => cardOrder.value.filter(card => !isCollapsed.value[card]))

const toggleCollapse = (card: CardType) => {
  isCollapsed.value[card] = !isCollapsed.value[card]
  if (Object.values(isCollapsed.value).every(c => c)) {
    window.dispatchEvent(new Event('allCardsCollapsed-charts'))
  } else {
    window.dispatchEvent(new Event('someCardsVisible-charts'))
  }
}

const toggleMinimize = (card: CardType) => {
  isMinimized.value[card] = !isMinimized.value[card]
}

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

watch(visibleCards, (newVisibleCards) => {
  if (newVisibleCards.length === 0) {
    window.dispatchEvent(new Event('allCardsCollapsed-charts'))
  } else {
    window.dispatchEvent(new Event('someCardsVisible-charts'))
  }
}, { immediate: true })

const initializeCharts = () => {
  if (revenueExpenseChartInstance) revenueExpenseChartInstance.destroy()
  if (expenseCategoryChartInstance) expenseCategoryChartInstance.destroy()
  if (profitEvolutionChartInstance) profitEvolutionChartInstance.destroy()
  if (revenueTop3ClientChartInstance) revenueTop3ClientChartInstance.destroy()

  // Revenue vs Expenses (unchanged)
  if (revenueExpenseChart.value) {
    revenueExpenseChartInstance = new Chart(revenueExpenseChart.value, {
      type: 'bar',
      data: {
        labels: ['Revenus', 'Dépenses'],
        datasets: [{
          label: 'Montant',
          data: [invoiceStore.totalRevenue, expenseStore.totalExpenses],
          backgroundColor: ['#4CAF50', '#F44336'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true } },
        plugins: {
          tooltip: { callbacks: { label: (context) => formatCurrency(context.raw as number) } },
        },
      },
    })
  }

  // Expense Category (unchanged)
  if (expenseCategoryChart.value) {
    const expenseCategories = expenseStore.expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    }, {} as Record<string, number>)
    const labels = Object.keys(expenseCategories)
    const data = Object.values(expenseCategories)

    expenseCategoryChartInstance = new Chart(expenseCategoryChart.value, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#FF9F40', '#4BC0C0', '#9966FF', '#C9CBCF'].slice(0, labels.length),
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: { callbacks: { label: (context) => formatCurrency(context.raw as number) } },
        },
      },
    })
  }

  // Profit Evolution (Enhanced Curve)
  if (profitEvolutionChart.value) {
    const getProfitEvolution = (filter: string) => {
      const now = new Date();
      const startDate = new Date(now);
      let labels: string[] = [];
      let data: number[] = [];
      const step = filter === 'week' ? 1 : (filter === 'month' || filter === 'last-month' ? 7 : 30); // Jours ou semaines

      // Définir la période de début selon filterBy
      switch (filter) {
        case 'week':
          startDate.setDate(now.getDate() - 6);
          break;
        case 'last-week':
          startDate.setDate(now.getDate() - 13);
          break;
        case 'month':
          startDate.setDate(1);
          break;
        case 'last-month':
          startDate.setMonth(now.getMonth() - 1);
          startDate.setDate(1);
          break;
        case 'year':
          startDate.setMonth(0, 1);
          break;
        case 'last-year':
          startDate.setFullYear(now.getFullYear() - 1, 0, 1);
          break;
        default:
          startDate.setMonth(now.getMonth(), 1);
      }

      // Générer les labels et calculer le profit par étape
      let currentDate = new Date(startDate);
      while (currentDate <= now) {
        const endDate = new Date(currentDate);
        endDate.setDate(currentDate.getDate() + step);

        const invoices = invoiceStore.invoices.data.filter((invoice: any) => {
          const invoiceDate = new Date(invoice.invoice_date);
          return invoiceDate >= currentDate && invoiceDate < endDate && invoiceDate <= now;
        });
        const expenses = expenseStore.expenses.filter((expense: any) => {
          const expenseDate = new Date(expense.invoice_date);
          return expenseDate >= currentDate && expenseDate < endDate && expenseDate <= now;
        });

        const revenue = invoices.reduce((acc: number, inv: Invoice) => acc + (inv.total_ht || 0), 0);
        const expensesTotal = expenses.reduce((acc: number, exp: Expense) => acc + exp.amount, 0);
        const profit = revenue - expensesTotal;

        // Ajouter le profit cumulatif ou par période
        if (data.length > 0) {
          data.push(data[data.length - 1] + profit);
        } else {
          data.push(profit);
        }

        labels.push(currentDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }));
        currentDate.setDate(currentDate.getDate() + step);
      }

      return { labels, data };
    };

    const { labels, data } = getProfitEvolution(props.filterBy);
    profitEvolutionChartInstance = new Chart(profitEvolutionChart.value, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Profit',
          data,
          borderColor: '#4CAF50',
          backgroundColor: 'rgba(76, 175, 80, 0.3)', // Ajusté pour une zone de remplissage plus visible
          borderWidth: 2,
          fill: true,
          tension: 0.3, // Tension ajustée pour une courbe plus naturelle
          pointRadius: 4, // Points visibles pour marquer les données
          pointBackgroundColor: '#4CAF50',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { title: { display: true, text: 'Période' } },
          y: { beginAtZero: true, title: { display: true, text: 'Profit (HT)' } },
        },
        plugins: {
          tooltip: { callbacks: { label: (context) => `${context.dataset.label}: ${formatCurrency(context.raw as number)}` } },
          legend: { display: true },
        },
      },
    });
  }

  // Revenue Top 3 Clients (Horizontal Bars, HT Only)
  if (revenueTop3ClientChart.value) {
    const getClientRevenue = (clientId: string, invoices: Invoice[]) => {
      const filteredInvoices = props.client && props.client !== ''
        ? invoices.filter((inv: any) => inv.client_id === parseInt(props.client))
        : invoices;
      const htTotal = filteredInvoices
        .filter((inv: any) => inv.client_id === parseInt(clientId))
        .reduce((acc: number, inv: any) => acc + (inv.total_ht || 0), 0);
      return htTotal;
    };

    const topClients = clientStore.clients
      .map(client => ({
        id: client.id,
        name: client.name || 'Client inconnu',
        revenue: getClientRevenue(client.id.toString(), invoiceStore.invoices.data)
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);

    const labels = topClients.map(c => c.name);
    const htData = topClients.map(c => c.revenue);

    revenueTop3ClientChartInstance = new Chart(revenueTop3ClientChart.value, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Revenu HT',
          data: htData,
          backgroundColor: ['#4CAF50', '#FF6384', '#36A2EB'],
          borderColor: ['#4CAF50', '#FF6384', '#36A2EB'],
          borderWidth: 1,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
          x: { beginAtZero: true },
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: (context) => `${context.dataset.label}: ${formatCurrency(context.raw as number)}`
            }
          },
          legend: { display: true },
        },
      },
    });
  }
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-CA', { style: 'currency', currency: props.currency }).format(amount)
}

// Watcher for chart updates
watch(
  () => [props.filterBy, props.client, props.currency, invoiceStore.invoices, expenseStore.expenses, clientStore.clients],
  () => {
    initializeCharts()
  },
  { deep: true }
)

onMounted(() => {
  initializeCharts()
})

onUnmounted(() => {
  if (revenueExpenseChartInstance) revenueExpenseChartInstance.destroy()
  if (expenseCategoryChartInstance) expenseCategoryChartInstance.destroy()
  if (profitEvolutionChartInstance) profitEvolutionChartInstance.destroy()
  if (revenueTop3ClientChartInstance) revenueTop3ClientChartInstance.destroy()
})
</script>

<style scoped>
.card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease-in-out, opacity 0.3s ease;
  padding: 1rem;
  min-height: 100px;
}
.minimized {
  max-width: 300px;
  padding: 0.3rem;
}
.minimized .card-body div {
  font-size: 0.60rem;
  margin: 0.20rem 0;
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
  .card-header .space-x-2 {
    margin-top: 0.5rem;
  }
}
@media (min-width: 1024px) {
  .card-body .flex {
    gap: 1rem;
  }
}
</style>
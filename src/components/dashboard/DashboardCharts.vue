<template>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div class="card">
            <div class="card-header">
                <h3 class="text-lg font-medium text-gray-900">Revenus vs Dépenses</h3>
            </div>
            <div class="card-body">
                <canvas ref="revenueExpenseChart" width="400" height="200"></canvas>
            </div>
        </div>

        <div class="card">
            <div class="card-header">
                <h3 class="text-lg font-medium text-gray-900">Dépenses par catégorie</h3>
            </div>
            <div class="card-body">
                <canvas ref="expenseCategoryChart" width="400" height="200"></canvas>
            </div>
        </div>

    </div>

</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

defineProps<{
  initializeCharts: () => void
}>()

const revenueExpenseChart = ref<HTMLCanvasElement | null>(null)

const expenseCategoryChart = ref<HTMLCanvasElement | null>(null)

</script>
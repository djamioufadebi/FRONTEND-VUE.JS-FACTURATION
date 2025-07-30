<template>
    <div>
        <div>
            <div class="card mb-5">
                <div class="card-header">
                    <div class="flex items-center justify-between">
                    <h3 class="text-lg font-medium text-gray-900">Résumé de la semaine</h3>
                    <router-link to="/timesheets" class="text-sm text-primary-800 hover:text-primary-700">
                        Voir tout
                    </router-link>
                    </div>
                </div>

                <div class="card-body">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">

                        <div class="text-center">
                            <div class="text-2xl font-bold text-blue-700">{{ totalHoursThisWeek }}h</div>
                            <div class="text-sm text-gray-600">Heures travaillées</div>
                        </div>

                        <div class="text-center">
                            <div class="text-xl font-bold text-green-600">{{ totalBillableHoursThisWeek }}h</div>
                            <div class="text-sm text-gray-600">Heures facturables</div>
                        </div>

                        <div class="text-center">
                            <div class="text-2xl font-bold text-primary-700">
                                {{ totalAmountThisWeek }} CAD
                            </div>
                            <div class="text-sm text-gray-600">À facturer</div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
        <div class="py-3">
            <div class="card">
                <div class="card-header">
                    <h3 class="text-lg font-medium text-gray-900">Résumé financier</h3>
                </div>
                <div class="card-body">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">

                        <div class="text-center">
                            <div class="text-xl font-bold text-green-700">
                                {{ totalRevenue }} CAD
                            </div>
                            <div class="text-sm text-gray-600">Revenus totaux</div>
                        </div>

                        <div class="text-center">
                            <div class="text-xl font-bold text-red-700">
                                {{ totalExpenses }} CAD
                            </div>
                            <div class="text-sm text-gray-600">Dépenses totales</div>
                        </div>

                        <div class="text-center">
                            <div class="text-xl font-bold" :class="profit >= 0 ? 'text-green-700' : 'text-red-700'">
                            {{ profit}} CAD
                            </div>
                            <div class="text-sm text-gray-600">Profit net</div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

 defineProps<{
  totalHoursThisWeek: number
  totalBillableHoursThisWeek: number
  totalAmountThisWeek: number
  totalRevenue: number
  totalExpenses: number
  profit: number
  formatCurrency: (amount: number) => string
}>();
</script>
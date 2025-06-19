<template>
  <div class="card">
    <div class="card-header">
      <h3 class="text-lg font-medium text-gray-900">Préférences du tableau de bord</h3>
    </div>
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <dt class="text-sm font-medium text-gray-500">Widgets actifs</dt>
          <dd class="mt-1">
            <div class="flex flex-wrap gap-1" v-if="user.dashboard_preferences && user.dashboard_preferences.widgets">
              <span 
                    v-for="widget in user.dashboard_preferences.widgets" 
                    :key="widget" 
                    class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                {{ getWidgetName(widget) }}
              </span>
            </div>
            <div v-else class="flex flex-wrap gap-1">
              <span class="text-xs text-gray-500">Aucun widget actif</span>
            </div>
          </dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500">Thème</dt>
          <dd class="mt-1 text-sm text-gray-900 capitalize">
            {{ user.dashboard_preferences?.theme || 'Non défini' }}
          </dd>
        </div>
        <div>
          <dt class="text-sm font-medium text-gray-500">Langue</dt>
          <dd class="mt-1 text-sm text-gray-900">
            {{ user.dashboard_preferences?.language === 'fr' ? 'Français' : user.dashboard_preferences?.language === 'en' ? 'English' : 'Non défini' }}
          </dd>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'
import type { User } from '../../stores/users'

const props = defineProps<{
  user: User
}>()

const getWidgetName = (widgetId: string) => {
  const widgets = {
    stats: 'Statistiques',
    'recent-invoices': 'Factures récentes',
    'recent-expenses': 'Dépenses récentes',
    charts: 'Graphiques',
    timesheet: 'Feuille de temps',
    'quick-actions': 'Actions rapides'
  }
  return widgets[widgetId as keyof typeof widgets] || widgetId
}
</script>
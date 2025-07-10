
<template>
    <div class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="$emit('close')"></div>

        <div class="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div class="sm:flex sm:items-start">
              <div class="w-full">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-6">
                  Personnaliser le tableau de bord
                </h3>

                <div class="space-y-6">
                  <!-- Layout Settings -->
                  <div>
                    <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-3">Disposition</h4>
                    <div class="grid grid-cols-2 gap-3">
                      <button
                        @click="settings.layout = 'grid'"
                        :class="[
                          'p-3 border-2 rounded-lg transition-colors',
                          settings.layout === 'grid'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                        ]"
                      >
                        <Squares2X2Icon class="h-6 w-6 mx-auto mb-1" />
                        <div class="text-sm font-medium">Grille</div>
                      </button>

                      <button
                        @click="settings.layout = 'list'"
                        :class="[
                          'p-3 border-2 rounded-lg transition-colors',
                          settings.layout === 'list'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                        ]"
                      >
                        <ListBulletIcon class="h-6 w-6 mx-auto mb-1" />
                        <div class="text-sm font-medium">Liste</div>
                      </button>
                    </div>
                  </div>

                  <!-- Grid Columns -->
                  <div v-if="settings.layout === 'grid'">
                    <label class="form-label">Nombre de colonnes</label>
                    <input
                      v-model.number="settings.gridColumns"
                      type="range"
                      min="2"
                      max="6"
                      class="w-full"
                    />
                    <div class="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {{ settings.gridColumns }} colonnes
                    </div>
                  </div>

                  <!-- Theme -->
                  <div>
                    <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-3">Thème</h4>
                    <div class="grid grid-cols-3 gap-3">
                      <button
                        @click="settings.theme = 'light'"
                        :class="[
                          'p-3 border-2 rounded-lg transition-colors',
                          settings.theme === 'light'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                        ]"
                      >
                        <SunIcon class="h-6 w-6 mx-auto mb-1" />
                        <div class="text-sm font-medium">Clair</div>
                      </button>

                      <button
                        @click="settings.theme = 'dark'"
                        :class="[
                          'p-3 border-2 rounded-lg transition-colors',
                          settings.theme === 'dark'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                        ]"
                      >
                        <MoonIcon class="h-6 w-6 mx-auto mb-1" />
                        <div class="text-sm font-medium">Sombre</div>
                      </button>

                      <button
                        @click="settings.theme = 'auto'"
                        :class="[
                          'p-3 border-2 rounded-lg transition-colors',
                          settings.theme === 'auto'
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                        ]"
                      >
                        <ComputerDesktopIcon class="h-6 w-6 mx-auto mb-1" />
                        <div class="text-sm font-medium">Auto</div>
                      </button>
                    </div>
                  </div>

                  <!-- Compact Mode -->
                  <div class="flex items-center justify-between">
                    <div>
                      <h4 class="text-sm font-medium text-gray-900 dark:text-white">Mode compact</h4>
                      <p class="text-sm text-gray-600 dark:text-gray-400">Réduire l'espacement entre les widgets</p>
                    </div>
                    <input
                      v-model="settings.compactMode"
                      type="checkbox"
                      class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                  </div>

                  <!-- Auto-refresh -->
                  <div>
                    <label class="form-label">Actualisation automatique</label>
                    <select v-model="settings.autoRefresh" class="form-input">
                      <option value="0">Désactivée</option>
                      <option value="30000">30 secondes</option>
                      <option value="60000">1 minute</option>
                      <option value="300000">5 minutes</option>
                      <option value="600000">10 minutes</option>
                    </select>
                  </div>

                  <!-- Export/Import -->
                  <div>
                    <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-3">Sauvegarde</h4>
                    <div class="flex space-x-3">
                      <button @click="exportLayout" class="btn-secondary">
                        <ArrowDownTrayIcon class="h-4 w-4 mr-2" />
                        Exporter
                      </button>

                      <label class="btn-secondary cursor-pointer">
                        <ArrowUpTrayIcon class="h-4 w-4 mr-2" />
                        Importer
                        <input type="file" @change="importLayout" accept=".json" class="hidden" />
                      </label>

                      <button @click="resetLayout" class="btn-danger">
                        <ArrowPathIcon class="h-4 w-4 mr-2" />
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              @click="saveSettings"
              class="btn-primary mr-3"
            >
              Sauvegarder
            </button>
            <button
              @click="$emit('close')"
              class="btn-secondary"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { reactive } from 'vue'
  import { useDashboardStore } from '../../stores/dashboard'
  import { Squares2X2Icon } from '@heroicons/vue/24/outline'
  import { ListBulletIcon } from '@heroicons/vue/24/outline'
  import { SunIcon } from '@heroicons/vue/24/outline'
  import {  MoonIcon } from '@heroicons/vue/24/outline'
  import {  ComputerDesktopIcon, } from '@heroicons/vue/24/outline'
  import {  ArrowDownTrayIcon} from '@heroicons/vue/24/outline'
  import {  ArrowPathIcon } from '@heroicons/vue/24/outline'


  const emit = defineEmits(['close', 'save'])
  const dashboardStore = useDashboardStore()

  const settings = reactive({
    layout: dashboardStore.layout,
    gridColumns: dashboardStore.gridColumns,
    theme: dashboardStore.theme,
    compactMode: dashboardStore.compactMode,
    autoRefresh: 0
  })

  const saveSettings = () => {
    emit('save', settings)
  }

  const exportLayout = () => {
    dashboardStore.exportLayout()
  }

  const importLayout = async (event: Event) => {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) {
      try {
        await dashboardStore.importLayout(file)
        emit('close')
      } catch (error) {
        alert('Erreur lors de l\'importation')
      }
    }
  }

  const resetLayout = () => {
    if (confirm('Êtes-vous sûr de vouloir réinitialiser le tableau de bord ?')) {
      dashboardStore.resetLayout()
      emit('close')
    }
  }
  </script>
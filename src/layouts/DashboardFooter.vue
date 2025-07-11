<template>
    <footer class="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4 inset-x-0 bottom-0">
      <div class="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
        <div class="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
          <span>&copy; {{ currentYear }} PL - Plateforme de facturation</span>
          <span class="hidden sm:inline">•</span>
          <span class="hidden sm:inline">Version {{ version }}</span>
        </div>

        <div class="flex items-center space-x-4">
          <a href="#" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Support
          </a>
          <span class="text-gray-300 dark:text-gray-600">•</span>
          <a href="#" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Documentation
          </a>
          <span class="text-gray-300 dark:text-gray-600">•</span>
          <a href="#" class="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            Confidentialité
          </a>
        </div>
      </div>
    </footer>
  </template>

  <script setup lang="ts">
  import { computed } from 'vue'

  const currentYear = computed(() => new Date().getFullYear())
  const version = '1.0.0'
  </script>

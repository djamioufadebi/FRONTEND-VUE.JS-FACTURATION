<template>
  <div v-if="filters.length > 0" class="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-200 pt-4">
    <span class="text-sm font-semibold text-gray-600">Filtres actifs:</span>
    <span
      v-for="filter in filters"
      :key="filter.key"
      class="flex items-center gap-2 bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-full"
    >
      <span>
        <span class="font-bold">{{ filter.label }}:</span> {{ filter.value }}
      </span>
      <button 
        @click="$emit('remove-filter', filter.key)" 
        class="text-blue-600 hover:text-blue-900 focus:outline-none"
        :aria-label="`Supprimer le filtre ${filter.label}`"
      >
        <i class="fas fa-times-circle"></i>
      </button>
    </span>
    
    <button 
      @click="$emit('remove-all-filters')" 
      class="text-sm text-red-500 hover:text-red-700 hover:underline font-semibold ml-2"
      title="Réinitialiser tous les filtres"
    >
      Effacer
    </button>
  </div>
</template>

<script setup lang="ts">
// On définit une interface pour la structure des filtres que ce composant attend
export interface ActiveFilter {
  key: string;
  label: string;
  value: string | number;
}

// Ce composant reçoit la liste des filtres actifs en props
defineProps<{
  filters: ActiveFilter[];
}>();

// Il émet des événements pour que le composant parent puisse gérer la suppression
defineEmits<{
  (e: 'remove-filter', key: string): void;
  (e: 'remove-all-filters'): void;
}>();
</script>
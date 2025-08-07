
<template>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 dark:text-white">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
        <!-- Titre et sous-titre -->
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">{{ client.name }}</h1>
          <p class="text-gray-600 mt-1 text-sm sm:text-base dark:hover:text-gray-300
hover:bg-gray-100 ">Détails du client</p>
        </div>

        <!-- Boutons d'action -->
        <div class="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
          <button
            @click="$emit('toggle-edit', !editMode)"
            class="btn-secondary inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base w-full sm:w-auto"
            :aria-label="editMode ? 'Annuler la modification' : 'Modifier les détails du client'"
          >

            {{ editMode ? 'Annuler' : 'Modifier' }}
          </button>
          <router-link
            :to="`/invoices/create?client=${client.id}`"
            class="btn-primary inline-flex items-center justify-center px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base w-full sm:w-auto"
            aria-label="Créer une nouvelle facture pour ce client"
          >
            Nouvelle facture
          </router-link>
          <router-link to="/clients" class="btn-primary">Retour</router-link>
        </div>
      </div>
    </div>
</template>

<script setup lang="ts">


defineProps<{
  client: any
  editMode: boolean
}>()

defineEmits(['toggle-edit'])

</script>

<style scoped>
  .btn-secondary {
    @apply bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500;
  }

  .btn-primary {
    @apply bg-blue-600 text-white hover:bg-blue-700 border border-transparent rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500;
  }

  .btn-secondary:hover,
  .btn-primary:hover {
    @apply shadow-md;
  }
</style>

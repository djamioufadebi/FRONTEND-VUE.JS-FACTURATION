<template>
  <div class="container mx-auto p-2">
    <div class="flex flex-wrap gap-6">
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select
          id="filter-by"
          v-model="filterBy"
          class="w-full lg:w-48 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Filtrer par mois ou semaine"
          @change="$emit('filterByChanged', filterBy)"
        >
          <option value="month">Ce Mois</option>
          <option value="last-month">Le Mois Dernier</option>
          <option value="year">Cette Année</option>
          <option value="last-year">L'Année Dernière</option>
          <option value="week">Cette Semaine</option>
          <option value="last-week">La Semaine Dernière</option>
          <option value="custom">Personnalisé</option>
        </select>
      </div>
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select
          id="client"
          v-model="client"
          class="w-full lg:w-64 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Sélectionner un client"
          @change="$emit('clientChanged', client)"
        >
          <option value="">Tous les clients</option>
          <option v-for="client in clients" :key="client.id" :value="client.id.toString()">
            {{ client.name }}
          </option>
        </select>
      </div>
      <div class="w-full lg:w-auto sm:w-auto md:w-auto xl:w-auto">
        <select
          id="currency"
          v-model="currency"
          class="w-full lg:w-48 rounded-lg border-2 border-gray-200 shadow-lg focus:border-primary-600 focus:ring-2 focus:ring-primary-200 transition-all duration-200 py-3 sm:text-sm bg-white"
          aria-label="Sélectionner une devise"
          @change="$emit('currencyChanged', currency)"
        >
          <option value="CAD">CAD</option>
          <option value="USD">USD</option>
          <option value="XOF">XOF</option>
        </select>
      </div>
  
        <!-- Bouton Télécharger ce résumé -->
        <button
          @click="downloadSummary"
          class="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold hover:from-blue-600 hover:to-indigo-700 transition focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-lg"
        >
          Télécharger ce résumé
        </button>
      </div>
    </div>
  </template>
  
  <script setup lang="ts">
  import { defineProps, ref, watch } from "vue";
  import { Client } from "../../types";
  import { useFilterStore } from "../../stores/filters";
  import { useToastStore } from "../../stores/toast";
  import { api } from "../../services/api";
  
  defineProps<{
    clients: Client[];
  }>();
  
  const filterStore = useFilterStore();
  const filterBy = ref(filterStore.filterBy);
  const client = ref(filterStore.client?.toString() || ""); // Conversion explicite en string
  const currency = ref(filterStore.currency);
  const toastStore = useToastStore();
  
  const emit = defineEmits(["filterByChanged", "clientChanged", "currencyChanged"]);
  
  watch(filterBy, (newValue) => {
    filterStore.setFilterBy(newValue);
    emit("filterByChanged", newValue);
  });
  
  watch(client, (newValue) => {
    filterStore.setClient(newValue);
    emit("clientChanged", newValue);
  });
  
  watch(currency, (newValue) => {
    filterStore.setCurrency(newValue);
    emit("currencyChanged", newValue);
  });
  
  const downloadSummary = async () => {
    try {
      const response = await api.get('/api/v1/dashboard/summary', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        },
        params: {
          filter_by: filterBy.value,
          client: client.value,
          currency: currency.value,
        },
      });
      
      if (response.status !== 200) throw new Error('Erreur lors du téléchargement');
      
      const blob = await response.data;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `dashboard_summary_${new Date().toISOString().slice(0, 10)}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toastStore.showToast('Résumé téléchargé avec succès', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      toastStore.showToast('Erreur lors du téléchargement du résumé', 'error');
    }
  };
  </script>
  
  <style scoped>
  /* Ajustements personnalisés pour harmoniser le design */
  </style>
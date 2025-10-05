<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200">
    <div class="p-6 border-b border-slate-200">
      <h3 class="text-lg font-semibold text-slate-800">Facture</h3>
    </div>
    <div class="p-6">
      <div v-if="expense.picture_path" class="space-y-4">
        <div class="relative w-full h-auto rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
          <img v-if="!isPdf" :src="imageUrl" alt="Reçu" class="w-full h-auto object-contain" />
          <div v-else class="p-4 text-center">
            <DocumentTextIcon class="mx-auto h-24 w-24 text-red-300" />
            <p class="mt-2 text-sm text-slate-600">Fichier PDF</p>
          </div>
        </div>
        <a :href="imageUrl" target="_blank" class="btn btn-secondary w-full">
          <ArrowTopRightOnSquareIcon class="h-5 w-5 mr-2" />
          Ouvrir dans un nouvel onglet
        </a>
      </div>
      <div v-else class="text-center py-10">
        <PhotoIcon class="mx-auto h-12 w-12 text-slate-300" />
        <p class="mt-2 text-sm text-slate-500">Aucune facture disponible</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ImageUrl } from '../../services/api';
import { ArrowTopRightOnSquareIcon, DocumentTextIcon, PhotoIcon } from '@heroicons/vue/24/outline';

const props = defineProps<{ expense: any }>();

const imageUrl = computed(() => props.expense.picture_path ? `${ImageUrl}${props.expense.picture_path}` : '');
const isPdf = computed(() => props.expense.picture_path && props.expense.picture_path.toLowerCase().endsWith('.pdf'));
</script>

<style scoped>
.btn { @apply inline-flex items-center justify-center px-4 py-2 text-sm rounded-lg font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2; }
.btn-secondary { @apply bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 focus:ring-blue-500; }
</style>
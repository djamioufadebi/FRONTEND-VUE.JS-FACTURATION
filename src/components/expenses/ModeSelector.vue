<!-- <template>
  <div class="mb-4">
    <label class="block text-sm font-medium text-gray-700 mb-2">Mode de saisie</label>
    <div class="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
      <button
        type="button"
        @click="$emit('update:mode', 'manual')"
        :class="[
          'px-4 py-2 rounded-md font-medium transition-colors duration-200',
          mode === 'manual' ? 'bg-primary-600 text-white' : 'bg-gray-200',
          'hover:bg-primary-700',
        ]"
      >
        Saisie Manuelle
      </button>
      <button
        type="button"
        @click="handleAutoMode"
        :class="[
          'px-4 py-2 rounded-md font-medium transition-colors duration-200 flex items-center',
          mode === 'auto' ? 'bg-primary-600 text-white' : 'bg-gray-200',
          'hover:bg-primary-700',
        ]"
      >
        <svg v-if="mode === 'auto'" class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        Importer fichier
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from "vue";

defineProps<{ mode: "manual" | "auto" }>();
const emit = defineEmits(["update:mode", "update:show-camera-modal"]);

const handleAutoMode = () => {
  emit("update:mode", "auto");
  emit("update:show-camera-modal", true);
};
</script> -->

<template>
  <div>
    <label class="block text-sm font-medium text-gray-700 mb-2">Mode de saisie</label>
    <div class="flex space-x-2 rounded-lg bg-slate-100 p-1">
      <button
        type="button"
        @click="$emit('update:mode', 'manual')"
        :class="['w-full py-2 px-4 rounded-md text-sm font-semibold transition-all', mode === 'manual' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-slate-200']"
      >
        Saisie Manuelle
      </button>
      <button
        type="button"
        @click="$emit('update:mode', 'auto')"
        :class="['w-full py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center', mode === 'auto' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600 hover:bg-slate-200']"
      >
        <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" /></svg>
        Importer un fichier
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ mode: "manual" | "auto" }>();
defineEmits(["update:mode"]);
</script>



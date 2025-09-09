<!-- <template>
  <div class="mb-4">
    <label class="block text-sm font-medium text-gray-700 mb-2"
      >Mode de saisie</label
    >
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
        @click="$emit('update:mode', 'auto')"
        :class="[
          'px-4 py-2 rounded-md font-medium transition-colors duration-200',
          mode === 'auto' ? 'bg-primary-600 text-white' : 'bg-gray-200',
          'hover:bg-primary-700',
        ]"
      >
        Importer une facture
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ mode: "manual" | "auto" }>();
defineEmits(["update:mode"]);
</script> -->

<template>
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
import { ref, defineProps, defineEmits } from "vue";

const props = defineProps<{ mode: "manual" | "auto" }>();
const emit = defineEmits(["update:mode"]);

// Ref pour communiquer avec le parent (CreateExpense.vue)
const showCameraModal = ref(false);

const handleAutoMode = () => {
  emit("update:mode", "auto");
  // Simuler l'ouverture de la modal de caméra ou déclencher l'upload
  showCameraModal.value = true;
  emit("update:show-camera-modal", { showCameraModal: true });
};
</script>

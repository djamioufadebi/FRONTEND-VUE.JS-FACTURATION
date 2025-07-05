<template>
    <div v-if="visible" :class="['fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg', toastClass]" role="alert">
      <div class="flex items-center">
        <span class="mr-2">{{ message }}</span>
        <button @click="closeToast" class="text-gray-500 hover:text-gray-700 focus:outline-none">
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onUnmounted, onMounted } from 'vue';

  const props = defineProps<{
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
  }>();

  const emit = defineEmits(['close']);

  const visible = ref(true);
  const timer = ref<number | null>(null);

  const toastClass = computed(() => {
    switch (props.type) {
      case 'success': return 'bg-green-100 text-green-700';
      case 'error': return 'bg-red-100 text-red-700';
      case 'warning': return 'bg-yellow-100 text-yellow-700';
      case 'info': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  });

  const closeToast = () => {
    visible.value = false;
    emit('close');
  };

  onMounted(() => {
    timer.value = setTimeout(() => {
      closeToast();
    }, props.duration || 3000) as unknown as number;
  });

  onUnmounted(() => {
    if (timer.value) clearTimeout(timer.value);
  });
  </script>
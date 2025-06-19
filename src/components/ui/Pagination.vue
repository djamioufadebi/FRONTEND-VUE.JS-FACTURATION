<template>
  <div class="flex justify-center mt-4">
    <button
      v-for="link in links"
      :key="link.label"
      @click="changePage(link.url)"
      class="mx-1 px-3 py-1 rounded"
      :class="{ 'bg-primary-600 text-white': link.active, 'bg-gray-200': !link.active }"
      :disabled="!link.url"
    >
      {{ link.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ links: any[] }>()
const emit = defineEmits(['change-page'])

const changePage = (url: string | null) => {
  if (url) {
    const page = new URL(url).searchParams.get('page')
    emit('change-page', parseInt(page || '1'))
  }
}
</script>
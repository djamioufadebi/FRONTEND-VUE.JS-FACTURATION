<template>
  <div class="client-selector p-1 sm:p-2">
        <select v-model="selectedClient" class="client-select w-full px-1 sm:px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all">
            <option value="">Sélectionnez un client</option>
            <option v-for="client in activeClients" :key="client.id" :value="client.id">
                {{ client.name }}
            </option>
        </select>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useClientStore } from '../../stores/clients';

const clientsStore = useClientStore();

const selectedClient = ref('');
const activeClients = computed(() => clientsStore.clients?.filter(client => client.status === 'active') || []);

const emit = defineEmits(['client-selected']);

watch(selectedClient, (newClient) => {
  emit('client-selected', newClient);
});

</script>
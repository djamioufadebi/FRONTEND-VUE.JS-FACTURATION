<!-- <template>
  <div v-if="clientStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="client" class="space-y-6 p-4 sm:p-6">
    <ClientHeader :client="client" :edit-mode="editMode" @toggle-edit="editMode = $event" />
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ClientInfo :client="client" :edit-mode="editMode" :edit-form="editForm" @update="handleUpdate" />
      <ClientStats :client="client" />
    </div>
    <ClientInvoices :client="client" />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">Client introuvable</p>
    <router-link to="/clients" class="btn-primary mt-4">Retour aux clients</router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute} from 'vue-router'
import { useClientStore } from '../../stores/clients'
import ClientHeader from '../../components/clients/ClientHeader.vue'
import ClientInfo from '../../components/clients/ClientInfo.vue'
import ClientStats from '../../components/clients/ClientStats.vue'
import ClientInvoices from '../../components/clients/ClientInvoices.vue'

const route = useRoute()
const clientStore = useClientStore()

const editMode = ref(false)
const editForm = reactive({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postal_code: '',
  country: ''
})

const client = computed(() => clientStore.currentClient)

const selectedClient = ref<any>(null)

const fetchClient = async (id: number) => {
  selectedClient.value = await clientStore.fetchClient(id)
}

const handleUpdate = async (data: { id: number; [key: string]: any }) => {
  console.log('Reçu dans le parent:', data)
  const result = await clientStore.updateClient(data.id, data)
  if (result) {
    console.log('Mise à jour réussie:', result)
    await fetchClient(data.id) // Rafraîchir les données
  } else {
    console.error('Échec de la mise à jour:', clientStore.error)
  }
}

onMounted(async () => {
  const clientId = parseInt(route.params.id as string)
  await clientStore.fetchClient(clientId)
  if (client.value) {
    Object.assign(editForm, {
      name: client.value.name,
      email: client.value.email,
      phone: client.value.phone || '',
      address: client.value.address || '',
      city: client.value.city || '',
      postal_code: client.value.postal_code || '',
      country: client.value.country || ''
    })
  }
})
</script>
 -->

<template>
    <div v-if="clientStore.loading" class="flex items-center justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      <span class="ml-2 text-gray-600">Chargement...</span>
    </div>

    <div v-else-if="clientStore.error" class="text-center py-8">
      <p class="text-red-500">{{ clientStore.error }}</p>
      <router-link to="/clients" class="btn-primary mt-4">Retour aux clients</router-link>
    </div>

    <div v-else-if="client" class="space-y-6 p-4 sm:p-6">
      <ClientHeader :client="client" :edit-mode="editMode" @toggle-edit="editMode = $event" />
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ClientInfo :client="client" :edit-mode="editMode" :edit-form="editForm" @update="handleUpdate" />
        <ClientStats :client="client" :stats="stats" />
      </div>
      <ClientInvoices :client="client" :invoices="client.invoices || []" />
    </div>

    <div v-else class="text-center py-8">
      <p class="text-gray-500">Client introuvable</p>
      <router-link to="/clients" class="btn-primary mt-4">Retour aux clients</router-link>
    </div>
</template>

  <script setup lang="ts">
  import { ref, reactive, onMounted, computed } from 'vue';
  import { useRoute } from 'vue-router';
  import { useClientStore } from '../../stores/clients';
  import ClientHeader from '../../components/clients/ClientHeader.vue'
import ClientInfo from '../../components/clients/ClientInfo.vue'
import ClientStats from '../../components/clients/ClientStats.vue'
import ClientInvoices from '../../components/clients/ClientInvoices.vue'
  import type { Client } from '../../types/client';

  const route = useRoute();
  const clientStore = useClientStore();

  const editMode = ref(false);
  const editForm = reactive<Partial<Client>>({
    id: undefined,
    type: undefined,
    name: undefined,
    email: undefined,
    phone: undefined,
    address: undefined,
    user_id: undefined,
    hourly_rate: undefined,
    weekly_working_hours: undefined,
    currency: undefined,
    contract_start_date: undefined,
    contract_end_date: '',
    city: '',
    postal_code: '',
    country: '',
    status: undefined,
  });

  const client = computed(() => clientStore.currentClient);
  const stats = computed(() => client.value ? clientStore.computeClientStats(client.value) : null);

  const initializeClient = async (clientId: number) => {
    if (!clientStore.hasPermission('view-clients')) {
      clientStore.error = 'Permission refusée';
      return;
    }
    await clientStore.fetchClient(clientId);
    if (client.value) {
      Object.assign(editForm, {
        id: client.value.id,
        type: client.value.type || undefined,
        name: client.value.name || '',
        email: client.value.email || '',
        phone: client.value.phone || '',
        address: client.value.address || '',
        user_id: client.value.user_id,
        hourly_rate: client.value.hourly_rate || null,
        weekly_working_hours: client.value.weekly_working_hours || null,
        currency: client.value.currency || '',
        contract_start_date: client.value.contract_start_date || '',
        contract_end_date: client.value.contract_end_date || undefined,
        city: client.value.city || undefined,
        postal_code: client.value.postal_code || undefined,
        country: client.value.country || undefined,
        status: client.value.status || undefined,
      });
    }
  };

  const handleUpdate = async (data: Partial<Client>) => {
    if (!clientStore.hasPermission('update-clients')) {
      clientStore.error = 'Permission refusée';
      return;
    }
    const result = await clientStore.updateClient(data.id!, data);
    if (result) {
      editMode.value = false;
      await initializeClient(data.id!);
    }
  };

  onMounted(async () => {
    const clientId = parseInt(route.params.id as string);
    if (!isNaN(clientId)) {
      await initializeClient(clientId);
    } else {
      clientStore.error = 'ID de client invalide';
    }
  });
  </script>

  <style scoped>
  .btn-primary {
    @apply bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500;
  }
  </style>
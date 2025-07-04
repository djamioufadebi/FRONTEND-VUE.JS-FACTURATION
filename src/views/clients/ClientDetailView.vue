<template>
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
/* const router = useRouter() */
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
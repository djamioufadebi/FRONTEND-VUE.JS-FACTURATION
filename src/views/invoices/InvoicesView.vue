<template>
  <div class="space-y-6 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">
    <div v-if="loading" class="text-center py-20">
      </div>
    <div v-else>
      <InvoiceList 
        :invoices="invoices.data" 
        :total="invoices.meta.total"
        :last-page="invoices.meta.last_page"
        :current-page="invoiceStore.currentPage"
        :clients="clientStore.clients" 
        :users="userStore.users" 
        :loading="invoiceStore.loading"
        :filters="currentFilters"
        @update-filters="applyFilters"
        @update-page="updatePage"
        @delete-invoice="deleteInvoice"
        @download-pdf="downloadPDF"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useInvoiceStore } from '../../stores/invoices';
import { useClientStore } from '../../stores/clients';
import { useUserStore } from '../../stores/users';
import { useToastStore } from '../../stores/toast';
import InvoiceList from '../../components/invoices/InvoiceList.vue';
import type { Invoice } from '../../stores/invoices';

const invoiceStore = useInvoiceStore();
const clientStore = useClientStore();
const userStore = useUserStore();
const toastStore = useToastStore();

const loading = ref(true);
const currentFilters = ref<{
  search_query?: string;
  status_filter?: string;
  period_filter?: string;
  client_id?: number | null;
  date_from?: string | null;
  due_date?: string | null;
  user_id?: number | null;
}>({
  search_query: undefined,
  status_filter: undefined,
  period_filter: undefined,
  client_id: null,
  date_from: null,
  due_date: null,
  user_id: null,
});

const invoices = computed(() => invoiceStore.invoices);

const applyFilters = (newFilters: {
  search_query?: string;
  status_filter?: string;
  period_filter?: string;
  client_id?: number | null;
  date_from?: string | null;
  due_date?: string | null;
  user_id?: number | null;
}) => {
  currentFilters.value = newFilters;
  invoiceStore.currentPage = 1;
  fetchInvoices();
};

const updatePage = (page: number) => {
  invoiceStore.currentPage = page;
  fetchInvoices();
};

const fetchInvoices = async () => {
  await invoiceStore.fetchInvoices(currentFilters.value);
};

const downloadPDF = async (invoiceId: number) => {
  const pdfBlob = await invoiceStore.generatePDF(invoiceId)
  if (pdfBlob) {
    const url = window.URL.createObjectURL(pdfBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `facture-${invoices.value.data.find(i => i.id === invoiceId)?.invoice_number || 'unknown'}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  }
}

const deleteInvoice = async (invoice: Invoice) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer la facture "${invoice.invoice_number}" ?`)) {
    await invoiceStore.deleteInvoice(invoice.id)
    await fetchInvoices()
    toastStore.showToast('Facture supprimée avec succès', 'success')
  }
}


onMounted(async () => {
  loading.value = true;
  await Promise.all([
    clientStore.fetchClients(), 
    userStore.fetchUsers(),
    fetchInvoices()
  ]);
  loading.value = false;
});
</script>
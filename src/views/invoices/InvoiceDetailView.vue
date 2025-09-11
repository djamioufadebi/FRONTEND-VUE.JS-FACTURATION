<template>
  <div
    v-if="invoiceStore.loading"
    class="flex items-center justify-center py-8"
  >
    <div
      class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"
    ></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="invoice" class="space-y-6">
    <InvoiceDetailHeader
      :invoice="invoice"
      @download-pdf="downloadPDF"
      @show-email-modal="showEmailModal = true"
    />

    <div>
      <AutomatiqueInvoicePreview v-if="!isSpontaneous" :invoice="invoice" />
      <SpontaneousInvoicePreview v-else :invoice="invoice" />
    </div>

    <InvoiceActions
      :invoice="invoice"
      @mark-as-sent="markAsSent"
      @mark-as-paid="markAsPaid"
    />

    <EmailModal
      v-if="showEmailModal"
      :show="showEmailModal"
      :loading="invoiceStore.loading"
      :default-email="invoice.client?.email"
      @send-email="handleSendEmail"
      @close="showEmailModal = false"
    />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">Facture introuvable</p>
    <router-link to="/invoices" class="mt-4 btn-primary">
      Retour aux factures
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { useInvoiceStore } from "../../stores/invoices";
import InvoiceDetailHeader from "../../components/invoices/InvoiceDetailHeader.vue";
import SpontaneousInvoicePreview from "../../components/invoices/SpontaneousInvoicePreview.vue";
import AutomatiqueInvoicePreview from "../../components/invoices/AutomatiqueInvoicePreview.vue";
import InvoiceActions from "../../components/invoices/InvoiceActions.vue";
import EmailModal from "../../components/invoices/EmailModal.vue";

const route = useRoute();
const invoiceStore = useInvoiceStore();
const showEmailModal = ref(false);

const invoice = computed(() => invoiceStore.currentInvoice);

console.log(invoice.value);


const isSpontaneous = computed(() => {
  return invoice.value?.spontaneous ?? false;
});

onMounted(async () => {
  const invoiceId = parseInt(route.params.id as string);
  await invoiceStore.fetchInvoice(invoiceId);
  console.log(invoice.value);
});

const downloadPDF = async () => {
  const blob = await invoiceStore.downloadPDF(invoice.value?.id || 0);
  if (blob) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `facture-${invoice.value?.invoice_number}.pdf`;
    link.click();
    window.URL.revokeObjectURL(url);
  } else if (invoiceStore.error) {
    alert(invoiceStore.error);
  }
};

const handleSendEmail = async () => {};

const markAsSent = async () => {
  const success = await invoiceStore.markAsSent(invoice.value?.id || 0);
  if (!success && invoiceStore.error) alert(invoiceStore.error);
};

const markAsPaid = async () => {
  const success = await invoiceStore.markAsPaid(invoice.value?.id || 0);
  if (!success && invoiceStore.error) alert(invoiceStore.error);
};
</script>

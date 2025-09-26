<template>
  <div v-if="invoiceStore.loading" class="flex items-center justify-center py-8">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span class="ml-2 text-gray-600">Chargement...</span>
  </div>

  <div v-else-if="invoice" class="space-y-6">
    <InvoiceDetailHeader
      :invoice="invoice"
      :isSpontaneous="isSpontaneous"
      :isAutomatique="isAutomatique"
      @download-pdf="downloadPDF"
      @show-email-modal="showEmailModal = true"
      @open-update-modal="showUpdateModal = true"
    />

    <div>
      <AutomatiqueInvoicePreview v-if="isAutomatique" :invoice="invoice" />
      <SpontaneousInvoicePreview v-else :invoice="invoice" />
    </div>

    <InvoiceActions :invoice="invoice" @mark-as-sent="markAsSent" @mark-as-paid="markAsPaid" />

    <EmailModal
      v-if="showEmailModal"
      :show="showEmailModal"
      :loading="invoiceStore.loading"
      :default-email="invoice.client?.email"
      @send-email="handleSendEmail"
      @close="showEmailModal = false"
    />

    <SpontaneousInvoiceModal
      v-if="showUpdateModal"
      :show="showUpdateModal"
      :clients="clientStore.clients"
      :loading="invoiceStore.saving"
      :invoice-to-update="invoice"
      @close="showUpdateModal = false"
      @update="handleUpdateInvoice"
    />
  </div>

  <div v-else class="text-center py-8">
    <p class="text-gray-500">Facture introuvable</p>
    <router-link to="/invoices" class="mt-4 btn-primary"> Retour aux factures </router-link>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRoute } from "vue-router";
import { useInvoiceStore } from "../../stores/invoices";
import { useClientStore } from "../../stores/clients";
import { useToastStore } from "../../stores/toast";
import InvoiceDetailHeader from "../../components/invoices/InvoiceDetailHeader.vue";
import SpontaneousInvoicePreview from "../../components/invoices/SpontaneousInvoicePreview.vue";
import AutomatiqueInvoicePreview from "../../components/invoices/AutomatiqueInvoicePreview.vue";
import InvoiceActions from "../../components/invoices/InvoiceActions.vue";
import EmailModal from "../../components/invoices/EmailModal.vue";
import SpontaneousInvoiceModal from "../../components/invoices/SpontaneousInvoiceModal.vue";

const route = useRoute();
const invoiceStore = useInvoiceStore();
const clientStore = useClientStore();
const toastStore = useToastStore();

const showEmailModal = ref(false);
const showUpdateModal = ref(false);

const invoice = computed(() => invoiceStore.currentInvoice);

// CORRECTION : S'assurer que la valeur est un booléen
const isSpontaneous = computed(() => !!invoice.value?.spontaneous);
const isAutomatique = computed(() => (invoice.value ? !invoice.value.spontaneous : false));

onMounted(async () => {
  const invoiceId = parseInt(route.params.id as string);
  if (invoiceId) {
    await invoiceStore.fetchInvoice(invoiceId);
    // On s'assure d'avoir la liste des clients pour le modal
    if (clientStore.clients.length === 0) {
      await clientStore.fetchClients();
    }
  }
});

const downloadPDF = async () => {
  if (!invoice.value) return;
  const blob = await invoiceStore.downloadPDF(invoice.value.id);
  if (blob) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `facture-${invoice.value.invoice_number}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } else if (invoiceStore.error) {
    toastStore.showToast(invoiceStore.error, 'error');
  }
};

// NOUVELLE MÉTHODE POUR GÉRER LA MISE À JOUR
const handleUpdateInvoice = async (invoiceData: any) => {
  const success = await invoiceStore.updateInvoice(invoiceData.id, invoiceData);
  if (success) {
    toastStore.showToast("Facture mise à jour avec succès.", "success");
    showUpdateModal.value = false;
    // Rafraîchir les données de la facture actuelle
    await invoiceStore.fetchInvoice(invoiceData.id);
  } else {
    toastStore.showToast(invoiceStore.error || "Erreur lors de la mise à jour.", "error");
  }
};

const handleSendEmail = async () => {
  // Votre logique d'envoi d'email ici
};

const markAsSent = async () => {
  if (!invoice.value) return;
  const success = await invoiceStore.markAsSent(invoice.value.id);
  if (!success && invoiceStore.error) {
    toastStore.showToast(invoiceStore.error, "error");
  } else {
    toastStore.showToast("Facture marquée comme envoyée.", "success");
  }
};

const markAsPaid = async () => {
  if (!invoice.value) return;
  const success = await invoiceStore.markAsPaid(invoice.value.id);
  if (!success && invoiceStore.error) {
    toastStore.showToast(invoiceStore.error, "error");
  } else {
    toastStore.showToast("Facture marquée comme payée.", "success");
  }
};
</script>
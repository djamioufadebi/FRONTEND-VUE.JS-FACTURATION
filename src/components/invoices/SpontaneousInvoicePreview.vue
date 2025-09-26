<template>
  <div class="max-w-5xl mx-auto bg-white p-4 sm:p-6" style="border: 1px solid #e5e7eb;">
      <div class="header-company">
          <p><strong>{{ company.name }}</strong></p> 
          <p>{{ currentUser?.first_name + ' ' + currentUser?.last_name }}</p> 
          <p>{{ company.address }}</p> 
          <p v-if="company.gst_number"> {{ company.gst_number }}</p>
      </div>

      <table class="main-table">
          <tr>
              <td colspan="3" style="width: 50%; vertical-align: top;">
                  <p><strong>INVOICE TO:</strong> {{ invoice.client?.name || 'N/A' }}</p> <p v-if="invoice.client?.address"><strong>Address:</strong> {{ invoice.client.address }}</p> <p v-if="invoice.client?.phone"><strong>Phone:</strong> {{ invoice.client.phone }}</p> </td>
              <td colspan="2" class="text-right" style="vertical-align: top;">
                  <p><strong>INVOICE#:</strong> {{ invoice.invoice_number || 'N/A' }}</p> <p><strong>Date:</strong> {{ formatDate(invoice.issue_date) || 'N/A' }}</p> </td>
          </tr>

          <tr>
              <td colspan="5">
                  <table class="sub-table">
                      <tr>
                          <td style="width: 200px;"><strong>Attention:</strong></td>
                          <td>Accounts Payable</td> </tr>
                      <tr>
                          <td><strong>Submit by e-mail to:</strong></td>
                          <td>{{ invoice.client?.email || 'N/A' }}</td> </tr>
                  </table>
              </td>
          </tr>

          <tr class="font-bold text-center">
              <td style="width: 50%;">Description</td> 
              <td>Quantité</td> 
              <td class="text-right">Prix Unitaire</td> 
              <td class="text-right">Total</td> </tr>
          <tr v-if="!invoice.lines || !invoice.lines.length">
              <td colspan="4" class="text-center py-4">Aucun article sur cette facture.</td>
          </tr>
          <tr v-for="line in invoice.lines" :key="line.id">
              <td>{{ line.description }}</td> <td class="text-center">{{ line.quantity }}</td> 
              <td class="text-right">{{ formatCurrency(line.unit_price) }}</td> 
              <td class="text-right">{{ formatCurrency(line.total_amount) }}</td> 
            </tr>

          <tr>
              <td colspan="2" rowspan="4" class="no-border">
                  </td>
              <td class="font-bold">Subtotal</td> 
              <td class="text-right">{{ formatCurrency(invoice.total_ht) }}</td> 
            </tr>
          <tr>
              <td>GST (5.00%)</td> 
              <td class="text-right">{{ formatCurrency(calculatedTPS) }}</td>
             </tr>
          <tr>
              <td>QST (9.975%)</td> 
              <td class="text-right">{{ formatCurrency(calculatedTVQ) }}</td> 
            </tr>
          <tr>
              <td class="font-bold">Total amount</td> 
              <td class="font-bold text-right">{{ formatCurrency(invoice.total_ttc) }}</td>
             </tr>
      </table>
  </div>
</template>

<script setup lang="ts">
import { defineProps, computed } from 'vue';
import { useAuthStore } from "../../stores/auth";

// Accepte la même structure de prop que votre composant initial
const props = defineProps<{
  invoice: {
    invoice_number?: string;
    client?: { name?: string; address?: string; email?: string; phone?: string; city?: string };
    issue_date?: string;
    lines?: { id?: number; description?: string; quantity?: number; unit_price?: number; total_amount?: number }[];
    total_ht?: number;
    total_ttc?: number;
  }
}>();

const authStore = useAuthStore();
const currentUser = computed(() => authStore.user);


const company = computed(() => ({
  userFullName: currentUser.value?.first_name + ' ' + currentUser.value?.last_name || 'N/A',
  name: currentUser.value?.company_detail?.company_name || 'Votre Entreprise',
  address: currentUser.value?.company_detail?.address || '',
  gst_number: currentUser.value?.company_detail?.gst_number,
}));

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const formatCurrency = (amount?: number | null) => {
  const num = Number(amount || 0);
    
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD", 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    currencyDisplay: "symbol",
  }).format(num);
};


const calculatedTPS = computed(() => {
  const subtotal = props.invoice.total_ht || 0;
  return subtotal * 0.05;   // 5%
});

const calculatedTVQ = computed(() => {
  const subtotal = props.invoice.total_ht || 0;
  return subtotal * 0.09975; // 9.975%
});
</script>

<style scoped>

.main-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #dee2e6;
}
.main-table th, .main-table td {
  padding: 8px;
  vertical-align: middle; 
  border: 1px solid #dee2e6;
}
.header-company {
  text-align: center;
  line-height: 1.4;
  padding-bottom: 15px;
  margin-bottom: 15px;
  border-bottom: 1px solid #dee2e6;
}
.header-company p { margin: 2px 0; }
.no-border { border: none !important; }
.text-right { text-align: right; }
.text-center { text-align: center; }
.font-bold { font-weight: bold; }
.sub-table { width: 100%; }
.sub-table td { border: none; padding: 2px 0; }
</style>
<!-- <template>
  <div class="max-w-5xl mx-auto bg-white p-4 sm:p-6" style="border: 1px solid #e5e7eb;">
      <div class="header-company">
          <p><strong>{{ company.name }}</strong></p>
          <p>{{ userFullName }}</p>
          <p>{{ company.address }}</p>
          <p v-if="company.qst_number">{{ company.qst_number }}</p>
          <p v-if="company.gst_number"> {{ company.gst_number }}</p>
      </div>

      <table class="main-table">
          <tr>
              <td colspan="3" style="width: 60%;">
                  <p><strong>INVOICE TO:</strong> {{ invoice.client?.name }}</p>
                  <p v-if="invoice.client?.address"><strong>Address:</strong> {{ invoice.client.address }}</p>
                  <p v-if="invoice.client?.phone"><strong>Phone:</strong> {{ invoice.client.phone }}</p>
              </td>
              <td colspan="2" class="text-right">
                  <p><strong>INVOICE#:</strong> {{ invoice.invoice_number }}</p>
                  <p><strong>Date:</strong> {{ formatDate(invoice.issue_date) }}</p>
                  <p v-if="invoice.client?.city"><strong>Province of work:</strong> {{ invoice.client.city }}</p>
              </td>
          </tr>

          <tr>
              <td colspan="5">
                  <table class="sub-table">
                      <tr>
                          <td style="width: 150px;"><strong>Attention:</strong></td>
                          <td>{{ invoice.attention || 'Accounts Payable' }}</td>
                      </tr>
                      <tr>
                          <td><strong>Service Rendered at:</strong></td>
                          <td>{{ formatDate(invoice.period_start) }} to {{ formatDate(invoice.period_end) }}</td>
                      </tr>
                      <tr>
                          <td><strong>Submit by e-mail to:</strong></td>
                          <td>{{ invoice.client?.email }}</td>
                      </tr>
                  </table>
              </td>
          </tr>

          <tr>
              <td colspan="5" style="padding-left: 8px;">
                  <strong>Periode:</strong>
                  <span style="margin-right: 25px;"><strong>From:</strong> {{ formatDate(invoice.period_start) }}</span>
                  <strong>To:</strong> {{ formatDate(invoice.period_end) }}
              </td>
          </tr>

          <tr class="font-bold text-center">
              <td>Date From</td>
              <td>Date To</td>
              <td>Hours/Days</td>
              <td>Rate</td>
              <td>Total</td>
          </tr>
          <tr v-if="!allWeeksInPeriod.length">
              <td colspan="5" class="text-center py-4">Aucune heure de travail pour cette période.</td>
          </tr>
          <tr v-for="(week, index) in allWeeksInPeriod" :key="index" class="text-center">
              <td>{{ formatDate(week.startDate) }}</td>
              <td>{{ formatDate(week.endDate) }}</td>
              <td>{{ week.totalHours.toFixed(2) }}</td>
              <td>{{ formatCurrency(week.rate) }}</td>
              <td class="text-right">{{ formatCurrency(week.totalAmount) }}</td>
          </tr>

          <tr>
              <td colspan="3" rowspan="5" class="no-border"></td>
              <td class="font-bold">Total Hours</td>
              <td class="font-bold text-center">{{ totalHours.toFixed(2) }}</td>
          </tr>
          <tr>
              <td class="font-bold">Subtotal</td>
              <td class="text-right">{{ formatCurrency(Number(invoice.total_ht)) }}</td>
          </tr>
          <template v-if="invoice.include_taxes">
              <tr>
                  <td>GST (5.00%)</td>
                  <td class="text-right">{{ formatCurrency(Number(invoice.total_ht) * 0.05) }}</td>
              </tr>
              <tr>
                  <td>QST (9.975%)</td>
                  <td class="text-right">{{ formatCurrency(Number(invoice.total_ht) * 0.09975) }}</td>
              </tr>
          </template>
          <tr>
              <td class="font-bold">Total amount</td>
              <td class="font-bold text-right">{{ formatCurrency(Number(invoice.total_ttc)) }}</td>
          </tr>
      </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { startOfWeek, endOfWeek, addWeeks, isBefore, format } from "date-fns";
import type { Invoice } from "../../stores/invoices";
import { useAuthStore } from "../../stores/auth";

const props = defineProps<{
invoice: Invoice;
}>();

const authStore = useAuthStore();
const currentUser = computed(() => authStore.user);

const userFullName = computed(() => {
const user = currentUser.value;
return `${user?.first_name || ""} ${user?.last_name || ""}`.trim() || "Utilisateur inconnu";
});

const company = computed(() => ({
  name: currentUser.value?.company_detail?.company_name || 'Votre Entreprise',
  address: currentUser.value?.company_detail?.address || '',
  qst_number: currentUser.value?.company_detail?.qst_number,
  gst_number: currentUser.value?.company_detail?.gst_number,
}));

/**
* Logique clé pour générer toutes les semaines de la période, y compris celles à 0h.
*/
const allWeeksInPeriod = computed(() => {
  if (!props.invoice.period_start || !props.invoice.period_end) return [];

  const periodStart = new Date(props.invoice.period_start as string);
  const periodEnd = new Date(props.invoice.period_end as string);
  const allWeeks = [];

  // **CORRECTION** : On utilise `flatMap` pour récupérer toutes les entrées de toutes les feuilles de temps
  const workedWeeks = (props.invoice.timesheets || [])
    .flatMap(ts => ts.entries || [])
    .reduce((acc, entry) => {
      const weekStart = startOfWeek(new Date(entry.date as string), { weekStartsOn: 0 }); // Sunday
      const weekKey = new Date(weekStart).toISOString().slice(0,10);

      if (!acc[weekKey]) {
        acc[weekKey] = { totalHours: 0, totalAmount: 0 };
      }
      acc[weekKey].totalHours += Number(entry.hours);
      acc[weekKey].totalAmount += Number(entry.total);
      return acc;
  }, {} as Record<string, { totalHours: number; totalAmount: number }>);

  let cursorDate = startOfWeek(periodStart, { weekStartsOn: 0 });

  while (isBefore(cursorDate, periodEnd)) {
      const weekStart = cursorDate;
      const weekEnd = endOfWeek(cursorDate, { weekStartsOn: 0 });
      const weekKey = format(weekStart, 'yyyy-MM-dd');

      const workData = workedWeeks[weekKey] || { totalHours: 0, totalAmount: 0 };
      
      const rate = workData.totalHours > 0 
        ? workData.totalAmount / workData.totalHours
        : Number(props.invoice.client?.hourly_rate) || 0;

      allWeeks.push({
          startDate: weekStart,
          endDate: weekEnd,
          totalHours: workData.totalHours,
          rate: rate,
          totalAmount: workData.totalAmount,
      });

      cursorDate = addWeeks(cursorDate, 1);
  }
  return allWeeks;
});

const totalHours = computed(() => {
return allWeeksInPeriod.value.reduce((sum, week) => sum + week.totalHours, 0);
});

// --- Fonctions d'aide ---
const formatDate = (dateInput?: string | Date) => {
  if (!dateInput) return "N/A";
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const formatCurrency = (amount?: number | string | null) => {
const num = Number(amount || 0);
return new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(num);
};
</script>

<style scoped>
/* Styles minimalistes pour imiter la mise en page du PDF */
.main-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #dee2e6;
}
.main-table th, .main-table td {
  padding: 8px;
  vertical-align: top;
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
</style> -->

<template>

    <div class="max-w-5xl mx-auto bg-white p-4 sm:p-6" style="border: 1px solid #e5e7eb;">

        <div class="header-company">

            <p><strong>{{ company.name }}</strong></p>

            <p>{{ userFullName }}</p>

            <p>{{ company.address }}</p>

            <p v-if="company.qst_number">{{ company.qst_number }}</p>

            <p v-if="company.gst_number"> {{ company.gst_number }}</p>

        </div>



        <table class="main-table">

            <tr>

                <td colspan="3" style="width: 60%;">

                    <p><strong>INVOICE TO:</strong> {{ invoice.client?.name }}</p>

                    <p v-if="invoice.client?.address"><strong>Address:</strong> {{ invoice.client.address }}</p>

                    <p v-if="invoice.client?.phone"><strong>Phone:</strong> {{ invoice.client.phone }}</p>

                </td>

                <td colspan="2" class="text-right">

                    <p><strong>INVOICE#:</strong> {{ invoice.invoice_number }}</p>

                    <p><strong>Date:</strong> {{ formatDate(invoice.issue_date) }}</p>

                    <p v-if="invoice.client?.city"><strong>Province of work:</strong> {{ invoice.client.city }}</p>

                </td>

            </tr>



            <tr>

                <td colspan="5">

                    <table class="sub-table">

                        <tr>

                            <td style="width: 150px;"><strong>Attention:</strong></td>

                            <td>{{ invoice.attention || 'Accounts Payable' }}</td>

                        </tr>

                        <tr>

                            <td><strong>Service Rendered at:</strong></td>

                            <td>{{ formatDate(invoice.period_start) }} to {{ formatDate(invoice.period_end) }}</td>

                        </tr>

                        <tr>

                            <td><strong>Submit by e-mail to:</strong></td>

                            <td>{{ invoice.client?.email }}</td>

                        </tr>

                    </table>

                </td>

            </tr>



            <tr>

                <td colspan="5" style="padding-left: 8px;">

                    <strong>Periode:</strong>

                    <span style="margin-right: 25px;"><strong>From:</strong> {{ formatDate(invoice.period_start)
                        }}</span>

                    <strong>To:</strong> {{ formatDate(invoice.period_end) }}

                </td>

            </tr>



            <tr class="font-bold text-center">

                <td>Date From</td>

                <td>Date To</td>

                <td>Hours/Days</td>

                <td>Rate</td>

                <td>Total</td>

            </tr>

            <tr v-if="!allWeeksInPeriod.length">

                <td colspan="5" class="text-center py-4">Aucune heure de travail pour cette période.</td>

            </tr>

            <tr v-for="(week, index) in allWeeksInPeriod" :key="index" class="text-center">

                <td>{{ formatDate(week.startDate) }}</td>

                <td>{{ formatDate(week.endDate) }}</td>

                <td>{{ week.totalHours.toFixed(2) }}</td>

                <td>{{ formatCurrency(week.rate) }}</td>

                <td class="text-right">{{ formatCurrency(week.totalAmount) }}</td>

            </tr>



            <tr>

                <td colspan="3" rowspan="5" class="no-border"></td>

                <td class="font-bold">Total Hours</td>

                <td class="font-bold text-center">{{ totalHours.toFixed(2) }}</td>

            </tr>

            <tr>

                <td class="font-bold">Subtotal</td>

                <td class="text-right">{{ formatCurrency(Number(invoice.total_ht)) }}</td>

            </tr>

            <template v-if="invoice.include_taxes">

                <tr>

                    <td>GST (5.00%)</td>

                    <td class="text-right">{{ formatCurrency(Number(invoice.total_ht) * 0.05) }}</td>

                </tr>

                <tr>

                    <td>QST (9.975%)</td>

                    <td class="text-right">{{ formatCurrency(Number(invoice.total_ht) * 0.09975) }}</td>

                </tr>

            </template>

            <tr>

                <td class="font-bold">Total amount</td>

                <td class="font-bold text-right">{{ formatCurrency(Number(invoice.total_ttc)) }}</td>

            </tr>

        </table>

    </div>

</template>



<script setup lang="ts">

import { computed } from "vue";

import { format, parseISO, startOfWeek, endOfWeek, addWeeks, isBefore } from "date-fns";

import { fr } from "date-fns/locale";

import type { Invoice } from "../../stores/invoices";

import { useAuthStore } from "../../stores/auth";



const props = defineProps<{

    invoice: Invoice;

}>();



const authStore = useAuthStore();

const currentUser = computed(() => authStore.user);



const userFullName = computed(() => {

    const user = currentUser.value;

    return `${user?.first_name || ""} ${user?.last_name || ""}`.trim() || "Utilisateur inconnu";

});



const company = computed(() => ({

    name: currentUser.value?.company_detail?.company_name || 'Votre Entreprise',

    address: currentUser.value?.company_detail?.address || '',

    qst_number: currentUser.value?.company_detail?.qst_number,

    gst_number: currentUser.value?.company_detail?.gst_number,

}));



/**
 
* Logique clé pour générer toutes les semaines de la période, y compris celles à 0h.
 
*/

const allWeeksInPeriod = computed(() => {

    if (!props.invoice.period_start || !props.invoice.period_end) return [];



    const periodStart = parseISO(props.invoice.period_start);

    const periodEnd = parseISO(props.invoice.period_end);

    const allWeeks = [];



    // **CORRECTION** : On utilise `flatMap` pour récupérer toutes les entrées de toutes les feuilles de temps

    const workedWeeks = (props.invoice.timesheets || [])

        .flatMap(ts => ts.entries || [])

        .reduce((acc, entry) => {

            const weekStart = startOfWeek(parseISO(entry.date), { weekStartsOn: 0 }); // Dimanche

            const weekKey = format(weekStart, 'yyyy-MM-dd');



            if (!acc[weekKey]) {

                acc[weekKey] = { totalHours: 0, totalAmount: 0 };

            }

            acc[weekKey].totalHours += Number(entry.hours);

            acc[weekKey].totalAmount += Number(entry.total);

            return acc;

        }, {} as Record<string, { totalHours: number; totalAmount: number }>);



    let cursorDate = startOfWeek(periodStart, { weekStartsOn: 0 });



    while (isBefore(cursorDate, periodEnd)) {

        const weekStart = cursorDate;

        const weekEnd = endOfWeek(cursorDate, { weekStartsOn: 0 });

        const weekKey = format(weekStart, 'yyyy-MM-dd');



        const workData = workedWeeks[weekKey] || { totalHours: 0, totalAmount: 0 };


        const rate = workData.totalHours > 0

            ? workData.totalAmount / workData.totalHours

            : Number(props.invoice.client?.hourly_rate) || 0;



        allWeeks.push({

            startDate: weekStart,

            endDate: weekEnd,

            totalHours: workData.totalHours,

            rate: rate,

            totalAmount: workData.totalAmount,

        });



        cursorDate = addWeeks(cursorDate, 1);

    }

    return allWeeks;

});



const totalHours = computed(() => {

    return allWeeksInPeriod.value.reduce((sum, week) => sum + week.totalHours, 0);

});



// --- Fonctions d'aide ---

const formatDate = (dateString?: string | Date) => {

    if (!dateString) return "N/A";

    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;

    return format(date, "d MMM yyyy", { locale: fr });

};



const formatCurrency = (amount?: number | string | null) => {

    const num = Number(amount || 0);

    return new Intl.NumberFormat("fr-CA", { style: "currency", currency: "CAD" }).format(num);

};

</script>



<style scoped>
/* Styles minimalistes pour imiter la mise en page du PDF */

.main-table {

    width: 100%;

    border-collapse: collapse;

    border: 1px solid #dee2e6;

}

.main-table th,
.main-table td {

    padding: 8px;

    vertical-align: top;

    border: 1px solid #dee2e6;

}

.header-company {

    text-align: center;

    line-height: 1.4;

    padding-bottom: 15px;

    margin-bottom: 15px;

    border-bottom: 1px solid #dee2e6;

}

.header-company p {
    margin: 2px 0;
}

.no-border {
    border: none !important;
}

.text-right {
    text-align: right;
}

.text-center {
    text-align: center;
}

.font-bold {
    font-weight: bold;
}

.sub-table {
    width: 100%;
}

.sub-table td {
    border: none;
    padding: 2px 0;
}
</style>
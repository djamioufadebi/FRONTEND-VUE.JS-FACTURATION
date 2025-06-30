<!-- <template>
    <div class="space-y-6">
      <TimesheetHeader @create-new-timesheet="createNewTimesheet" />
      <TimesheetStats
        :total-hours="timesheetStore.totalHoursThisWeek"
        :total-billable-hours="timesheetStore.totalBillableHoursThisWeek"
        :total-amount="timesheetStore.totalAmountThisWeek"
        :efficiency-rate="efficiencyRate"
        :format-currency="formatCurrency"
      />
      <TimesheetFilters />
      <TimesheetList
        :filtered-timesheets="timesheetStore.timesheets"
        :loading="timesheetStore.loading"
        :format-currency="formatCurrency"
        :format-week-range="timesheetStore.formatWeekRange"
        :get-status-class="getStatusClass"
        :get-status-label="getStatusLabel"
        @create-new-timesheet="createNewTimesheet"
        @generate-invoice="generateInvoice"
      />
      <QuickInvoiceModal
        :show="showQuickInvoiceModal"
        :loading="timesheetStore.loading"
        :clients="clientStore.clients"
        @close="showQuickInvoiceModal = false"
      />
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useTimesheetStore } from '../../stores/timesheets'
  import { useClientStore } from '../../stores/clients'
  import TimesheetHeader from '../../components/timesheets/TimesheetHeader.vue'
  import TimesheetStats from '../../components/timesheets/TimesheetStats.vue'
  import TimesheetFilters from '../../components/timesheets/TimesheetFilters.vue'
  import TimesheetList from '../../components/timesheets/TimesheetList.vue'
  import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue'

  const router = useRouter()
  const timesheetStore = useTimesheetStore()
  const clientStore = useClientStore()

  const showQuickInvoiceModal = ref(false)

  const efficiencyRate = computed(() => {
    const total = timesheetStore.totalHoursThisWeek
    const billable = timesheetStore.totalBillableHoursThisWeek
    return total > 0 ? Math.round((billable / total) * 100) : 0
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }

  const getStatusClass = (status: string) => {
    const classes = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      invoiced: 'bg-purple-100 text-purple-800'
    }
    return classes[status as keyof typeof classes] || classes.draft
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      draft: 'Brouillon',
      submitted: 'Soumise',
      approved: 'Approuvée',
      invoiced: 'Facturée'
    }
    return labels[status as keyof typeof labels] || status
  }

  const createNewTimesheet = async () => {
    const today = new Date()
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
    const weekStart = startOfWeek.toISOString().split('T')[0]
    const timesheetData = {
      client_id: clientStore.clients.length > 0 ? clientStore.clients[0].id : 0, // Valeur par défaut
      date: weekStart,
      hours: 0,
      description: 'Nouveau timesheet',
      status: 'draft' as const
    }
    const timesheet = await timesheetStore.createTimesheet(timesheetData)
    if (timesheet) {
      router.push(`/timesheets/${timesheet.id}`)
    }
  }

  const generateInvoice = async (timesheet: any) => {
    if (confirm('Générer une facture pour cette feuille de temps ?')) {
      const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.id)
      if (invoice) {
        router.push(`/invoices/${invoice.id}`)
      }
    }
  }

  onMounted(async () => {
    await Promise.all([
      timesheetStore.fetchTimesheets(),
      clientStore.fetchClients()
    ])
  })
  </script>
 -->
 <template>
    <div class="space-y-6">
      <TimesheetHeader @create-new-timesheet="createNewTimesheet" />
      <TimesheetStats
        :total-hours="timesheetStore.totalHoursThisWeek"
        :total-billable-hours="timesheetStore.totalBillableHoursThisWeek"
        :total-amount="timesheetStore.totalAmountThisWeek"
        :efficiency-rate="efficiencyRate"
        :format-currency="formatCurrency"
      />
      <TimesheetFilters />
      <TimesheetList
        :filtered-timesheets="timesheetStore.timesheets"
        :loading="timesheetStore.loading"
        :format-currency="formatCurrency"
        :format-week-range="timesheetStore.formatWeekRange"
        :get-status-class="getStatusClass"
        :get-status-label="getStatusLabel"
        @create-new-timesheet="createNewTimesheet"
        @generate-invoice="generateInvoice"
      />
      <QuickInvoiceModal
        :show="showQuickInvoiceModal"
        :loading="timesheetStore.loading"
        :clients="clientStore.clients"
        @close="showQuickInvoiceModal = false"
      />
    </div>
  </template>

  <script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useTimesheetStore } from '../../stores/timesheets'
  import { useClientStore } from '../../stores/clients'
  import TimesheetHeader from '../../components/timesheets/TimesheetHeader.vue'
  import TimesheetStats from '../../components/timesheets/TimesheetStats.vue'
  import TimesheetFilters from '../../components/timesheets/TimesheetFilters.vue'
  import TimesheetList from '../../components/timesheets/TimesheetList.vue'
  import QuickInvoiceModal from '../../components/timesheets/QuickInvoiceModal.vue'

  const router = useRouter()
  const timesheetStore = useTimesheetStore()
  const clientStore = useClientStore()

  const showQuickInvoiceModal = ref(false)

  const efficiencyRate = computed(() => {
    const total = timesheetStore.totalHoursThisWeek
    const billable = timesheetStore.totalBillableHoursThisWeek
    return total > 0 ? Math.round((billable / total) * 100) : 0
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD'
    }).format(amount)
  }

  const getStatusClass = (status: string) => {
    const classes = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      invoiced: 'bg-purple-100 text-purple-800'
    }
    return classes[status as keyof typeof classes] || classes.draft
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      draft: 'Brouillon',
      submitted: 'Soumise',
      approved: 'Approuvée',
      invoiced: 'Facturée'
    }
    return labels[status as keyof typeof labels] || status
  }

  const createNewTimesheet = async () => {
    const today = new Date()
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()))
    const weekStart = startOfWeek.toISOString().split('T')[0]
    const timesheetData = {
      client_id: clientStore.clients.length > 0 ? clientStore.clients[0].id : 0,
      date: weekStart,
      hours: 0,
      description: 'Nouveau timesheet',
      status: 'draft' as const,
      entries: [] // Ajout de la propriété entries avec un tableau vide
    }
    const timesheet = await timesheetStore.createTimesheet(timesheetData)
    if (timesheet) {
      router.push(`/timesheets/${timesheet.id}`)
    }
  }

  const generateInvoice = async (timesheet: any) => {
    if (confirm('Générer une facture pour cette feuille de temps ?')) {
      const invoice = await timesheetStore.generateInvoiceFromTimesheet(timesheet.id)
      if (invoice) {
        router.push(`/invoices/${invoice.id}`)
      }
    }
  }

  onMounted(async () => {
    await Promise.all([
      timesheetStore.fetchTimesheets(),
      clientStore.fetchClients()
    ])
  })
  </script>
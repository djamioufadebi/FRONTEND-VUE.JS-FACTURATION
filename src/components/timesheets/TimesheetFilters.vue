<!-- <template>
  <div class="card">
    <div class="card-body">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="form-label">Période</label>
          <select v-model="periodFilter" class="form-input" @change="applyFilters">
            <option value="current">Semaine actuelle</option>
            <option value="last">Semaine dernière</option>
            <option value="month">Ce mois</option>
            <option value="custom">Personnalisée</option>
          </select>
        </div>
        <div v-if="periodFilter === 'custom'">
          <label class="form-label">Date de début</label>
          <input v-model="customStartDate" type="date" class="form-input" @change="applyFilters" />
        </div>
        <div v-if="periodFilter === 'custom'">
          <label class="form-label">Date de fin</label>
          <input v-model="customEndDate" type="date" class="form-input" @change="applyFilters" />
        </div>
        <div>
          <label class="form-label">Statut</label>
          <select v-model="statusFilter" class="form-input" @change="applyFilters">
            <option value="">Tous</option>
            <option value="draft">Brouillon</option>
            <option value="submitted">Soumise</option>
            <option value="approved">Approuvée</option>
            <option value="invoiced">Facturée</option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useTimesheetStore } from '../../stores/timesheets'

const timesheetStore = useTimesheetStore()

const periodFilter = ref('current')
const statusFilter = ref('')
const customStartDate = ref('')
const customEndDate = ref('')

const applyFilters = () => {
  const filters = {}
  if (statusFilter.value) filters['status'] = statusFilter.value
  if (periodFilter.value === 'custom' && customStartDate.value && customEndDate.value) {
    filters['start_date'] = customStartDate.value
    filters['end_date'] = customEndDate.value
  } else {
    const now = new Date()
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0]
    const startOfLastWeek = new Date(new Date(startOfWeek).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
    switch (periodFilter.value) {
      case 'current':
        filters['start_date'] = startOfWeek
        filters['end_date'] = new Date(startOfWeek).toISOString().split('T')[0]
        break
      case 'last':
        filters['start_date'] = startOfLastWeek
        filters['end_date'] = new Date(startOfLastWeek).toISOString().split('T')[0]
        break
      case 'month':
        filters['start_date'] = startOfMonth
        filters['end_date'] = new Date(now).toISOString().split('T')[0]
        break
    }
  }
  timesheetStore.fetchTimesheets(filters)
}

watch([periodFilter, statusFilter, customStartDate, customEndDate], () => {
  applyFilters()
}, { debounce: 300 })
</script> -->
<template>
    <div class="card">
      <div class="card-body">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="form-label">Période</label>
            <select v-model="periodFilter" class="form-input" @change="applyFilters">
              <option value="current">Semaine actuelle</option>
              <option value="last">Semaine dernière</option>
              <option value="month">Ce mois</option>
              <option value="custom">Personnalisée</option>
            </select>
          </div>
          <div v-if="periodFilter === 'custom'">
            <label class="form-label">Date de début</label>
            <input v-model="customStartDate" type="date" class="form-input" @change="applyFilters" />
          </div>
          <div v-if="periodFilter === 'custom'">
            <label class="form-label">Date de fin</label>
            <input v-model="customEndDate" type="date" class="form-input" @change="applyFilters" />
          </div>
          <div>
            <label class="form-label">Statut</label>
            <select v-model="statusFilter" class="form-input" @change="applyFilters">
              <option value="">Tous</option>
              <option value="draft">Brouillon</option>
              <option value="submitted">Soumise</option>
              <option value="approved">Approuvée</option>
              <option value="invoiced">Facturée</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  </template>

  <script setup lang="ts">
  import { ref, watch } from 'vue';
  import { debounce } from 'lodash';
  import { useTimesheetStore } from '../../stores/timesheets';

  const timesheetStore = useTimesheetStore();

  const periodFilter = ref('current');
  const statusFilter = ref('');
  const customStartDate = ref('');
  const customEndDate = ref('');

  const applyFilters = () => {
    const filters: Record<string, string> = {};
    if (statusFilter.value) filters['status'] = statusFilter.value;
    if (periodFilter.value === 'custom' && customStartDate.value && customEndDate.value) {
      filters['start_date'] = customStartDate.value;
      filters['end_date'] = customEndDate.value;
    } else {
      const now = new Date();
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
      const startOfLastWeek = new Date(new Date(startOfWeek).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      switch (periodFilter.value) {
        case 'current':
          filters['start_date'] = startOfWeek;
          filters['end_date'] = new Date(startOfWeek).toISOString().split('T')[0];
          break;
        case 'last':
          filters['start_date'] = startOfLastWeek;
          filters['end_date'] = new Date(startOfLastWeek).toISOString().split('T')[0];
          break;
        case 'month':
          filters['start_date'] = startOfMonth;
          filters['end_date'] = new Date(now).toISOString().split('T')[0];
          break;
      }
    }
    timesheetStore.fetchTimesheets(filters);
  };

  // Utilisation de debounce avec lodash
  watch([periodFilter, statusFilter, customStartDate, customEndDate], debounce(() => {
    applyFilters();
  }, 300));
  </script>
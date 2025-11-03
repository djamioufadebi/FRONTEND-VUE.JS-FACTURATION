<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200">
    <!-- Top bar -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4">
      <div class="flex items-center gap-2">
        <label class="text-sm text-slate-600"> 
          <span class="sr-only sm:not-sr-only sm:mr-2">Entries per page</span>
        </label>
        <select
          class="px-2 py-1.5 border border-slate-300 rounded-lg text-sm"
          :value="innerPerPage"
          @change="onPerPageChange(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="opt in perPageOptions" :key="opt" :value="opt">{{ opt }}</option>
        </select>
      </div>

      <div class="flex items-center gap-2">
        <label class="text-sm text-slate-600">Search:</label>
        <input
          v-model="innerSearch"
          type="text"
          class="px-3 py-1.5 border border-slate-300 rounded-lg text-sm w-56"
          placeholder="Rechercher..."
        />
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50">
          <tr>
            <th
              v-for="col in normCols"
              :key="col.key"
              scope="col"
              :class="thCls(col)"
            >
              <div class="flex items-center gap-1 select-none">
                <slot :name="`header-${col.key}`">
                  <span>{{ col.label }}</span>
                </slot>

                <button
                  v-if="col.sortable"
                  type="button"
                  class="text-slate-400 hover:text-slate-600"
                  @click="toggleSort(col.key)"
                >
                  <!-- indicators -->
                  <svg v-if="sortBy !== col.key" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                       fill="currentColor" class="h-4 w-4 opacity-60">
                    <path d="M10 4l3 4H7l3-4zm0 12l-3-4h6l-3 4z"/>
                  </svg>
                  <svg v-else-if="sortDir==='asc'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                       fill="currentColor" class="h-4 w-4">
                    <path d="M10 4l3 4H7l3-4z"/>
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                       fill="currentColor" class="h-4 w-4">
                    <path d="M10 16l-3-4h6l-3 4z"/>
                  </svg>
                </button>
              </div>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-200">
          <!-- Loading -->
          <tr v-if="loading">
            <td :colspan="normCols.length" class="py-6">
              <div class="flex items-center justify-center gap-2 text-sm text-slate-600">
                <span class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></span>
                {{ busyText }}
              </div>
            </td>
          </tr>

          <!-- Error -->
          <tr v-else-if="error">
            <td :colspan="normCols.length" class="py-6">
              <div class="text-center text-sm text-red-600">{{ error }}</div>
            </td>
          </tr>

          <!-- Empty -->
          <tr v-else-if="displayItems.length === 0">
            <td :colspan="normCols.length" class="py-6">
              <div class="text-center text-sm text-slate-500">{{ emptyText }}</div>
            </td>
          </tr>

          <!-- Rows -->
          <tr v-else v-for="(item, idx) in displayItems" :key="rowKeyVal(item, idx)"
              class="hover:bg-slate-50 transition-colors">
            <td v-for="col in normCols" :key="col.key" :class="tdCls(col)" @click="emitRow(item, idx)">
              <slot :name="`cell-${col.key}`" :item="item" :index="idx" :value="item[col.key]">
                <span class="text-[12px] text-slate-800" :class="{'block truncate': col.truncate}">
                  {{ item[col.key] }}
                </span>
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Footer -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4">
      <div class="text-sm text-slate-600">
        {{ showingText }}
      </div>

      <nav class="flex items-center gap-1">
        <button
          class="px-2 py-1 border rounded-lg text-sm disabled:opacity-40"
          :disabled="innerPage===1"
          @click="goToPage(1)"
        >«</button>
        <button
          class="px-2 py-1 border rounded-lg text-sm disabled:opacity-40"
          :disabled="innerPage===1"
          @click="goToPage(innerPage-1)"
        >‹</button>

        <button
          v-for="p in pagesWindow"
          :key="p.key"
          class="px-3 py-1.5 border rounded-lg text-sm"
          :class="p.num===innerPage ? 'bg-primary-600 text-white border-primary-600' : 'bg-white'"
          :disabled="p.ellipsis"
          @click="!p.ellipsis && goToPage(p.num!)"
        >
          {{ p.label }}
        </button>

        <button
          class="px-2 py-1 border rounded-lg text-sm disabled:opacity-40"
          :disabled="innerPage===lastPage"
          @click="goToPage(innerPage+1)"
        >›</button>
        <button
          class="px-2 py-1 border rounded-lg text-sm disabled:opacity-40"
          :disabled="innerPage===lastPage"
          @click="goToPage(lastPage)"
        >»</button>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, toRefs } from 'vue';

type Align = 'left' | 'center' | 'right';
type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface DataTableColumn {
  key: string;
  label?: string;
  align?: Align;
  class?: string;
  thClass?: string;
  truncate?: boolean;
  hiddenBelow?: Breakpoint;
  sortable?: boolean;
}

const props = defineProps<{
  items: any[];
  columns: DataTableColumn[];
  loading?: boolean;
  error?: string | null;

  /* UX text */
  busyText?: string;
  emptyText?: string;

  /* identity */
  rowKey?: string | ((row: any, index: number) => string | number);

  /* Search & pagination (can be server-driven) */
  serverSide?: boolean;      // false => client-side search/sort/paginate
  total?: number;            // required if serverSide
  page?: number;             // v-model:page
  perPage?: number;          // v-model:perPage
  search?: string;           // v-model:search
  perPageOptions?: number[]; // [10,25,50,100]
  sortBy?: string;           // controlled sort
  sortDir?: 'asc' | 'desc';  // controlled dir
}>();

const emit = defineEmits<{
  (e: 'row-click', payload: { item: any; index: number }): void;
  (e: 'update:page', value: number): void;
  (e: 'update:perPage', value: number): void;
  (e: 'update:search', value: string): void;
  (e: 'sort', payload: { sortBy: string; sortDir: 'asc' | 'desc' }): void;
}>();

/* Defaults */
const perPageOptions = computed(() => props.perPageOptions ?? [10, 25, 50, 100]);
const busyText = computed(() => props.busyText ?? 'Chargement...');
const emptyText = computed(() => props.emptyText ?? 'Aucun élément trouvé');

const { items } = toRefs(props);

/* Internal state (mirrors v-models) */
const innerPage   = ref(props.page ?? 1);
const innerPerPage = ref(props.perPage ?? perPageOptions.value[0]);
const innerSearch = ref(props.search ?? '');
const sortBy = ref(props.sortBy ?? '');
const sortDir = ref<'asc'|'desc'>(props.sortDir ?? 'asc');

watch(() => props.page,     v => v && (innerPage.value = v));
watch(() => props.perPage,  v => v && (innerPerPage.value = v));
watch(() => props.search,   v => v !== undefined && (innerSearch.value = v));
watch(() => props.sortBy,   v => v !== undefined && (sortBy.value = v ?? ''));
watch(() => props.sortDir,  v => v && (sortDir.value = v));

/* Columns normalized */
const normCols = computed<DataTableColumn[]>(() =>
  (props.columns || []).map(c => ({
    label: c.label ?? c.key,
    align: c.align ?? 'left',
    truncate: c.truncate ?? false,
    sortable: c.sortable ?? false,
    ...c
  }))
);

/* Client-side pipeline: filter -> sort -> paginate */
const filtered = computed(() => {
  if (props.serverSide) return items.value;
  const q = innerSearch.value.trim().toLowerCase();
  if (!q) return items.value;

  return items.value.filter(row => {
    // stringify shallow values
    return Object.values(row ?? {})
      .some(v => String(v ?? '').toLowerCase().includes(q));
  });
});

const sorted = computed(() => {
  if (props.serverSide || !sortBy.value) return filtered.value;
  const key = sortBy.value;
  const dir = sortDir.value === 'asc' ? 1 : -1;
  return [...filtered.value].sort((a,b) => {
    const va = a?.[key]; const vb = b?.[key];
    if (va == null && vb == null) return 0;
    if (va == null) return -1 * dir;
    if (vb == null) return  1 * dir;
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
    const sa = String(va).toLowerCase(); const sb = String(vb).toLowerCase();
    return sa < sb ? -1*dir : sa > sb ? 1*dir : 0;
  });
});

const totalCount = computed(() => props.serverSide ? (props.total ?? 0) : sorted.value.length);

const lastPage = computed(() =>
  Math.max(1, Math.ceil(totalCount.value / innerPerPage.value))
);

const paginated = computed(() => {
  if (props.serverSide) return items.value;
  const start = (innerPage.value - 1) * innerPerPage.value;
  return sorted.value.slice(start, start + innerPerPage.value);
});

const displayItems = computed(() => paginated.value);

/* Footer helpers */
const startIdx = computed(() => totalCount.value === 0 ? 0 : (innerPage.value - 1) * innerPerPage.value + 1);
const endIdx   = computed(() =>
  Math.min(innerPage.value * innerPerPage.value, totalCount.value)
);
const showingText = computed(() =>
  `Showing ${startIdx.value} to ${endIdx.value} of ${totalCount.value} entries`
);

/* Pagination window (1 … 5 pages visible with ellipsis) */
const pagesWindow = computed(() => {
  const res: { key: string; label: string | number; num?: number; ellipsis?: boolean }[] = [];
  const max = lastPage.value;
  if (max <= 7) {
    for (let i=1;i<=max;i++) res.push({ key:`p-${i}`, label:i, num:i });
    return res;
  }
  const cur = innerPage.value;
  const add = (n:number) => res.push({ key:`p-${n}`, label:n, num:n });
  res.push({ key:'p-1', label:1, num:1 });
  if (cur > 4) res.push({ key:'ell-1', label:'…', ellipsis:true });
  const start = Math.max(2, cur-1);
  const end   = Math.min(max-1, cur+1);
  for (let i=start;i<=end;i++) add(i);
  if (cur < max-3) res.push({ key:'ell-2', label:'…', ellipsis:true });
  res.push({ key:`p-${max}`, label:max, num:max });
  return res;
});

/* Events & actions */
function emitRow(item:any, index:number) {
  emit('row-click', { item, index });
}
function toggleSort(key:string) {
  if (sortBy.value !== key) { sortBy.value = key; sortDir.value = 'asc'; }
  else { sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'; }
  emit('sort', { sortBy: sortBy.value, sortDir: sortDir.value });
  if (!props.serverSide) return;
  // côté serveur, on laisse le parent refetch
}
function goToPage(n:number) {
  const clamped = Math.max(1, Math.min(lastPage.value, n));
  innerPage.value = clamped;
  emit('update:page', clamped);
}
function onPerPageChange(val:string) {
  const n = parseInt(val, 10) || perPageOptions.value[0];
  innerPerPage.value = n;
  emit('update:perPage', n);
  if (!props.serverSide) {
    innerPage.value = 1;
  }
}

/* Classes */
function thCls(col:DataTableColumn) {
  return [
    'px-3 py-3 text-left text-[12px] font-semibold text-slate-700 uppercase tracking-wide',
    visCls(col),
    col.thClass
  ];
}
function tdCls(col:DataTableColumn) {
  const base = ['px-3 py-2 whitespace-nowrap text-[13px] text-slate-800', col.class];
  switch (col.align) {
    case 'right': base.push('text-right'); break;
    case 'center': base.push('text-center'); break;
    default: base.push('text-left'); break;
  }
  base.push(visCls(col));
  return base;
}
function visCls(col:DataTableColumn) {
  if (!col.hiddenBelow) return '';
  return `hidden ${col.hiddenBelow}:table-cell`;
}
function rowKeyVal(row:any, idx:number) {
  if (!props.rowKey) return idx;
  if (typeof props.rowKey === 'function') return props.rowKey(row, idx);
  return row[props.rowKey] ?? idx;
}
</script>

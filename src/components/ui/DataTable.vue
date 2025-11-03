<template>
  <div class="card">
    <!-- Barre d'état (loading/erreur) -->
    <div v-if="loading" class="card-body flex items-center justify-center py-2">
      <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
      <span class="ml-1 text-[10px] text-gray-600">{{ busyText }}</span>
    </div>

    <div v-else-if="error" class="card-body">
      <slot name="error">
        <div class="text-center text-red-600 text-sm">{{ error }}</div>
      </slot>
    </div>

    <!-- EMPTY -->
    <div v-else-if="!items || items.length === 0" class="card-body">
      <slot name="empty">
        <div class="text-center py-3">
          <p class="text-[12px] text-gray-900">{{ emptyText }}</p>
          <p class="text-[10px] text-gray-500">Aucun élément</p>
        </div>
      </slot>
    </div>

    <!-- TABLE -->
    <div v-else class="card-body">
      <div class="overflow-x-auto rounded-lg border border-gray-100">
        <table class="min-w-full divide-y divide-gray-100 bg-white dark:bg-gray-500">
          <thead v-if="showHeader" class="bg-gray-50">
            <tr>
              <th v-for="col in normalizedColumns"
                  :key="col.key"
                  :class="thClasses(col)"
                  scope="col">
                <div class="flex items-center gap-1">
                  <slot :name="`header-${col.key}`">
                    <span>{{ col.label }}</span>
                  </slot>

                  <button
                    v-if="col.sortable"
                    type="button"
                    class="ml-1 text-gray-400 hover:text-gray-600"
                    @click="toggleSort(col.key)"
                    aria-label="Trier">
                    <svg v-if="sortBy !== col.key" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                         fill="currentColor" class="h-4 w-4 opacity-60">
                      <path d="M10.75 3.5a.75.75 0 10-1.5 0v10.19L6.53 11.0a.75.75 0 10-1.06 1.06l4 4 .02.02a.75.75 0 001.05-.02l4-4a.75.75 0 00-1.06-1.06l-2.72 2.69V3.5z" />
                    </svg>
                    <svg v-else-if="sortDir === 'asc'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                         fill="currentColor" class="h-4 w-4">
                      <path d="M10 3a.75.75 0 01.53.22l4 4a.75.75 0 11-1.06 1.06L10.75 5.56V16.5a.75.75 0 01-1.5 0V5.56L6.53 8.28A.75.75 0 115.47 7.22l4-4A.75.75 0 0110 3z" />
                    </svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                         fill="currentColor" class="h-4 w-4">
                      <path d="M10 17a.75.75 0 01-.53-.22l-4-4a.75.75 0 111.06-1.06l2.72 2.72V3.5a.75.75 0 011.5 0v10.94l2.72-2.72a.75.75 0 111.06 1.06l-4 4A.75.75 0 0110 17z" />
                    </svg>
                  </button>
                </div>
              </th>
            </tr>
          </thead>

          <tbody class="divide-y divide-gray-100">
            <tr v-for="(item, idx) in items" :key="rowKeyValue(item, idx)"
                class="hover:bg-gray-50 transition-colors duration-200 group"
                @click="emitRowClick(item, idx)">
              <td v-for="col in normalizedColumns"
                  :key="col.key"
                  :class="tdClasses(col)">
                <slot :name="`cell-${col.key}`" :item="item" :index="idx" :value="item[col.key]">
                  <span class="text-[12px] text-gray-700" :class="{'block truncate': col.truncate}">
                    {{ item[col.key] }}
                  </span>
                </slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- FOOTER SLOT (pagination, actions globales, etc.) -->
      <div v-if="$slots.footer" class="mt-3">
        <slot name="footer" :sort-by="sortBy" :sort-dir="sortDir"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

type Align = 'left' | 'center' | 'right';
type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface DataTableColumn {
  key: string;                    // clé de la propriété
  label?: string;                 // libellé d'entête
  align?: Align;                  // alignement du contenu
  class?: string;                 // classes TD additionnelles
  thClass?: string;               // classes TH additionnelles
  truncate?: boolean;             // tronquer le contenu
  hiddenBelow?: Breakpoint;       // cacher < breakpoint (ajoute "hidden sm:table-cell"...)
  sortable?: boolean;             // colonne triable (émissif)
}

const props = defineProps<{
  items: any[];
  columns: DataTableColumn[];
  loading?: boolean;
  error?: string | null;
  rowKey?: string | ((row: any, index: number) => string | number);
  showHeader?: boolean;
  busyText?: string;
  emptyText?: string;
}>();

const emit = defineEmits<{
  (e: 'row-click', payload: { item: any; index: number }): void;
  (e: 'sort', payload: { sortBy: string; sortDir: 'asc' | 'desc' }): void;
}>();

const loading = computed(() => props.loading ?? false);
const error   = computed(() => props.error ?? null);
const showHeader = computed(() => props.showHeader ?? true);
const busyText = computed(() => props.busyText ?? 'Chargement...');
const emptyText = computed(() => props.emptyText ?? 'Aucun élément trouvé');

const sortBy = ref<string>('');
const sortDir = ref<'asc' | 'desc'>('asc');

const normalizedColumns = computed<DataTableColumn[]>(() => {
  return (props.columns || []).map(c => ({
    label: c.label ?? c.key,
    align: c.align ?? 'left',
    truncate: c.truncate ?? false,
    sortable: c.sortable ?? false,
    ...c,
  }));
});

function rowKeyValue(row: any, index: number) {
  if (!props.rowKey) return index;
  if (typeof props.rowKey === 'function') return props.rowKey(row, index);
  return row[props.rowKey] ?? index;
}

function thClasses(col: DataTableColumn) {
  return [
    'px-2 py-2 text-left text-[12px] font-semibold text-blue-500 uppercase tracking-wide',
    visibilityClass(col),
    col.thClass,
  ];
}

function tdClasses(col: DataTableColumn) {
  const base = [
    'px-2 py-2 whitespace-nowrap text-[12px] text-gray-900 align-middle',
    col.class,
  ];
  switch (col.align) {
    case 'right': base.push('text-right'); break;
    case 'center': base.push('text-center'); break;
    default: base.push('text-left'); break;
  }
  base.push(visibilityClass(col));
  return base;
}

function visibilityClass(col: DataTableColumn) {
  // Ajoute "hidden sm:table-cell" etc. si demandé
  if (!col.hiddenBelow) return '';
  const bp = col.hiddenBelow;
  return `hidden ${bp}:table-cell`;
}

function emitRowClick(item: any, index: number) {
  emit('row-click', { item, index });
}

function toggleSort(key: string) {
  if (sortBy.value !== key) {
    sortBy.value = key;
    sortDir.value = 'asc';
  } else {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
  }
  emit('sort', { sortBy: sortBy.value, sortDir: sortDir.value });
}
</script>

<style scoped>
.card { @apply bg-white shadow-md rounded-lg overflow-hidden; }
.card-body { @apply p-2; }
</style>

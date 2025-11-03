<template>
  <Menu as="div" class="relative inline-block text-left" v-slot="{ open }">
    <div>
      <MenuButton
        class="inline-flex w-full justify-center items-center gap-x-1 rounded-md bg-blue-200 px-2 py-1 text-xs sm:text-sm font-medium text-gray-900 shadow-sm ring-1 ring-inset ring-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        :class="buttonClass"
      >
        {{ buttonText }}
        <svg
          :class="['-mr-0.5 h-3.5 w-3.5 text-gray-400', open ? 'rotate-180' : '']"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clip-rule="evenodd"
          />
        </svg>
      </MenuButton>
    </div>
    <transition
      enter-active-class="transition ease-out duration-150"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-100"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <MenuItems
        class="absolute right-0 z-10 mt-1 w-48 origin-top-right rounded-md bg-white shadow-md ring-1 ring-black ring-opacity-5 focus:outline-none"
        :class="menuClass"
      >
        <div class="py-0.5">
          <MenuItem v-for="(item, index) in items" :key="index" v-slot="{ active }">
            <component
              :is="item.type"
              v-if="item.type === 'router-link' && !item.disabled"
              :to="item.to"
              :class="[
                active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'block px-2 py-1 text-xs sm:text-sm',
                item.colorClass || ''
              ]"
            >
              {{ item.label }}
            </component>
            <div
              v-else-if="item.type === 'router-link' && item.disabled"
              :aria-disabled="true"
              :class="[
                'block px-2 py-1 text-xs sm:text-sm text-gray-400 opacity-50 cursor-not-allowed',
                item.colorClass || ''
              ]"
            >
              {{ item.label }}
            </div>
            <button
              v-else
              :disabled="item.disabled"
              @click="() => { if (!item.disabled && item.action) item.action() }"
              :class="[
                active && !item.disabled ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                'block w-full text-left px-2 py-1 text-xs sm:text-sm',
                item.disabled ? 'opacity-50 cursor-not-allowed' : '',
                item.colorClass || ''
              ]"
            >
              {{ item.label }}
            </button>
          </MenuItem>
        </div>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'

defineProps<{
  buttonText: string
  items: { label: string; type?: string; to?: string; action?: () => void; colorClass?: string; disabled?: boolean }[]
  buttonClass?: string
  menuClass?: string
}>()
</script>
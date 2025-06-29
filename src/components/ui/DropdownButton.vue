<template>
  <Menu as="div" class="relative inline-block text-left" v-slot="{ open }">
    <div>
      <MenuButton class="inline-flex w-full justify-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50" :class="buttonClass">
        {{ buttonText }}
        <svg :class="['-mr-1 h-5 w-5 text-gray-400', open ? 'rotate-180' : '']" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
        </svg>
      </MenuButton>
    </div>
    <transition enter-active-class="transition ease-out duration-100" enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100" leave-active-class="transition ease-in duration-75" leave-from-class="transform opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
      <MenuItems class="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none" :class="menuClass">
        <div class="py-1">
          <MenuItem v-for="(item, index) in items" :key="index" v-slot="{ active }">
            <component :is="item.type" v-if="item.type === 'router-link'" :to="item.to" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block px-4 py-2 text-sm']">
              {{ item.label }}
            </component>
            <button v-else @click="item.action" :class="[active ? 'bg-gray-100 text-gray-900' : 'text-gray-700', 'block w-full text-left px-4 py-2 text-sm', item.colorClass || '']">
              {{ item.label }}
            </button>
          </MenuItem>
        </div>
      </MenuItems>
    </transition>
  </Menu>
</template>

<script setup lang="ts">
import { Menu } from '@headlessui/vue'
import {  MenuButton } from '@headlessui/vue'
import { MenuItem } from '@headlessui/vue'
import { MenuItems } from '@headlessui/vue'

defineProps<{
  buttonText: string
  items: { label: string; type?: string; to?: string; action?: () => void; colorClass?: string }[]
  buttonClass?: string
  menuClass?: string
}>()
</script>
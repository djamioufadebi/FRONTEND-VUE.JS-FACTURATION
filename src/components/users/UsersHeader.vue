<template>
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <div>
            <h1 class="text-3xl font-extrabold text-gray-900 mb-1 tracking-tight">Gestion des utilisateurs</h1>
            <p class="text-gray-500 text-base">Gérez les utilisateurs, rôles et permissions</p>
        </div>
        <router-link
            to="/users/create"
            class="inline-flex items-center px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold rounded-lg shadow hover:from-blue-700 hover:to-blue-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
            <PlusIcon class="h-5 w-5 mr-2" />
            Nouveau
        </router-link>
    </div>
</template>

<script setup lang="ts">
import { PlusIcon } from '@heroicons/vue/24/outline'
</script>
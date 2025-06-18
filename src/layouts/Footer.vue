<template>
  <footer class="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-6">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div class="flex flex-col items-center sm:items-start">
          <!-- <img src="@/assets/logo.png" alt="Logo" class="h-12 mb-2" /> -->
          <p class="text-sm opacity-80">© 2025 Accelerate. Tous droits réservés.</p>
        </div>
        <!-- <div class="flex flex-col items-center sm:items-start">
          <a v-for="link in footerLinks" :key="link" href="#" class="text-sm hover:text-yellow-300 transition-colors py-1">
            {{ link }}
          </a>
        </div> -->
        <!-- <div class="flex flex-row items-center justify-center sm:justify-end gap-4">
          <a href="#" class="text-2xl hover:text-yellow-300 transition-colors" aria-label="Twitter">
            <i class="fab fa-twitter"></i>
          </a>
          <a href="#" class="text-2xl hover:text-yellow-300 transition-colors" aria-label="Facebook">
            <i class="fab fa-facebook-f"></i>
          </a>
          <a href="#" class="text-2xl hover:text-yellow-300 transition-colors" aria-label="LinkedIn">
            <i class="fab fa-linkedin-in"></i>
          </a>
        </div> -->
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue'

const footerLinks = ref(['Accueil', 'À propos', 'Services', 'Contact'])
</script>

<style scoped>
/* Styles existants conservés, ajustés par Tailwind */
</style>
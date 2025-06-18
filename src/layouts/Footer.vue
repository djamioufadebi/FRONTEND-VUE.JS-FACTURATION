<template>
  <footer
    class="bg-gradient-to-r from-primary-700 to-primary-800 text-white fixed bottom-0 left-0 w-full z-40 transition-all duration-300"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center h-12">
      <p class="text-xs opacity-80 text-center">© 2025 Accelerate. Tous droits réservés.</p>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue'

const footerLinks = ref(['Accueil', 'À propos', 'Services', 'Contact'])
</script>

<style scoped>
/* Ajustements supplémentaires si nécessaire */
</style>
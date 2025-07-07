
<template>
  <div class="custom-toast">
    <span>{{ message }}</span>
    <button @click="$emit('close-toast')">Fermer</button>
  </div>
</template>

  <script>
  export default {
    props: {
      message: String,
      toastId: String, // Fourni automatiquement par vue-toastification
    },
  };
  </script>

  <style>
  .custom-toast {
    background-color: #1a202c;
    color: white;
    padding: 1rem;
    border-radius: 0.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  </style>
<template>
    <div class="not-found">
        <h1>404 - Page Not Found</h1>
        <p>The page you are looking for does not exist.</p>
        <router-link to="/">Go back to Home</router-link>
    </div>
</template>

<script setup lang="ts">
// No script logic needed for this simple page
</script>

<style scoped>
.not-found {
    text-align: center;
    margin-top: 100px;
}
.not-found h1 {
    font-size: 3rem;
    color: #e74c3c;
}
.not-found p {
    font-size: 1.2rem;
    margin-bottom: 20px;
}
</style>

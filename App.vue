<script setup>
import Checkout from "./components/Checkout.vue";
</script>

<template>
  <div id="body-app"
       class="antialiased text-slate-500 dark:text-slate-400 bg-gray-900 min-h-screen flex items-center">
    <Checkout/>
  </div>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}

.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}

.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { auth,clearAuth } from './utils/auth'
const router = useRouter()
const route = useRoute()
</script>

<template>
  <header>
    <RouterLink to="/">Map</RouterLink>
    <RouterLink v-if="auth.role === 'operator' || auth.role === 'admin'" to="/alerts">
      Alerts
    </RouterLink>
  </header>

  <main>
    <RouterView />
  </main>
</template>

<style scoped>

</style>

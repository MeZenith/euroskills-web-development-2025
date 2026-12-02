<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const turbineId = route.params.id

router.push(route.query.redirect || '/')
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

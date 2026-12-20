<template>
  <NuxtLayout name="default">
    <div class="page-container">
      <div class="not-found">
        <h1>{{ missing ? 'Page not found' : 'Something broke' }}</h1>
        <p v-if="missing">There's nothing at this address. It may have moved, or the link may have a typo.</p>
        <p v-else>This page failed to load. Reloading usually fixes it.</p>
        <div class="home-actions">
          <button type="button" class="btn btn-primary" @click="clearError({ redirect: '/' })">Go home</button>
          <button v-if="missing" type="button" class="btn btn-secondary" @click="clearError({ redirect: '/blog' })">Read my writing</button>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
const props = defineProps({ error: { type: Object, default: null } })
const missing = computed(() => (props.error?.status ?? props.error?.statusCode) === 404)

useSeoMeta({
  title: () => `${missing.value ? 'Page not found' : 'Error'} — Anurag Kanade`,
  robots: 'noindex',
})
</script>

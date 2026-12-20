<script setup>
// Any unmatched route: hand over to app/error.vue, which renders the 404.
throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
</script>

<template>
  <div />
</template>

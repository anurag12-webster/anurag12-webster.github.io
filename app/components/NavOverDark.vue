<template>
  <!-- The bar turns dark exactly where a dark section passes under it: a dark copy sits in the same spot, cut to the section's edges -->
  <div v-if="ready && !nav.searching.value" class="nav-over-dark" aria-hidden="true">
    <NavBar copy />
  </div>
</template>

<script setup>
const nav = inject('nav', null)
const ready = ref(false)
onMounted(() => { ready.value = Boolean(nav) })
</script>

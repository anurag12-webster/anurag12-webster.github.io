<template>
  <!-- On scroll the other letters fade and the name closes up to its A -->
  <NuxtLink :to="to" class="wordmark" :class="{ folded }" aria-label="Anurag, home">
    <span aria-hidden="true">A</span><span class="fold" aria-hidden="true"><span>NURAG</span></span>
  </NuxtLink>
</template>

<script setup>
defineProps({
  to: { type: String, default: '/' },
  folded: { type: Boolean, default: false },
})
</script>

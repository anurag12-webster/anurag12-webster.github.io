<template>
  <label class="list-search">
    <input v-model="query" type="text" placeholder="Enter search…" :aria-label="label" autocomplete="off" spellcheck="false">
    <SiteIcon name="search" />
  </label>
</template>

<script setup>
const query = defineModel({ type: String, default: '' })
defineProps({ label: { type: String, required: true } })
</script>

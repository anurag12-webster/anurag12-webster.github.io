<template>
  <button
    class="icon-btn theme-toggle"
    type="button"
    aria-label="Switch between light and dark mode"
    @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'"
  >
    <SiteIcon name="sun" class="icon-sun" />
    <SiteIcon name="moon" class="icon-moon" />
  </button>
</template>

<script setup>
const colorMode = useColorMode()
</script>

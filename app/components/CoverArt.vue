<template>
  <svg class="cover" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <filter :id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" />
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.1 -0.42" />
    </filter>
    <!-- Markup comes from our own generator (utils/cover.js), never from post content -->
    <g v-html="art" />
    <rect width="1600" height="900" :filter="`url(#${grain})`" opacity="0.5" />
  </svg>
</template>

<script setup>
const props = defineProps({ path: { type: String, required: true } })
const grain = useId()
const art = computed(() => coverArt(props.path))
</script>

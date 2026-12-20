<template>
  <!-- Share card: the page's title on the left, its cover art on the right.
       Finished images are cached by this file's name and the title: rename the file after a redesign, or old pictures come back. -->
  <div style="width: 1200px; height: 600px; display: flex; background: #141413; font-family: 'Schibsted Card';">
    <div style="width: 660px; height: 600px; display: flex; flex-direction: column; justify-content: space-between; padding: 64px 56px;">
      <div style="display: flex; font-size: 26px; font-weight: 700; color: #faf9f5;">ANURAG</div>
      <!-- The weight must be written out here: only fonts found in static styles get loaded -->
      <div style="display: flex; font-weight: 700; line-height: 1.14; color: #faf9f5;" :style="{ fontSize: `${size}px` }">{{ title }}</div>
      <div style="display: flex; font-size: 24px; font-weight: 500; color: #b0aea5;">{{ category || 'anuragkanade.com' }}</div>
    </div>
    <img :src="art" width="540" height="600" style="width: 540px; height: 600px;" />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string
  category?: string
  cover?: string
}>()

const size = props.title.length > 75 ? 42 : props.title.length > 45 ? 48 : props.title.length > 14 ? 56 : 92
// The middle of the 1600x900 cover, cropped to the card's right side
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="395 0 810 900" width="540" height="600">${coverArt(props.cover || 'home')}</svg>`
const art = `data:image/svg+xml;base64,${btoa(svg)}`
</script>

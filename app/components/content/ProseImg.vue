<template>
  <!-- Spans, not <figure>: markdown puts images inside a <p>, where block elements
       are invalid HTML and break hydration of everything after them. -->
  <span ref="figure" class="prose-figure">
    <button type="button" class="prose-zoom" :aria-label="`Enlarge image: ${alt || 'figure'}`" @click="enlarge">
      <!-- Only shown in focus mode, where the figure is a thumbnail in the margin -->
      <span class="figure-info">
        <span class="figure-number" />
        <span class="figure-expand"><SiteIcon name="expand" /></span>
      </span>
      <span class="figure-frame"><img :src="src" :alt="alt" :width="width" :height="height" /></span>
    </button>
    <span v-if="alt" class="prose-caption" aria-hidden="true">{{ alt }}</span>

    <Teleport v-if="open" to="body">
      <dialog ref="dialog" class="lightbox" :aria-label="alt || 'Enlarged image'" @click="dialog.close()" @close="open = false">
        <div class="lightbox-head">
          <span class="lightbox-number">Figure {{ number }}</span>
          <p>{{ alt }}</p>
          <button type="button" class="icon-btn icon-btn-solid lightbox-close" aria-label="Close"><SiteIcon name="close" /></button>
        </div>
        <img :src="src" :alt="alt" />
      </dialog>
    </Teleport>
  </span>
</template>

<script setup>
defineProps({
  src: String,
  alt: String,
  width: String,
  height: String,
})

const open = ref(false)
const dialog = ref(null)
const figure = ref(null)
const number = ref(1)

async function enlarge() {
  number.value = figureNumber(figure.value)
  open.value = true
  await nextTick()
  dialog.value?.showModal()
}
</script>

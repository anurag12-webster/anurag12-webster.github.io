<template>
  <ul class="gallery">
    <li v-for="(post, i) in posts" :key="post.path" :class="slot(i)">
      <NuxtLink :to="post.path" :target="post.source ? '_blank' : null" class="gallery-card">
        <span class="gallery-meta">
          <span v-if="post.categories?.length">{{ topicLabel(post.categories[0]) }}</span>
          <span v-if="post.source">{{ post.source }}</span>
          <time v-else :datetime="post.date">{{ shortDate(post.date) }}</time>
        </span>
        <CoverArt :path="post.path" />
        <h2 class="gallery-title">{{ post.title }}</h2>
        <p class="gallery-desc">{{ post.description }}</p>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup>
// Takes posts, or work items, which have a source instead of a date
const props = defineProps({ posts: { type: Array, required: true } })

// Pairs of one large and one small card, swapping sides each row. A leftover card runs large.
function slot(i) {
  const flipped = Math.floor(i / 2) % 2 === 1
  if (i === props.posts.length - 1 && i % 2 === 0) return flipped ? 'large right' : 'large'
  if (i % 2 === 0) return flipped ? 'small' : 'large'
  return flipped ? 'large right' : 'small right'
}
</script>

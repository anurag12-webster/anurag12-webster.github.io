<template>
  <section class="band feature dark" aria-roledescription="carousel" aria-label="Latest writing">
    <NavOverDark />
    <div class="feature-text">
      <Transition name="swap" mode="out-in">
        <div :key="post.path">
          <span class="gallery-meta">
            <span v-if="post.categories?.length">{{ topicLabel(post.categories[0]) }}</span>
            <time :datetime="post.date">{{ shortDate(post.date) }}</time>
          </span>
          <h2 class="feature-title"><NuxtLink :to="post.path">{{ post.title }}</NuxtLink></h2>
          <p class="feature-desc">{{ post.description }}</p>
        </div>
      </Transition>

      <div class="feature-nav">
        <button type="button" class="icon-btn" aria-label="Previous post" @click="go(-1)">
          <SiteIcon name="left" />
        </button>
        <span class="feature-count" aria-live="polite">{{ pad(at + 1) }} / {{ pad(posts.length) }}</span>
        <button type="button" class="icon-btn" aria-label="Next post" @click="go(1)">
          <SiteIcon name="right" />
        </button>
      </div>
    </div>

    <NuxtLink :to="post.path" class="feature-art" tabindex="-1" aria-hidden="true">
      <Transition name="fade">
        <CoverArt :key="post.path" :path="post.path" />
      </Transition>
    </NuxtLink>
  </section>
</template>

<script setup>
const props = defineProps({ posts: { type: Array, required: true } })
const at = ref(0)
const post = computed(() => props.posts[at.value])
const pad = n => String(n).padStart(2, '0')
const go = step => { at.value = (at.value + step + props.posts.length) % props.posts.length }
</script>

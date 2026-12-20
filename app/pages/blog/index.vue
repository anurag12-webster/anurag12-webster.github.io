<template>
  <div class="page-container">
    <header class="page-header">
      <h1 class="lede">Notes on ASR, TTS, speech-to-speech systems, and GPU programming.</h1>
    </header>

    <div class="list-tools ruled rise" style="--i: 0">
      <p class="count-line" role="status"><span>{{ shown.length }}</span> {{ shown.length === 1 ? 'article' : 'articles' }}</p>
      <ListSearch v-model="query" label="Search articles" />
    </div>
    <PostGallery v-if="shown.length" :posts="shown" class="rise" style="--i: 1" />
    <p v-else class="list-empty">No titles, summaries or topics match “{{ query.trim() }}”. The search in the top bar also looks inside posts.</p>
  </div>
</template>

<script setup>
const { data: posts } = await useAsyncData('all-posts', () =>
  queryCollection('blog').select('path', 'title', 'description', 'date', 'categories').order('date', 'DESC').all()
)

const query = ref('')
const shown = computed(() => {
  const patterns = wordPatterns(query.value)
  return posts.value.filter(p => matchesPost(p, patterns))
})

usePageSeo({
  title: 'Writing on speech AI, GPUs, and TPUs — Anurag Kanade',
  shareTitle: 'Writing on speech AI, GPUs, and TPUs',
  description: 'Articles on text-to-speech, speech-to-speech models, neural audio codecs, interpretability, GPUs, and TPUs.',
})

defineOgImage('ShareCard', { title: 'Writing', category: 'Speech AI, GPUs, and TPUs', cover: 'writing' })
</script>

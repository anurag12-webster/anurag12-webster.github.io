<template>
  <div class="search" :class="{ open }" @keydown.esc.stop="close">
    <form v-if="open" class="search-field" role="search" @submit.prevent="openFirst">
      <SiteIcon name="search" />
      <input
        ref="input"
        v-model="query"
        type="text"
        placeholder="Enter search…"
        aria-label="Search posts and work"
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="search"
      >
    </form>

    <button
      ref="toggle"
      type="button"
      class="icon-btn"
      :class="{ 'icon-btn-solid': open }"
      :aria-label="open ? 'Close search' : 'Search'"
      :aria-expanded="open"
      @click="open ? close() : show()"
    >
      <SiteIcon :name="open ? 'close' : 'search'" />
    </button>

    <Transition name="panel">
      <div v-if="open" class="search-panel">
        <div class="search-inner">
          <div class="search-results">
            <p class="search-count" role="status">
              <template v-if="failed">Search couldn't load. Check your connection and reopen it.</template>
              <template v-else-if="!index">Loading…</template>
              <template v-else-if="!term"><span>{{ results.length }}</span> recent posts</template>
              <template v-else><span>{{ results.length }}</span> {{ results.length === 1 ? 'result' : 'results' }}</template>
            </p>

            <ol ref="list">
              <li v-for="(r, i) in results" :key="r.to || r.href" class="rise" :style="{ '--i': i }">
                <NuxtLink :to="r.to || r.href" :target="r.href ? '_blank' : null" :rel="r.href ? 'noopener' : null" class="search-hit" @click="r.href || close()">
                  <span class="search-thumb"><CoverArt :path="r.cover" /></span>
                  <span>
                    <strong><component :is="p.hit ? 'mark' : 'span'" v-for="(p, j) in highlight(r.title, term)" :key="j">{{ p.text }}</component></strong>
                    <span class="search-text"><component :is="p.hit ? 'mark' : 'span'" v-for="(p, j) in highlight(r.text, term)" :key="j">{{ p.text }}</component></span>
                  </span>
                  <span class="search-kind">{{ r.kind }}</span>
                </NuxtLink>
              </li>
            </ol>

            <p v-if="index && term && !results.length" class="search-none">Nothing matches “{{ term }}”. Try a shorter word, or pick a topic.</p>
          </div>

          <div v-if="topics.length" class="search-topics">
            <h2>Topics</h2>
            <button v-for="t in topics" :key="t" type="button" class="pill" @click="pick(t)">{{ t }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
const open = defineModel('open', { type: Boolean, default: false })
const query = ref('')
const index = ref(null)
const failed = ref(false)
const input = ref(null)
const toggle = ref(null)
const list = ref(null)

const term = computed(() => query.value.trim())
const work = [...staticModels.map(m => ({ ...m, type: 'model' })), ...datasets, ...contributions]

const results = computed(() => {
  if (!index.value) return []
  if (!term.value) return index.value.posts.slice(0, 5).map(p => ({ kind: shortDate(p.date), cover: p.path, to: p.path, title: p.title, text: p.description }))
  return searchSite({ ...index.value, work }, term.value)
})

// The topics used by the most posts
const topics = computed(() => {
  const counts = {}
  for (const p of index.value?.posts ?? []) for (const c of p.categories ?? []) counts[topicLabel(c)] = (counts[topicLabel(c)] ?? 0) + 1
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 8)
})

async function show() {
  open.value = true
  await nextTick()
  input.value?.focus()
  if (index.value) return
  try {
    failed.value = false
    index.value = await $fetch('/search.json')
  } catch {
    failed.value = true
  }
}

defineExpose({ show })

function close() {
  open.value = false
  query.value = ''
  nextTick(() => toggle.value?.focus({ preventScroll: true }))
}

function pick(topic) {
  query.value = topic
  input.value?.focus()
}

function openFirst() {
  if (term.value) list.value?.querySelector('a')?.click()
}

function onKey(e) {
  const typing = e.target.closest?.('input, textarea, [contenteditable]')
  if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
    e.preventDefault()
    show()
  }
}

// The page behind shouldn't scroll while the panel covers it
watch(open, (v) => { document.documentElement.style.overflow = v ? 'hidden' : '' })
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  document.documentElement.style.overflow = ''
})
</script>

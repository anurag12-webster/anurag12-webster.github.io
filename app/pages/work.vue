<template>
  <div class="page-container">
    <header class="page-header">
      <h1 class="lede">Models and datasets I've published, plus open-source pull requests merged into projects I don't maintain.</h1>
    </header>

    <PostGallery :posts="featured" class="work-gallery rise" style="--i: 0" />

    <div class="list-head">
      <h2>All work</h2>
      <div class="segments" role="group" aria-label="Show">
        <button v-for="f in filters" :id="f.id" :key="f.id" type="button" :aria-pressed="filter === f.id" @click="choose(f.id)">{{ f.label }}</button>
      </div>
    </div>

    <div class="list-tools">
      <p class="count-line" role="status"><span>{{ shown.length }}</span> {{ shown.length === 1 ? 'project' : 'projects' }}</p>
      <ListSearch v-model="query" label="Search work" />
    </div>

    <div v-if="shown.length" class="table">
      <div class="table-head" aria-hidden="true">
        <span>Title</span><span>Description</span><span>Type</span><span>Source</span>
      </div>
      <ul>
        <li v-for="item in shown" :key="item.link" class="table-row" :class="{ expanded: expanded === item.link }">
          <CoverArt :path="item.link" />
          <a :href="item.link" target="_blank" rel="noopener noreferrer">{{ item.title }}</a>
          <p>{{ item.desc }}</p>
          <span>{{ workLabel(item.type) }}</span>
          <span>{{ workSource(item) }}</span>
          <button
            type="button"
            class="more-btn"
            :aria-expanded="expanded === item.link"
            :aria-label="`Show the full text for ${item.title}`"
            @click="expanded = expanded === item.link ? null : item.link"
          />
        </li>
      </ul>
    </div>
    <p v-else class="list-empty">Nothing matches “{{ query.trim() }}”.</p>
  </div>
</template>

<script setup>
const HF_AUTHOR = 'edwixx'

const route = useRoute()

const filters = [
  { id: 'all', label: 'All' },
  { id: 'models', label: 'Models', type: 'model' },
  { id: 'datasets', label: 'Datasets', type: 'dataset' },
  { id: 'contributions', label: 'Contributions', type: 'contribution' },
]
const filter = ref('all')
const query = ref('')
const expanded = ref(null)

function choose(id) {
  filter.value = id
  history.replaceState(history.state, '', id === 'all' ? route.path : `#${id}`)
}

// /work#datasets opens with that filter on; the server never sees the hash
onMounted(() => {
  const id = route.hash.slice(1)
  if (filters.some(f => f.id === id)) filter.value = id
})

const models = ref(staticModels.map(m => ({ ...m, type: 'model' })))

function titleize(name) {
  return name
    .replace(/-e$/, '')
    .replace(/[-_]+/g, ' ')
    .trim()
}

function describe(m) {
  const base = m.tags?.find(t => t.startsWith('base_model:'))?.split(':')[1]
  const task = m.pipeline_tag?.replace(/-/g, ' ')
  if (base && task) return `Fine-tune of ${base} for ${task}.`
  if (base) return `Fine-tune of ${base}.`
  if (task) return `Model for ${task}.`
  return m.library_name ? `${m.library_name} model.` : 'Hugging Face model.'
}

onMounted(async () => {
  try {
    const res = await fetch(`https://huggingface.co/api/models?author=${HF_AUTHOR}&full=true&limit=100`)
    const data = await res.json()
    const known = new Set(staticModels.map(m => m.id))
    const fetched = data
      .filter(m => m.id.split('/').pop().endsWith('-e') && !known.has(m.id))
      .sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified))
      .map(m => ({
        id: m.id,
        title: titleize(m.id.split('/').pop()),
        desc: describe(m),
        link: `https://huggingface.co/${m.id}`,
        type: 'model',
      }))
    models.value = [...fetched, ...staticModels.map(m => ({ ...m, type: 'model' }))]
  } catch {
    // keep static list if the live fetch fails
  }
})

// The first two models, then the top dataset and contribution
const featured = [...staticModels.slice(0, 2).map(m => ({ ...m, type: 'model' })), datasets[0], contributions[0]].map(w => ({
  path: w.link,
  title: w.title,
  description: w.desc,
  categories: [workLabel(w.type)],
  source: workSource(w),
}))

const shown = computed(() => {
  const type = filters.find(f => f.id === filter.value).type
  const patterns = wordPatterns(query.value)
  return [...models.value, ...datasets, ...contributions].filter(w => (!type || w.type === type) && matchesWork(w, patterns))
})

usePageSeo({
  title: 'Work: open speech models and datasets — Anurag Kanade',
  shareTitle: 'Open speech models, datasets, and pull requests',
  description: 'Open speech and language models, including Halo Voice 1.1B and Rápido TTS, plus datasets on Hugging Face and merged pull requests to vLLM-Omni, Agno, and other projects.',
})

defineOgImage('ShareCard', { title: 'Work', category: 'Models, datasets, and pull requests', cover: 'work' })
</script>

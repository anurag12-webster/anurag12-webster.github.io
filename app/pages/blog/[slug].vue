<template>
  <div :class="{ 'post-focus': focus, 'post-swapped': swapped }">
    <!-- Once the contents list scrolls away, the current section docks under the nav -->
    <div
      v-if="sections.length >= 3"
      ref="bar"
      class="section-bar"
      :class="{ shown: docked, open: barOpen }"
      :inert="!docked"
      @keydown.esc="barOpen = false"
    >
      <button type="button" class="section-bar-toggle" :aria-expanded="barOpen" aria-controls="section-list" @click="barOpen = !barOpen">
        <span class="section-bar-inner">
          <span class="section-num">{{ sectionNumber(activeIndex) }}</span>
          <span class="section-name">{{ sections[activeIndex]?.text || 'Contents' }}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>
      <Transition name="menu">
        <ol v-if="barOpen" id="section-list">
          <li v-for="(s, i) in sections" :key="s.id">
            <a :href="'#' + s.id" :aria-current="i === activeIndex ? 'true' : null" @click.prevent="scrollTo(s.id)">
              <span class="section-bar-inner">
                <span class="section-num">{{ sectionNumber(i) }}</span>
                <span>{{ s.text }}</span>
              </span>
            </a>
          </li>
        </ol>
      </Transition>
    </div>

    <div v-if="post" class="page-container post-layout">
      <header ref="header" class="post-header">
        <h1>{{ title }} <span v-if="subtitle" class="post-subtitle">{{ subtitle }}</span></h1>
      </header>

      <dl class="post-facts">
        <div>
          <dt>Published</dt>
          <dd><time :datetime="post.date">{{ shortDate(post.date) }}</time></dd>
        </div>
        <div v-if="post.author">
          <dt>Author</dt>
          <dd>{{ post.author }}</dd>
        </div>
        <div>
          <dt>Length</dt>
          <dd>{{ readingMinutes(post.body) }} min read</dd>
        </div>
        <div v-if="post.categories?.length">
          <dt>Topics</dt>
          <dd v-for="c in post.categories" :key="c">{{ topicLabel(c) }}</dd>
        </div>
      </dl>

      <aside v-if="sections.length >= 3" ref="toc" class="post-toc" aria-label="Contents">
        <ol>
          <li v-for="(s, i) in sections" :key="s.id">
            <a :href="'#' + s.id" @click.prevent="scrollTo(s.id)">
              <span class="section-num">{{ sectionNumber(i) }}</span>
              <span>{{ s.text }}</span>
            </a>
          </li>
        </ol>
      </aside>

      <article class="post-body">
        <CoverArt :path="route.path" />
        <div class="prose">
          <ContentRenderer :value="post" :components="contentTags" />
        </div>

        <section v-if="post.citations && post.citations.length" class="citations">
          <div class="section-label">References</div>
          <ol class="citations-list">
            <li v-for="(cite, i) in post.citations" :key="i">
              <a v-if="cite.url" :href="cite.url" target="_blank" rel="noopener noreferrer">{{ cite.text }}</a>
              <span v-else>{{ cite.text }}</span>
            </li>
          </ol>
        </section>

        <section class="cite-this">
          <div class="cite-this-header">
            <div class="section-label">Cite this post</div>
            <button class="cite-copy" :class="{ copied }" @click="copy">
              <svg v-if="!copied" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <svg v-else width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ copied ? 'Copied' : 'Copy BibTeX' }}
            </button>
          </div>
          <pre class="cite-block dark">{{ bibtex }}</pre>
        </section>
      </article>
    </div>

    <div v-if="more?.length" class="page-container">
      <section class="split">
        <h2 class="split-label">More writing</h2>
        <ul class="rows">
          <li v-for="p in more" :key="p.path">
            <NuxtLink :to="p.path" class="row">
              <span class="row-title">{{ p.title }}</span>
              <span class="row-meta">{{ shortDate(p.date) }}</span>
              <span class="row-desc">{{ p.description }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import AudioPlayer from '~/components/AudioPlayer.vue'

// Kept out of the template: a new object on every render would rebuild all figures and tables
const contentTags = { audio: AudioPlayer }

const route = useRoute()
const slug = route.params.slug

const { data: post } = await useAsyncData(`blog-${slug}`, () =>
  queryCollection('blog').path(`/blog/${slug}`).first()
)

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

const [title, subtitle] = splitTitle(post.value.title)

const { data: more } = await useAsyncData(`more-${slug}`, () =>
  queryCollection('blog')
    .select('path', 'title', 'description', 'date')
    .where('path', '<>', `/blog/${slug}`)
    .order('date', 'DESC')
    .limit(3)
    .all()
)

/* Contents: the h2 sections */
const sections = computed(() =>
  (post.value?.body?.toc?.links ?? []).filter(l => l.depth === 2).map(l => ({ id: l.id, text: l.text }))
)
const sectionNumber = i => (i < 0 ? '' : String(i + 1).padStart(2, '0'))

const activeIndex = ref(-1)
const header = ref(null)
const toc = ref(null)
const bar = ref(null)
const docked = ref(false)
const barOpen = ref(false)

/* Diagrams and images above a section may still be loading and push it around after a jump.
   Keep it in place until the page settles or the reader takes over. */
let release = () => {}
function hold(target, { alignNow = false } = {}) {
  release()
  let height = alignNow ? null : target.closest('.prose').offsetHeight
  const observer = new ResizeObserver(([entry]) => {
    const next = entry.target.offsetHeight
    if (next !== height) target.scrollIntoView({ behavior: 'instant' })
    height = next
  })
  const takeover = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  release = () => {
    observer.disconnect()
    clearTimeout(timer)
    takeover.forEach(e => window.removeEventListener(e, release))
  }
  const timer = setTimeout(release, 5000)
  takeover.forEach(e => window.addEventListener(e, release, { passive: true }))
  observer.observe(target.closest('.prose'))
}

onMounted(() => {
  const target = route.hash && document.getElementById(decodeURIComponent(route.hash.slice(1)))
  if (target) hold(target, { alignNow: true })
})
onUnmounted(() => release())

/* One scroll handler drives the docked bar and the current section */
function onScroll() {
  // The contents list is hidden on narrow screens; there the bar takes over from the header instead.
  const before = toc.value?.offsetHeight ? toc.value : header.value
  docked.value = (before?.getBoundingClientRect().bottom ?? Infinity) < (document.querySelector('.nav-inner')?.offsetHeight ?? 84)
  if (!docked.value) barOpen.value = false

  activeIndex.value = sections.value.findLastIndex(
    ({ id }) => document.getElementById(id)?.getBoundingClientRect().top <= 180
  )
}

function onPointerDown(e) {
  if (barOpen.value && !bar.value?.contains(e.target)) barOpen.value = false
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  document.addEventListener('pointerdown', onPointerDown)
  onScroll()
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  document.removeEventListener('pointerdown', onPointerDown)
})

function scrollTo(id) {
  barOpen.value = false
  // Offset comes from scroll-margin-top, smoothness from scroll-behavior (off for reduced motion)
  const el = document.getElementById(id)
  el?.scrollIntoView()
  if (el) hold(el)
  // Briefly mark where the jump landed
  el?.classList.add('landed')
  el?.addEventListener('animationend', () => el.classList.remove('landed'), { once: true })
  history.replaceState(history.state, '', `#${id}`)
}

/* Focus mode (the eye in the top bar): the side columns go and figures move into the margins.
   The line being read keeps its place while the page around it changes height. */
const { focus } = inject('nav')
const swapped = ref(false)
let figureSizes

/* Left, right, left… and below the previous figure on that side if the two would overlap */
function placeFigures() {
  const ends = [-Infinity, -Infinity]
  document.querySelectorAll('.prose-figure').forEach((figure, i) => {
    const side = i % 2
    figure.querySelector('.figure-number').dataset.number = figureNumber(figure)
    figure.classList.toggle('figure-right', side === 1)
    figure.style.setProperty('--push', '0px')
    const { top, height } = figure.getBoundingClientRect()
    const push = Math.max(0, ends[side] + 24 - top)
    figure.style.setProperty('--push', `${push}px`)
    ends[side] = top + push + height
  })
}

watch(focus, async (on) => {
  release()
  barOpen.value = false
  swapped.value = true
  const reading = window.scrollY > 300 && [...document.querySelectorAll('.prose :is(p, li, h2, h3, pre, table, blockquote)')]
    .find(el => !el.querySelector('.prose-figure') && el.getBoundingClientRect().bottom > 90)
  const before = reading && reading.getBoundingClientRect().top
  await nextTick()
  figureSizes?.disconnect()
  if (on) {
    placeFigures()
    figureSizes = new ResizeObserver(placeFigures)
    document.querySelectorAll('.prose-figure').forEach(f => figureSizes.observe(f))
  }
  if (reading) window.scrollBy({ top: reading.getBoundingClientRect().top - before, behavior: 'instant' })
  else window.scrollTo({ top: 0, behavior: 'instant' })
  onScroll()
})

// Without side margins there is nowhere to put the figures, and no eye to switch back with
let wide
const onNarrow = () => { if (!wide.matches) focus.value = false }
onMounted(() => {
  wide = window.matchMedia('(min-width: 1180px)')
  wide.addEventListener('change', onNarrow)
})
onUnmounted(() => {
  wide?.removeEventListener('change', onNarrow)
  figureSizes?.disconnect()
  focus.value = false
})

const year = post.value?.date ? new Date(post.value.date).getFullYear() : ''
const authorLast = post.value?.author ? post.value.author.split(' ').at(-1).toLowerCase() : 'kanade'
const bibtexKey = `${authorLast}${year}${slug.replace(/-/g, '').slice(0, 10)}`
const postUrl = `https://anuragkanade.com/blog/${slug}`

const bibtex = `@misc{${bibtexKey},
  author  = {${post.value?.author ?? 'Anurag Kanade'}},
  title   = {${post.value?.title ?? ''}},
  year    = {${year}},
  url     = {${postUrl}},
  note    = {Blog post}
}`

const copied = ref(false)
async function copy() {
  await navigator.clipboard.writeText(bibtex)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}

const [card] = defineOgImage('ShareCard', {
  title: post.value.title,
  category: post.value.categories?.[0] ? topicLabel(post.value.categories[0]) : undefined,
  cover: post.value.path,
}) ?? []

const { path } = post.value
const topics = post.value.categories?.map(topicLabel)
usePageSeo({
  title: `${post.value.title} — Anurag Kanade`,
  shareTitle: post.value.title,
  description: post.value.description,
  ogType: 'article',
  articlePublishedTime: post.value.date,
  articleAuthor: [SITE_URL],
  articleTag: topics,
  schema: [
    {
      '@type': 'BlogPosting',
      headline: post.value.title,
      description: post.value.description,
      datePublished: post.value.date,
      author: post.value.author ? { '@type': 'Person', name: post.value.author, url: SITE_URL } : undefined,
      image: card ? SITE_URL + card : undefined,
      keywords: topics,
      mainEntityOfPage: SITE_URL + path,
      inLanguage: 'en',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Writing', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 2, name: post.value.title, item: SITE_URL + path },
      ],
    },
  ],
})
</script>

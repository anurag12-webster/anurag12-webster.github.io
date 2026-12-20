<template>
  <!-- Stands in for every <audio> tag in a post. Spans, not divs: markdown can put it inside a <p>. -->
  <span ref="root" class="player" :class="{ playing, failed }">
    <audio ref="audio" :src="source" :preload="preload" @play="onPlay" @pause="playing = false" @ended="onEnded" @durationchange="duration = audio.duration" @timeupdate="sync" @error="failed = true" />

    <button type="button" class="icon-btn icon-btn-solid player-button" :disabled="failed" :aria-label="`${playing ? 'Pause' : 'Play'} ${title || 'audio'}`" @click="toggle">
      <SiteIcon :name="playing ? 'pause' : 'play'" />
    </button>

    <span class="player-main">
      <span v-if="title" class="player-head">
        <span class="player-title">{{ title }}</span>
        <span v-if="note" class="player-note">{{ note }}</span>
      </span>
      <span v-if="failed" class="player-error">This clip could not be loaded.</span>
      <span v-else class="player-track" :style="{ '--played': `${progress * 100}%` }">
        <svg v-for="layer in ['rest', 'done']" :key="layer" :class="['player-wave', `player-wave-${layer}`, { ready }]" :viewBox="`0 0 ${BARS} 100`" preserveAspectRatio="none" aria-hidden="true">
          <path :d="wave" />
        </svg>
        <input type="range" min="0" max="1" step="0.001" :value="progress" :aria-label="`Position in ${title || 'audio'}`" :aria-valuetext="`${clock(time)} of ${clock(duration)}`" @input="seek(+$event.target.value)" @keydown="step" />
      </span>
    </span>

    <span v-if="!failed" class="player-time">{{ clock(time || duration) }}</span>
  </span>
</template>

<script>
// Only one clip plays at a time, whichever player it is in
let current
</script>

<script setup>
defineOptions({ inheritAttrs: false })
const props = defineProps({ src: { type: String, required: true }, title: String, note: String })

const BARS = 90
const root = ref(null)
const audio = ref(null)
const source = ref(props.src)
const preload = ref('none')
const playing = ref(false)
const failed = ref(false)
const ready = ref(false)
const time = ref(0)
const duration = ref(0)
const peaks = ref(Array(BARS).fill(0))

const progress = computed(() => (duration.value ? Math.min(1, time.value / duration.value) : 0))
const wave = computed(() => peaks.value.map((p, i) => {
  const h = Math.max(6, p * 100)
  return `M${i + 0.2} ${(50 - h / 2).toFixed(1)}h.6v${h.toFixed(1)}h-.6Z`
}).join(''))
const clock = s => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')

const sync = () => { if (audio.value) time.value = audio.value.currentTime }

// timeupdate fires only about four times a second, too few for a smooth line
let frame
function follow() {
  sync()
  if (playing.value) frame = requestAnimationFrame(follow)
}

function toggle() {
  // A failed load is shown by the error event; an interrupted play() needs no message
  if (audio.value.paused) audio.value.play().catch(() => {})
  else audio.value.pause()
}

function onPlay() {
  if (current && current !== audio.value) current.pause()
  current = audio.value
  playing.value = true
  follow()
}

function onEnded() {
  playing.value = false
  audio.value.currentTime = 0
}

function seek(to) {
  if (!duration.value) return
  audio.value.currentTime = to * duration.value
  sync()
}

// One second per arrow press; the range's own step would be a thousandth of the clip
function step(e) {
  const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
  if (!by || !duration.value) return
  e.preventDefault()
  seek(Math.min(1, Math.max(0, (audio.value.currentTime + by) / duration.value)))
}

// One download serves both the waveform and playback. Files on other sites may refuse to be read;
// those keep the flat line and are played from where they are.
async function load() {
  try {
    if (navigator.connection?.saveData) throw new Error('Save data')
    const response = await fetch(props.src)
    if (!response.ok) throw new Error(response.status)
    const file = await response.blob()
    const samples = (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await file.arrayBuffer())).getChannelData(0)
    draw(samples)
    // Not if the reader already pressed play
    if (audio.value?.paused && !audio.value.currentTime) source.value = URL.createObjectURL(file)
  } catch {}
  preload.value = 'metadata'
}

function draw(samples) {
  const size = samples.length / BARS
  const loud = Array.from({ length: BARS }, (_, i) => {
    let sum = 0
    const end = Math.floor((i + 1) * size)
    for (let j = Math.floor(i * size); j < end; j++) sum += samples[j] ** 2
    return Math.sqrt(sum / size)
  })
  const top = Math.max(...loud)
  if (!top) return
  peaks.value = loud.map(v => (v / top) ** 0.7)
  ready.value = true
}

// Nothing is downloaded until the player is close to the screen
let observer
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    observer.disconnect()
    load()
  }, { rootMargin: '200px' })
  observer.observe(root.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  if (source.value !== props.src) URL.revokeObjectURL(source.value)
  if (current === audio.value) current = undefined
})
</script>

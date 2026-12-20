// Generated cover art: one motif per post or project, drawn from what it is about.
// Everything is seeded, so the server and the browser produce identical markup.
const INK = '#141413'
const PAPER = '#faf9f5'
const W = 1600
const H = 900

export function prng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n = v => +v.toFixed(1)
const rect = (x, y, w, h, fill, r = 0) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${r ? ` rx="${r}"` : ''}/>`
const dot = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`
const grid = (cols, rows, draw) => Array.from({ length: cols * rows }, (_, i) => draw(i % cols, Math.floor(i / cols))).join('')

// Two speakers on one timeline, overlapping at the turns
function duplex(rand) {
  const a = [[0.03, 0.3], [0.5, 0.74]]
  const b = [[0.24, 0.56], [0.7, 0.97]]
  const bars = 50
  const step = W / bars
  const side = (turns, dir, fill) => Array.from({ length: bars }, (_, i) => {
    const t = (i + 0.5) / bars
    const level = 0.35 + rand() * 0.65
    const turn = turns.find(([s, e]) => t >= s && t <= e)
    const h = turn ? 40 + 330 * level * Math.min(1, (t - turn[0]) * 16 + 0.2, (turn[1] - t) * 16 + 0.2) : 10
    return rect(i * step + step * 0.22, dir < 0 ? 440 - h : 460, step * 0.56, h, fill, 7)
  }).join('')
  return rect(0, 0, W, 450, '#cde2fb') + rect(0, 450, W, 450, '#184f95') + side(a, -1, INK) + side(b, 1, PAPER)
}

// Two clusters of activations and the single direction between their means
function direction(rand) {
  const cluster = (cx, cy, fill) => Array.from({ length: 90 }, () => {
    const r = Math.sqrt(-2 * Math.log(1 - rand() * 0.98)) * 105
    const t = rand() * Math.PI * 2
    return dot(cx + r * Math.cos(t) * 1.25, cy + r * Math.sin(t), 15, fill)
  }).join('')
  return rect(0, 0, W, H, '#788c5d') + cluster(470, 570, INK) + cluster(1130, 330, PAPER)
    + `<path d="M470 570L1090 344M1030 318L1094 343L1056 400" fill="none" stroke="#d97757" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`
}

// A wavefront moving diagonally through a systolic array
function systolic() {
  return rect(0, 0, W, H, INK) + grid(16, 9, (x, y) => {
    const d = x + y
    return rect(x * 100 + 8, y * 100 + 8, 84, 84, d < 9 ? '#ebcece' : d < 12 ? '#d97757' : '#30302e', d < 12 ? 42 : 4)
  })
}

// Every cell snaps to its nearest codebook entry
function quantize(rand) {
  const fills = ['#bcd1ca', '#6a9bcc', '#cbcadb', '#e3dacc', '#788c5d', '#cde2fb']
  const codes = Array.from({ length: 12 }, (_, i) => ({
    x: (i % 4) * 400 + 60 + rand() * 280,
    y: Math.floor(i / 4) * 300 + 50 + rand() * 200,
    fill: fills[(i + Math.floor(i / 4) * 2) % fills.length],
  }))
  return '<g shape-rendering="crispEdges">' + grid(64, 36, (x, y) => {
    const px = x * 25 + 12
    const py = y * 25 + 12
    const near = codes.reduce((best, c) => ((c.x - px) ** 2 + (c.y - py) ** 2 < (best.x - px) ** 2 + (best.y - py) ** 2 ? c : best))
    return rect(x * 25, y * 25, 25.5, 25.5, near.fill)
  }) + '</g>' + codes.map(c => dot(c.x, c.y, 24, INK)).join('')
}

// Sound squeezed down to a few tokens, then opened up again
function squeeze(rand) {
  const bars = Array.from({ length: 32 }, (_, i) => {
    const x = 25 + i * 50
    const far = Math.abs(x - 800)
    const h = 90 + (far - 125) * (0.75 + rand() * 0.55)
    return far < 130 ? '' : rect(x - 13, (H - h) / 2, 26, h, x < 800 ? INK : PAPER, 13)
  }).join('')
  return rect(0, 0, W, H, '#788c5d') + bars + grid(4, 4, (x, y) => rect(707 + x * 48, 357 + y * 48, 42, 42, ['#e8c468', PAPER, '#bcd1ca', INK][Math.floor(rand() * 4)], 8))
}

// A masked load: the block reads past the edge, and the overhang is masked out
function kernel() {
  return rect(0, 0, W, H, '#e3dacc') + rect(900, 200, 700, 500, '#4a3aa7') + grid(16, 9, (x, y) => {
    const inBlock = x >= 9 && y >= 2 && y < 7
    const cx = x * 100 + 50
    const cy = y * 100 + 50
    if (inBlock && x >= 13) return dot(cx, cy, 27, 'none', ` stroke="#dfdbfd" stroke-width="9"`)
    return dot(cx, cy, 31, inBlock ? '#dfdbfd' : x >= 13 ? '#c9bfae' : INK)
  })
}

// GA102: seven GPCs of twelve SMs around the crossbar
function chip() {
  const gpc = (x, y) => rect(x, y, 330, 330, INK, 10) + grid(3, 4, (c, r) => rect(x + 24 + c * 98, y + 22 + r * 74, 86, 62, (c + r) % 3 ? '#ebcece' : PAPER, 4))
  return rect(0, 0, W, H, '#c46686') + [0, 1, 2, 3].map(i => gpc(80 + i * 370, 70)).join('') + rect(80, 430, 1440, 40, INK, 10)
    + [0, 1, 2].map(i => gpc(265 + i * 370, 500)).join('')
}

// Formants drifting through a spectrogram
function spectrogram(rand) {
  const phase = [rand() * 6, rand() * 6, rand() * 6]
  return rect(0, 0, W, H, INK) + grid(64, 36, (x, y) => {
    const voiced = Math.sin(x * 0.42 + phase[0]) + Math.sin(x * 0.17 + phase[1]) > -0.5
    const bands = [30, 22, 13].map((f, i) => Math.abs(y - f - Math.sin(x * 0.13 + phase[i]) * (2 + i)))
    const near = Math.min(...bands)
    if (!voiced || near > 4.2) return ''
    return rect(x * 25 + 2, y * 25 + 2, 21, 21, near < 1.2 ? '#faf9f5' : near < 2.6 ? '#d97757' : '#5c3327')
  })
}

// Noise on the left settles into an ordered grid on the right
function denoise(rand) {
  return rect(0, 0, W, H, '#cbcadb') + grid(20, 11, (x, y) => {
    const noise = Math.max(0, 1 - x / 13) ** 1.3
    const jitter = () => (rand() - 0.5) * 190 * noise
    return dot(x * 80 + 40 + jitter(), y * 80 + 50 + jitter(), 24 + (rand() - 0.5) * 34 * noise, x > 12 ? '#4a3aa7' : INK)
  })
}

// A halo of eight turn states around a voice, one of them active
function halo(rand, [bg, ink, accent]) {
  const point = (deg, r) => `${n(800 + r * Math.cos(deg * Math.PI / 180))} ${n(450 + r * Math.sin(deg * Math.PI / 180))}`
  return rect(0, 0, W, H, bg)
    + Array.from({ length: 8 }, (_, i) => `<path d="M${point(i * 45 - 80, 345)}A345 345 0 0 1 ${point(i * 45 - 55, 345)}" fill="none" stroke="${i === 1 ? accent : ink}" stroke-width="76" stroke-linecap="round"/>`).join('')
    + Array.from({ length: 9 }, (_, i) => {
      const h = 60 + (1 - Math.abs(i - 4) / 5) * (120 + rand() * 150)
      return rect(624 + i * 41, 450 - h / 2, 24, h, ink, 12)
    }).join('')
}

// A waveform leaning into its own speed, streaks trailing behind
function swift(rand, [bg, ink, trail, accent]) {
  const bars = Array.from({ length: 11 }, (_, i) => {
    const h = 150 + Math.sin((i + 1) / 12 * Math.PI) * (250 + rand() * 260)
    return { x: 640 + i * 78, h, fill: i === 7 ? accent : ink }
  })
  const streaks = Array.from({ length: 9 }, (_, i) => {
    const y = 170 + i * 70
    const end = 560 + rand() * 180 - (y - 450) * 0.3
    return rect(end - 330 - rand() * 420, y - 11, 330 + rand() * 60, 22, trail, 11)
  })
  return rect(0, 0, W, H, bg) + streaks.join('')
    + `<g transform="translate(135 0) skewX(-16.7)">${bars.map(b => rect(b.x, 450 - b.h / 2, 46, b.h, b.fill, 23)).join('')}</g>`
}

// Sound spreading out from one voice
function rings(rand, [bg, ...colors]) {
  return rect(0, 0, W, H, bg) + Array.from({ length: 11 }, (_, i) => 11 - i)
    .map(i => dot(420, 560, i * 112, colors[i % colors.length])).join('') + dot(420, 560, 52, INK)
}

// Strokes hanging from a headline, the way Devanagari letters do
function hanging(rand, [bg, ink, accent]) {
  return rect(0, 0, W, H, bg) + Array.from({ length: 25 }, (_, i) =>
    rect(82 + i * 58, 250, 30, 90 + rand() * 420, i % 6 === 3 ? accent : ink, 15)).join('') + rect(60, 220, 1480, 44, ink, 6)
}

// Overlapping scales, a few of them adapted
function scales(rand, [bg, rim, ...colors]) {
  return rect(0, 0, W, H, bg) + Array.from({ length: 10 }, (_, row) => 9 - row).map(row =>
    Array.from({ length: 10 }, (_, i) => {
      const x = i * 178 + (row % 2 ? 89 : 0)
      return dot(x, row * 100, 98, rim) + dot(x, row * 100, 84, rand() > 0.8 ? colors[1] : colors[0])
    }).join('')).join('')
}

// A matrix cut into tiles, with one tile being worked on
function tiles(rand, [bg, ink, accent]) {
  return rect(0, 0, W, H, bg) + grid(4, 2, (c, r) => {
    const live = c === 2 && r === 0
    return grid(5, 6, (x, y) => rect(80 + c * 365 + x * 67, 60 + r * 400 + y * 63, 58, 54, live || rand() > 0.9 ? accent : ink, 5))
  })
}

// One program on the left, its translation on the right
function code(rand, [bg, ink, accent]) {
  const side = (x0, fill) => Array.from({ length: 11 }, (_, i) => {
    const indent = [0, 1, 1, 2, 2, 3, 2, 1, 1, 1, 0][i] * 62
    const first = 70 + rand() * 120
    return rect(x0 + indent, 92 + i * 67, first, 34, accent, 8) + rect(x0 + indent + first + 20, 92 + i * 67, 90 + rand() * 190, 34, fill, 8)
  }).join('')
  return rect(0, 0, W, H, bg) + rect(800, 0, 800, H, ink) + side(110, ink) + side(900, bg)
}

// A wall of small pictures: sky, sun, ground
function pictures(rand) {
  const skies = ['#6a9bcc', '#e3dacc', '#ebcece', '#cbcadb', '#bcd1ca', '#d97757']
  const grounds = ['#788c5d', '#184f95', INK, '#c46686', '#4a3aa7']
  return rect(0, 0, W, H, PAPER) + grid(6, 4, (x, y) => {
    const px = 20 + x * 262
    const py = 20 + y * 217
    const horizon = 90 + rand() * 70
    return rect(px, py, 250, 205, skies[Math.floor(rand() * 6)]) + dot(px + 50 + rand() * 150, py + 30 + rand() * 50, 20 + rand() * 10, PAPER)
      + rect(px, py + horizon, 250, 205 - horizon, grounds[Math.floor(rand() * 5)])
  })
}

// Several speakers, one waveform each
function speakers(rand, [bg, ...colors]) {
  const rows = colors.length
  const pitch = H / rows
  return rect(0, 0, W, H, bg) + colors.map((fill, row) => {
    const phase = rand() * 6
    return Array.from({ length: 44 }, (_, i) => {
      const level = Math.max(0.06, Math.sin(i * 0.23 + phase) * 0.5 + 0.35) * (0.45 + rand() * 0.55)
      const h = Math.max(14, level * pitch * 0.95)
      return rect(i * 36 + 16, (row + 0.5) * pitch - h / 2, 20, h, fill, 10)
    }).join('')
  }).join('')
}

// Branches leaving a main line and merging back
function branches(rand, [bg, ink, accent]) {
  const line = (d, stroke) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="22" stroke-linecap="round"/>`
  const main = 450 + Math.round((rand() - 0.5) * 2) * 110
  const arcs = Array.from({ length: 4 }, (_, i) => {
    const from = 60 + i * 340 + rand() * 120
    const to = from + 330 + rand() * 260
    const y = main + (i % 2 ? 1 : -1) * (150 + rand() * 170)
    return { from, to, y, stroke: i === 2 ? accent : ink }
  })
  return rect(0, 0, W, H, bg)
    + arcs.map(({ from, to, y, stroke }) => line(`M${n(from)} ${main}C${n(from + 110)} ${main} ${n(from + 50)} ${n(y)} ${n(from + 160)} ${n(y)}L${n(to - 160)} ${n(y)}C${n(to - 50)} ${n(y)} ${n(to - 110)} ${main} ${n(to)} ${main}`, stroke)).join('')
    + line(`M-20 ${main}L1620 ${main}`, ink)
    + arcs.map(({ from, to, y, stroke }) => dot((from + to) / 2, y, 36, stroke) + dot(to, main, 36, stroke) + dot(to, main, 15, bg)).join('')
}

// Page covers, used on share cards. Cards show only the middle, x 395 to 1205.

// Home: a voice on each side, their sound meeting in between
function dialogue() {
  const arcs = (x, fill) => Array.from({ length: 4 }, (_, i) => `<circle cx="${x}" cy="450" r="${255 + i * 78}" fill="none" stroke="${fill}" stroke-width="34"/>`).join('')
  return rect(0, 0, W, H, '#e8c468') + arcs(395, INK) + arcs(1205, '#184f95') + dot(395, 450, 180, INK) + dot(1205, 450, 180, '#184f95')
}

// Writing: loose pages, each with a heading, a figure and lines of text
function sheets(rand) {
  const page = (x, y, turn, fill, ink, figure) => `<g transform="translate(${x} ${y}) rotate(${turn})">`
    + rect(-215, -290, 430, 580, fill, 14) + rect(-165, -235, 250, 36, ink, 6) + rect(-165, -170, 330, 170, figure, 8)
    + Array.from({ length: 6 }, (_, i) => rect(-165, 36 + i * 38, i === 5 ? 150 : 270 + rand() * 60, 14, ink, 7)).join('') + '</g>'
  return rect(0, 0, W, H, '#ebcece') + page(1060, 330, 13, '#4a3aa7', '#dfdbfd', '#d97757') + page(560, 400, -11, INK, PAPER, '#6a9bcc') + page(815, 530, 3, PAPER, INK, '#788c5d')
}

// Work: a model, a dataset and a pull request, stacked
function shelves(rand) {
  const layers = [4, 6, 6, 3].map((count, i) => Array.from({ length: count }, (_, j) => [500 + i * 200, 150 + (j - (count - 1) / 2) * 44]))
  const links = layers.slice(1).flatMap((layer, i) => layer.flatMap(b => layers[i].map(a => `M${a[0]} ${n(a[1])}L${b[0]} ${n(b[1])}`))).join('')
  return rect(0, 0, W, 300, '#bcd1ca') + `<path d="${links}" stroke="${INK}" stroke-width="3" opacity="0.45"/>` + layers.flat().map(([x, y]) => dot(x, y, 16, INK)).join('')
    + rect(0, 300, W, 300, INK) + grid(27, 5, (x, y) => rect(x * 60 + 4, 308 + y * 58, 52, 50, ['#30302e', '#30302e', '#e3dacc', '#6a9bcc', '#d97757'][Math.floor(rand() * 5)], 6))
    + rect(0, 600, W, 300, '#d97757') + `<path d="M0 820H1600M520 820C620 820 590 690 700 690H900C1010 690 980 820 1080 820" fill="none" stroke="${PAPER}" stroke-width="22"/>`
    + [[520, 820], [800, 690], [1080, 820]].map(([x, y]) => dot(x, y, 38, PAPER) + dot(x, y, 16, '#d97757')).join('')
}

// Resume: one step up per job, the current one marked
function steps() {
  const tops = [650, 430, 210]
  return rect(0, 0, W, H, '#4a3aa7') + tops.map((y, i) => rect(i ? 395 + i * 270 : 0, y, i === 2 ? 700 : i ? 271 : 666, H - y, ['#8f84d8', '#dfdbfd', PAPER][i])).join('')
    + tops.map((y, i) => dot(530 + i * 270, y - 76, 52, i === 2 ? '#d97757' : INK)).join('')
}

// Resources: a wall of files, one of them on its way down to you
function files() {
  const file = (x, y, fill, ink, live) => `<path d="M${x} ${y + 14}q0-14 14-14H${x + 130}L${x + 190} ${y + 60}V${y + 226}q0 14-14 14H${x + 14}q-14 0-14-14Z" fill="${fill}"/><path d="M${x + 130} ${y}V${y + 60}H${x + 190}Z" fill="${ink}"/>`
    + (live
      ? `<path d="M${x + 95} ${y + 88}V${y + 192}M${x + 52} ${y + 152}L${x + 95} ${y + 195}L${x + 138} ${y + 152}" fill="none" stroke="${ink}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`
      : [100, 136, 172].map((dy, i) => rect(x + 32, y + dy, [126, 104, 70][i], 14, ink, 7)).join(''))
  const fills = [['#184f95', '#cde2fb'], ['#cde2fb', '#184f95'], [INK, '#6a9bcc'], ['#cde2fb', '#184f95'], [PAPER, '#d97757'], ['#184f95', '#cde2fb'], [INK, '#6a9bcc'], ['#184f95', '#cde2fb'], ['#cde2fb', '#184f95']]
  return rect(0, 0, W, H, '#6a9bcc') + grid(3, 3, (x, y) => file(455 + x * 250, 45 + y * 285, ...fills[y * 3 + x], x === 1 && y === 1))
}

const PALETTES = [
  ['#e3dacc', INK, '#d97757'],
  ['#bcd1ca', '#184f95', '#c46686'],
  ['#4a3aa7', '#dfdbfd', '#d97757'],
  ['#6a9bcc', INK, PAPER],
  ['#ebcece', '#4a3aa7', '#d97757'],
  ['#788c5d', PAPER, INK],
]

const MOTIFS = {
  // Pages
  home: dialogue,
  writing: sheets,
  work: shelves,
  resume: steps,
  resources: files,
  // Posts
  'shrinking-full-duplex-speech': duplex,
  'abliterating-a-diffusion-llm': direction,
  'tpu-silicon-engine-ai-training': systolic,
  'neural-audio-codec-rvq': quantize,
  'neural-audio-codecs': squeeze,
  'teaching-models-to-write-kernels': kernel,
  'gpu-architecture-notes': chip,
  'tts-datasets': spectrogram,
  // Models
  'halo-1.1b': r => halo(r, ['#bcd1ca', INK, '#d97757']),
  'rapido-tts': r => swift(r, ['#cde2fb', '#184f95', '#6a9bcc', '#d97757']),
  'diffusiongemma-26B-A4B-it-HERETIC-Uncensored': denoise,
  'omnivoice-brpt-v15': r => rings(r, ['#788c5d', '#e8c468', '#788c5d', '#184f95']),
  'whisper-large-hebrew-finetune': r => speakers(r, ['#184f95', PAPER, '#cde2fb', PAPER]),
  'miraTTS-hindi': r => hanging(r, ['#d97757', INK, PAPER]),
  'fish_speech_hindi_lora': r => scales(r, ['#bcd1ca', PAPER, '#6a9bcc', '#d97757']),
  'qwen3-8b-triton': r => tiles(r, ['#4a3aa7', '#8f84d8', PAPER]),
  // Datasets
  'triton-code-dataset': r => code(r, ['#e3dacc', INK, '#d97757']),
  'aesthetic-images': pictures,
  'brazilian-portuguese-TTS': r => speakers(r, ['#e8c468', INK, '#184f95', '#788c5d', INK]),
  'Obama-Sample-Dataset': r => speakers(r, ['#cbcadb', INK]),
  'Speech-Dataset-International': r => speakers(r, [INK, '#ebcece', '#d97757', '#6a9bcc', '#bcd1ca', '#e8c468', '#cbcadb']),
}

// One colour scheme per repository; repositories not listed get one from their name
const REPO_PALETTE = {
  'vllm-project/vllm-omni': 2,
  'agno-agi/agno': 0,
  'Klyne-org/Enigma-DSL': 1,
  'Klyne-org/Enigma-Dialect': 4,
  'MisoLabsAI/MisoTTS': 5,
}

const hash = text => [...text].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7)

// Takes a post path or a project link. Anything without its own motif gets one picked from its name.
export function coverArt(path = '') {
  const name = path.split('/').pop()
  const rand = prng(hash(name))
  const repo = path.match(/github\.com\/(.+)\/pull\//)?.[1]
  if (repo) return branches(rand, PALETTES[REPO_PALETTE[repo] ?? hash(repo) % PALETTES.length])
  if (MOTIFS[name]) return MOTIFS[name](rand)
  const spare = [rings, hanging, scales, tiles, code]
  const palette = PALETTES[hash(name) % PALETTES.length]
  return spare[hash(name) % spare.length](rand, [...palette, palette[0]])
}

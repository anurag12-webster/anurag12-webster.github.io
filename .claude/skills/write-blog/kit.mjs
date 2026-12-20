// Drawing kit for blog figures: plain SVG in the site's colours and typeface.
// Text becomes outlines, because an SVG shown through <img> cannot load the site's fonts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from '@shuding/opentype.js'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..')

export const C = {
  paper: '#faf9f5', ink: '#141413', muted: '#5e5d59', line: '#dedcd1', quiet: '#c2c0b6', panel: '#f0eee6',
  // Data series, in this order. Checked as a pair for colour-blind readers; a third series should be `ink`.
  blue: '#184f95', clay: '#d97757',
  // Diagram fills only, never data series
  sky: '#cde2fb', mint: '#bcd1ca', rose: '#ebcece', lilac: '#cbcadb', sand: '#e3dacc', gold: '#e8c468', violet: '#4a3aa7', olive: '#788c5d',
}

const load = (weight) => {
  const b = readFileSync(join(ROOT, `public/fonts/schibsted-grotesk-${weight}.ttf`))
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
}
const FONTS = { 500: load(500), 700: load(700) }
const n = v => +v.toFixed(1)

export const width = (str, size = 19, weight = 500) => FONTS[weight].getAdvanceWidth(str, size)

let extents = []
/** One line of text. `anchor`: start | middle | end. `y` is the baseline. */
export function text(x, y, str, { size = 19, weight = 500, fill = C.ink, anchor = 'start', turn = 0 } = {}) {
  str = String(str)
  const font = FONTS[weight]
  const missing = [...str].filter(ch => ch !== ' ' && !font.charToGlyphIndex(ch))
  if (missing.length) throw new Error(`No glyph for ${missing.join(' ')} in "${str}"`)
  const w = width(str, size, weight)
  const left = x - (anchor === 'middle' ? w / 2 : anchor === 'end' ? w : 0)
  if (!turn) extents.push({ str, left, right: left + w, top: y - size * 0.75, bottom: y + size * 0.22 })
  const path = `<path fill="${fill}" d="${font.getPath(str, left, y, size).toPathData(1)}"`
  return turn ? `${path} transform="rotate(${turn} ${n(x)} ${n(y)})"/>` : `${path}/>`
}
/** Several lines, `lead` apart. */
export const lines = (x, y, list, opts = {}) => list.map((s, i) => text(x, y + i * (opts.lead ?? (opts.size ?? 19) * 1.3), s, opts)).join('')

export const rect = (x, y, w, h, fill, { r = 0, stroke, sw = 1.5, o } = {}) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${r ? ` rx="${r}"` : ''}${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${o ? ` opacity="${o}"` : ''}/>`
export const dot = (x, y, r, fill, ring) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${ring ? ` stroke="${ring}" stroke-width="2"` : ''}/>`
export const path = (d, stroke = C.ink, sw = 2, { fill = 'none', dash } = {}) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
export const poly = (points, stroke, sw = 2.5) => path('M' + points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L'), stroke, sw)

/** Straight arrow. */
export function arrow(x1, y1, x2, y2, stroke = C.ink, sw = 2) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const tip = side => `${n(x2 - 9 * Math.cos(a + side))} ${n(y2 - 9 * Math.sin(a + side))}`
  return path(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${tip(0.6)}L${n(x2)} ${n(y2)}L${tip(-0.6)}`, stroke, sw)
}

/** Filled box with centred lines of text. Throws if the text is wider than the box. */
export function box(x, y, w, h, label, { fill = C.panel, color = C.ink, size = 19, weight = 500, r = 8 } = {}) {
  const list = [label].flat()
  const widest = Math.max(...list.map(s => width(s, size, weight)))
  if (widest > w - 12) throw new Error(`"${list.join(' / ')}" is ${Math.round(widest)}px, box is ${w}px`)
  const lead = size * 1.25
  const y0 = y + h / 2 + size * 0.35 - (list.length - 1) * lead / 2
  return rect(x, y, w, h, fill, { r }) + list.map((s, i) => text(x + w / 2, y0 + i * lead, s, { size, weight, fill: color, anchor: 'middle' })).join('')
}

/** Upright bars around a middle line: a waveform. `values` run from 0 to 1. */
export const wave = (x, y, w, h, values, fill = C.ink) => {
  const step = w / values.length
  return values.map((v, i) => rect(x + i * step + step * 0.2, y - Math.max(2, v * h) / 2, step * 0.6, Math.max(2, v * h), fill, { r: n(step * 0.3) })).join('')
}

export const linear = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0)
export const log = (d0, d1, r0, r1) => v => r0 + Math.log(v / d0) / Math.log(d1 / d0) * (r1 - r0)

/** Same "random" numbers on every run. */
export function prng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Writes public/figures/<slug>/<name>.svg. Call right after drawing: it checks the text placed since the last save. */
export function save(slug, name, w, h, body) {
  const placed = extents
  extents = []
  for (const t of placed) if (t.left < 6 || t.right > w - 6 || t.top < 2 || t.bottom > h - 2) throw new Error(`${name}: "${t.str}" runs off the ${w}x${h} canvas (${Math.round(t.left)} to ${Math.round(t.right)}, y ${Math.round(t.top)} to ${Math.round(t.bottom)})`)
  placed.forEach((a, i) => placed.slice(i + 1).forEach((b) => {
    if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) throw new Error(`${name}: "${a.str}" and "${b.str}" overlap`)
  }))
  const dir = join(ROOT, 'public/figures', slug)
  mkdirSync(dir, { recursive: true })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${rect(0, 0, w, h, C.paper)}${[body].flat(9).join('')}</svg>`
  writeFileSync(join(dir, `${name}.svg`), svg)
  console.log(`${name}.svg ${w}x${h} ${(svg.length / 1024).toFixed(0)} KB`)
}

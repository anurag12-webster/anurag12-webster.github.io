// Figures for content/blog/neural-audio-codecs.md. Run: node .claude/skills/write-blog/figures/neural-audio-codecs.mjs
import { readFileSync } from 'node:fs'
import { C, arrow, box, dot, linear, lines, log, path, poly, prng, rect, save as write, text, wave } from '../kit.mjs'

const save = (name, w, h, body) => write('neural-audio-codecs', name, w, h, body)
const speech = (count, seed) => { const r = prng(seed); return Array.from({ length: count }, (_, i) => Math.max(0.05, Math.abs(Math.sin(i * 0.31) * Math.sin(i * 0.09 + 0.5)) * (0.5 + r() * 0.6))) }

/* 1. The shape every codec shares */
{
  const tones = [C.clay, '#184f95', '#3566a3', '#517eb2', '#6a9bcc', '#8fb3da', '#b0cdec', '#cde2fb']
  save('pipeline', 760, 376, [
    wave(24, 150, 150, 120, speech(22, 3)), wave(586, 150, 150, 120, speech(22, 3), C.clay),
    path('M196 70L306 112V188L196 230Z', 'none', 0, { fill: C.mint }), path('M564 70L454 112V188L564 230Z', 'none', 0, { fill: C.mint }),
    text(251, 157, 'Encoder', { size: 19, weight: 700, anchor: 'middle' }), text(509, 157, 'Decoder', { size: 19, weight: 700, anchor: 'middle' }),
    tones.map((fill, row) => [0, 1, 2, 3].map(col => rect(330 + col * 26, 93 + row * 15, 23, 12, fill, { r: 3 }))),
    lines(99, 270, ['Waveform', '24,000 numbers', 'a second'], { anchor: 'middle', size: 18 }),
    lines(380, 270, ['Tokens', '100 whole numbers', 'a second'], { anchor: 'middle', size: 18 }),
    lines(661, 270, ['Waveform again', '24,000 numbers', 'a second'], { anchor: 'middle', size: 18 }),
    text(380, 80, 'Quantizer', { weight: 700, anchor: 'middle' }),
    text(380, 356, 'This is all you store or send: 1.1 kbps', { size: 17, fill: C.muted, anchor: 'middle' }),
  ])
}

/* 2. Bitrates, log axis */
{
  const rows = [['CD, stereo', 1411.2, 0], ['Raw 24 kHz speech', 384, 0], ['MP3, typical', 128, 0], ['Opus, speech', 24, 0], ['DAC, 44.1 kHz', 7.75, 1], ['EnCodec', 6, 1], ['Mimi', 1.1, 1], ['NeuCodec', 0.8, 1]]
  const x = log(0.5, 2000, 215, 690)
  const y = i => 96 + i * 42
  save('bitrates', 760, 492, [
    dot(30, 34, 6, C.ink), text(44, 40, 'Classic', { size: 17 }), dot(130, 34, 6, C.clay), text(144, 40, 'Neural codec', { size: 17 }),
    [1, 10, 100, 1000].map(v => path(`M${x(v)} 66V418`, C.line, 1) + text(x(v), 444, v.toLocaleString('en'), { size: 16, fill: C.muted, anchor: 'middle' })),
    rows.map(([name, v, neural], i) => text(24, y(i) + 6, name) + dot(x(v), y(i), 7, neural ? C.clay : C.ink, C.paper) + text(x(v) + (v > 1000 ? -14 : 14), y(i) + 6, v > 1000 ? '1,411' : String(v), { size: 17, anchor: v > 1000 ? 'end' : 'start' })),
    text(452, 472, 'Kilobits per second (each line is 10 times the last)', { size: 16, fill: C.muted, anchor: 'middle' }),
  ])
}

/* 3. One 80 ms Mimi frame on its way down the encoder */
{
  const steps = [['1,920', 160, 'samples, 80 ms'], ['480', 96, 'after stride 4'], ['96', 48, 'after stride 5'], ['16', 16, 'after stride 6'], ['2', 2, 'after stride 8'], ['1', 1, 'after stride 2']]
  const fills = [C.ink, '#184f95', '#3f70ad', '#6a9bcc', '#9dbfe3', C.clay]
  save('strides', 760, 400, steps.map(([count, cells, label], i) => {
    const y = 24 + i * 62, w = 400, cw = Math.min(400 / cells, 46), total = cells * cw
    return text(24, y + 30, count, { size: 24, weight: 700 }) + text(112, y + 29, label, { size: 17, fill: C.muted })
      + Array.from({ length: cells }, (_, c) => rect(336 + (w - total) / 2 + c * cw, y, Math.max(1.4, cw - (cells > 20 ? 1 : 3)), 42, fills[i], { r: cells > 20 ? 0 : 4 })).join('')
  }))
}

/* 4. Causal and ordinary convolution */
{
  const panel = (x0, title, reach, note) => {
    const px = i => x0 + 24 + i * 38
    const now = 4
    return [text(x0 + 18, 36, title, { weight: 700 }),
      reach.map(i => path(`M${px(i)} 196L${px(now)} 106`, C.quiet, 2)),
      Array.from({ length: 9 }, (_, i) => dot(px(i), 196, 12, reach.includes(i) ? (i > now ? C.clay : C.blue) : C.line)),
      Array.from({ length: 9 }, (_, i) => dot(px(i), 100, 12, i === now ? C.ink : C.line)),
      text(px(now), 72, 'now', { size: 16, anchor: 'middle' }), lines(x0 + 18, 250, note, { size: 17, fill: C.muted })]
  }
  save('causal', 760, 300, [panel(0, 'Looks both ways', [2, 3, 4, 5, 6], ['Needs audio that has not', 'happened yet, so it waits']), path('M380 24V276', C.line, 1), panel(386, 'Causal', [0, 1, 2, 3, 4], ['Only uses the past,', 'so it can run live'])])
}

/* 5. Learned codebook against a fixed grid (toy points) */
{
  const r = prng(11), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r())
  const cloud = Array.from({ length: 150 }, (_, i) => (i % 3 ? [0.36 + gauss() * 0.09, 0.62 + gauss() * 0.1] : [0.68 + gauss() * 0.08, 0.32 + gauss() * 0.07])).filter(p => p.every(v => v > 0.04 && v < 0.96))
  let codes = [[0.3, 0.5], [0.45, 0.6], [0.35, 0.75], [0.25, 0.65], [0.6, 0.3], [0.72, 0.25], [0.75, 0.4], [0.5, 0.45]]
  const near = p => codes.reduce((b, c, i) => ((c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 < (codes[b][0] - p[0]) ** 2 + (codes[b][1] - p[1]) ** 2 ? i : b), 0)
  for (let k = 0; k < 12; k++) codes = codes.map((c, i) => { const m = cloud.filter(p => near(p) === i); return m.length ? [0, 1].map(d => m.reduce((s, p) => s + p[d], 0) / m.length) : c })
  const S = 320, at = (x0, [u, v]) => [x0 + u * S, 64 + v * S]
  const pts = x0 => cloud.map(p => dot(...at(x0, p), 3.5, C.quiet))
  const grid = [0.14, 0.38, 0.62, 0.86]
  save('vq-fsq', 760, 474, [
    text(24, 40, 'Vector quantization', { weight: 700 }), text(416, 40, 'Finite scalar quantization', { weight: 700 }),
    rect(24, 64, S, S, C.panel, { r: 8 }), rect(416, 64, S, S, C.panel, { r: 8 }),
    grid.slice(1).map((g, i) => { const m = (g + grid[i]) / 2; return path(`M${416 + m * S} 64v${S}M416 ${64 + m * S}h${S}`, C.paper, 2) }),
    pts(24), pts(416), codes.map(c => dot(...at(24, c), 9, C.clay, C.paper)), grid.flatMap(u => grid.map(v => dot(...at(416, [u, v]), 9, C.blue, C.paper))),
    lines(24, 420, ['Entries move to where the data is.', 'Some may never get used.'], { size: 17, fill: C.muted }), lines(416, 420, ['Entries never move. Each number is', 'rounded to the nearest level.'], { size: 17, fill: C.muted }),
  ])
}

/* 6. Four ways to lay out tokens over the same stretch of time */
{
  const W = 316, cell = (x, y, w, fill) => rect(x + 1.5, y, w - 3, 26, fill, { r: 4 })
  const tones = ['#184f95', '#6a9bcc', '#9dbfe3', '#cde2fb']
  const panel = (px, py, title, note, rows, extra = '') => [text(px, py + 20, title, { weight: 700 }), rows.map(([count, fill], r) => Array.from({ length: count }, (_, i) => cell(px + i * W / count, py + 38 + r * 32, W / count, fill))), extra, lines(px, py + 190, note, { size: 17, fill: C.muted })]
  save('token-layouts', 760, 500, [
    panel(24, 20, 'Residual (RVQ)', ['Each row fixes what the', 'rows above it missed'], tones.map(t => [8, t])),
    panel(420, 20, 'Multi-scale', ['The top row is slow,', 'lower rows get faster'], [[2, tones[0]], [4, tones[1]], [8, tones[2]]]),
    path('M24 250H736', C.line, 1),
    panel(24, 262, 'Grouped', ['Rows do not depend on each', 'other, so predict them at once'], [C.blue, C.clay, C.gold, C.mint].map(t => [8, t])),
    panel(420, 262, 'Single codebook', ['One token at a time,', 'from a much larger codebook'], [[12, C.ink]]),
  ])
}

/* 7. Codebook use in WavTokenizer (paper, ablation on codebook size) */
{
  const data = [['1,024', 100], ['4,096', 100], ['8,192', 68], ['16,384', 27]], y = linear(0, 100, 330, 90)
  save('codebook-use', 760, 402, [
    [0, 50, 100].map(v => path(`M84 ${y(v)}H736`, C.line, 1) + text(72, y(v) + 6, `${v}%`, { size: 16, fill: C.muted, anchor: 'end' })),
    data.map(([k, v], i) => { const cx = 180 + i * 150; return path(`M${cx - 12} 330V${y(v) + 4}q0-4 4-4h16q4 0 4 4V330Z`, 'none', 0, { fill: C.blue }) + text(cx, y(v) - 12, `${v}%`, { weight: 700, anchor: 'middle' }) + text(cx, 356, k, { size: 17, anchor: 'middle' }) }),
    text(410, 388, 'Entries in the codebook', { size: 17, fill: C.muted, anchor: 'middle' }), text(24, 30, 'Share of entries that are used', { size: 17, fill: C.muted }),
  ])
}

/* 8. Mimi's split quantizer */
save('split-quantizer', 760, 360, [
  box(24, 150, 120, 60, 'Encoder', { fill: C.mint, weight: 700 }), box(616, 150, 120, 60, 'Decoder', { fill: C.mint, weight: 700 }),
  box(230, 86, 270, 62, ['Semantic: 1 codebook'], { fill: C.clay, weight: 700 }), box(230, 214, 270, 62, ['Acoustic: 7 codebooks'], { fill: C.sky, weight: 700 }),
  box(230, 14, 270, 40, 'WavLM, training only', { fill: C.panel, size: 17 }), arrow(365, 56, 365, 82, C.muted),
  path('M144 180H186V117H222M186 180V245H222', C.ink, 2), path('M214 111l9 6l-9 6M214 239l9 6l-9 6', C.ink, 2),
  path('M500 117H556V168M500 245H556V192', C.ink, 2), dot(556, 180, 13, C.ink), path('M550 180h12M556 174v12', C.paper, 2), arrow(570, 180, 611, 180),
  lines(365, 312, ['What was said goes up top.', 'How it sounded goes below.'], { size: 17, fill: C.muted, anchor: 'middle' }),
])

/* 9. Tokens a language model has to produce for one second of speech */
{
  const data = [['NeuCodec', 50], ['LongCat', 66.7], ['BigCodec', 80], ['SNAC', 82], ['Mimi, 8 codebooks', 100], ['Liquid', 150], ['NanoCodec', 172], ['Qwen3-TTS', 200], ['MOSS, 32 codebooks', 400], ['FACodec', 480], ['EnCodec, 6 kbps', 600]]
  const x = linear(0, 600, 226, 690)
  save('tokens-per-second', 760, 24 + data.length * 36 + 40, [
    data.map(([name, v], i) => { const y = 18 + i * 36, w = x(v) - 226; return text(214, y + 19, name, { size: 18, anchor: 'end' }) + path(`M226 ${y + 3}h${w - 4}q4 0 4 4v12q0 4-4 4h-${w - 4}Z`, 'none', 0, { fill: C.blue }) + text(x(v) + 8, y + 19, Math.round(v), { size: 17 }) }),
    text(226, 24 + data.length * 36 + 22, 'Tokens for each second of audio', { size: 17, fill: C.muted }),
  ])
}

/* 10. Flattened against delayed */
{
  const tone = ['#184f95', '#6a9bcc', '#9dbfe3', '#cde2fb'], on = [C.paper, C.ink, C.ink, C.ink]
  const cell = (x, y, r, t) => rect(x, y, 36, 34, tone[r], { r: 4 }) + text(x + 18, y + 23, t, { size: 16, anchor: 'middle', fill: on[r] })
  save('delay-pattern', 760, 396, [
    text(24, 36, 'Flattened: one token per step, 16 steps', { weight: 700 }),
    Array.from({ length: 16 }, (_, i) => cell(24 + i * 44.4, 54, i % 4, Math.floor(i / 4) + 1)),
    path('M24 124H736', C.line, 1), text(24, 160, 'Delayed: four tokens per step, 7 steps', { weight: 700 }),
    [0, 1, 2, 3].map(r => text(24, 202 + r * 42, `Codebook ${r + 1}`, { size: 17, fill: C.muted }) + Array.from({ length: 7 }, (_, s) => { const t = s - r; return t >= 0 && t < 4 ? cell(150 + s * 44.4, 179 + r * 42, r, t + 1) : rect(150 + s * 44.4, 179 + r * 42, 36, 34, C.panel, { r: 4 }) })),
    lines(490, 202, ['Numbers are audio frames.', 'By the time codebook 2', 'is predicted for a frame,', 'codebook 1 is known.'], { size: 17, fill: C.muted }),
    arrow(150, 366, 450, 366, C.muted), text(466, 372, 'Steps', { size: 17, fill: C.muted }),
  ])
}

/* 11. Spectrograms from neural-audio-codecs/measure.py */
{
  const strip = name => readFileSync(new URL(`./neural-audio-codecs/${name}.png`, import.meta.url)).toString('base64')
  const rows = [['original', 'Original', '384 kbps'], ['mimi-1', 'Mimi, 1 codebook', '0.14 kbps'], ['mimi-8', 'Mimi, 8 codebooks', '1.1 kbps'], ['encodec-1.5', 'EnCodec, 2 codebooks', '1.5 kbps']]
  save('spectrograms', 760, 720, [
    rows.map(([file, name, rate], i) => text(24, 34 + i * 170, name, { weight: 700 }) + text(736, 34 + i * 170, rate, { size: 17, fill: C.muted, anchor: 'end' })
      + `<image x="24" y="${46 + i * 170}" width="712" height="124" preserveAspectRatio="none" href="data:image/png;base64,${strip(file)}"/>`),
    text(24, 704, '0 s', { size: 16, fill: C.muted }), text(736, 704, '5.5 s', { size: 16, fill: C.muted, anchor: 'end' }),
  ])
}

/* 12. The same clip scored at each setting, from measure.py */
{
  const x = log(0.12, 26, 74, 726), y = linear(1, 4, 400, 60)
  const sets = [['EnCodec', C.blue, [[1.5, 1.55], [3, 1.96], [6, 2.56], [12, 3.18], [24, 3.59]]], ['Mimi', C.clay, [[0.1375, 1.09], [0.275, 1.11], [0.55, 1.35], [1.1, 1.77], [2.2, 2.42], [4.4, 3.1]]]]
  save('clip-quality', 760, 476, [
    text(24, 32, 'PESQ, higher is better', { size: 17, fill: C.muted }),
    [1, 2, 3, 4].map(v => path(`M74 ${y(v)}H736`, C.line, 1) + text(62, y(v) + 6, v, { size: 16, fill: C.muted, anchor: 'end' })),
    [0.2, 0.5, 1, 2, 5, 10, 20].map(v => text(x(v), 428, v, { size: 16, fill: C.muted, anchor: 'middle' })), text(400, 460, 'Kilobits per second (log scale)', { size: 17, fill: C.muted, anchor: 'middle' }),
    sets.map(([, c, p]) => poly(p.map(([a, b]) => [x(a), y(b)]), c, 2) + p.map(([a, b]) => dot(x(a), y(b), 6.5, c, C.paper)).join('')),
    text(x(24), y(3.59) - 16, 'EnCodec', { weight: 700, anchor: 'end' }), text(x(4.4), y(3.1) - 16, 'Mimi', { weight: 700, anchor: 'middle' }),
    text(x(1.1) - 14, y(1.77) - 8, '8 codebooks', { size: 16, fill: C.muted, anchor: 'end' }), text(x(6) + 14, y(2.56) + 14, '8 codebooks', { size: 16, fill: C.muted }),
  ])
}

/* PESQ after scrambling one Mimi codebook, mean of 6 clips, from scramble.py */
{
  const data = [2.03, 1.05, 1.3, 1.56, 1.79, 1.9, 1.96, 2.02], y = linear(1, 2.5, 330, 70)
  save('scrambled', 760, 412, [
    text(24, 32, 'PESQ, higher is better', { size: 17, fill: C.muted }),
    [1, 1.5, 2, 2.5].map(v => path(`M74 ${y(v)}H736`, C.line, 1) + text(62, y(v) + 6, v.toFixed(1), { size: 16, fill: C.muted, anchor: 'end' })),
    path(`M74 ${y(2.23)}H736`, C.muted, 1.5, { dash: '6 4' }), text(736, y(2.23) - 10, 'Nothing scrambled: 2.23', { size: 17, fill: C.muted, anchor: 'end' }),
    data.map((v, i) => { const cx = 122 + i * 80, top = y(v); return path(`M${cx - 12} 330V${top + 2}q0-2 2-2h20q2 0 2 2V330Z`, 'none', 0, { fill: i ? C.blue : C.clay }) + text(cx, top - 10, v.toFixed(2), { size: 17, weight: 700, anchor: 'middle' }) + text(cx, 356, i + 1, { size: 17, anchor: 'middle' }) }),
    text(122, 382, 'semantic', { size: 16, fill: C.muted, anchor: 'middle' }), text(430, 400, 'Codebook replaced with random tokens', { size: 17, fill: C.muted, anchor: 'middle' }),
  ])
}

/* 13. codec.audio, all languages, read on 20 December 2026 */
{
  const x = log(0.4, 6, 74, 730), y = linear(1.4, 3.5, 540, 60)
  const sets = [['MOSS', C.blue, [[1, 2.39], [2, 2.95], [3, 3.23], [4, 3.35]]], ['Mimi', C.clay, [[1.1, 1.93], [2.2, 2.47], [3.3, 2.83], [4.4, 3.09]]], ['MOSS-Nano', C.ink, [[0.5, 1.61], [1, 2.03], [2, 2.46]]]]
  const singles = [['BigCodec', 1.04, 1.96, 36, 62], ['FACodec', 4.8, 2.09, -12, 5, 'end'], ['Liquid', 1.65, 2.07, 12, 6], ['LongCat', 0.87, 1.84, 0, 24, 'middle'], ['NanoCodec', 1.89, 2.37, 13, 20], ['NeuCodec', 0.8, 1.65, -2, 24, 'middle'], ['Qwen3-TTS', 2.21, 2.58, -11, -4, 'end'], ['SNAC', 0.98, 1.59, 12, 6]]
  save('benchmark', 760, 616, [
    text(24, 32, 'PESQ, higher is better', { size: 17, fill: C.muted }),
    [1.5, 2, 2.5, 3, 3.5].map(v => path(`M74 ${y(v)}H736`, C.line, 1) + text(62, y(v) + 6, v.toFixed(1), { size: 16, fill: C.muted, anchor: 'end' })),
    [0.5, 1, 2, 4].map(v => text(x(v), 568, v, { size: 16, fill: C.muted, anchor: 'middle' })), text(405, 600, 'Kilobits per second (log scale)', { size: 17, fill: C.muted, anchor: 'middle' }),
    sets.map(([, c, p]) => poly(p.map(([a, b]) => [x(a), y(b)]), c, 2)), singles.map(([, a, b]) => dot(x(a), y(b), 6, '#a3a198', C.paper)), sets.map(([, c, p]) => p.map(([a, b]) => dot(x(a), y(b), 6.5, c, C.paper))),
    text(x(4) + 2, y(3.35) - 14, 'MOSS', { weight: 700, anchor: 'middle' }), text(x(4.4) + 13, y(3.09) + 7, 'Mimi', { weight: 700 }), text(x(0.5) + 4, y(1.61) + 28, 'MOSS-Nano', { weight: 700, size: 17, anchor: 'middle' }), path(`M${x(1.04) + 4} ${y(1.96) + 8}L${x(1.04) + 33} ${y(1.96) + 50}`, C.quiet, 1.5),
    singles.map(([name, a, b, dx, dy, anchor]) => text(x(a) + dx, y(b) + dy, name, { size: 16, fill: C.muted, anchor })),
  ])
}

/* 14. Who built on whom, sorted by the problem each one attacked */
{
  const cols = [['Sound better', 130, C.mint], ['Fewer tokens', 336, C.sky], ['Carry meaning', 542, C.rose]]
  const rows = [[2021, ['SoundStream'], [], []], [2022, ['EnCodec'], [], []], [2023, ['DAC'], ['HiFi-Codec'], ['SpeechTokenizer']], [2024, ['BigCodec'], ['SNAC', 'WavTokenizer'], ['FACodec', 'Mimi', 'X-Codec']], [2025, [], ['NanoCodec', 'NeuCodec'], ['LongCat']], [2026, ['MOSS'], [], ['Qwen3-TTS']]]
  let y = 66
  const body = cols.map(([t, x]) => text(x + 97, 36, t, { weight: 700, anchor: 'middle' }))
  for (const [year, ...cells] of rows) {
    const h = Math.max(...cells.map(c => c.length), 1) * 42
    body.push(path(`M24 ${y - 8}H736`, C.line, 1), text(24, y + 23, year, { size: 18, fill: C.muted }))
    cells.forEach((names, c) => names.forEach((nm, i) => body.push(box(cols[c][1], y + i * 42, 194, 34, nm, { fill: cols[c][2], size: 18, r: 6 }))))
    y += h + 10
  }
  save('map', 760, y + 4, body)
}

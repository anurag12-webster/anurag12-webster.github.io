<template>
  <svg class="area-glyph" width="40" height="40" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
    <circle v-for="(d, i) in dots" :key="i" :cx="d[0]" :cy="d[1]" :r="d[2]" />
  </svg>
</template>

<script setup>
const props = defineProps({ name: { type: String, required: true } })

// Small ink-dot marks: lines of text, network layers, a scatter, two branches merging
const SHAPES = {
  writing: r => [[7, 33], [7, 29], [7, 33], [7, 20]].flatMap(([from, to], row) =>
    Array.from({ length: Math.round((to - from) / 1.6) }, (_, i) => [from + i * 1.6, 8 + row * 8 + (r() - 0.5), 2 + r() * 0.7])),
  models: r => [[7, [12, 28]], [20, [6, 20, 34]], [33, [12, 28]]].flatMap(([x, ys]) =>
    ys.flatMap(y => Array.from({ length: 5 }, () => [x + (r() - 0.5) * 2, y + (r() - 0.5) * 2, 3 + r()]))),
  datasets: r => Array.from({ length: 64 }, (_, i) =>
    [5 + (i % 8) * 4.3 + (r() - 0.5) * 2.2, 5 + Math.floor(i / 8) * 4.3 + (r() - 0.5) * 2.2, 0.9 + r() * 0.7]),
  contributions: r => Array.from({ length: 22 }, (_, i) => i / 21).flatMap((t) => {
    const x = 6 + t * 28
    const spread = 10 * Math.max(0, 1 - t * 1.7)
    return [[x, 20 - spread, 2 + r() * 0.8], [x, 20 + spread, 2 + r() * 0.8]]
  }),
}

const dots = SHAPES[props.name](prng(11)).map(d => d.map(v => +v.toFixed(2)))
</script>

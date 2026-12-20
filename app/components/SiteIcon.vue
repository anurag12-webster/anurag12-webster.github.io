<template>
  <!-- One drawing style for every interface icon: 20px box, hairline stroke -->
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="PATHS[name]" />
  </svg>
</template>

<script setup>
defineProps({ name: { type: String, required: true } })

const PATHS = {
  search: 'M14.5 8.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM12.8 12.8l4.7 4.7',
  eye: 'M2 10c1.9-3.2 4.6-4.8 8-4.8s6.1 1.6 8 4.8c-1.9 3.2-4.6 4.8-8 4.8S3.9 13.2 2 10ZM12.1 10a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 0 1 4.2 0Z',
  expand: 'M11.5 8.5l4.5-4.5M12 4h4v4M8.5 11.5L4 16M8 16H4v-4',
  close: 'M5 5l10 10M15 5L5 15',
  menu: 'M3.5 5.5h13M3.5 10h13M3.5 14.5h7',
  sun: 'M13.2 10a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0ZM10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7L6 6M14 14l1.3 1.3M4.7 15.3L6 14M14 6l1.3-1.3',
  moon: 'M16.6 11.7A6.9 6.9 0 1 1 8.3 3.4a5.5 5.5 0 0 0 8.3 8.3Z',
  play: 'M7.5 5.2v9.6l7.5-4.8Z',
  pause: 'M7.5 5.5v9M12.5 5.5v9',
  download: 'M10 3v9.8M6 8.8l4 4 4-4M3.5 16.5h13',
  left: 'M16.5 10h-13M8.5 5l-5 5 5 5',
  right: 'M3.5 10h13M11.5 5l5 5-5 5',
  out: 'M6 14l8-8M7.5 6H14v6.5',
}
</script>

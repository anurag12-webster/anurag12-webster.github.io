<template>
  <!-- Full-screen phone menu. A native modal dialog: traps focus, closes on Esc, hands focus back. -->
  <dialog ref="dialog" class="mobile-menu dark" aria-label="Menu" @close="open = false">
    <div class="mobile-menu-bar">
      <SiteWordmark @click="open = false" />
      <button type="button" class="icon-btn" aria-label="Close menu" autofocus @click="open = false">
        <SiteIcon name="close" />
      </button>
    </div>

    <nav class="mobile-menu-links" aria-label="Main">
      <NuxtLink v-for="l in links" :key="l.to" :to="l.to" @click="open = false">{{ l.label }}</NuxtLink>
    </nav>

    <!-- Covers are only drawn once the menu has been opened -->
    <ul v-if="used" class="mobile-menu-posts" aria-label="Latest writing">
      <li v-for="p in posts" :key="p.path">
        <NuxtLink :to="p.path" @click="open = false">
          <time :datetime="p.date">{{ shortDate(p.date) }}</time>
          <CoverArt :path="p.path" />
          <span>{{ p.title }}</span>
        </NuxtLink>
      </li>
    </ul>
  </dialog>
</template>

<script setup>
const open = defineModel('open', { type: Boolean, default: false })

const links = [
  { to: '/', label: 'Home' },
  { to: '/blog', label: 'Writing' },
  { to: '/work', label: 'Work' },
  { to: '/resume', label: 'Resume' },
]

const { data: posts } = useAsyncData('menu-posts', () =>
  queryCollection('blog').select('path', 'title', 'date').order('date', 'DESC').limit(4).all()
)

const dialog = ref(null)
const used = ref(false)
watch(open, (isOpen) => {
  if (!isOpen) return dialog.value?.close()
  used.value = true
  dialog.value?.showModal()
})

// Turning a tablet to landscape brings the full nav back
onMounted(() => {
  const wide = window.matchMedia('(min-width: 721px)')
  const close = () => { open.value = false }
  wide.addEventListener('change', close)
  onUnmounted(() => wide.removeEventListener('change', close))
})
</script>

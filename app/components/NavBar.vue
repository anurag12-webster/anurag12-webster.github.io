<template>
  <nav :class="{ searching: searching && !copy, 'nav-focus': focus }">
    <div class="nav-inner">
      <ul class="nav-links">
        <li><NuxtLink to="/blog" class="pill" :class="{ active: route.path.startsWith('/blog') }" :tabindex="tab">Writing</NuxtLink></li>
        <li><NuxtLink to="/work" class="pill" :class="{ active: route.path === '/work' }" :tabindex="tab">Work</NuxtLink></li>
      </ul>

      <SiteWordmark :folded="scrolled || focus" :tabindex="tab" />

      <div class="nav-right">
        <NuxtLink to="/resume" class="pill nav-resume-btn" :class="{ active: route.path === '/resume' }" :tabindex="tab">Resume</NuxtLink>

        <button v-if="copy" type="button" class="icon-btn" tabindex="-1" @click="openSearch()">
          <SiteIcon name="search" />
        </button>
        <SiteSearch v-else ref="search" v-model:open="searching" />
        <button
          v-if="route.path.startsWith('/blog/')"
          class="icon-btn focus-btn"
          :class="{ 'icon-btn-solid': focus }"
          type="button"
          :aria-label="focus ? 'Exit focus mode' : 'Enter focus mode'"
          :title="focus ? 'Exit focus mode' : 'Focus mode'"
          :tabindex="tab"
          @click="focus = !focus"
        >
          <SiteIcon name="eye" />
        </button>
        <ThemeToggle :tabindex="tab" />

        <button
          class="icon-btn mobile-menu-btn"
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          :tabindex="tab"
          @click="menuOpen = true"
        >
          <SiteIcon name="menu" />
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
const props = defineProps({
  // A second, dark bar drawn inside dark sections. Mouse only: the real bar is there for keyboards and screen readers.
  copy: { type: Boolean, default: false },
})
const route = useRoute()
const { menuOpen, searching, scrolled, focus, openSearch, setSearch } = inject('nav')
const tab = props.copy ? -1 : null

const search = ref(null)
if (!props.copy) onMounted(() => setSearch(() => search.value?.show()))
</script>

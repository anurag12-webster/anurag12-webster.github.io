<template>
  <div>
    <!-- Standalone shell for /resources: no links out to the rest of the site. -->
    <nav>
      <div class="nav-inner">
        <span />
        <SiteWordmark to="/resources" :folded="scrolled" />

        <div class="nav-right">
          <ThemeToggle />
        </div>
      </div>
    </nav>

    <main>
      <slot />
    </main>

    <footer class="band dark">
      <div class="footer-inner footer-slim">
        <span class="footer-copy">© {{ year }} Anurag</span>
      </div>
    </footer>
  </div>
</template>

<script setup>
const year = new Date().getFullYear()

const scrolled = ref(false)
if (import.meta.client) {
  const onScroll = () => { scrolled.value = window.scrollY > 8 }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  onUnmounted(() => window.removeEventListener('scroll', onScroll))
}
</script>

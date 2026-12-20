export default defineNuxtConfig({
  modules: ['@nuxt/content', 'nuxt-og-image', '@vercel/analytics/nuxt', '@nuxtjs/color-mode'],
  devtools: { enabled: false },
  compatibilityDate: '2024-04-03',

  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
  },

  site: {
    // The bare domain redirects here, so canonical and share URLs use www
    url: 'https://www.anuragkanade.com',
    name: 'Anurag Kanade',
  },


  css: ['~/assets/main.css'],

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Anurag Kanade',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400..600&family=STIX+Two+Text:ital,wght@0,400..700;1,400..700&family=Schibsted+Grotesk:ital,wght@0,400..800;1,400..800&display=swap',
        },
        {
          rel: 'stylesheet',
          href: 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css',
        },
      ],
    },
  },

  content: {
    build: {
      markdown: {
        highlight: {
          theme: {
            default: 'github-dark-default',
            dark: 'github-dark-default',
          },
          langs: ['python', 'javascript', 'typescript', 'bash', 'json', 'yaml', 'c', 'cpp'],
        },
        remarkPlugins: {
          'remark-math': {},
        },
        rehypePlugins: {
          'rehype-katex': {},
        },
        toc: {
          depth: 3,
          searchDepth: 3,
        },
      },
    },
  },

  // Short link for Instagram bios/captions: anuragkanade.com/r
  routeRules: {
    '/r': { redirect: '/resources' },
  },

  nitro: {
    prerender: {
      routes: [
        '/',
        '/blog',
        '/work',
        '/resume',
        '/sitemap.xml',
        '/search.json',
        '/resources',
        '/r',
        '/blog/abliterating-a-diffusion-llm',
        '/blog/gpu-architecture-notes',
        '/blog/neural-audio-codec-rvq',
        '/blog/shrinking-full-duplex-speech',
        '/blog/teaching-models-to-write-kernels',
        '/blog/tpu-silicon-engine-ai-training',
        '/blog/tts-datasets',
      ],
    },
  },
})

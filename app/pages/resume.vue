<template>
  <div class="page-container">
    <header class="page-header">
      <h1 class="lede">Senior AI Engineer at Gnani.ai, working on text-to-speech and speech evals.</h1>
      <div class="home-actions resume-actions">
        <a :href="RESUME_PDF" class="btn btn-primary">Download PDF</a>
        <a :href="`mailto:${EMAIL}`" class="btn btn-secondary">Email me</a>
        <a href="https://www.linkedin.com/in/anurag-kanade/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">LinkedIn</a>
      </div>
    </header>

    <section class="split">
      <h2 class="split-label">Skills</h2>
      <dl class="resume-points">
        <div v-for="[name, text] in skills" :key="name">
          <dt>{{ name }}</dt>
          <dd>{{ text }}</dd>
        </div>
      </dl>
    </section>

    <section class="split">
      <h2 class="split-label">Experience</h2>
      <div class="resume-list">
        <article v-for="job in experience" :key="job.place">
          <header class="resume-head">
            <h3>{{ job.title }}</h3>
            <span>{{ job.when }}</span>
            <p>{{ job.place }}</p>
          </header>
          <ul class="resume-bullets">
            <li v-for="text in job.points" :key="text">{{ text }}</li>
          </ul>
        </article>
      </div>
    </section>

    <section v-for="[heading, items] in sections" :key="heading" class="split">
      <h2 class="split-label">{{ heading }}</h2>
      <dl class="resume-points">
        <div v-for="item in items" :key="item.title">
          <dt>{{ item.title }}</dt>
          <dd>
            {{ item.desc }}
            <NuxtLink :to="item.link" :target="item.link.startsWith('/') ? null : '_blank'" :aria-label="`${item.source}: ${item.title}`">{{ item.source }}</NuxtLink>
          </dd>
        </div>
        <div v-if="items === models">
          <dt>Datasets</dt>
          <dd>
            <template v-for="(d, i) in resumeDatasets" :key="d.link">{{ i ? ', ' : '' }}<a :href="d.link" target="_blank" rel="noopener noreferrer">{{ d.title }}</a>{{ d.note ? ` (${d.note})` : '' }}</template>
          </dd>
        </div>
      </dl>
    </section>

    <section class="split">
      <h2 class="split-label">Education</h2>
      <div class="resume-list">
        <div v-for="e in education" :key="e.place" class="resume-head">
          <h3>{{ e.title }}</h3>
          <span>{{ e.when }}</span>
          <p>{{ e.place }}</p>
          <span>{{ e.note }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const sections = [
  ['Projects', projects],
  ['Models and datasets', models],
  ['Open source', openSource],
  ['Technical writing', articles],
]

usePageSeo({
  title: 'Resume — Anurag Kanade, Senior AI Engineer',
  description: 'Resume of Anurag Kanade, Senior AI Engineer at Gnani.ai: text-to-speech training, speech evals, voice agents, and open-source speech models.',
  shareTitle: 'Resume: Senior AI Engineer at Gnani.ai',
  schema: [{ '@type': 'ProfilePage', url: `${SITE_URL}/resume`, mainEntity: personSchema }],
})

defineOgImage('ShareCard', { title: 'Resume', category: 'Senior AI Engineer at Gnani.ai', cover: 'resume' })
</script>

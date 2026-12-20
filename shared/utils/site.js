// Facts about the site and its author, shared by page metadata and the sitemap.
// The bare domain redirects to www, so every absolute URL uses www.
export const SITE_URL = 'https://www.anuragkanade.com'
export const EMAIL = 'anuragkanade54@gmail.com'

export const personSchema = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: 'Anurag Kanade',
  url: SITE_URL,
  jobTitle: 'Senior AI Engineer',
  worksFor: { '@type': 'Organization', name: 'Gnani.ai' },
  knowsAbout: ['Speech recognition', 'Text-to-speech', 'Speech-to-speech models', 'Speech evaluation', 'Machine learning', 'GPU programming'],
  sameAs: [
    'https://github.com/anurag12-webster',
    'https://huggingface.co/edwixx',
    'https://x.com/edwixxxx',
    'https://www.linkedin.com/in/anurag-kanade/',
  ],
}

export const websiteSchema = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Anurag Kanade',
  url: SITE_URL,
  inLanguage: 'en',
  publisher: { '@id': personSchema['@id'] },
}

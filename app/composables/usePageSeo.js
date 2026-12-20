// Title, description, canonical URL and share tags for one page.
// `schema` is a list of schema.org objects, published together as JSON-LD.
export function usePageSeo({ title, description, shareTitle = title, schema, ...rest }) {
  const url = SITE_URL + (useRoute().path.replace(/\/+$/, '') || '/')

  useSeoMeta({
    title,
    description,
    ogTitle: shareTitle,
    ogDescription: description,
    ogUrl: url,
    ogType: 'website',
    ogSiteName: 'Anurag Kanade',
    ogLocale: 'en_US',
    twitterCard: 'summary_large_image',
    twitterTitle: shareTitle,
    twitterDescription: description,
    twitterCreator: '@edwixxxx',
    ...rest,
  })

  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: schema
      ? [{
          key: 'schema',
          type: 'application/ld+json',
          innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c'),
        }]
      : [],
  })
}

// Every page that should show up in search, with the date each post or resource went up
export default defineEventHandler(async (event) => {
  const [posts, resources] = await Promise.all([
    queryCollection(event, 'blog').select('path', 'date').order('date', 'DESC').all(),
    queryCollection(event, 'resources').all(),
  ])
  const pages: { path: string, date?: string }[] = [
    { path: '/' },
    { path: '/blog' },
    { path: '/work' },
    { path: '/resume' },
    { path: '/resources' },
    ...posts,
    ...resources.filter(r => !r.draft).map(r => ({ path: `/resources/${r.stem.split('/').pop()}`, date: r.date })),
  ]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const urls = pages.map(p => `  <url><loc>${SITE_URL}${p.path}</loc>${p.date ? `<lastmod>${p.date}</lastmod>` : ''}</url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})

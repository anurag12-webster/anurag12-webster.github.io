// Everything the site search looks through. Prerendered to a static file and fetched when search opens.
export default defineEventHandler(async (event) => {
  const [posts, sections] = await Promise.all([
    queryCollection(event, 'blog').select('path', 'title', 'description', 'date', 'categories').order('date', 'DESC').all(),
    queryCollectionSearchSections(event, 'blog'),
  ])
  return { posts, sections: sections.map(({ id, title, content }) => ({ id, title, content })) }
})

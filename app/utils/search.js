const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// "rapido" finds "Rápido", and the other way round
const ACCENTS = { a: 'aàáâãäå', c: 'cç', e: 'eèéêë', i: 'iìíîï', n: 'nñ', o: 'oòóôõöø', u: 'uùúûü', y: 'yýÿ' }
const anyAccent = pattern => pattern.normalize('NFD').replace(/\p{M}/gu, '').replace(/[aceinouy]/g, ch => `[${ACCENTS[ch]}]`)

// Each typed word must start a word in the text, so "ai" finds "AI" but not "training".
export function wordPatterns(query) {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean).map(w => new RegExp(`(?<![\\p{L}\\p{N}])${anyAccent(escape(w))}`, 'iu'))
}

const matches = (text, patterns) => patterns.every(p => p.test(text))

export function matchesPost(post, patterns) {
  return matches([post.title, post.description, ...(post.categories ?? []).map(topicLabel), ...(post.categories ?? [])].join(' '), patterns)
}

export function matchesWork(item, patterns) {
  return matches([item.title, item.desc, item.repo, item.type].join(' '), patterns)
}

// The text around a match. Formulas come out garbled as plain text, so prefer a match away from them.
function excerpt(text, pattern) {
  const found = [...text.matchAll(new RegExp(pattern.source, 'giu'))].map(({ index }) => {
    const start = index < 60 ? 0 : text.lastIndexOf(' ', index - 50) + 1
    return (start ? '… ' : '') + text.slice(start, start + 170).trim() + (start + 170 < text.length ? ' …' : '')
  })
  return found.find(t => !/[∣∈=^_{}\\]/.test(t)) ?? found[0] ?? text.slice(0, 170)
}

// One result per post: the post itself if its title or summary matches, otherwise the first section that does.
export function searchSite({ posts, sections, work }, query) {
  const patterns = wordPatterns(query)
  if (!patterns.length) return []
  const direct = []
  const inside = []
  for (const post of posts) {
    if (matchesPost(post, patterns)) {
      direct.push({ kind: 'Post', cover: post.path, to: post.path, title: post.title, text: patterns[0].test(post.description) ? excerpt(post.description, patterns[0]) : post.description })
      continue
    }
    const hits = sections.filter(s => s.id.split('#')[0] === post.path && matches(`${s.title} ${s.content}`, patterns))
    const hit = hits.find(s => !/∣|\\/.test(excerpt(s.content, patterns[0]))) ?? hits[0]
    if (hit) inside.push({ kind: 'Post', cover: post.path, to: hit.id, title: post.title, text: excerpt(hit.content, patterns[0]) })
  }
  const projects = work.filter(w => matchesWork(w, patterns)).map(w => ({ kind: workLabel(w.type), cover: w.link, href: w.link, title: w.title, text: w.desc }))
  return [...direct, ...projects, ...inside]
}

// Split text into plain and matched pieces, for highlighting without raw HTML
export function highlight(text, query) {
  const words = query.trim().split(/\s+/).filter(Boolean).map(escape)
  if (!words.length) return [{ text, hit: false }]
  return text.split(new RegExp(`((?<![\\p{L}\\p{N}])(?:${words.join('|')}))`, 'giu')).map((t, i) => ({ text: t, hit: i % 2 === 1 })).filter(p => p.text)
}

// Words in a Nuxt Content (minimark) body: nested [tag, props, ...children] arrays.
function countWords(node) {
  if (typeof node === 'string') return node.split(/\s+/).filter(Boolean).length
  if (!Array.isArray(node)) return 0
  const [tag, props, ...children] = node
  if (tag === 'pre' || tag === 'style') return 0
  // KaTeX repeats each formula several times; count it as one word.
  if (String(props?.class ?? props?.className ?? '').includes('katex')) return 1
  return children.reduce((sum, child) => sum + countWords(child), 0)
}

export function readingMinutes(body) {
  const words = (body?.value ?? []).reduce((sum, node) => sum + countWords(node), 0)
  return Math.max(1, Math.round(words / 220))
}

// "machine-learning" -> "Machine learning", "tpu" -> "TPU"; anything already cased is left alone.
export function topicLabel(topic) {
  if (topic !== topic.toLowerCase()) return topic
  if (topic.length <= 3) return topic.toUpperCase()
  const words = topic.replace(/-/g, ' ')
  return words[0].toUpperCase() + words.slice(1)
}

// "Title: subtitle" -> two parts, so the page can set them on separate lines.
export function splitTitle(title = '') {
  const at = title.indexOf(': ')
  return at === -1 ? [title, ''] : [title.slice(0, at + 1), title.slice(at + 2)]
}

export function shortDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}

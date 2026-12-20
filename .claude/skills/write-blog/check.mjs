// Checks a post before anyone reads it. Run from the repo root: node .claude/skills/write-blog/check.mjs <slug>
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './kit.mjs'

const slug = process.argv[2]
const file = join(ROOT, 'content/blog', `${slug}.md`)
const md = readFileSync(file, 'utf8')
const [, front = '', body = ''] = md.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
const prose = body.replace(/```[\s\S]*?```/g, '')
const problems = []

for (const key of ['title', 'description', 'author', 'date', 'categories']) if (!new RegExp(`^${key}:`, 'm').test(front)) problems.push(`missing ${key} in the header`)
const images = [...prose.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)]
for (const [, alt, src] of images) {
  if (!alt) problems.push(`no caption on ${src}`)
  if (src.startsWith('/') && !existsSync(join(ROOT, 'public', src))) problems.push(`missing file ${src}`)
}
for (const [, src] of prose.matchAll(/<audio[^>]*src="(\/[^"]+)"/g)) if (!existsSync(join(ROOT, 'public', src))) problems.push(`missing file ${src}`)
const ids = [...prose.matchAll(/^#{2,3} (.+)$/gm)].map(m => m[1].toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'))
for (const [, id] of prose.matchAll(/\]\(#([^)]+)\)/g)) if (!ids.includes(id)) problems.push(`no heading for #${id}`)
for (const [, path] of prose.matchAll(/\]\(\/blog\/([\w-]+)\)/g)) if (!existsSync(join(ROOT, 'content/blog', `${path}.md`))) problems.push(`no post called ${path}`)
if (!readFileSync(join(ROOT, 'app/utils/cover.js'), 'utf8').includes(`'${slug}'`)) problems.push('no cover art of its own in app/utils/cover.js')

const links = [...new Set([...prose.matchAll(/\]\((https?:[^)]+)\)/g)].map(m => m[1]))]
const check = async (url) => {
  try {
    const { status } = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0' } })
    // 401, 403 and 429 mean the page exists but turned a script away
    if (status >= 400) (([401, 403, 429].includes(status)) ? console.log(`open by hand (${status}): ${url}`) : problems.push(`${status} ${url}`))
  } catch (e) { problems.push(`${e.name} ${url}`) }
}
for (let i = 0; i < links.length; i += 8) await Promise.all(links.slice(i, i + 8).map(check))

const words = prose.replace(/\$\$[\s\S]*?\$\$|<[^>]+>|\]\([^)]*\)|^\|.*$/gm, ' ').split(/\s+/).filter(w => /\w/.test(w)).length
console.log(`${words} words, ${images.length} figures, ${links.length} links, ${(prose.match(/—/g) ?? []).length} em dashes`)
console.log(problems.length ? problems.map(p => `PROBLEM ${p}`).join('\n') : 'No problems found')
process.exitCode = problems.length ? 1 : 0

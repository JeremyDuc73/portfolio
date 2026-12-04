// Small helpers of the public site, auto-imported by Nuxt (utils/ folder)
import type { Project, Skill } from '~/composables/usePortfolioData'

// the site's texts when the back office leaves them empty (pages/index.vue, and greyed out in pages/admin.vue).
// « \n » starts a new line; the narrow no-break space keeps the question mark with its word.
export const DEFAULT_TEXTS = {
  intro_text: 'Développeur web full-stack, entre Lyon et La Plagne. Des applications web aux jeux en ligne, de l\'API à l\'interface.',
  contact_title: 'On travaille\nensemble ?',
}

// 1 → « 01 »
export const pad2 = (n: number) => String(n).padStart(2, '0')

// the projects shown on the site: ticked « Affiché sur le site » (featured), in the back office's order
export const shownProjects = (list: Project[] | null | undefined) =>
  (list ?? []).filter((p) => p.featured).sort((a, b) => a.sort_order - b.sort_order)

// a project's stack, in the order of the back office's skills
export function projectStack(project: Project, skills: Skill[] = []) {
  const rank = new Map(skills.map((s, i) => [s.id, i]))
  return [...(project.skills ?? [])]
    .sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999))
    .map((s) => s.name)
}

// on the home page, the stack fits on one line: without the tools of every project (Git, Linux, CI, Caddy)
export const shortStack = (names: string[]) => names.filter((x) => !/CI\/CD|Linux|^Git$|Caddy/.test(x)).slice(0, 6)

// the story of a project page (the back office's « content » field): paragraphs separated by a blank line, headings
// (« ## ») and lists (lines starting with « - »). No HTML: the text is shown as it is.
export type StoryBlock = { type: 'heading' | 'paragraph', text: string } | { type: 'list', items: string[] }
export function storyBlocks(content: string | null | undefined): StoryBlock[] {
  const blocks: StoryBlock[] = []
  let paragraph: string[] = []
  let list: string[] = []
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', text: paragraph.join(' ') })
    if (list.length) blocks.push({ type: 'list', items: list })
    paragraph = []
    list = []
  }
  for (const raw of (content ?? '').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) flush()
    else if (line.startsWith('## ')) {
      flush()
      blocks.push({ type: 'heading', text: line.slice(3).trim() })
    } else if (/^[-•] /.test(line)) {
      if (paragraph.length) flush()
      list.push(line.slice(2).trim())
    } else {
      if (list.length) flush()
      paragraph.push(line)
    }
  }
  flush()
  return blocks
}

// the career steps, from the latest to the oldest: by starting year (the first year written in the period), then by
// the back office's order, highest first
const startYear = (period: string) => Number(period.match(/\d{4}/)?.[0] ?? 0)
export const careerSteps = <T extends { period: string, sort_order: number }>(list: T[] | null | undefined) =>
  [...(list ?? [])].sort((a, b) => startYear(b.period) - startYear(a.period) || b.sort_order - a.sort_order)

// an ongoing step: « Présent », or a period that ends this year or later
export function isOngoing(period: string) {
  if (/présent|aujourd/i.test(period)) return true
  const years = period.match(/\d{4}/g)
  return !!years && years.length > 1 && Number(years.at(-1)) >= new Date().getFullYear()
}

// the skills grouped by category, in the back office's order
export function stackByCategory(skills: Skill[] | null | undefined) {
  const groups = new Map<string, string[]>()
  for (const s of skills ?? []) {
    const key = s.category || 'Autres'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(s.name)
  }
  return [...groups].map(([category, names]) => ({ category, names }))
}

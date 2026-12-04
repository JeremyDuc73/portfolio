// Writes the content of the local database as a content release (content/release.json and content/uploads/). Every
// database that has not recorded this release yet applies it once at start-up, the production one included (see
// src/db/content-release.ts). A release replaces the about, the skills, the career and the projects where it is
// applied: export from a database that holds the latest content. Usage, in the backend container:
//   docker compose exec backend npx tsx scripts/export-content.ts [release id, default: the date and time]
import { chownSync, copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { db } from '../src/db/index.js'
import type { Release } from '../src/db/content-release.js'

const ROOT = resolve(import.meta.dirname, '..')
const CONTENT_DIR = resolve(ROOT, 'content')
const UPLOADS_DIR = resolve(CONTENT_DIR, 'uploads')
const id = process.argv[2] || new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', 'h')

// uploaded images are stored as /api/uploads/<file>: addresses to the local API are made relative, the others (the
// live site's, after import-from-live.ts) are kept as they are
const relative = (url: string) => url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/api\/uploads\/)/, '')
const uploadName = (url: string) => url.match(/^\/api\/uploads\/([^/]+)$/)?.[1]

type Row = Record<string, unknown>
const all = (sql: string, ...params: unknown[]) => db.prepare(sql).all(...params) as Row[]
const text = (value: unknown) => (typeof value === 'string' ? value : '')

const about = db.prepare('SELECT name, title, bio, location, email, github, linkedin FROM about WHERE id = 1').get() as Release['about']
const skills = all('SELECT id, name, level, category, description, sort_order FROM skills ORDER BY sort_order, id') as Release['skills']
const experience = all('SELECT id, role, company, period, description, sort_order FROM experience ORDER BY sort_order, id') as Release['experience']
const projects: Release['projects'] = all('SELECT * FROM projects ORDER BY sort_order, id').map((p) => ({
  id: Number(p.id),
  slug: text(p.slug),
  title: text(p.title),
  description: text(p.description),
  tags: JSON.parse(text(p.tags) || '[]'),
  image: relative(text(p.image)),
  github: text(p.github),
  demo: text(p.demo),
  featured: !!p.featured,
  sort_order: Number(p.sort_order),
  kind: text(p.kind),
  tagline: text(p.tagline),
  year: text(p.year),
  content: text(p.content),
  skill_ids: all('SELECT skill_id FROM project_skills WHERE project_id = ? ORDER BY skill_id', p.id).map((r) => Number(r.skill_id)),
  images: all('SELECT id, url, caption, sort_order FROM project_images WHERE project_id = ? ORDER BY sort_order, id', p.id)
    .map((i) => ({ id: Number(i.id), url: relative(text(i.url)), caption: text(i.caption), sort_order: Number(i.sort_order) })),
}))
const uploads = [...new Set(projects.flatMap((p) => [p.image, ...p.images.map((i) => i.url)]).map(uploadName))]
  .filter((name): name is string => !!name)
  .sort()

// the release's images, and only them
mkdirSync(UPLOADS_DIR, { recursive: true })
for (const name of readdirSync(UPLOADS_DIR)) if (!uploads.includes(name)) rmSync(resolve(UPLOADS_DIR, name))
for (const name of uploads) copyFileSync(resolve(ROOT, 'data', 'uploads', name), resolve(UPLOADS_DIR, name))
const release: Release = { id, about, skills, experience, projects, uploads }
writeFileSync(resolve(CONTENT_DIR, 'release.json'), JSON.stringify(release, null, 2) + '\n')

// in the container, the files are written as root: give them to the owner of the backend folder (the host's user)
const { uid, gid } = statSync(ROOT)
for (const path of [CONTENT_DIR, UPLOADS_DIR, resolve(CONTENT_DIR, 'release.json'), ...uploads.map((name) => resolve(UPLOADS_DIR, name))]) {
  chownSync(path, uid, gid)
}
console.log(`Release ${id}: ${projects.length} projects, ${skills.length} skills, ${experience.length} career steps, ${uploads.length} images`)

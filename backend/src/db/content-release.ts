// A content release: the site's content (about, skills, career, projects with their skills and images) prepared on a
// local copy and shipped with the code, in content/release.json and content/uploads/ (written by
// scripts/export-content.ts). It is applied once per database, at start-up: it replaces the about, the skills, the
// career and the projects, adds its images to data/uploads, then records its id in content_releases so that it never
// runs again there. The back office takes over from that point. The site texts (site_content), the settings and the
// admin password are never touched.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { db } from './index.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const CONTENT_DIR = resolve(ROOT, 'content')
const UPLOADS_DIR = resolve(ROOT, 'data', 'uploads')

type About = { name: string, title: string, bio: string, location: string, email: string, github: string, linkedin: string }
type Skill = { id: number, name: string, level: number, category: string, description: string, sort_order: number }
type Experience = { id: number, role: string, company: string, period: string, description: string, sort_order: number }
type Project = {
  id: number, slug: string, title: string, description: string, tags: string[], image: string, github: string, demo: string
  featured: boolean, sort_order: number, kind: string, tagline: string, year: string, content: string
  skill_ids: number[], images: { id: number, url: string, caption: string, sort_order: number }[]
}
export type Release = { id: string, about: About, skills: Skill[], experience: Experience[], projects: Project[], uploads: string[] }

export function applyContentRelease() {
  const file = resolve(CONTENT_DIR, 'release.json')
  if (!existsSync(file)) return
  try {
    db.exec('CREATE TABLE IF NOT EXISTS content_releases (id TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)')
    const release = JSON.parse(readFileSync(file, 'utf8')) as Release
    if (db.prepare('SELECT 1 FROM content_releases WHERE id = ?').get(release.id)) return

    // the images first, so that the database never points to a missing file (an image already there is kept)
    mkdirSync(UPLOADS_DIR, { recursive: true })
    for (const name of release.uploads) {
      if (name.includes('/') || name.includes('..')) throw new Error(`invalid image name: ${name}`)
      const target = resolve(UPLOADS_DIR, name)
      if (!existsSync(target)) copyFileSync(resolve(CONTENT_DIR, 'uploads', name), target)
    }

    db.transaction(() => {
      for (const table of ['project_images', 'project_skills', 'projects', 'skills', 'experience']) db.prepare(`DELETE FROM ${table}`).run()
      const a = release.about
      db.prepare('INSERT OR REPLACE INTO about (id, name, title, bio, location, email, github, linkedin) VALUES (1, ?, ?, ?, ?, ?, ?, ?)')
        .run(a.name, a.title, a.bio, a.location, a.email, a.github, a.linkedin)
      const skill = db.prepare('INSERT INTO skills (id, name, level, category, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
      for (const s of release.skills) skill.run(s.id, s.name, s.level, s.category, s.description, s.sort_order)
      const step = db.prepare('INSERT INTO experience (id, role, company, period, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
      for (const e of release.experience) step.run(e.id, e.role, e.company, e.period, e.description, e.sort_order)
      const project = db.prepare(`INSERT INTO projects (id, slug, title, description, tags, image, github, demo, featured, sort_order, kind, tagline, year, content)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      const projectSkill = db.prepare('INSERT INTO project_skills (project_id, skill_id) VALUES (?, ?)')
      const projectImage = db.prepare('INSERT INTO project_images (id, project_id, url, caption, sort_order) VALUES (?, ?, ?, ?, ?)')
      for (const p of release.projects) {
        project.run(p.id, p.slug, p.title, p.description, JSON.stringify(p.tags), p.image, p.github, p.demo, p.featured ? 1 : 0,
          p.sort_order, p.kind, p.tagline, p.year, p.content)
        for (const id of p.skill_ids) projectSkill.run(p.id, id)
        for (const image of p.images) projectImage.run(image.id, p.id, image.url, image.caption, image.sort_order)
      }
      db.prepare('INSERT INTO content_releases (id, applied_at) VALUES (?, ?)').run(release.id, Date.now())
    })()
    console.log(`✅ Content release ${release.id} applied: ${release.projects.length} projects, ${release.skills.length} skills, `
      + `${release.experience.length} career steps, ${release.uploads.length} images`)
  } catch (err) {
    // the site keeps its current content; the release is tried again at the next start
    console.error('[content] the content release could not be applied:', err instanceof Error ? err.message : err)
  }
}

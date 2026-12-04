// Copies the public content of the live site (about, skills, experience, projects, site texts) into the local
// database, to work on the site with real data. Images keep pointing to the live site; the admin password is
// left as it is. Usage, in the backend container:
//   docker compose exec backend npx tsx scripts/import-from-live.ts [https://jeremyduc.dev]
import { db, initDB } from '../src/db/index.js'

// what the public API returns (only the fields copied here)
type Skill = { id: number, name: string, level: number, category: string, description?: string, sort_order: number }
type Experience = { id: number, role: string, company: string, period: string, description: string, sort_order: number }
type About = {
  name: string, title: string, bio: string, location: string, email: string
  socials?: { github?: string, linkedin?: string }
  skills: Skill[], experience: Experience[]
}
type Project = {
  id: number, slug: string, title: string, description: string, tags?: string[], image?: string, github?: string, demo?: string
  featured: boolean, sort_order: number, kind?: string, tagline?: string, year?: string, content?: string
  skill_ids?: number[], images?: { id: number, url: string, caption?: string, sort_order: number }[]
}

const base = process.argv[2] || 'https://jeremyduc.dev'
async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${base}${path}`)
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`)
  return res.json() as Promise<T>
}

initDB()
const [about, projects, content] = await Promise.all([
  get<About>('/api/about'), get<Project[]>('/api/projects'), get<Record<string, string>>('/api/content'),
])

db.transaction(() => {
  for (const table of ['project_skills', 'project_images', 'projects', 'skills', 'experience', 'site_content']) {
    db.prepare(`DELETE FROM ${table}`).run()
  }
  db.prepare('INSERT OR REPLACE INTO about (id, name, title, bio, location, email, github, linkedin) VALUES (1, ?, ?, ?, ?, ?, ?, ?)')
    .run(about.name, about.title, about.bio, about.location, about.email, about.socials?.github ?? '', about.socials?.linkedin ?? '')
  const skill = db.prepare('INSERT INTO skills (id, name, level, category, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
  for (const s of about.skills) skill.run(s.id, s.name, s.level, s.category, s.description ?? '', s.sort_order)
  const experience = db.prepare('INSERT INTO experience (id, role, company, period, description, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
  for (const e of about.experience) experience.run(e.id, e.role, e.company, e.period, e.description, e.sort_order)
  const project = db.prepare(`INSERT INTO projects (id, slug, title, description, tags, image, github, demo, featured, sort_order, kind, tagline, year, content)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  const projectSkill = db.prepare('INSERT INTO project_skills (project_id, skill_id) VALUES (?, ?)')
  const projectImage = db.prepare('INSERT INTO project_images (id, project_id, url, caption, sort_order) VALUES (?, ?, ?, ?, ?)')
  for (const p of projects) {
    project.run(p.id, p.slug, p.title, p.description, JSON.stringify(p.tags ?? []), p.image ?? '', p.github ?? '', p.demo ?? '',
      p.featured ? 1 : 0, p.sort_order, p.kind ?? '', p.tagline ?? '', p.year ?? '', p.content ?? '')
    for (const id of p.skill_ids ?? []) projectSkill.run(p.id, id)
    for (const image of p.images ?? []) projectImage.run(image.id, p.id, image.url, image.caption ?? '', image.sort_order)
  }
  const text = db.prepare('INSERT INTO site_content (key, value) VALUES (?, ?)')
  for (const [key, value] of Object.entries(content)) text.run(key, String(value))
})()

console.log(`Imported from ${base}: ${about.skills.length} skills, ${about.experience.length} experience entries, ${projects.length} projects, ${Object.keys(content).length} texts`)

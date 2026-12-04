export interface Skill {
  id: number
  name: string
  level: number
  category: string
  sort_order: number
}

export interface Experience {
  id: number
  role: string
  company: string
  period: string
  description: string
  sort_order: number
}

export interface AboutData {
  name: string
  title: string
  bio: string
  location: string
  email: string
  socials: { github: string; linkedin: string }
  skills: Skill[]
  experience: Experience[]
}

export interface ProjectImage {
  id: number
  url: string
  caption: string
  sort_order: number
}

export interface ProjectSkill {
  id: number
  name: string
  category: string
}

export interface Project {
  id: number
  slug: string
  title: string
  description: string
  tags: string[]
  image: string
  github: string
  demo: string
  featured: boolean
  sort_order: number
  kind: string // what it is, above the title (« Jeu en ligne »)
  tagline: string // the hook line, under the title
  year: string
  content: string // the story of the project page: paragraphs, « ## » headings, « - » lists
  skill_ids?: number[]
  skills?: ProjectSkill[]
  images?: ProjectImage[]
}

export type SiteContent = Record<string, string>

export const getApiUrl = () => {
  const config = useRuntimeConfig()
  return import.meta.server
    ? (config.apiServerUrl || config.public.apiUrl)
    : config.public.apiUrl
}

// an image's address for the browser: full addresses stay as they are, the API's paths (« /api/uploads/… ») get the
// API's public address (never the Docker network's, even when rendering on the server)
export const useImageUrl = () => {
  const base = useRuntimeConfig().public.apiUrl
  return (url?: string | null) => {
    if (!url) return ''
    if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) return url
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`
  }
}

export const usePortfolioData = () => {
  const { data: aboutData } = useAsyncData<AboutData | null>(
    'portfolio-about',
    () => $fetch(`${getApiUrl()}/api/about`),
    { default: () => null }
  )

  const { data: projectsData } = useAsyncData<Project[]>(
    'portfolio-projects',
    () => $fetch(`${getApiUrl()}/api/projects`),
    { default: () => [] }
  )

  const { data: contentData } = useAsyncData<SiteContent>(
    'portfolio-content',
    () => $fetch(`${getApiUrl()}/api/content`),
    { default: () => ({}) }
  )

  const c = (key: string, fallback: string = '') => {
    return contentData.value?.[key] || fallback
  }

  return { aboutData, projectsData, contentData, c }
}

<!-- A project's page: the project in large, like the first one on the home page (name, pane, tagline, description,
     stack, links), then its story (the back office's « Récit » field) and its screenshots, and to finish the next
     project, set on the contact's stage. The same night as the home page, without the giant name. The folder keeps
     its French name: it is the address of the page (/projets/<slug>). -->
<template>
  <div class="page project-page">
    <div class="backdrop" aria-hidden="true" />

    <nav id="haut" class="topbar" aria-label="Navigation">
      <a class="back" :href="`/#${project.slug}`"><span aria-hidden="true">←</span> Tous les projets</a>
      <a class="weather"><i />La Plagne</a>
    </nav>

    <main>
      <article :id="project.slug" class="project lead">
        <div class="head">
          <div class="eyebrow">
            <template v-if="rank >= 0"><b>{{ pad2(rank + 1) }}</b><span>/ {{ pad2(projects.length) }}</span></template>
            <span v-if="project.kind">— {{ project.kind }}</span><span v-if="project.year">· {{ project.year }}</span>
          </div>
          <LetterTitle class="name" tag="h1" :text="project.title" />
        </div>
        <div class="pane">
          <div class="pane-glass"><div class="zoom"><img v-if="image" :src="image" :alt="`Capture de ${project.title}`" decoding="async"></div><i class="glare" /></div>
        </div>
        <div class="text">
          <div>
            <p v-if="project.tagline" class="tagline">{{ project.tagline }}</p>
            <p class="description">{{ project.description }}</p>
          </div>
          <div>
            <dl class="meta">
              <div v-if="stack.length"><dt>Stack</dt><dd>{{ stack.join(' · ') }}</dd></div>
              <div v-if="project.year"><dt>Année</dt><dd>{{ project.year }}</dd></div>
            </dl>
            <div class="links">
              <RollingLink v-if="project.demo" :href="project.demo" text="Voir le site" />
              <RollingLink v-if="project.github" :href="project.github" text="Le code" />
            </div>
          </div>
        </div>
      </article>

      <section v-if="blocks.length" class="story" aria-label="Le projet en détail">
        <div class="eyebrow"><b>Le projet</b><span>en détail</span></div>
        <div class="story-text">
          <template v-for="(b, i) in blocks" :key="i">
            <h2 v-if="b.type === 'heading'" class="lift" data-reveal>{{ b.text }}</h2>
            <ul v-else-if="b.type === 'list'" class="lift" data-reveal><li v-for="(item, j) in b.items" :key="j">{{ item }}</li></ul>
            <p v-else class="lift" data-reveal>{{ b.text }}</p>
          </template>
        </div>
      </section>

      <section v-if="screenshots.length" class="gallery" aria-label="Captures">
        <div class="eyebrow"><b>En images</b><span>{{ pad2(screenshots.length) }}</span></div>
        <figure v-for="img in screenshots" :key="img.id" class="lift" data-reveal>
          <div class="pane"><div class="pane-glass"><img :src="imageUrl(img.url)" :alt="img.caption || `Capture de ${project.title}`" decoding="async" loading="lazy"><i class="glare" /></div></div>
          <figcaption v-if="img.caption">{{ img.caption }}</figcaption>
        </figure>
      </section>
    </main>

    <!-- the end of the page: the next project in large, on the panorama's stage, and the contact -->
    <footer id="contact" class="contact">
      <template v-if="next">
        <div class="eyebrow"><span>Projet suivant</span><span v-if="next.kind">— {{ next.kind }}</span></div>
        <a class="next" :href="`/projets/${next.slug}`"><LetterTitle class="contact-title" :text="next.title" /></a>
      </template>
      <div class="contact-line">
        <span>Un projet en tête ?</span>
        <div class="contact-actions">
          <RollingLink v-if="email" class="write" :href="`mailto:${email}`" text="Écrire un message" />
          <RollingLink v-if="aboutData?.socials?.github" :href="aboutData.socials.github" text="GitHub" />
          <RollingLink v-if="aboutData?.socials?.linkedin" :href="aboutData.socials.linkedin" text="LinkedIn" />
        </div>
      </div>
      <div class="scene" aria-hidden="true" />
      <SiteFooter :name="name" />
    </footer>
    <CreditsDialog />
  </div>
</template>

<script setup lang="ts">
import { startPage } from '~/night/page.js'
import type { Project } from '~/composables/usePortfolioData'

const route = useRoute()
const slug = String(route.params.slug)
const { aboutData, projectsData } = usePortfolioData()
const imageUrl = useImageUrl()

// the project itself: a « not found » page for a project that does not exist or is not shown on the site
const { data, error } = await useAsyncData(`project-${slug}`, () => $fetch<Project>(`${getApiUrl()}/api/projects/${encodeURIComponent(slug)}`))
if (error.value || !data.value?.featured) {
  const notFound = !error.value || error.value.statusCode === 404
  throw createError({ statusCode: notFound ? 404 : 500, statusMessage: notFound ? 'Projet introuvable' : 'Le projet n\'a pas pu être chargé', fatal: true })
}
const project = computed(() => data.value as Project)

const projects = computed(() => shownProjects(projectsData.value))
const rank = computed(() => projects.value.findIndex((p) => p.slug === slug))
// the next one in the home page's order; after the last one, back to the first
const next = computed(() => {
  const list = projects.value
  if (list.length < 2) return null
  return list[(rank.value + 1) % list.length] ?? null
})
const name = computed(() => aboutData.value?.name || 'Jérémy Duc')
const email = computed(() => aboutData.value?.email || '')
const image = computed(() => imageUrl(project.value.image))
const stack = computed(() => projectStack(project.value, aboutData.value?.skills ?? []))
const blocks = computed(() => storyBlocks(project.value.content))
const screenshots = computed(() => (project.value.images ?? []).filter((img) => img.url))

useSeoMeta({
  title: () => `${project.value.title} · ${name.value}`,
  description: () => project.value.tagline || project.value.description,
  ogTitle: () => `${project.value.title} · ${name.value}`,
  ogDescription: () => project.value.tagline || project.value.description,
  ogImage: () => image.value || undefined,
})

let stop: (() => void) | null = null
onMounted(() => { stop = startPage({ starless: '.topbar, .project .eyebrow' }) })
onBeforeUnmount(() => stop?.())
</script>

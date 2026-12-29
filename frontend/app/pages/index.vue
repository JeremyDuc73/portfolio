<!-- The home page: a night window on La Plagne. The giant name rises behind the ridges, the projects scroll by in
     their panes, then the career, and the page lands on the panorama, at the contact. The text comes from the back
     office; the scene and the animations from night/page.js. -->
<template>
  <div class="page">
    <div class="backdrop" aria-hidden="true" />

    <!-- the visible giant name is drawn in the backdrop, behind the ridges (night/scenery.js); this title is for screen readers -->
    <header id="haut" class="intro" data-num="00" data-name="Intro">
      <div class="hero">
        <div class="hero-top"><span>Portfolio · {{ year }}</span><a class="weather"><i />La Plagne</a></div>
        <h1 class="hero-name">{{ name }}</h1>
        <div class="hero-text-block">
          <div>
            <p class="hero-text">{{ intro }}</p>
            <div class="contact-actions"><RollingLink class="write" href="/creation-de-sites" text="Faire créer votre site" /></div>
          </div>
          <ol class="toc">
            <li v-for="(p, i) in projects" :key="p.slug"><a :href="`#${p.slug}`"><span>{{ pad2(i + 1) }}</span>{{ p.title }}</a></li>
            <li><a href="#parcours"><span>—</span>Parcours</a></li>
            <li><a href="#contact"><span>—</span>Contact</a></li>
          </ol>
        </div>
      </div>
    </header>

    <main>
      <ProjectSection v-for="(p, i) in projects" :key="p.slug" :project="p" :index="i" :total="projects.length" :skills="aboutData?.skills ?? []" />
      <CareerSection :about="aboutData" />
    </main>

    <!-- contact: the text at the top, the panorama's stage below, the footer set on the darkest ridge -->
    <footer id="contact" class="contact" data-num="✉" data-name="Contact">
      <div class="eyebrow">Contact</div>
      <LetterTitle class="contact-title" :text="contactTitle" />
      <div class="contact-actions">
        <RollingLink v-if="email" class="write" :href="`mailto:${email}`" text="Écrire un message" />
        <RollingLink v-if="aboutData?.socials?.github" :href="aboutData.socials.github" text="GitHub" />
        <RollingLink v-if="aboutData?.socials?.linkedin" :href="aboutData.socials.linkedin" text="LinkedIn" />
      </div>
      <div class="scene" aria-hidden="true" />
      <SiteFooter :name="name" />
    </footer>

    <a v-if="projects.length" class="scroll-down" :href="`#${projects[0].slug}`"><span class="label">Voir les projets</span> <span class="arrow" aria-hidden="true">↓</span></a>
    <!-- hidden while on the intro (night/page.js removes .is-hidden further down) -->
    <div class="side-marker is-hidden" aria-hidden="true"><b>00</b><span>Intro</span></div>
    <CreditsDialog />
  </div>
</template>

<script setup lang="ts">
import { startPage } from '~/night/page.js'

const { aboutData, projectsData, c } = usePortfolioData()

const year = new Date().getFullYear()
const name = computed(() => aboutData.value?.name || 'Jérémy Duc')
const email = computed(() => aboutData.value?.email || '')
const projects = computed(() => shownProjects(projectsData.value))
const intro = computed(() => c('intro_text', DEFAULT_TEXTS.intro_text))
const contactTitle = computed(() => c('contact_title', DEFAULT_TEXTS.contact_title))
// the job, in the tab title (back office: Intro)
const job = computed(() => aboutData.value?.title?.trim() || 'développeur web')

useSeoMeta({
  title: () => `${name.value} · ${job.value}`,
  description: () => intro.value,
  ogTitle: () => `${name.value} · ${job.value}`,
  ogDescription: () => intro.value,
})

let stop: (() => void) | null = null
onMounted(() => { stop = startPage({ name: name.value }) })
onBeforeUnmount(() => stop?.())
</script>

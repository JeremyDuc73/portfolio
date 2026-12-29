<!-- The page for clients: what the site of a shop, a restaurant or a rental can be, shown by sites already online, then
     how it goes, who builds it and the contact. Same night as the home page; the giant words that rise behind the
     ridges are « Votre site ». Its content is in utils/offer.ts. The file keeps its French name: it is the page's
     address. -->
<template>
  <div class="page offer-page">
    <div class="backdrop" aria-hidden="true" />

    <!-- « Votre site », in giant letters, is drawn in the backdrop, behind the ridges (night/scenery.js) -->
    <header id="haut" class="intro" data-num="00" data-name="Intro">
      <div class="hero">
        <div class="hero-top"><a class="back" href="/"><span aria-hidden="true">←</span> {{ name }}</a><a class="weather"><i />La Plagne</a></div>
        <div class="hero-text-block">
          <div>
            <h1 class="hero-text">Je crée des sites pour les commerces, les restaurants, les loueurs et les associations, à Lyon et à La Plagne.</h1>
            <div class="contact-actions"><RollingLink v-if="email" class="write" :href="contactLink(email)" text="Écrire un message" /></div>
          </div>
          <ol class="toc">
            <li v-for="(r, i) in REFERENCES" :key="r.slug"><a :href="`#${r.slug}`"><span>{{ pad2(i + 1) }}</span>{{ r.title }}</a></li>
            <li><a href="#offre"><span>—</span>L'offre</a></li>
          </ol>
        </div>
      </div>
    </header>

    <main>
      <!-- the first site in large, like the lead project of the home page -->
      <section :id="lead.slug" class="project lead reference" data-num="01" :data-name="lead.title">
        <div class="head">
          <div class="eyebrow"><b>01</b><span>/ {{ pad2(REFERENCES.length) }}</span><span>— {{ lead.kind }}</span></div>
          <LetterTitle class="name" :text="lead.title" />
        </div>
        <SitePanes :site="lead" />
        <div class="text">
          <p class="tagline">{{ lead.text }}</p>
          <div>
            <dl class="meta"><div><dt>Réalisé</dt><dd>Comme les quatre suivants, à l'agence LesBonsTech, où je suis développeur en alternance.</dd></div></dl>
            <div class="links"><RollingLink :href="lead.url" text="Voir le site" /></div>
          </div>
        </div>
      </section>

      <!-- the others, set at different sizes, two by two -->
      <section class="references" aria-label="D'autres sites en ligne">
        <article v-for="(r, i) in others" :id="r.slug" :key="r.slug" class="reference lift" data-reveal :data-num="pad2(i + 2)" :data-name="r.title">
          <SitePanes :site="r" lazy />
          <div class="eyebrow"><b>{{ pad2(i + 2) }}</b><span>/ {{ pad2(REFERENCES.length) }}</span><span>— {{ r.kind }}</span></div>
          <h2>{{ r.title }}</h2>
          <p class="description">{{ r.text }}</p>
          <div class="links"><RollingLink :href="r.url" text="Voir le site" /></div>
        </article>
      </section>

      <!-- the offer on the left, the steps on the right: the layout of the career section -->
      <section id="offre" class="career offer" data-num="—" data-name="L'offre" data-reveal>
        <div class="career-head">
          <div class="eyebrow"><span>Votre projet</span></div>
          <LetterTitle class="name" :text="'On fait\ncomment\u202f?'" />
        </div>
        <div class="career-intro">
          <p class="tagline">Un site fait pour vous, que vous modifiez sans moi.</p>
          <dl class="stack">
            <div v-for="s in SERVICES" :key="s.name"><dt>{{ s.name }}</dt><dd>{{ s.text }}</dd></div>
            <div v-if="PRICE"><dt>Prix</dt><dd>{{ PRICE }}</dd></div>
            <div v-if="DELAY"><dt>Délai</dt><dd>{{ DELAY }}</dd></div>
          </dl>
        </div>
        <ol class="timeline" data-reveal>
          <li v-for="s in STEPS" :key="s.title" class="step lift" data-reveal>
            <h3>{{ s.title }}</h3>
            <p class="detail">{{ s.text }}</p>
          </li>
        </ol>
      </section>

      <!-- who builds it, and the proof by the numbers -->
      <section id="qui" class="maker" data-num="—" data-name="Qui je suis">
        <div class="maker-text lift" data-reveal>
          <div class="eyebrow"><span>Qui je suis</span></div>
          <p class="tagline">{{ name }}. J'ai grandi à La Plagne et je vis à Lyon.</p>
          <p class="description">Développeur en alternance à l'agence LesBonsTech, je crée aussi des sites à mon compte, avec ma micro-entreprise.</p>
          <div class="links"><RollingLink href="/#parcours" text="Mon parcours" /></div>
        </div>
        <div class="figures">
          <div class="eyebrow lift" data-reveal><b>HoloPocket</b><span>— le jeu en ligne que je développe sur mon temps libre</span></div>
          <p v-for="f in HOLOPOCKET_FIGURES" :key="f.label" class="figure-line" data-reveal>
            <span class="visually-hidden">{{ f.value }} {{ f.label }}</span>
            <LetterTitle class="figure-value" tag="span" :text="f.value" aria-hidden="true" /><span class="figure-label" aria-hidden="true">{{ f.label }}</span>
          </p>
          <div class="links lift" data-reveal><RollingLink href="/projets/holopocket" text="Voir le projet" /></div>
        </div>
      </section>
    </main>

    <footer id="contact" class="contact" data-num="✉" data-name="Contact">
      <div class="eyebrow">Contact</div>
      <LetterTitle class="contact-title" :text="'Parlons de\nvotre site'" />
      <div class="contact-actions">
        <RollingLink v-if="email" class="write" :href="contactLink(email)" :text="email" />
        <RollingLink v-if="aboutData?.socials?.linkedin" :href="aboutData.socials.linkedin" text="LinkedIn" />
      </div>
      <div class="scene" aria-hidden="true" />
      <SiteFooter :name="name" />
    </footer>

    <a class="scroll-down" :href="`#${lead.slug}`"><span class="label">Voir les sites</span> <span class="arrow" aria-hidden="true">↓</span></a>
    <div class="side-marker is-hidden" aria-hidden="true"><b>00</b><span>Intro</span></div>
    <CreditsDialog />
  </div>
</template>

<script setup lang="ts">
import { startPage } from '~/night/page.js'

const { aboutData } = usePortfolioData()

const name = computed(() => aboutData.value?.name || 'Jérémy Duc')
const email = computed(() => aboutData.value?.email || '')
const lead = REFERENCES[0]!
const others = REFERENCES.slice(1)

const title = () => `Création de sites internet à Lyon et La Plagne · ${name.value}`
const description = 'Sites vitrines, boutiques en ligne et sites sur mesure pour les commerces, les restaurants, les loueurs et les associations, à Lyon et à La Plagne.'
// the picture shown when the page is sent by message: its first screen (public/references/partage.jpg)
const picture = `${useRequestURL().origin}/references/partage.jpg`
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogImage: picture, twitterCard: 'summary_large_image' })

let stop: (() => void) | null = null
onMounted(() => { stop = startPage({ name: 'Votre site' }) })
onBeforeUnmount(() => stop?.())
</script>

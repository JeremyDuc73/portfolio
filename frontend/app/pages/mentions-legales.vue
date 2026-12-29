<!-- The legal notice: who publishes the site and who hosts it (utils/legal.ts). A line still empty shows
     « à compléter ». The file keeps its French name: it is the page's address. -->
<template>
  <div class="page">
    <div class="backdrop" aria-hidden="true" />

    <nav id="haut" class="topbar" aria-label="Navigation">
      <a class="back" href="/"><span aria-hidden="true">←</span> {{ name }}</a>
      <a class="weather"><i />La Plagne</a>
    </nav>

    <main class="legal" data-reveal>
      <LetterTitle class="contact-title" tag="h1" :text="'Mentions\nlégales'" />
      <dl>
        <div v-for="line in lines" :key="line.name">
          <dt>{{ line.name }}</dt>
          <dd :class="{ missing: !line.text }">{{ line.text || 'à compléter' }}</dd>
        </div>
      </dl>
    </main>
    <CreditsDialog />
  </div>
</template>

<script setup lang="ts">
import { startPage } from '~/night/page.js'

const { aboutData } = usePortfolioData()

const name = computed(() => aboutData.value?.name || 'Jérémy Duc')
const lines = computed(() => [
  { name: 'Éditeur', text: `${name.value} EI, entrepreneur individuel, directeur de la publication` },
  { name: 'Adresse', text: LEGAL.address },
  { name: 'Téléphone', text: LEGAL.phone },
  { name: 'E-mail', text: aboutData.value?.email || '' },
  { name: 'SIRET', text: LEGAL.siret },
  { name: 'Hébergeur', text: HOST },
  { name: 'Vos données', text: 'Ce site ne mesure pas son audience et ne dépose aucun cookie publicitaire. La météo de La Plagne est demandée à Open-Meteo par votre navigateur.' },
])

useSeoMeta({ title: () => `Mentions légales · ${name.value}`, robots: 'noindex' })

let stop: (() => void) | null = null
onMounted(() => { stop = startPage({ starless: '.topbar, .legal' }) })
onBeforeUnmount(() => stop?.())
</script>

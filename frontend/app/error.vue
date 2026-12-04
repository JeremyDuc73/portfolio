<!-- Page not found (or an error): the same night as the rest of the site, a single screen. -->
<template>
  <NuxtLayout>
    <div class="page">
      <div class="backdrop" aria-hidden="true" />
      <main class="maintenance" data-reveal>
        <div class="eyebrow"><span>{{ error?.statusCode === 404 ? 'Erreur 404' : 'Erreur' }}</span></div>
        <LetterTitle class="contact-title" tag="h1" :text="error?.statusCode === 404 ? 'Page\nintrouvable' : 'Un souci\nde notre côté'" />
        <p>{{ error?.statusCode === 404 ? 'Cette page n\'existe pas, ou plus.' : 'La page n\'a pas pu s\'afficher. Réessayez dans un moment.' }}</p>
        <div class="contact-actions"><RollingLink href="/" text="Revenir à l'accueil" /></div>
      </main>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import { startPage } from '~/night/page.js'

const props = defineProps<{ error: NuxtError | null }>()

useSeoMeta({ title: () => (props.error?.statusCode === 404 ? 'Page introuvable' : 'Erreur') + ' · Jérémy Duc', robots: 'noindex' })

let stop: (() => void) | null = null
onMounted(() => { stop = startPage({ starless: '.maintenance' }) })
onBeforeUnmount(() => stop?.())
</script>

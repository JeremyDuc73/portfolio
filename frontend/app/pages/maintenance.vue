<!-- The site under maintenance (a back office setting): the same night, a single screen. -->
<template>
  <div class="page">
    <div class="backdrop" aria-hidden="true" />
    <main class="maintenance" data-reveal>
      <div class="eyebrow"><span>Maintenance</span></div>
      <LetterTitle class="contact-title" tag="h1" :text="'De retour\ntrès vite'" />
      <p>{{ message }}</p>
    </main>
  </div>
</template>

<script setup lang="ts">
import { startPage } from '~/night/page.js'

const { data } = await useAsyncData('maintenance', () => $fetch<{ maintenance_message?: string }>(`${getApiUrl()}/api/maintenance`).catch(() => null))
const message = computed(() => data.value?.maintenance_message || 'Le site est en maintenance. Il revient dans un moment.')

useSeoMeta({ title: 'Maintenance · Jérémy Duc', robots: 'noindex' })

let stop: (() => void) | null = null
onMounted(() => { stop = startPage({ starless: '.maintenance' }) })
onBeforeUnmount(() => stop?.())
</script>

<!-- The public site: the night over La Plagne. Each page has its backdrop (.backdrop), filled by app/night/page.js. -->
<template>
  <div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import 'lenis/dist/lenis.css'
import '~/assets/css/night.css'

// the public site's fonts, preloaded: the arrival waits for them before raising the giant name
useHead({
  link: ['big-shoulders-display-latin', 'instrument-sans-latin'].map((f) => ({ rel: 'preload', as: 'font', type: 'font/woff2', href: `/fonts/${f}.woff2`, crossorigin: '' })),
})
</script>

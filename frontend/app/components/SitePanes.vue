<!-- A site shown twice, whole: on a computer in a large pane (a link to the site), and on a phone in a narrow one set in
     front of its corner (night.css: .site-panes). -->
<template>
  <div class="site-panes">
    <a class="pane" :href="site.url" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
      <div class="pane-glass"><div class="zoom"><img :src="`/references/${site.slug}.webp`" alt="" decoding="async" :loading="lazy ? 'lazy' : undefined"></div><i class="glare" /></div>
    </a>
    <div class="pane phone" aria-hidden="true">
      <div class="pane-glass"><img :src="`/references/${site.slug}-mobile.webp`" alt="" decoding="async" :loading="lazy ? 'lazy' : undefined"><i class="glare" /></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Reference } from '~/utils/offer'

defineProps<{ site: Reference, lazy?: boolean }>()
</script>

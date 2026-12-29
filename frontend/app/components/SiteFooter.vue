<!-- The footer: a single line, set on a band of night (night.css: .site-footer). The sources of the relief, the peaks,
     the stars and the weather are in the « Crédits » dialog (components/CreditsDialog.vue). -->
<template>
  <div class="site-footer">
    <span>© {{ year }} {{ name }} · Lyon · La Plagne</span>
    <span class="footer-links"><a href="/mentions-legales">Mentions légales</a><button class="open-credits" type="button">Crédits</button><a href="#haut">Revenir en haut ↑</a></span>
  </div>
</template>

<script setup lang="ts">
defineProps<{ name: string }>()

const year = new Date().getFullYear()
</script>

<!-- A link whose text rolls upwards on hover (night.css: .roll), followed by an arrow: « → » to a page of the site,
     « ↗ » elsewhere. Links to another site open in a new tab. -->
<template>
  <a :href="href" :target="external ? '_blank' : undefined" :rel="external ? 'noopener' : undefined" :class="{ internal }"><span class="roll"><span :data-t="text">{{ text }}</span></span> <span aria-hidden="true">{{ arrow ?? (internal ? '→' : '↗') }}</span></a>
</template>

<script setup lang="ts">
const props = defineProps<{ href: string, text: string, arrow?: string }>()

const external = computed(() => /^https?:\/\//.test(props.href))
const internal = computed(() => props.href.startsWith('/'))
</script>

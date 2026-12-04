<!-- A big title split into letters, each one in a mask, so that they rise one by one when its section reaches the
     screen (night.css: .word, .char; the .seen class is set by night/page.js). Screen readers read the whole title
     (aria-label), not the letters. A « \n » in the text starts a new line. -->
<template>
  <component :is="tag" :aria-label="readable" :style="{ '--lmax': longest }">
    <template v-for="(line, i) in lines" :key="i">
      <br v-if="i">
      <template v-for="(word, j) in line" :key="j">{{ j ? ' ' : '' }}<span class="word" aria-hidden="true"><span v-for="l in word" :key="l.k" class="char"><span :style="{ '--k': l.k }">{{ l.t }}</span></span></span></template>
    </template>
  </component>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ text: string, tag?: string }>(), { tag: 'h2' })

// the lines, their words, and for each letter its rank in the title (--k: the delay of its rise)
const lines = computed(() => {
  let k = 0
  return props.text.split('\n').map((line) => line.trim().split(/[ \t\r]+/).filter(Boolean).map((word) => [...word].map((t) => ({ t, k: k++ }))))
})
const readable = computed(() => props.text.replace(/\s+/g, ' ').trim())
// the longest word: night.css shrinks a title with a word that would not fit on the screen
const longest = computed(() => Math.max(1, ...lines.value.flat().map((word) => word.length)))
</script>

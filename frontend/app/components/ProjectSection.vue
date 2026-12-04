<!-- A project on the home page, one screen each: the index and the kind of project, the giant name, the screenshot in
     its pane (it leads to the project page), the tagline, the description, the stack and the links. The first project
     is the lead (pane across the full width); after it, the pane switches sides. -->
<template>
  <section :id="project.slug" class="project" :class="layout" :data-num="pad2(index + 1)" :data-name="project.title">
    <div class="head">
      <div class="eyebrow"><b>{{ pad2(index + 1) }}</b><span>/ {{ pad2(total) }}</span><span v-if="project.kind">— {{ project.kind }}</span></div>
      <LetterTitle class="name" :text="project.title" />
    </div>
    <a class="pane" :href="page" tabindex="-1" aria-hidden="true">
      <div class="pane-glass"><div class="zoom"><img v-if="image" :src="image" alt="" decoding="async" loading="lazy"></div><i class="glare" /></div>
    </a>
    <div class="text">
      <div>
        <p v-if="project.tagline" class="tagline">{{ project.tagline }}</p>
        <p class="description">{{ project.description }}</p>
      </div>
      <div>
        <dl v-if="stack.length" class="meta"><div><dt>Stack</dt><dd>{{ stack.join(' · ') }}</dd></div></dl>
        <div class="links">
          <RollingLink :href="page" text="Le projet en détail" />
          <RollingLink v-if="project.demo" :href="project.demo" text="Voir le site" />
          <RollingLink v-if="project.github" :href="project.github" text="Le code" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Project, Skill } from '~/composables/usePortfolioData'

const props = defineProps<{ project: Project, index: number, total: number, skills: Skill[] }>()

const imageUrl = useImageUrl()
const image = computed(() => imageUrl(props.project.image))
const page = computed(() => `/projets/${props.project.slug}`)
const layout = computed(() => (props.index === 0 ? 'lead' : props.index % 2 === 0 ? 'inverse' : ''))
const stack = computed(() => shortStack(projectStack(props.project, props.skills)))
</script>

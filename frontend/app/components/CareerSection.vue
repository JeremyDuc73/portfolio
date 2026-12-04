<!-- The career section, after the projects: the introduction text and the stack (back office: « Parcours » and
     « Compétences »), then the timeline of studies and jobs, from the latest to the oldest. -->
<template>
  <section id="parcours" class="career" data-num="—" data-name="Parcours" data-reveal>
    <div class="career-head">
      <div class="eyebrow"><span>Formation et expérience</span></div>
      <LetterTitle class="name" :text="title" />
    </div>
    <div class="career-intro">
      <p v-if="about?.bio" class="tagline">{{ about.bio }}</p>
      <dl v-if="groups.length" class="stack">
        <div v-for="g in groups" :key="g.category"><dt>{{ g.category }}</dt><dd>{{ g.names.join(' · ') }}</dd></div>
      </dl>
    </div>
    <ol class="timeline" data-reveal>
      <li v-for="step in steps" :key="step.id" class="step lift" :class="{ ongoing: isOngoing(step.period) }" data-reveal>
        <span class="period">{{ step.period }}</span>
        <h3>{{ step.role }}</h3>
        <p v-if="step.company" class="place">{{ step.company }}</p>
        <p v-if="step.description" class="detail">{{ step.description }}</p>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import type { AboutData } from '~/composables/usePortfolioData'

const props = withDefaults(defineProps<{ about: AboutData | null, title?: string }>(), { title: 'Parcours' })

const groups = computed(() => stackByCategory(props.about?.skills))
const steps = computed(() => careerSteps(props.about?.experience))
</script>

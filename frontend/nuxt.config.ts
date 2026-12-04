import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  devtools: { enabled: process.env.NODE_ENV === 'development' },

  modules: [
    '@nuxt/fonts',
    '@nuxt/eslint',
  ],

  // Tailwind is only used by the back office (assets/css/admin.css, imported by pages/admin.vue); the public site has
  // its own stylesheet (assets/css/night.css, imported by layouts/default.vue)
  vite: {
    plugins: [
      tailwindcss(),
    ],
    optimizeDeps: {
      include: [
        'lenis',
        'lucide-vue-next',
      ],
    },
  },

  // the back office's fonts, served by the site (no call to Google on each visit). The public site's fonts are in
  // public/fonts, declared by night.css.
  fonts: {
    families: [
      { name: 'Inter', provider: 'google', weights: [300, 400, 500, 600, 700, 800, 900] },
      { name: 'Space Grotesk', provider: 'google', weights: [300, 400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500, 600, 700] },
    ],
  },

  // the old site's addresses
  routeRules: {
    '/projects/**': { redirect: { to: '/projets/**', statusCode: 301 } },
    '/skills/**': { redirect: { to: '/#parcours', statusCode: 301 } },
  },

  runtimeConfig: {
    apiServerUrl: process.env.NUXT_API_SERVER_URL || 'http://localhost:11501',
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:11501',
    },
  },

  app: {
    head: {
      title: 'Jérémy Duc · développeur web',
      htmlAttrs: { lang: 'fr' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Jérémy Duc, développeur web full-stack entre Lyon et La Plagne : des applications web aux jeux en ligne, de l\'API à l\'interface.' },
        { name: 'theme-color', content: '#070a12' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'fr_FR' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
      // before the first paint: the elements that appear with an animation wait hidden, but only when JavaScript
      // runs (without it, everything stays visible)
      script: [
        { innerHTML: 'document.documentElement.classList.add(\'js\')' },
      ],
    },
  },

  compatibilityDate: '2025-07-15',
})

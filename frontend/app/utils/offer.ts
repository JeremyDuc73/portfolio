// The content of the client page (pages/creation-de-sites.vue): the sites shown as references, what is on offer, how
// a project goes and HoloPocket's figures. The captures are in public/references/. They all have the same ratio, with a
// band of the site's own colour at the top: a pane hides the first 5 % of its image, which would cut the site's menu.

export interface Reference {
  slug: string // the capture's name: /references/<slug>.webp, and <slug>-mobile.webp for the phone
  title: string
  kind: string
  text: string
  url: string
}

// built at the LesBonsTech agency, in a team: the page says so, once, under the first one
export const REFERENCES: Reference[] = [
  {
    slug: 'tonton-bun',
    title: 'Tonton Bun',
    kind: 'Restaurant',
    text: 'Une cantine vietnamienne à Paris : la carte, les recettes et la commande à retirer sur place.',
    url: 'https://tontonbun.fr/',
  },
  {
    slug: 'agglo-villefranche',
    title: 'Agglo Villefranche',
    kind: 'Collectivité',
    text: 'Démarches, agenda, carte interactive : le site d\'une agglomération de 18 communes et 73\u202f000 habitants.',
    url: 'https://www.agglo-villefranche.fr/',
  },
  {
    slug: 'blog-europcar',
    title: 'Blog Europcar',
    kind: 'Blog',
    text: 'Les conseils de voyage et les idées de road trip d\'Europcar, en plusieurs langues.',
    url: 'https://www.europcar.fr/editorial',
  },
  {
    slug: 'balance-ton-crabe',
    title: 'Balance Ton Crabe',
    kind: 'Boutique en ligne',
    text: 'Le site et la boutique du livre de Camille Pelegriny.',
    url: 'https://balancetoncrabe.fr/',
  },
  {
    slug: 'jean-claude-michel',
    title: 'Jean-Claude Michel',
    kind: 'Boutique en ligne',
    text: 'Le site et la boutique de son livre, «\u00a0À l\'ancienne… ou pas\u00a0».',
    url: 'https://jeanclaude-michel.fr/',
  },
]

// the price and the delay appear on the page once they are filled in (« À partir de 900 € », « Trois semaines »…);
// until then, the quote step is the only one to speak of them
export const PRICE = ''
export const DELAY = ''

export const SERVICES = [
  { name: 'Vitrine', text: 'Votre activité, vos horaires, vos tarifs et comment vous joindre.' },
  { name: 'Boutique', text: 'Vendre en ligne, avec livraison ou retrait sur place.' },
  { name: 'Sur mesure', text: 'Réservation, espace client, outil pour votre équipe.' },
  { name: 'Reprise', text: 'Un site lent, vieilli ou piraté, remis en état puis entretenu.' },
]

export const STEPS = [
  { title: 'On en parle', text: 'De votre activité et de ce que le site doit faire. À Lyon, à La Plagne ou à distance.' },
  { title: 'Vous recevez un devis', text: 'Le prix et la date, avant de vous engager.' },
  { title: 'Vous voyez le site avancer', text: 'Sur une adresse privée. Vous regardez, vous demandez, je corrige.' },
  { title: 'Le site est en ligne', text: 'Je m\'occupe du nom de domaine et de l\'hébergement, et je vous montre comment modifier vos pages.' },
  { title: 'Et ensuite', text: 'Mises à jour, sauvegardes, retouches : je reste joignable.' },
]

// read from the production database on 29 December 2026, three months to the day after the opening (29 September):
// 35,221 accounts and 15,365 players over 24 hours, rounded down. HoloPocket's own block takes its text from the back
// office: update both.
export const HOLOPOCKET_FIGURES = [
  { value: '35\u202f000', label: 'inscrits en trois mois' },
  { value: '15\u202f000', label: 'joueurs par jour' },
]

// the message a client starts from, already open in their mail software (Outlook only breaks lines on « \r\n »)
const MESSAGE = ['Bonjour,', '', 'Mon activité : ', 'Ce que le site doit faire : ', 'Pour quand : ', ''].join('\r\n')
export const contactLink = (email: string) =>
  `mailto:${email}?subject=${encodeURIComponent('Un site pour mon activité')}&body=${encodeURIComponent(MESSAGE)}`

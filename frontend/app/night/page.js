// The night scene of a page and its animations, ported from the prototype (portfolio-maquettes/neige): the real
// panorama of La Plagne, the starry sky at the time of the visit, the real moon, the giant name rising behind the
// ridges (home page and client page), live weather, smooth scrolling, the project panes, sections appearing, and the
// side marker. The page (Vue) writes the text; this module only animates it, and fills the backdrop (.backdrop, empty
// in the template). startPage() returns a function that stops everything when the page unmounts.
import Lenis from 'lenis'
import { createPanorama, createNameRise, magnetize, createTilt } from './scenery.js'
import { createMoon } from './moon.js'
import { createSky } from './sky.js'

const WEATHER = 'https://api.open-meteo.com/v1/forecast?latitude=45.5069&longitude=6.6779&elevation=1970&current=temperature_2m,weather_code,snowfall,is_day,cloud_cover&timezone=Europe%2FParis'

// La Plagne's weather, kept ten minutes from one page to the next
async function laPlagneWeather() {
  try {
    const kept = JSON.parse(sessionStorage.getItem('laplagne-weather') || 'null')
    if (kept && Date.now() - kept.t < 600000) return kept.c
  } catch { /* storage unavailable: ask again */ }
  const { current } = await (await fetch(WEATHER)).json()
  try { sessionStorage.setItem('laplagne-weather', JSON.stringify({ t: Date.now(), c: current })) } catch { /* same */ }
  return current
}

// name: the giant words that rise (the name on the home page, « Votre site » on the client page); without them, the
// scene only has the sky, the moon and the panorama. starless: the first screen's texts under which no star is drawn.
export function startPage({ name = null, starless } = {}) {
  const ac = new AbortController()
  const { signal } = ac
  const cleanups = []
  let stopped = false
  const html = document.documentElement

  async function start() {
    const mobile = matchMedia('(max-width: 760px)').matches
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    // the name must rise in its real font; the project screenshots may finish loading afterwards
    await Promise.all(['900 80px "Big Shoulders Display"', '500 16px "Instrument Sans"'].map((f) => document.fonts.load(f).catch(() => null)))
    if (stopped) return

    const backdrop = document.querySelector('.backdrop')
    const pano = createPanorama(backdrop, { mobile })
    const nameRise = name ? createNameRise(backdrop, name) : null
    const moon = createMoon(backdrop)
    const sky = createSky(backdrop, { reduce, starless })
    cleanups.push(() => sky.destroy())
    sky.draw(pano.geometry())
    if (!reduce) magnetize(document.querySelectorAll('.links a, .contact-actions a, .scroll-down, .topbar a'), signal)
    const tilt = createTilt(document.querySelectorAll('.project .name, .career .name, .contact-title'))
    cleanups.push(() => tilt.destroy())

    // the panes: the screenshot and the glare move with scrolling
    const panes = [...document.querySelectorAll('.pane')].filter((el) => el.querySelector('.pane-glass img') && el.querySelector('.glare'))
    const glares = panes.map((el) => el.querySelector('.glare'))
    const images = panes.map((el) => el.querySelector('.pane-glass img'))
    const written = panes.map(() => ({ img: '', glare: '' }))
    let paneRects = []
    let docHeight = html.scrollHeight
    const firstTitle = document.querySelector('.project .name')
    function measure() {
      docHeight = html.scrollHeight
      paneRects = panes.map((el) => { const r = el.getBoundingClientRect(); return { y0: r.top + scrollY, y1: r.bottom + scrollY } })
      pano.measure()
      nameRise?.measure(firstTitle ? firstTitle.getBoundingClientRect().top + scrollY : undefined)
    }
    measure()
    const interval = setInterval(measure, 1500)
    cleanups.push(() => clearInterval(interval))
    window.addEventListener('resize', measure, { signal })
    // the sky is redrawn when the width changes (or the height by a lot: a phone being turned), not when the phone's
    // address bar shows or hides while scrolling
    let skyWidth = innerWidth, skyHeight = innerHeight, skyTimer = 0
    window.addEventListener('resize', () => {
      clearTimeout(skyTimer)
      skyTimer = setTimeout(() => {
        if (innerWidth === skyWidth && Math.abs(innerHeight - skyHeight) < 150) return
        skyWidth = innerWidth
        skyHeight = innerHeight
        pano.measure()
        sky.draw(pano.geometry())
      }, 250)
    }, { signal })
    cleanups.push(() => clearTimeout(skyTimer))

    // ---------- smooth scrolling (the wheel is smoothed; with a finger, scrolling stays native)
    const lenis = reduce ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 })
    if (lenis) cleanups.push(() => lenis.destroy())
    for (const a of document.querySelectorAll('a[href^="#"]')) {
      a.addEventListener('click', (e) => {
        const target = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))
        if (!target) return
        e.preventDefault()
        history.replaceState(null, '', a.getAttribute('href') === '#haut' ? location.pathname : a.getAttribute('href'))
        if (lenis) lenis.scrollTo(target, { duration: 1.6 })
        else target.scrollIntoView({ behavior: 'smooth' })
      }, { signal })
    }

    // ---------- credits: the sources dialog, opened from the footer. A click outside the dialog closes it; smooth
    // scrolling stops while it is open (the wheel would scroll the page underneath)
    const credits = document.querySelector('dialog.credits')
    if (credits) {
      for (const b of document.querySelectorAll('.open-credits')) {
        b.addEventListener('click', () => {
          credits.showModal()
          lenis?.stop()
        }, { signal })
      }
      credits.addEventListener('click', (e) => { if (e.target === credits) credits.close() }, { signal })
      credits.addEventListener('close', () => lenis?.start(), { signal })
    }

    // ---------- gaze: with the mouse, the layers shift a little, the near ones more (from -1 to 1)
    let gaze = 0, gazeTarget = 0
    if (!reduce) {
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') gazeTarget = (e.clientX / innerWidth) * 2 - 1
      }, { passive: true, signal })
      document.addEventListener('mouseleave', () => { gazeTarget = 0 }, { signal })
    }

    // ---------- sections and elements marked data-reveal appear; side marker at the bottom left.
    // Appearances wait for the arrival (below): on a project page, the top of the page is already on screen, and its
    // animations would start during the first paint.
    const reveal = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) en.target.classList.add('seen')
    }, { threshold: 0.18 })
    cleanups.push(() => reveal.disconnect())
    const contact = document.querySelector('.contact')
    const landing = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (en.isIntersecting) en.target.classList.add('seen')
        pano.names(en.isIntersecting)
      }
    }, { threshold: 0.3 })
    cleanups.push(() => landing.disconnect())
    const observe = () => {
      document.querySelectorAll('.project, [data-reveal]').forEach((el) => reveal.observe(el))
      if (contact) landing.observe(contact)
    }
    const marker = document.querySelector('.side-marker')
    if (marker) {
      const follow = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue
          marker.querySelector('b').textContent = en.target.dataset.num
          marker.querySelector('span').textContent = en.target.dataset.name
          marker.classList.toggle('is-hidden', en.target.dataset.num === '00')
        }
      }, { rootMargin: '-48% 0px -48% 0px' })
      document.querySelectorAll('[data-num]').forEach((s) => follow.observe(s))
      cleanups.push(() => follow.disconnect())
    }

    // ---------- arrival: the name rises behind the ridges, then the moonlit rim traces itself along them.
    // It waits until the screen is drawn: the first paint (panorama, project screenshots) takes up to 300 ms on a
    // small graphics card, and an animation started meanwhile would stutter. It waits for four fast frames in a row
    // (two seconds at most); on a good computer, that is 70 ms.
    const begin = performance.now()
    let previous = begin, fast = 0, rimTimer = 0
    const wait = (now) => {
      if (stopped) return
      fast = now - previous < 25 ? fast + 1 : 0
      previous = now
      if (fast < 4 && now - begin < 2000) return requestAnimationFrame(wait)
      html.classList.add('arrived')
      observe()
      nameRise?.rise()
      sky.arrived()
      rimTimer = setTimeout(() => pano.trace(), reduce ? 0 : 1300)
    }
    requestAnimationFrame(wait)
    cleanups.push(() => clearTimeout(rimTimer))

    // ---------- La Plagne's real weather; the moon and the stars veil when the sky is overcast up there
    const weather = document.querySelector('.weather')
    laPlagneWeather().then((c) => {
      if (stopped) return
      moon.clouds((c.cloud_cover ?? 0) / 100)
      sky.clouds((c.cloud_cover ?? 0) / 100)
      if (!weather) return
      const code = c.weather_code
      const snowing = c.snowfall > 0 || (code >= 71 && code <= 77) || code === 85 || code === 86
      const state = snowing ? 'il neige' : code <= 1 ? (c.is_day ? 'grand soleil' : 'nuit claire') : code <= 3 ? 'nuageux' : code === 45 || code === 48 ? 'brouillard' : code >= 95 ? 'orage' : 'pluie'
      // Open-Meteo's terms ask for a link next to the displayed data: the weather line is that link (without the word
      // « Open-Meteo » visible); the full credit is in the credits dialog
      weather.innerHTML = `<i></i>La Plagne · ${String(Math.round(c.temperature_2m)).replace('-', '−')} °C · ${state}<span class="visually-hidden"> (météo d'Open-Meteo.com)</span>`
      Object.assign(weather, { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener', title: 'Météo en direct : Open-Meteo.com (CC BY 4.0)' })
      weather.classList.toggle('snowing', snowing)
    }).catch(() => null)

    // ---------- loop
    let last = performance.now()
    function frame(now) {
      if (stopped) return
      lenis?.raf(now)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      gaze += (gazeTarget - gaze) * (1 - Math.exp(-dt * 2.4))
      pano.update(scrollY, innerWidth, innerHeight, docHeight, gaze)
      nameRise?.update(scrollY, gaze)
      moon.update(pano.flight)
      sky.update(pano.flight)
      if (!reduce) tilt(lenis?.velocity ?? 0, dt)
      // the screenshots slide a little behind the glass, the glare follows the scroll
      for (let i = 0; i < paneRects.length; i++) {
        const r = paneRects[i]
        const c = (r.y0 + r.y1) / 2 - scrollY - innerHeight / 2
        if (Math.abs(c) > innerHeight * 1.3) continue
        const k = c / innerHeight
        // transforms only (separate layers): nothing is repainted while scrolling
        const img = `translate3d(0,${(-k * 36).toFixed(1)}px,0)`
        if (written[i].img !== img) images[i].style.transform = written[i].img = img
        // the glare is 260 % wide; at k = 0 it is centred (−30.8 %), it slides by 0.7 × 61.5 % per screen
        const glare = `translate3d(${(-61.54 * (0.5 + k * 0.7)).toFixed(2)}%,0,0)`
        if (written[i].glare !== glare) glares[i].style.transform = written[i].glare = glare
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)

    // hooks for the prototype's test tools (portfolio-maquettes/neige: tools/shoot.mjs, tools/banc.mjs)
    window.__night = { ready: true, moon: () => moon.phase, gaze: () => gaze, sky: () => sky.count, shootingStar: () => sky.shoot() }
  }

  start().catch((e) => console.error(e))
  return () => {
    stopped = true
    ac.abort()
    for (const cleanup of cleanups) cleanup()
    html.classList.remove('arrived')
    delete window.__night
  }
}

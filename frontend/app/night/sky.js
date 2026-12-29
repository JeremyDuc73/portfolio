// The starry sky above La Plagne: the real stars visible from the Grande Rochette at the time of the visit (Yale
// Bright Star Catalog, stars.js), without any name or number.
// Projection: the panorama's (20 units per degree of azimuth, the horizon 300 units from the top), without the
// mountains' vertical exaggeration, to keep the shape of the constellations. The stars stay fixed on screen: they are
// at infinity, only the panorama layers slide.
// Faint and medium stars are drawn once in a canvas; the brightest are separate elements that twinkle (opacity,
// animated by the compositor). A shooting star passes now and then.
import { STARS } from './stars.js'

const RAD = Math.PI / 180
const VIEWPOINT = { lat: 45.4921, lon: 6.685 } // the Grande Rochette, where the panorama is computed from
const AZ0 = 4, PX = 20, HORIZON = 300 // as in the prototype's tools/panorama/lignes.mjs, in panorama units
const BRIGHT = 3 // magnitude (after the absorption near the horizon) below which a star twinkles
const MAX_BRIGHT = 14

// colour temperature → tint, much softened: to the eye, stars look almost white
const TINTS = [[3000, [255, 200, 150]], [4000, [255, 219, 184]], [5000, [255, 234, 214]], [6000, [255, 245, 238]], [7000, [246, 246, 255]], [9000, [228, 235, 255]], [12000, [212, 225, 255]], [30000, [196, 214, 255]]]
function tint(k) {
  if (k <= TINTS[0][0]) return TINTS[0][1]
  for (let i = 1; i < TINTS.length; i++) {
    const [k1, c1] = TINTS[i]
    if (k <= k1) {
      const [k0, c0] = TINTS[i - 1]
      const t = (k - k0) / (k1 - k0)
      return c0.map((v, j) => Math.round(v + (c1[j] - v) * t))
    }
  }
  return TINTS[TINTS.length - 1][1]
}

// local sidereal time (degrees) for a date
const siderealTime = (date) => (((280.46061837 + 360.98564736629 * (date.getTime() / 86400000 - 10957.5) + VIEWPOINT.lon) % 360) + 360) % 360
// right ascension and declination (degrees) → azimuth (from north, towards east) and altitude (degrees)
const SL = Math.sin(VIEWPOINT.lat * RAD), CL = Math.cos(VIEWPOINT.lat * RAD)
function horizontal(ra, dec, lst) {
  const h = (lst - ra) * RAD, d = dec * RAD
  const sd = Math.sin(d), cd = Math.cos(d), ch = Math.cos(h)
  const alt = Math.asin(SL * sd + CL * cd * ch) / RAD
  const az = Math.atan2(-cd * Math.sin(h), sd * CL - cd * ch * SL) / RAD
  return { az: (az + 360) % 360, alt }
}

// The compact catalogue of stars.js: n stars sorted by right ascension, as five base64 sections of n characters
// (two for the declination): right ascension steps (tenths of a degree, added up), declination (two digits, tenths
// of a degree from −20°), V magnitude (eighths from −1.5) and colour temperature (multiples of 500 K).
function readCatalogue(txt) {
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  const val = new Uint8Array(128)
  for (let i = 0; i < 64; i++) val[B64.charCodeAt(i)] = i
  const c = (i) => val[txt.charCodeAt(i)]
  const n = txt.length / 5
  const stars = []
  let ra = 0
  for (let i = 0; i < n; i++) {
    ra += c(i)
    stars.push({ ra: ra / 10, dec: (c(n + 2 * i) * 64 + c(n + 2 * i + 1)) / 10 - 20, v: c(3 * n + i) / 8 - 1.5, k: c(4 * n + i) * 500 })
  }
  return stars
}
const CATALOGUE = readCatalogue(STARS)

// the catalogue's stars above the horizon for a sidereal time, from the brightest to the faintest once dimmed by the
// air (m): the brightest come first, to become the ones that twinkle
function positions(lst) {
  const visible = []
  for (const star of CATALOGUE) {
    const p = horizontal(star.ra, star.dec, lst)
    if (p.alt < 0) continue
    const m = star.v + absorption(p.alt)
    if (m <= 6.4) visible.push({ ...p, m, k: star.k })
  }
  return visible.sort((a, b) => a.m - b.m)
}

// atmospheric absorption: a star low on the horizon crosses more air and dims (Kasten and Young air mass; 0.2
// magnitude per air mass, mountain sky)
const absorption = (alt) => 0.2 * (1 / (Math.sin(alt * RAD) + 0.50572 * (alt + 6.07995) ** -1.6364) - 1)

// starless: the arrival's texts under which no star is drawn (a dot between two letters looked like a typo)
export function createSky(backdrop, { reduce, starless = '.hero-top, .hero-text, .hero .contact-actions, .toc' }) {
  const el = document.createElement('div')
  el.className = 'sky'
  el.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.className = 'stars'
  const shootingStar = document.createElement('i')
  shootingStar.className = 'shooting-star'
  el.append(canvas, shootingStar)
  // behind the rest of the backdrop: the moon and the mountains pass in front of the stars
  backdrop.prepend(el)
  let bright = [], clouds = 1, written = '', geo = null, n = 0, timer = 0

  function draw(g) {
    geo = g
    const vw = innerWidth
    const bottom = Math.ceil(g.top + HORIZON * g.s) + 4 // below the horizon, the ridges hide everything
    const r = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(vw * r)
    canvas.height = Math.round(bottom * r)
    canvas.style.width = `${vw}px`
    canvas.style.height = `${bottom}px`
    const ctx = canvas.getContext('2d')
    ctx.setTransform(r, 0, 0, r, 0, 0)
    ctx.clearRect(0, 0, vw, bottom)
    for (const b of bright) b.remove()
    bright = []
    n = 0
    // no star under the arrival's text: a dot between two letters would look like a typo
    const texts = [...document.querySelectorAll(starless)].map((t) => {
      const r = t.getBoundingClientRect()
      return [r.left - 10, r.top + scrollY - 10, r.right + 10, r.bottom + scrollY + 10]
    })
    const underText = (x, y) => texts.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)
    // nor inside the moon's disc: it veils when the sky is overcast, and a star would show through
    // (the moon is in the fixed backdrop, like the canvas: its screen coordinates are the canvas's)
    const disc = document.querySelector('.moon')?.getBoundingClientRect()
    const behindMoon = (x, y) => disc && Math.hypot(x - (disc.left + disc.width / 2), y - (disc.top + disc.height / 2)) < disc.width / 2 + 3
    for (const star of positions(siderealTime(new Date()))) {
      const x = g.x0 + (star.az - AZ0) * PX * g.s
      const y = g.top + (HORIZON - star.alt * PX) * g.s
      if (x < -8 || x > vw + 8 || y < -8 || y > bottom || underText(x, y) || behindMoon(x, y)) continue
      const { m } = star
      const [cr, cg, cb] = tint(star.k)
      const radius = Math.max(0.55, 1.75 - 0.22 * m)
      const alpha = Math.min(1, Math.max(0.3, 1.25 - 0.13 * m))
      n++
      if (m < BRIGHT && bright.length < MAX_BRIGHT) {
        // a bright star: a separate element that twinkles (more near the horizon, as in reality)
        const b = document.createElement('i')
        b.className = 'bright-star'
        const t = Math.round(radius * 9)
        const low = 1 - Math.min(1, star.alt / 25)
        b.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--t:${t}px;--c:rgb(${cr},${cg},${cb});--o:${alpha.toFixed(2)};` +
          `--a:${(0.5 + bright.length * 0.11).toFixed(2)}s;--d:${(2.2 + Math.random() * 2.6).toFixed(2)}s;--s:${(-Math.random() * 4).toFixed(2)}s;--amp:${(0.72 - 0.3 * low).toFixed(2)}`
        el.insertBefore(b, shootingStar)
        bright.push(b)
        continue
      }
      ctx.globalAlpha = alpha
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
      if (radius > 1.05) {
        // a faint halo around medium stars
        const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 4)
        halo.addColorStop(0, `rgba(${cr},${cg},${cb},${(0.2 * alpha).toFixed(3)})`)
        halo.addColorStop(1, `rgba(${cr},${cg},${cb},0)`)
        ctx.globalAlpha = 1
        ctx.fillStyle = halo
        ctx.fillRect(x - radius * 4, y - radius * 4, radius * 8, radius * 8)
      }
    }
    ctx.globalAlpha = 1
  }

  // a shooting star now and then, above the mountains: a trail that streaks down and fades out
  function shoot() {
    if (!geo || document.hidden) return
    const vw = innerWidth
    const x0 = vw * (0.12 + Math.random() * 0.7), y0 = geo.top * (0.06 + Math.random() * 0.4)
    const direction = Math.random() < 0.5 ? -1 : 1
    const angle = (16 + Math.random() * 24) * RAD
    const length = 160 + Math.random() * 140
    const dx = Math.cos(angle) * length * direction, dy = Math.sin(angle) * length
    const rot = (Math.atan2(dy, dx) / RAD).toFixed(1)
    const tail = Math.round(80 + Math.random() * 70)
    shootingStar.style.width = `${tail}px`
    const pos = (f) => `translate3d(${(x0 + dx * f - tail).toFixed(1)}px,${(y0 + dy * f).toFixed(1)}px,0) rotate(${rot}deg)`
    shootingStar.animate([
      { transform: `${pos(0)} scaleX(0.15)`, opacity: 0 },
      { transform: `${pos(0.3)} scaleX(1)`, opacity: 1, offset: 0.3 },
      { transform: `${pos(1)} scaleX(0.5)`, opacity: 0 },
    ], { duration: 850 + Math.random() * 450, easing: 'cubic-bezier(0.3, 0, 0.7, 1)' })
  }
  function schedule(ms) {
    timer = setTimeout(() => {
      shoot()
      schedule(25000 + Math.random() * 30000)
    }, ms)
  }

  return {
    draw,
    // the arrival has started: the first shooting star passes shortly after the name rises
    arrived() { if (!reduce) schedule(7500 + Math.random() * 2500) },
    // overcast sky at La Plagne (0 to 1): the stars dim, without disappearing
    clouds(c) { clouds = 1 - 0.3 * Math.min(1, Math.max(0, c)) },
    // in flight, the sky dims a little behind the projects (opacity written directly: separate layer)
    update(flight) {
      const op = (clouds * (1 - 0.45 * flight)).toFixed(3)
      if (op !== written) el.style.opacity = written = op
    },
    get count() { return { stars: n, bright: bright.length } },
    shoot,
    destroy() { clearTimeout(timer) },
  }
}

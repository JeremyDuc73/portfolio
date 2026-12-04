// The page's scenery and animations, without a library: the real panorama of La Plagne as silhouettes (parallax with
// scrolling and the mouse, ridges tracing their moonlit rim, peak names), the giant name rising behind the ridges,
// titles tilting with the scroll speed, magnetic links. Titles split into letters and links whose text rolls are
// written by components (components/LetterTitle.vue, RollingLink.vue).
import { PANORAMA } from './mountains.js'

// top and bottom colour of each layer, opacity of its moonlit rim, speed relative to scrolling
const STYLE = {
  far: ['#56679a', '#2b3760', 0.55, 0.86],
  massif: ['#3f4f80', '#222c4c', 0.45, 0.91],
  bellecote: ['#2f3c68', '#18213d', 0.36, 0.96],
  mio: ['#1f2948', '#111830', 0.2, 1],
  near: ['#121a31', '#0a0f1e', 0, 1.04],
}
// lesser-known peaks: hidden on phones, where space is short (the Roche de Mio would fall on the footer)
const SECONDARY = ['Grandes Jorasses', 'Dôme de la Sache', 'Grande Motte', 'Roche de Mio']
const altitude = (m) => `${String(m).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} m`
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export function createPanorama(backdrop, { mobile }) {
  const { width: W, height: H } = PANORAMA
  const el = document.createElement('div')
  el.className = 'panorama'
  el.innerHTML = PANORAMA.layers.map((layer, i) => {
    const [top, bottom, rim] = STYLE[layer.name]
    const peaks = PANORAMA.peaks.filter((p) => p.layer === layer.name).map((p) => `
      <div class="peak${SECONDARY.includes(p.name) ? ' secondary' : ''}" style="left:${((p.x / W) * 100).toFixed(3)}%;top:${((p.y / H) * 100).toFixed(3)}%;--i:${PANORAMA.peaks.indexOf(p)}">
        <b>${esc(p.name)}</b><small>${altitude(p.alt)}</small><i></i>
      </div>`).join('')
    // the rim has its own layer, in a window that reveals it by sliding (see .rim-reveal in night.css)
    return `
    <div class="layer ${layer.name}" style="--n:${i}">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="pano-${layer.name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${bottom}"/></linearGradient></defs>
        <path d="${layer.d}" fill="url(#pano-${layer.name})"/>
      </svg>${rim ? `
      <div class="rim-reveal" style="--delay:${(0.25 * i).toFixed(2)}s"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="rim" d="${layer.rim}" style="stroke-opacity:${rim}"/></svg></div>` : ''}${peaks}
    </div>`
  }).join('') + `<p class="caption"><span class="long">Panorama réel </span>depuis ${esc(PANORAMA.viewpoint.name)} · ${altitude(PANORAMA.viewpoint.alt)}</p>`
  backdrop.appendChild(el)
  const layers = [...el.querySelectorAll('.layer')]
  const speeds = PANORAMA.layers.map((layer) => STYLE[layer.name][3])

  // starts centred on the Mont Blanc massif, ends on Bellecôte (in panorama units)
  const START = mobile ? 420 : 560, END = mobile ? 1726 : 1790
  // takeoff: when leaving the arrival, each layer drops by a share of the panorama height, the near ones more (they
  // leave the screen), as if gaining height; it lands again at the contact
  const DROP = [0.1, 0.24, 0.46, 0.72, 1.05]
  // gaze: the mouse shifts the layers by a few pixels, the near ones more (depth); a margin keeps the left and right
  // edges of the panorama off screen when it moves
  const DEPTH = [4, 8, 13, 20, 30], MARGIN = 34
  let hPx = 0, traced = false, named = false, flight = 0
  const last = []
  const labels = [...el.querySelectorAll('.peak')].map((n) => ({ n, layer: layers.indexOf(n.closest('.layer')), x: parseFloat(n.style.left) / 100, offscreen: null }))
  function measure() {
    hPx = el.offsetHeight
  }
  measure()
  // the moonlit rim traces itself once the arrival is clear, or as soon as the page scrolls
  function trace() {
    if (traced) return
    traced = true
    el.classList.add('traced')
  }

  function update(scrollY, vw, vh, docHeight, gaze = 0) {
    const s = hPx / H, wPx = W * s
    const end = Math.max(1, docHeight - vh)
    const progress = Math.min(1, Math.max(0, scrollY / end))
    const e = progress * progress * (3 - 2 * progress)
    flight = smooth(0, vh * 0.9, scrollY) * (1 - smooth(end - vh * 0.95, end - vh * 0.1, scrollY))
    if (scrollY > vh * 0.15) trace()
    const xs = []
    layers.forEach((layer, i) => {
      const centre = START + (END - START) * e * speeds[i]
      const x = Math.min(-MARGIN, Math.max(vw - wPx + MARGIN, vw / 2 - centre * s)) - gaze * DEPTH[i]
      xs[i] = x
      const y = flight * hPx * DROP[i]
      const t = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`
      if (last[i] !== t) {
        layer.style.transform = t
        last[i] = t
      }
    })
    if (named) for (const label of labels) {
      const sx = xs[label.layer] + label.x * wPx
      const offscreen = sx < 80 || sx > vw - 80
      if (offscreen !== label.offscreen) {
        label.n.classList.toggle('offscreen', offscreen)
        label.offscreen = offscreen
      }
    }
    // stepping back a little behind the projects
    const op = (1 - 0.28 * flight).toFixed(3)
    if (last.op !== op) {
      el.style.opacity = op
      last.op = op
    }
  }

  return {
    update, measure, trace,
    names: (on) => { named = on; el.classList.toggle('named', on) },
    get flight() { return flight },
    // for the sky (sky.js): where the far layer is at the arrival (top of the page, mouse in the centre), its scale
    // (pixels per unit) and the top of the panorama on screen
    geometry() {
      const vw = innerWidth, s = hPx / H, wPx = W * s
      return { x0: Math.min(-MARGIN, Math.max(vw - wPx + MARGIN, vw / 2 - START * s)), s, top: el.offsetTop }
    },
  }
}

// The arrival's giant name, in the backdrop between the sky and the panorama: the ridges pass in front of it.
// At the arrival, its letters rise one by one from behind the mountains, like the moon; when heading for the projects,
// it sets behind them, and it rises again on the way back up. The real title (h1) stays in the page for screen
// readers.
export function createNameRise(backdrop, text) {
  const el = document.createElement('div')
  el.className = 'name-rise'
  el.setAttribute('aria-hidden', 'true')
  let k = 0
  el.innerHTML = text.split(' ').map((word) => `<span class="word">${[...word].map((l) => `<span class="letter" style="--k:${k++}">${esc(l)}</span>`).join('')}</span>`).join('')
  backdrop.insertBefore(el, backdrop.querySelector('.panorama'))
  let height = 0, end = 1, written = '', writtenOpacity = '', start = ''
  return {
    // target: the top of the first project title in the page. The name must have set when that title reaches its
    // feet, otherwise the two big white texts overlap (on phones especially).
    measure(target) {
      const vh = innerHeight
      height = el.offsetHeight
      end = Math.max(vh * 0.2, (target ?? vh * 1.5) - (el.offsetTop + height))
      // at the start, the letters wait below the bottom of the screen (accents included): nothing shows above the
      // ridges where they are low, nor through the panorama while it fades in
      const d = `${Math.ceil(vh - el.offsetTop + parseFloat(getComputedStyle(el).fontSize) * 0.3)}px`
      if (d !== start) el.style.setProperty('--start', start = d)
    },
    rise() { el.classList.add('risen') },
    update(scrollY, gaze = 0) {
      const p = smooth(0, end, scrollY)
      const t = `translate3d(${(-gaze * 2).toFixed(1)}px,${(p * height * 1.2).toFixed(1)}px,0)`
      if (t !== written) el.style.transform = written = t
      const op = (1 - smooth(0.3, 0.85, p)).toFixed(3)
      if (op !== writtenOpacity) el.style.opacity = writtenOpacity = op
    },
  }
}

// buttons and links follow the mouse a little
export function magnetize(elements, signal) {
  for (const el of elements) {
    el.classList.add('magnetic')
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${((e.clientX - r.left - r.width / 2) * 0.3).toFixed(1)}px`)
      el.style.setProperty('--my', `${((e.clientY - r.top - r.height / 2) * 0.4).toFixed(1)}px`)
    }, { signal })
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--mx', '0px')
      el.style.setProperty('--my', '0px')
    }, { signal })
  }
}

// big titles tilt with the (smoothed) scroll speed.
// The tilt is written directly on the titles on screen (separate layers, will-change: transform): a CSS variable on
// the root would make the whole page recalculate its style and repaint on every frame.
export function createTilt(titles) {
  let tilt = 0, written = '0'
  const visible = new Set()
  const apply = (el, v) => { el.style.transform = v === '0' ? '' : `skewY(${v}deg)` }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) visible.add(en.target)
      else visible.delete(en.target)
      apply(en.target, en.isIntersecting ? written : '0')
    }
  })
  for (const el of titles) io.observe(el)
  const update = (velocity, dt) => {
    const target = Math.max(-4, Math.min(4, velocity * 0.11))
    tilt += (target - tilt) * (1 - Math.exp(-dt * 9))
    const v = Math.abs(tilt) < 0.02 ? '0' : tilt.toFixed(2)
    if (v === written) return
    written = v
    for (const el of visible) apply(el, v)
  }
  update.destroy = () => io.disconnect()
  return update
}

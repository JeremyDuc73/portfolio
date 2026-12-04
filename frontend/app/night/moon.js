// The real evening moon above La Plagne. Its phase is computed for the time of the visit, with the Astronomical
// Almanac's low-precision formulas (about 1 %). It veils when the sky is overcast up there: page.js passes it
// Open-Meteo's cloud cover. No text goes with it (its name and lit fraction were removed on 3 December 2026: they
// did not add anything).
const RAD = Math.PI / 180

// elongation (0–360°, 0 = new moon, 180 = full moon) and lit fraction of the disc, for a date
export function moonPhase(date = new Date()) {
  const d = date.getTime() / 86400000 - 10957.5 // days since J2000 (1 January 2000 at noon)
  const T = d / 36525
  const sin = (deg) => Math.sin(deg * RAD)
  const moon = 218.32 + 481267.881 * T
    + 6.29 * sin(135.0 + 477198.87 * T) - 1.27 * sin(259.3 - 413335.36 * T) + 0.66 * sin(235.7 + 890534.22 * T)
    + 0.21 * sin(269.9 + 954397.74 * T) - 0.19 * sin(357.5 + 35999.05 * T) - 0.11 * sin(186.5 + 966404.03 * T)
  const g = 357.528 + 0.9856003 * d
  const sun = 280.46 + 0.9856474 * d + 1.915 * sin(g) + 0.02 * sin(2 * g)
  const psi = (((moon - sun) % 360) + 360) % 360
  return { psi, k: (1 - Math.cos(psi * RAD)) / 2, waxing: psi < 180 }
}

const PHASES = [
  [7, 'New moon'], [83, 'Waxing crescent'], [97, 'First quarter'], [173, 'Waxing gibbous'],
  [187, 'Full moon'], [263, 'Waning gibbous'], [277, 'Last quarter'], [353, 'Waning crescent'], [361, 'New moon'],
]
export const phaseName = (psi) => PHASES.find(([max]) => psi < max)[1]

// lit part, drawn on the right (waxing moon): the edge of the disc, then the terminator, a half ellipse whose width
// depends on the phase (zero at the quarter, bulging to the right at the crescent)
function litPart(k, R) {
  const rx = Math.abs(1 - 2 * k) * R
  return `M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${rx.toFixed(2)} ${R} 0 0 ${k < 0.5 ? 0 : 1} 0 ${-R}Z`
}

// the maria, seen from the northern hemisphere, in fractions of the radius: x, y, semi-axes, rotation
const MARIA = [
  [-0.58, -0.02, 0.26, 0.46, 15], // Oceanus Procellarum
  [-0.3, -0.4, 0.27, 0.22, -10], // Mare Imbrium
  [0.18, -0.36, 0.17, 0.16, 0], // Mare Serenitatis
  [0.36, -0.04, 0.21, 0.17, 20], // Mare Tranquillitatis
  [0.67, -0.27, 0.11, 0.09, 0], // Mare Crisium
  [0.6, 0.17, 0.12, 0.15, 10], // Mare Fecunditatis
  [0.4, 0.36, 0.09, 0.08, 0], // Mare Nectaris
  [-0.16, 0.42, 0.16, 0.12, 0], // Mare Nubium
  [-0.48, 0.38, 0.09, 0.09, 0], // Mare Humorum
  [0.02, -0.72, 0.38, 0.06, 0], // Mare Frigoris
  [0.0, 0.02, 0.1, 0.08, 0], // Mare Vaporum
]

export function createMoon(backdrop) {
  const { psi, k, waxing } = moonPhase()
  const R = 50
  const el = document.createElement('div')
  el.className = 'moon'
  el.style.setProperty('--k', k.toFixed(3))
  const maria = MARIA.map(([x, y, a, b, r]) => `<ellipse cx="${x * R}" cy="${y * R}" rx="${a * R}" ry="${b * R}" transform="rotate(${r} ${x * R} ${y * R})"/>`).join('')
  // waning: the same shape, lit on the left; tilted a little, as at the start or the end of the night
  el.innerHTML = `
    <svg viewBox="-60 -60 120 120" aria-hidden="true" style="transform: rotate(${waxing ? -22 : 22}deg)">
      <defs>
        <radialGradient id="moon-surface" cx="0.46" cy="0.42" r="0.62"><stop offset="0" stop-color="#f6f8ff"/><stop offset="1" stop-color="#d0d9ee"/></radialGradient>
        <filter id="moon-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>
        <filter id="moon-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
        <mask id="moon-lit"><path d="${litPart(k, R)}" fill="#fff" filter="url(#moon-soft)"${waxing ? '' : ' transform="scale(-1 1)"'}/></mask>
      </defs>
      <circle r="${R}" fill="#141c33"/>
      <g mask="url(#moon-lit)">
        <circle r="${R}" fill="url(#moon-surface)"/>
        <g fill="#7f8ba8" opacity="0.55" filter="url(#moon-blur)">${maria}</g>
        <circle cx="${-0.14 * R}" cy="${0.72 * R}" r="1.8" fill="#fff" opacity="0.85"/>
        <circle cx="${-0.33 * R}" cy="${-0.12 * R}" r="1.3" fill="#fff" opacity="0.6"/>
      </g>
    </svg>`
  backdrop.prepend(el)
  let written = ''

  return {
    // in flight, the moon dims a little (opacity written directly: separate layer)
    update(flight) {
      const v = (1 - flight * 0.45).toFixed(3)
      if (v === written) return
      el.style.opacity = written = v
    },
    // overcast sky at La Plagne (0 to 1): the moon veils
    clouds(c) {
      el.style.setProperty('--clouds', Math.min(1, Math.max(0, c)).toFixed(2))
    },
    phase: { psi, k, name: phaseName(psi) },
  }
}

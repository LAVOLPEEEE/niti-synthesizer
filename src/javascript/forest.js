// Рисует зимний ельник для сцены. Ёлки собираются из ломаных линий,
// случайность «посеяна», поэтому лес каждый раз одинаковый.

let seed = 7

const random = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

export function spruce(x, base, height, width, tiers) {
  const right = []

  for (let i = 1; i <= tiers; i++) {
    const y = base - height + height * (i / tiers) * 0.93
    const half = (width / 2) * (0.2 + (0.8 * i) / tiers)
    right.push([x + half, y])
    if (i < tiers) right.push([x + half * 0.38, y - (height / tiers) * 0.12])
  }

  const left = right.map(([px, py]) => [2 * x - px, py]).reverse()
  const points = [
    [x, base - height],
    ...right,
    [x + width * 0.04, base],
    [x - width * 0.04, base],
    ...left
  ]

  return (
    'M' +
    points.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L') +
    'Z'
  )
}

function layer(count, x0, x1, b0, b1, h0, h1, fill, ratio) {
  let d = ''
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * (i + random() * 0.8)) / count
    const h = h0 + random() * (h1 - h0)
    d += spruce(
      x,
      b0 + random() * (b1 - b0),
      h,
      h * ratio,
      7 + Math.floor(random() * 3)
    )
  }
  return `<path d="${d}" fill="${fill}"/>`
}

// Дальний план: небо, часовня, дальний и средний лес
export const BACK = `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2529"/><stop offset=".55" stop-color="#5f6d73"/><stop offset=".8" stop-color="#909ca1"/></linearGradient>
<linearGradient id="fogBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d3d7" stop-opacity="0"/><stop offset=".55" stop-color="#c9d3d7" stop-opacity=".55"/><stop offset="1" stop-color="#c9d3d7" stop-opacity="0"/></linearGradient>
<linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ebed"/><stop offset="1" stop-color="#9eacb2"/></linearGradient>
<filter id="fogBlur"><feGaussianBlur stdDeviation="28"/></filter>
</defs>
<rect width="1200" height="600" fill="url(#sky)"/>
<g fill="#4f5c62" opacity=".8"><rect x="905" y="398" width="52" height="74"/><path d="M900 400L931 378L962 400Z"/><rect x="921" y="362" width="20" height="22"/><path d="M931 330C940 342 948 350 945 360C942 368 920 368 917 360C914 350 922 342 931 330Z"/><path d="M931 312V332M925 320H937" stroke="#4f5c62" stroke-width="2.5"/></g>
${layer(26, -60, 1260, 462, 478, 150, 230, '#6a777d', 0.42)}
<rect y="300" width="1200" height="230" fill="url(#fogBand)"/>
${layer(14, -40, 1240, 478, 492, 230, 330, '#2b383b', 0.44)}`

// Ближний план: туман, сугроб и большие ели по краям
export const FRONT = `<g class="fogDrift" filter="url(#fogBlur)" fill="#d3dcdf" opacity=".45"><ellipse cx="300" cy="420" rx="320" ry="45"/><ellipse cx="900" cy="440" rx="380" ry="50"/><ellipse cx="1350" cy="410" rx="300" ry="40"/></g>
<path d="M0 600L0 488C150 470 300 492 450 482C620 470 760 494 920 480C1050 470 1150 486 1200 480L1200 600Z" fill="url(#snowGround)"/>
<path d="${spruce(40, 610, 600, 250, 10)}" fill="#0a1013"/>
<path d="${spruce(165, 606, 470, 200, 9)}" fill="#0e1518"/>
<path d="${spruce(1070, 606, 500, 210, 9)}" fill="#0e1518"/>
<path d="${spruce(1190, 612, 600, 250, 10)}" fill="#0a1013"/>`

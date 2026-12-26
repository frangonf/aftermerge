import { button, type Factory } from './api.ts'

type Storm = { name: string; initial: number; demand: number; pulses: [number, number][] }
const storms: Storm[] = [
  { name: 'Snowmelt', initial: 5, demand: 2, pulses: [[6, 2]] },
  {
    name: 'Dry spell',
    initial: 6,
    demand: 6,
    pulses: [
      [1, 6],
      [1, 6],
    ],
  },
  {
    name: 'Flash flood',
    initial: 6,
    demand: 14,
    pulses: [
      [6, 2],
      [2, 6],
      [2, 6],
      [6, 2],
    ],
  },
]
const ink = '#10213d'
const aqua = '#6dfaf4'
const gold = '#ffcb59'
const coral = '#ff7e75'
const rect = (x: number, y: number, w: number, h: number, c: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const path = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`
const label = (x: number, y: number, s: string, c = '#fff7e2', size = 20) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="JetBrains Mono Variable,monospace" font-size="${size}" font-weight="850">${s}</text>`
const many = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
const pine = (x: number, y: number, h: number, shade: string) =>
  `<g transform="translate(${x} ${y}) scale(${h / 40})">` +
  path(
    'M-2 0v-6h-10v-4h3v-4h3v-3h-4v-3h3v-4h3v-3h-2v-3h3v-5h2v-5h2v5h2v5h3v3h-2v3h3v4h3v3h-4v3h3v4h3v4H2v6Z',
    shade,
  ) +
  '</g>'

// Stair-stepped paint layers keep the landscape readable at arcade-card scale.
function valley() {
  const sky = [
    '#1168c1',
    '#1479db',
    '#2498e7',
    '#42b9eb',
    '#76d1eb',
    '#a3e3e3',
    '#ffd29a',
    '#ffae74',
    '#ff8566',
    '#e66a68',
  ]
  let art = many(sky.length, (i) => rect(0, i * 16, 640, 16, sky[i]))
  art += many(27, (i) => {
    const d = Math.round(Math.sqrt(13 * 13 - (i - 13) ** 2)) * 3
    return rect(365 - d, 24 + i * 3, d * 2, 3, i < 14 ? '#fffbd0' : '#ffdf89')
  })
  art +=
    rect(238, 44, 114, 3, '#fff2bd') +
    rect(380, 59, 132, 4, '#fffae0') +
    rect(355, 66, 100, 2, '#ffd9a1') +
    rect(304, 85, 92, 3, '#ffae74')
  const cloud = 'M0 0h12v-5h18v-6h8v-6h27v4h9v6h18v4h19v4H0Z'
  art +=
    `<g transform="translate(143 37)">${path(cloud, '#d7f3f6')}</g>` +
    `<g transform="translate(455 54) scale(.8)">${path(cloud, '#fcedd0')}</g>`
  art += path(
    'M0 151V91L68 45l29 23 62-31 81 53 20-9 36 25 36-9 22 17 64-24 48-38 40 27 33-15 101 47v50Z',
    '#657aa6',
  )
  art += path(
    'M0 150V52l53 36L159 37l-27 39 15 1-12 23 48-8 22 23 38-19 63 29 62 2 98-75-7 31 16 13-21 2 23 34 95-55 68-4v90Z',
    '#314f88',
  )
  art += path(
    'M108 62l51-25 50 33-39-15 5 10-17-10-24 20 8-20Z M439 73l27-21 40 27-32-12 2 9-14-10Z',
    '#ffe4b2',
  )
  art += path('M0 40l86 43 40-17 72 56 70-12 89 34 130-43 26-21 44 14 83-60v190H0Z', '#1b4469')
  art += path('M0 71l100 52 42-9 86 43 122-13 81 6 76-31 64-9 69-32v160H0Z', '#13717c')
  art += many(52, (i) =>
    pine(i * 13, Math.round(115 + 42 * Math.sin(i / 17)), 12 + ((i * 19) % 28), '#176477'),
  )
  art += many(44, (i) =>
    pine(i * 15, Math.round(119 + 61 * Math.sin(i / 14)), 21 + ((i * 11) % 24), '#0e4558'),
  )
  art += path('M0 122l124 19 75 28 235 1 97-25 109-30v155H0Z', '#142e4b')
  art += many(8, (i) => pine(i * 15, 140, 38 + ((i * 17) % 47), ink))
  art += many(8, (i) => pine(640 - i * 15, 146, 40 + ((i * 23) % 40), ink))
  art += path('M263 60h6v4h7v-4h6v3h-5v4h-9v-4h-5ZM293 51h5v3h5v-3h5v3h-4v3h-7v-3h-4Z', ink)
  // Bolted masonry spillways and the deep section of the reservoir.
  art += rect(0, 164, 640, 108, ink) + rect(187, 147, 266, 108, '#243958')
  art += many(5, (i) => rect(198 + 53 * i, 146, 8, 105, '#1d334a'))
  art += many(3, (i) => rect(187, 161 + i * 32, 266, 3, '#1d334a'))
  art += rect(0, 137, 123, 128, '#485571') + rect(0, 131, 125, 8, '#a4a8ae')
  art += many(5, (i) => rect(i * 27, 144, 6, 110, '#2c3c5a'))
  art += rect(494, 224, 146, 45, '#0766b3') + rect(516, 222, 124, 6, aqua)
  art += many(11, (i) =>
    rect(
      522 + ((i * 17) % 96),
      231 + ((i * 13) % 31),
      10 + (i % 4) * 3,
      2,
      i % 3 ? '#1ea7db' : '#85eff1',
    ),
  )
  return art
}
const backdrop = valley()
function tower(x: number) {
  return (
    `<g transform="translate(${x} 0)">` +
    rect(-31, 116, 62, 151, ink) +
    rect(-27, 117, 54, 143, '#8397ac') +
    rect(-24, 117, 14, 140, '#efc097') +
    rect(-11, 117, 6, 140, '#f4e3bf') +
    rect(19, 117, 8, 143, '#425475') +
    rect(-37, 83, 74, 40, ink) +
    rect(-32, 87, 64, 32, '#ffe0ab') +
    rect(-32, 93, 64, 15, ink) +
    many(5, (i) => rect(-29 + i * 12, 95, 9, 10, i % 2 ? '#ff8b38' : '#ffce57')) +
    rect(-40, 79, 80, 8, '#cc563d') +
    rect(-40, 76, 80, 4, '#ffb964') +
    rect(-21, 64, 4, 12, ink) +
    rect(-25, 58, 12, 7, '#ff504b') +
    rect(-25, 58, 12, 3, '#ffeb97') +
    rect(10, 65, 15, 11, '#385373') +
    rect(9, 62, 17, 4, ink) +
    rect(-34, 248, 68, 16, '#354966') +
    many(7, (i) => rect(1, 134 + i * 14, 15, 4, '#364c6d')) +
    rect(-34, 117, 68, 5, '#4d5169') +
    '</g>'
  )
}
const waterLine = (units: number) => 254 - 10 * Math.min(11, Math.max(0, units))

function draw(
  storm: Storm,
  level: number,
  inlet: number,
  outlet: number,
  turn: number,
  inFlow: number,
  outFlow: number,
) {
  const y = waterLine(level)
  const unsafe = level < 2 || level > 8
  const flow = (x: number, top: number, w: number, h: number) =>
    rect(x, top, w, h, '#149ae7') +
    rect(x, top, 4, h, '#b3fffb') +
    rect(x + w - 4, top, 4, h, '#6be9fa') +
    rect(x + 5, top, 4, h, '#66dafa')
  let art =
    backdrop +
    rect(181, y, 278, 257 - y, '#0b5eb4') +
    rect(181, y, 278, Math.ceil((257 - y) * 0.57), '#1389cf') +
    rect(181, y, 278, 6, aqua) +
    rect(181, y + 1, 278, 2, '#e3ffec') +
    many(Math.max(0, Math.floor((248 - y) / 4)), (i) =>
      rect(192 + ((41 * i) % 216), y + 7 + ((i * 13) % (246 - y)), 26, 2, '#33aede'),
    )
  for (const n of [2, 8]) {
    const h = waterLine(n)
    art +=
      many(25, (i) => rect(185 + i * 11, h, 6, 2, '#f4ffae')) +
      rect(403, h - 12, 32, 24, ink) +
      label(419, h + 7, String(n), '#f4ffae', 19)
  }
  art += tower(149) + tower(491)
  art +=
    rect(0, 143, 221, 24, ink) + rect(0, 147, 219, 16, '#9b9ba8') + rect(0, 147, 219, 5, '#ffe2b1')
  art += rect(212, 142, 15, 28, ink) + rect(215, 145, 9, 22, '#ff9741')
  const inW = 7 + inFlow * 5,
    outW = 7 + outFlow * 5
  const yy = Math.max(161, y)
  art +=
    flow(223, 155, inW, yy - 151) +
    rect(218, yy - 3, inW + 12, 6, '#ebffe6') +
    rect(226, yy - 8, 8, 8, '#e5ffff') +
    rect(218 + inW, yy - 11, 6, 6, aqua)
  art +=
    rect(453, 175, 108, 23, ink) +
    rect(456, 179, 102, 15, '#98a7be') +
    rect(456, 179, 102, 4, '#ffe6b7') +
    rect(549, 173, 15, 27, ink) +
    rect(553, 177, 7, 18, '#ff9741') +
    flow(560, 185, outW, 44) +
    rect(554, 220, outW + 14, 6, '#d4ffff') +
    rect(563, 214, 9, 7, '#bbffff')
  art += path('M53 142l19 13-19 13v-8H36v-10h17Z M505 172l19 13-19 13v-8h-17v-10h17Z', gold)
  art +=
    rect(268, 178, 112, 54, ink) +
    rect(272, 181, 104, 4, unsafe ? coral : aqua) +
    label(324, 217, String(level) + ' / 10', unsafe ? coral : '#fff6d8', 22)
  for (const [x, cap, name] of [
    [15, inlet, 'IN'],
    [489, outlet, 'OUT'],
  ] as const) {
    art +=
      rect(x, 14, 136, 54, ink) +
      label(x + 68, 43, `${name} MAX ${cap}`, '#fff6d8', 20) +
      many(6, (i) =>
        rect(x + 10 + 20 * i, 51, 16, 8, i < cap ? (x === 15 ? aqua : gold) : '#3d5069'),
      )
  }
  art +=
    rect(0, 262, 640, 58, '#101831') +
    rect(0, 262, 640, 3, '#527299') +
    label(74, 288, 'FORECAST', '#e1eaff', 18) +
    label(41, 310, 'IN', aqua, 18) +
    label(99, 310, 'OUT', gold, 18)
  const step = 117
  storm.pulses.forEach(([a, b], i) => {
    const x = 156 + i * step
    art +=
      rect(x, 272, step - 7, 41, i === turn ? '#344d73' : '#1f2c4a') +
      label(x + 30, 299, '+' + a, aqua, 21) +
      label(x + 80, 299, '−' + b, gold, 21)
    if (i === turn) art += rect(x, 311, step - 7, 4, '#fff4d7')
    if (i < turn) art += path(`M${x + 96} 274h10v10h-10Z`, aqua)
  })
  return '<g shape-rendering="crispEdges">' + art + '</g>'
}

export const flood: Factory = () => {
  let stage = 0,
    turn = 0,
    inlet = 6,
    outlet = 6,
    level = storms[0].initial,
    released = 0
  let condition: 'plan' | 'running' | 'failed' | 'clear' = 'plan'
  let report = ''
  function reset() {
    level = storms[stage].initial
    turn = 0
    released = 0
    condition = 'plan'
    report = ''
  }
  return {
    read() {
      const storm = storms[stage]
      const done = condition === 'clear'
      const won = done && stage === storms.length - 1
      const locked = condition !== 'plan'
      const [a, b] = storm.pulses[Math.min(turn, storm.pulses.length - 1)]
      const add = Math.min(a, inlet),
        sub = Math.min(b, outlet, level + add)
      const goal = `Keep 2–8 in the lake after every pulse. Release at least ${storm.demand} total. Set both caps once for the whole forecast.`
      const adjust =
        button('in-', '− In', false, inlet === 1) +
        button('in+', '+ In', false, inlet === 6) +
        button('out-', '− Out', false, outlet === 1) +
        button('out+', '+ Out', false, outlet === 6)
      const controls = done
        ? won
          ? ''
          : button('next', 'Next storm →', true)
        : condition === 'failed'
          ? button('retry', 'Adjust gates', true)
          : (locked ? '' : adjust) +
            button('pulse', 'Run pulse ' + (turn + 1), true) +
            (locked ? button('retry', 'Adjust gates') : '')
      const status =
        report ||
        `Next pulse starts at ${level} + ${add} in − ${sub} out. Each gate passes the smaller of its cap and forecast.`
      return {
        title: storm.name,
        goal,
        scene: draw(storm, level, inlet, outlet, turn, add, sub),
        controls,
        status,
        stage: stage + 1,
        total: storms.length,
        won,
        mood: done ? 'good' : condition === 'failed' ? 'bad' : 'neutral',
      }
    },
    act(key) {
      const storm = storms[stage]
      if (key === 'next' && condition === 'clear' && stage < storms.length - 1) {
        stage++
        inlet = outlet = 6
        reset()
        return
      }
      if (key === 'retry' && (condition === 'failed' || condition === 'running')) {
        reset()
        return
      }
      if (condition === 'failed' || condition === 'clear') return
      if (condition === 'plan') {
        if (key === 'in-') inlet = Math.max(1, inlet - 1)
        if (key === 'in+') inlet = Math.min(6, inlet + 1)
        if (key === 'out-') outlet = Math.max(1, outlet - 1)
        if (key === 'out+') outlet = Math.min(6, outlet + 1)
      }
      if (key !== 'pulse') return
      const [a, b] = storm.pulses[turn]
      const prev = level,
        add = Math.min(a, inlet),
        sub = Math.min(b, outlet, level + add)
      level += add - sub
      released += sub
      turn++
      report = `Lake ${prev} + ${add} − ${sub} = ${level}. Released ${released}/${storm.demand}.`
      if (level > 8 || level < 2) {
        condition = 'failed'
        report +=
          level > 8
            ? ' Flood! Reduce intake or increase release.'
            : ' Too dry! Reduce release or let more in.'
      } else if (turn === storm.pulses.length && released < storm.demand) {
        condition = 'failed'
        report += ' Town supply short. Raise the outlet cap.'
      } else if (turn === storm.pulses.length) {
        condition = 'clear'
        report += ' Lake safe. Town supplied.'
      } else condition = 'running'
    },
  }
}

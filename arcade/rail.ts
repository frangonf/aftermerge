import { button, reduceMotion, type Factory } from './api.ts'

type Train = { from: number; to: number; name: string; mark: string; color: string; body: string }
const sun = (from: number, to: number): Train => ({
  from,
  to,
  name: 'Star',
  mark: '★',
  color: '#ffe361',
  body: '#f65a32',
})
const ice = (from: number, to: number): Train => ({
  from,
  to,
  name: 'Diamond',
  mark: '◆',
  color: '#78f5ff',
  body: '#2678ee',
})
type Crossover = { x: number; upper: number; fixed?: boolean }
type Yard = { name: string; goal: string; trains: Train[]; points: Crossover[]; crossed: boolean[] }
const yards: Yard[] = [
  {
    name: 'First freight',
    goal: 'Tap A to change the track. Send the star train to its matching depot inside the dashed fence.',
    trains: [sun(0, 1)],
    points: [{ x: 289, upper: 0 }],
    crossed: [false],
  },
  {
    name: 'Two on the line',
    goal: 'Route both trains to their matching symbols. A crossed switch swaps two tracks, even when both carry freight.',
    trains: [sun(0, 2), ice(2, 1)],
    points: [
      { x: 205, upper: 0 },
      { x: 381, upper: 1 },
    ],
    crossed: [false, false],
  },
  {
    name: 'The last detour',
    goal: 'Get both trains home. The striped crossing near the depots is fixed. Follow the tracks all the way through it.',
    trains: [sun(2, 0), ice(1, 2)],
    points: [
      { x: 150, upper: 0 },
      { x: 257, upper: 1 },
      { x: 364, upper: 0 },
      { x: 467, upper: 1, fixed: true },
    ],
    crossed: [false, true, false, true],
  },
]
const ink = '#142a36'
const y = (row: number) => 72 + 88 * row
const key = (i: number) => 'ABC'[i]
const repeat = (count: number, fn: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('')
const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const group = (x: number, y: number, art: string) =>
  `<g transform="translate(${x} ${y})">${art}</g>`
const path = (d: string, c: string, w: number, extra = '') =>
  `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" ${extra}/>`

// Follow each rail from left to right. The drawing and the verdict share this walk.
function follow(yard: Yard, crossed: boolean[], row: number) {
  let line = 'M52 ' + y(row)
  yard.points.forEach(({ x, upper }, i) => {
    line += ' H' + (x - 40)
    if (crossed[i] && (row === upper || row === upper + 1)) row = row === upper ? upper + 1 : upper
    line += ' L' + (x + 40) + ' ' + y(row)
  })
  return { line: line + ' H512', row }
}

function tree(x: number, base: number, s: number) {
  return `<g transform="translate(${x} ${base}) scale(${s})">
 <path fill="#174639" d="M-18 -9h39v6h6v7H-8v-4h-10z"/>
 <path fill="#593e33" d="M-4 -14h9V1h-9z"/>
 <path fill="#124838" d="M-18 -5v-8h5v-9h-3v-6h6v-8h5v-8h10v8h6v8h5v6h-3v9h5v8z"/>
 <path fill="#14835a" d="M-17 -12v-5h5v-6h24v6h5v5h-9v4H-4v-4z"/>
 <path fill="#30b966" d="M-14 -24v-5h6v-9h5v-7h6v7h6v9h5v5H5v4H-6v-4z"/>
 <path fill="#9ad65d" d="M-11 -26v-5h4v-7h4v-7h6v8H0v7h-5v4z"/></g>`
}

const terrain =
  rect(0, 0, 640, 320, '#479757') +
  '<path fill="#6ab754" d="M0 39H110V18H380V33H640V274H500V298H174V282H0Z"/>' +
  repeat(124, (i) => {
    const x = (i * 331) % 635,
      b = (i * 137) % 320
    return (
      rect(x, b, 5, 3, i % 4 ? '#409652' : '#ace06e') +
      rect(x + 5, b - 3, 3, 3, i % 4 ? '#409652' : '#eff98d')
    )
  }) +
  ['#2d774d', '#f2c571', '#1d7f9e', '#2fbbca']
    .map((c, i) => path('M417 -20V25L313 129V183L231 265V353', c, [88, 76, 62, 49][i]))
    .join('') +
  repeat(20, (i) => {
    const h = i * 17,
      x = 417 - Math.max(0, Math.min(104, h - 25)) - Math.max(0, Math.min(82, h - 183))
    return rect(x + ((i * 19) % 28) - 17, h, 12, 3, i % 3 ? '#98eff0' : '#eefec5')
  }) +
  [370, 313, 248]
    .map((x, i) =>
      group(
        x,
        y(i),
        rect(-61, -19, 122, 42, '#513d3d') +
          repeat(19, (j) => rect(-59 + j * 6.4, -17, 5, 36, '#aa7853')) +
          rect(-61, -21, 122, 4, '#fac285') +
          rect(-61, 17, 122, 4, '#d7a464'),
      ),
    )
    .join('') +
  repeat(24, (i) => tree(i * 29 - 10, 23 + ((i * 13) % 18), 0.87 + (i % 3) * 0.17)) +
  repeat(26, (i) => tree(i * 27 - 11, 315 + ((i * 11) % 16), 0.82 + (i % 4) * 0.12)) +
  [
    [38, 127],
    [92, 216],
    [129, 221],
    [490, 128],
    [581, 47],
    [25, 217],
    [79, 130],
  ]
    .map(([x, b]) => tree(x, b, 0.72))
    .join('')

function engine(t: Train, line: string, ran: boolean, destination: number) {
  const animate = ran && !reduceMotion()
  const parked = ran ? 'translate(512 ' + y(destination) + ')' : 'translate(52 ' + y(t.from) + ')'
  // Rest on the starting siding. One dispatch moves the train to the far siding.
  return `<g>${animate ? `<animateMotion path="${line}" dur=".55s" fill="freeze" rotate="auto"/>` : ''}
 <g transform="${animate ? '' : parked}">
 ${rect(-45, -15, 85, 34, ink)}${rect(-42, -12, 29, 25, t.body)}${rect(-40, -10, 25, 5, t.color)}
 ${rect(-31, -11, 5, 21, ink)}${rect(-6, -19, 29, 38, ink)}${rect(19, -13, 22, 26, ink)}
 ${rect(-3, -16, 23, 32, t.color)}${rect(20, -10, 16, 20, t.body)}${rect(22, -6, 9, 12, '#233c55')}
 ${rect(37, -7, 5, 14, '#fffada')}${rect(41, -4, 4, 8, '#ffc540')}
 ${rect(-41, 12, 10, 5, '#101f32')}${rect(-23, 12, 10, 5, '#101f32')}
 <text x="8" y="8" text-anchor="middle" fill="${ink}" font-size="24">${t.mark}</text></g></g>`
}
function depot(row: number, train: Train | undefined, state: string) {
  const trim = train?.color ?? '#ff8b7b'
  return group(
    578,
    y(row),
    `
 ${train ? '<rect x="-53" y="-40" width="106" height="80" fill="#204b44" stroke="#faffe6" stroke-dasharray="6 4" stroke-width="3"/>' : ''}
 ${rect(-41, -21, 86, 53, '#28463d')}
 ${rect(-39, -24, 78, 50, ink)}${rect(-35, -19, 70, 41, train ? '#fff3c9' : '#996350')}
 ${rect(-34, -20, 68, 31, train ? '#215469' : '#552f38')}
 ${rect(-43, -30, 86, 10, ink)}${rect(-40, -28, 80, 6, trim)}
 ${rect(-33, 15, 66, 4, train ? '#dca460' : '#eb9780')}
 <text text-anchor="middle" y="6" fill="${state === 'wrong' ? '#ff8b7b' : trim}" font-size="29">${state === 'ok' ? '✓' : state === 'wrong' ? '×' : (train?.mark ?? '×')}</text>
 ${state === 'wrong' ? rect(-39, 24, 78, 6, '#ff6164') : ''}`,
  )
}
function board(yard: Yard, crossed: boolean[], ran: boolean, passed: boolean) {
  const rails = [0, 1, 2].map((n) => follow(yard, crossed, n))
  const trips = yard.trains.map((t) => rails[t.from])
  const underlay = rails
    .map(
      ({ line }) =>
        path(line, ink, 23) +
        path(line, '#9b6b48', 20, 'stroke-dasharray="5 6"') +
        path(line, '#d5e0dc', 14) +
        path(line, '#414857', 9),
    )
    .join('')
  const colors = trips.map(({ line }, i) => path(line, yard.trains[i].color, 5)).join('')
  const stops = rails
    .map((_, row) => {
      const t = yard.trains.find((t) => t.to === row),
        idx = trips.findIndex((p) => p.row === row)
      const result = !ran || idx < 0 ? '' : t === yard.trains[idx] ? 'ok' : 'wrong'
      return depot(row, t, result)
    })
    .join('')
  const levers = yard.points
    .map(({ x, upper, fixed }, i) => {
      const selected = crossed[i]
      const at = y(upper) + 44
      if (fixed)
        return group(
          x,
          at,
          rect(-15, -12, 30, 24, ink) +
            repeat(3, (n) => path('M' + (-13 + n * 9) + ' 9l8 -18', '#ffc867', 5)),
        )
      return `<g transform="translate(${x} ${at})" ${passed ? '' : `data-do="${key(i)}" role="button" aria-label="Toggle switch ${key(i)}" aria-pressed="${selected}" tabindex="0" style="cursor:pointer"`}>
   <rect x="-36" y="-35" width="72" height="70" fill="transparent"/>
   <rect x="-20" y="-19" width="40" height="41" rx="8" fill="#153044"/>
   <rect x="-19" y="-19" width="38" height="36" rx="7" stroke="${ink}" stroke-width="3" fill="${selected ? '#fff48d' : '#fff9e4'}"/>
   <text x="0" y="7" text-anchor="middle" fill="${ink}" font-size="23">${key(i)}</text></g>`
    })
    .join('')
  return `<g font-family="system-ui,sans-serif" font-weight="900">${terrain}${underlay}${colors}${stops}${yard.trains.map((t, i) => engine(t, trips[i].line, ran, trips[i].row)).join('')}${levers}</g>`
}

export const rail: Factory = () => {
  let index = 0,
    crossed = [...yards[0].crossed],
    ran = false
  function errors() {
    return yards[index].trains.filter((t) => follow(yards[index], crossed, t.from).row !== t.to)
  }
  return {
    act(action) {
      if (ran && !errors().length) {
        if (action === 'next' && index < yards.length - 1) {
          index++
          crossed = [...yards[index].crossed]
          ran = false
        }
        return
      }
      const i = 'ABC'.indexOf(action)
      const point = yards[index].points[i]
      if (action === 'send') {
        ran = true
        return
      }
      if (action.length === 1 && point && !point.fixed) {
        crossed[i] = !crossed[i]
        ran = false
      }
    },
    read() {
      const yard = yards[index],
        misses = errors()
      const passed = ran && !misses.length,
        won = passed && index === yards.length - 1
      const controls = yard.points
        .map((p, i) =>
          p.fixed ? '' : button(key(i), key(i) + (crossed[i] ? '  ×' : '  ='), crossed[i]),
        )
        .join('')
      const miss = misses[0]
      const destination = miss ? follow(yard, crossed, miss.from).row : 0
      const other = yard.trains.find((t) => t.to === destination)
      const status = passed
        ? won
          ? 'Every train reached its assigned depot, even after the last detour.'
          : 'All freight arrived at the correct depot.'
        : ran
          ? `${miss.name} reached ${other ? 'the ' + other.name.toLowerCase() + ' depot' : 'the red stop outside the fence'}. Change a switch and retry.`
          : 'Follow the colored rails. = runs straight. × swaps tracks.'
      return {
        title: yard.name,
        goal: yard.goal,
        scene: board(yard, crossed, ran, passed),
        controls: won
          ? ''
          : passed
            ? button('next', 'Next yard →')
            : controls + button('send', 'Dispatch →'),
        status,
        mood: passed ? 'good' : ran ? 'bad' : 'neutral',
        stage: index + 1,
        total: yards.length,
        won,
      }
    },
  }
}

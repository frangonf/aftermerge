import { button, type Factory } from './api.ts'

type Spot = [number, number]
type Exit = 'sound' | 'floor'
type Path = { end: Exit; via: string[] }
const pink = '#ff53ad',
  sea = '#63ffd7',
  night = '#160e31',
  gold = '#ffdd6b'
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
const rect = (x: number, y: number, w: number, h: number, c: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const label = (x: number, y: number, t: string, c: string, size = 18) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-family="monospace" font-size="${size}" font-weight="900">${t}</text>`

// One common sky and two tiny venues, drawn on a pixel grid.
function venue() {
  const sky = [
    '#321b63',
    '#45216d',
    '#622074',
    '#812678',
    '#a92c79',
    '#dc397e',
    '#fb5b87',
    '#ff8a90',
    '#ffae91',
  ]
  let s = sky.map((c, i) => rect(0, i * 10, 640, 10, c)).join('')
  s += repeat(21, (i) => {
    const dx = Math.round(Math.sqrt(100 - (10 - i) ** 2)) * 4
    return rect(313 - dx, i * 4 + 5, dx * 2, i < 10 ? 4 : 3, i < 9 ? '#ffeb99' : '#ffb076')
  })
  s += repeat(37, (i) =>
    rect((i * 179 + 17) % 640, (i * 13) % 43, 2, 2, i % 5 ? '#cd8eef' : '#ffe6e1'),
  )
  for (let layer = 0; layer < 2; layer++) {
    s += repeat(35, (i) => {
      const x = i * 20 - 10 + layer * 7,
        y = 82 - ((i * 33) % 46) + layer * 14
      if (Math.abs(x - 311) < 33) return ''
      return (
        rect(x, y, 21, 98 - y, layer ? '#221546' : '#5d2667') +
        rect(x + 10, y - 5, 4, 5, '#402265') +
        repeat(5, (j) =>
          rect(
            x + 5 + (j % 2) * 7,
            y + 6 + Math.floor(j / 2) * 6,
            3,
            3,
            (i + j) % 3 ? '#a43383' : '#ffac72',
          ),
        )
      )
    })
  }
  s += rect(0, 84, 640, 236, '#231743')
  s += repeat(21, (i) => rect(0, 91 + i * 11, 640, 1, '#36234f'))
  s += repeat(25, (i) => rect(i * 27, 85, 1, 235, '#36234f'))
  s += rect(0, 77, 640, 7, night) + rect(0, 78, 640, 2, pink)
  s +=
    '<path d="M75 81L156 0H182ZM198 80L115 0H87ZM512 81L432 0H398ZM592 82L534 0H501Z" fill="#ffc9f0" opacity=".16"/>'
  // Rooftop concert sign.
  s += rect(10, 14, 190, 50, night) + rect(16, 19, 178, 40, pink) + rect(19, 22, 172, 34, '#351147')
  s += label(105, 50, 'BACKSTAGE', '#ff389d', 27) + label(105, 47, 'BACKSTAGE', '#fff0e4', 27)
  for (const x of [22, 180]) s += rect(x, 64, 6, 14, night)
  for (const x of [14, 590]) s += rect(x, 66, 34, 11, night) + rect(x + 6, 66, 20, 3, gold)
  // Sound desk, two monitors and a mixing board.
  s +=
    rect(504, 89, 130, 142, night) +
    rect(508, 93, 122, 134, '#922461') +
    rect(512, 97, 114, 126, '#3b1a4b')
  s += label(569, 119, 'SOUND', '#fee8eb', 22)
  for (const x of [518, 572]) {
    s +=
      rect(x, 128, 48, 38, night) +
      rect(x + 3, 131, 42, 29, '#1b3454') +
      repeat(8, (i) => rect(x + 4 + i * 5, 158 - ((i * 13 + x) % 22), 3, (i * 13 + x) % 22, sea))
  }
  s += rect(518, 171, 102, 46, night)
  s += repeat(
    10,
    (i) =>
      rect(523 + i * 10, 175, 3, 23, '#654583') +
      rect(521 + i * 10, 176 + ((i * 11) % 17), 7, 5, '#e1c4ef') +
      rect(522 + i * 10, 204, 5, 6, i % 4 ? pink : gold),
  )
  // Dance floor.
  s +=
    rect(504, 242, 130, 70, night) +
    rect(508, 246, 122, 62, '#297d94') +
    rect(512, 250, 114, 54, '#13304a')
  s += label(569, 271, 'FLOOR', sea, 21)
  s += repeat(20, (i) =>
    rect(
      516 + (i % 10) * 11,
      279 + Math.floor(i / 10) * 11,
      9,
      9,
      [pink, '#7353dd', sea, '#ffb376'][i % 4],
    ),
  )
  // Public entrance with crowd and hot-pink velvet ropes.
  s += rect(0, 126, 79, 119, night) + rect(0, 132, 73, 106, '#492562')
  s += rect(0, 133, 73, 26, '#24143c') + label(37, 153, 'IN →', gold, 19)
  for (let i = 0; i < 9; i++) {
    const x = 5 + (i % 3) * 23,
      y = 165 + Math.floor(i / 3) * 22 + (i % 2) * 3
    s +=
      rect(x + 4, y, 10, 10, i % 4 ? '#ffae84' : '#a97569') +
      rect(x + 2, y, 14, 4, night) +
      rect(x + 2, y + 10, 14, 10, [sea, pink, gold, '#a97bfa'][i % 4])
  }
  s += rect(0, 126, 78, 4, pink) + rect(0, 237, 78, 4, pink)
  for (const x of [92, 465])
    for (const y of [114, 277]) {
      s +=
        rect(x - 9, y - 14, 18, 28, night) +
        rect(x - 5, y - 10, 10, 8, '#903a85') +
        rect(x - 6, y + 2, 12, 9, '#6948a8')
    }
  return s
}
const backdrop = venue()

// Explicit walks make every illustrated route and its evaluation identical.
function layout(level: number) {
  const spots: Record<string, Spot> = {
    in: [78, 183],
    A: [136, 183],
    fork: [196, 183],
    up: [196, 114],
    B: [264, 114],
    C: [264, 183],
    down: [196, 277],
    D: [264, 277],
    free: [344, 277],
    floor: [504, 277],
    u: [344, 114],
    m: [344, 183],
    E: [419, 114],
    F: [419, 183],
    upper: [504, 114],
    lower: [504, 183],
    split: [344, 148],
    mid: [504, 148],
  }
  const walks: Path[] = []
  function sound(...tail: string[]) {
    walks.push({ end: 'sound', via: ['in', 'A', 'fork', ...tail] })
  }
  sound('up', 'B', 'u', 'E', 'upper')
  if (level === 0) sound('C', 'm', 'u', 'E', 'upper')
  else {
    sound('C', 'm', 'F', 'lower')
    if (level === 1) sound('down', 'D', 'free', 'm', 'F', 'lower')
    else {
      sound('up', 'B', 'u', 'split', 'mid')
      sound('C', 'm', 'split', 'mid')
      sound('C', 'm', 'split', 'u', 'E', 'upper')
      sound('up', 'B', 'u', 'split', 'm', 'F', 'lower')
    }
  }
  walks.push({ end: 'floor', via: ['in', 'A', 'fork', 'down', 'D', 'free', 'floor'] })
  return { spots, walks, keys: level === 0 ? 'ABCDE' : 'ABCDEF', limit: level === 0 ? 1 : 2 }
}
function road(line: string, fill: string, width: number) {
  return `<polyline points="${line}" stroke="${fill}" stroke-width="${width}" fill="none" stroke-linejoin="round"/>`
}
function inspector(x: number, y: number, key: string, on: boolean, locked: boolean) {
  const c = on ? sea : '#ffe4a0'
  return `<g transform="translate(${x} ${y})" ${locked ? '' : `data-do="${key}" role="button" tabindex="0" aria-label="Inspector at ${key}" aria-pressed="${on}" style="cursor:pointer"`}>
    ${rect(-24, -24, 48, 48, 'transparent')}
    ${rect(-20, -18, 40, 41, night)}${rect(-19, -20, 38, 39, c)}
    ${rect(-16, -17, 32, 33, on ? '#13625b' : night)}
    ${label(0, 8, key, c, 23)}
    ${on ? rect(-11, -33, 22, 14, sea) + rect(-7, -28, 14, 3, night) + rect(-3, -25, 6, 3, night) : ''}
  </g>`
}

export const backstage: Factory = () => {
  let level = 0,
    plan = layout(level)
  const posts = new Set<string>()
  let missed: Path | undefined,
    passed = false,
    warning = ''
  const path = (p: Path) => p.via.map((k) => plan.spots[k].join(',')).join(' ')
  return {
    act(key) {
      if (passed) {
        if (key === 'next' && level < 2) {
          plan = layout(++level)
          posts.clear()
          passed = false
          missed = undefined
          warning = ''
        }
        return
      }
      warning = ''
      if (key === 'check') {
        missed =
          plan.walks.find((p) => p.end === 'floor' && p.via.some((k) => posts.has(k))) ??
          plan.walks.find((p) => p.end === 'sound' && !p.via.some((k) => posts.has(k)))
        passed = !missed
      } else if (key.length === 1 && plan.keys.includes(key)) {
        missed = undefined
        if (posts.has(key)) posts.delete(key)
        else if (posts.size === plan.limit)
          warning = 'All inspectors are busy. Tap a lit post to free one.'
        else posts.add(key)
      } else if (key === 'clear') {
        posts.clear()
        missed = undefined
      }
    },
    read() {
      const won = passed && level === 2
      const { limit, keys, spots, walks } = plan
      let scene = backdrop
      for (const [color, w] of [
        [night, 19],
        ['#6a4e86', 11],
        ['#e1b5dd', 3],
      ] as const) {
        scene += walks.map((p) => road(path(p), color, w)).join('')
      }
      if (passed) scene += walks.map((p) => road(path(p), sea, 6)).join('')
      if (missed) scene += road(path(missed), '#ff4453', 9) + road(path(missed), '#ffe3bd', 3)
      for (const [x, y] of [
        spots.fork,
        spots.u,
        spots.m,
        spots.free,
        ...(level === 2 ? [spots.split] : []),
      ]) {
        scene += rect(x - 5, y - 5, 10, 10, '#fce5f8')
      }
      for (const y of [114, 277, ...(level > 0 ? [183] : []), ...(level === 2 ? [148] : [])]) {
        scene += `<path d="M489 ${y - 8}l12 8-12 8z" fill="#fff"/>`
      }
      for (const key of keys) scene += inspector(...spots[key], key, posts.has(key), passed)
      scene +=
        rect(109, 299, 345, 21, night) +
        label(281, 315, `INSPECTORS ON DUTY   ${posts.size} / ${limit}`, sea, 17)
      const status = passed
        ? won
          ? 'Every route to the sound desk checks badges. The dance floor stays open.'
          : 'Sound secured. Fans still reach the floor!'
        : warning ||
          (missed
            ? missed.end === 'floor'
              ? 'An inspector blocked the floor. Move the post on the red path.'
              : 'A guest reached the sound desk without a badge. Cover the red path.'
            : [
                'Tap a letter to staff a post. Tap it again to remove the inspector.',
                'A second sound door opens. Watch the link from the lower path.',
                'A new middle door opens. Can you cover all three entrances?',
              ][level])
      return {
        title: ['Sound check', 'Side entrance', 'The encore'][level],
        goal: `Place ${limit} inspector${limit === 1 ? '' : 's'} to check every path from IN to SOUND. Keep the route to FLOOR free of checks.`,
        scene,
        controls: passed
          ? won
            ? ''
            : button('next', 'Next set →')
          : [...keys].map((k) => button(k, k, posts.has(k))).join('') +
            button('check', 'Test routes'),
        status,
        mood: passed ? 'good' : missed || warning ? 'bad' : 'neutral',
        stage: level + 1,
        total: 3,
        won,
      }
    },
  }
}

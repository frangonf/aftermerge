// Orthographic sprites, drawn back to front in a 96 × 96 isometric lot.
// Local X runs down-right, Y down-left. Height is measured from the pavement.
type Paint = [top: string, front: string, side: string]
const ink = '#101b34'
const foot: Paint = ['#738797', '#485770', '#293552']
const steel: Paint = ['#c5dae0', '#7892ad', '#465375']
const dark: Paint = ['#485773', '#2f415f', '#1d2742']
const mint: Paint = ['#8ff5d3', '#3cc6ad', '#197d86']
const gold: Paint = ['#ffe785', '#ffa52d', '#be5f1c']
const ice: Paint = ['#d3d9ff', '#979dec', '#5a65b1']

const repeat = (count: number, draw: (n: number) => string) =>
  Array.from({ length: count }, (_, n) => draw(n)).join('')

function box(x: number, y: number, z: number, w: number, d: number, h: number, colors: Paint) {
  const [roof, front, side] = colors
  const p = x - y
  const q = (x + y) / 2 - 48 - z - h
  return `<g transform="translate(${p} ${q})" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round">
    <path d="M${-d} ${d / 2}l${w} ${w / 2}v${h}l${-w} ${-w / 2}Z" fill="${front}"/>
    <path d="M${w} ${w / 2}l${-d} ${d / 2}v${h}l${d} ${-d / 2}Z" fill="${side}"/>
    <path d="M0 0l${w} ${w / 2} ${-d} ${d / 2} ${-w} ${-w / 2}Z" fill="${roof}"/>
    <path d="M${2 - d} ${d / 2}l${w - 2} ${w / 2 - 1}" stroke="white" opacity=".34" stroke-width="1.5"/>
  </g>`
}

// Draw details in wall coordinates, with positive vertical distance down from the roof.
function wall(side: 'left' | 'right', x: number, y: number, z: number, content: string) {
  return `<g transform="matrix(1 ${side === 'left' ? '.5' : '-.5'} 0 1 ${x - y} ${(x + y) / 2 - 48 - z})">${content}</g>`
}

function pane(x: number, y: number, w: number, h: number, color: string) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`
}

function windows(n: number, warm = true) {
  return repeat(n, (i) => {
    const x = 14 * i
    return (
      pane(x, 0, 12, 19, ink) +
      pane(x + 2, 3, 8, 14, warm ? '#ffb452' : '#1699b3') +
      pane(x + 2, 6, 8, 10, warm ? '#fff1aa' : '#61efff') +
      pane(x + 2, 7, 8, 2, ink)
    )
  })
}

function depot() {
  const roof = `<g stroke="${ink}" stroke-linejoin="round" stroke-width="2.5">
    <path d="M-89 -70L-47 -78L-5 -28V-19L-89 -61Z" fill="#80e4bc"/>
    <path d="M-93 -71L-47 -83L47 -130L1 -118Z" fill="#92fdd6"/>
    <path d="M-47 -83L47 -130L93 -75L-1 -28Z" fill="#24ab9e"/>
    <path d="M-93 -71L-47 -83L-1 -28V-20L-47 -75L-93 -63Z" fill="#ddffe7"/>
    <path d="M-1 -28L93 -75V-67L-1 -20Z" fill="#117a80"/>
  </g>
  ${repeat(6, (n) => `<path d="M${-38 + n * 14} ${-84 - n * 7}l40 48" stroke="#146d78" stroke-width="3"/><path d="M${-36 + n * 14} ${-85 - n * 7}l40 48" stroke="#57dcb4" stroke-width="2"/>`)}
  <path d="M-47 -81l93 -46" stroke="#afffd3" stroke-width="4"/>
  <path d="M-42 -78V-133" stroke="${ink}" stroke-width="5"/>
  <path d="M-42 -78V-133" stroke="#bedde5" stroke-width="2"/>
  <path d="M-42 -131l-14 -5h-21l5 8 -5 9h20l15 5Z" fill="#ff5860" stroke="${ink}" stroke-width="2"/>
  <path d="M-44 -129l-13 -4h-16" stroke="#ffa075" stroke-width="2" fill="none"/>`

  const envelope = `<rect width="37" height="25" fill="#15354b" stroke="#afffda" stroke-width="2.5" rx="3"/>
    <path d="M5 5h27v15H5Z" fill="#fffadc"/>
    <path d="M5 5l13.5 10L32 5M5 20l9 -9M32 20l-9 -9" fill="none" stroke="#138272" stroke-width="2.4"/>`
  return (
    box(4, 4, 0, 88, 88, 7, foot) +
    box(6, 6, 7, 84, 84, 57, mint) +
    wall(
      'right',
      90,
      90,
      64,
      pane(0, 0, 84, 10, '#195773') +
        pane(0, 45, 84, 12, '#18516a') +
        repeat(3, (i) => pane(i * 26 + 2, 6, 3, 44, '#33a198')) +
        `<g transform="translate(9 15)">${windows(5)}</g>`,
    ) +
    wall(
      'left',
      6,
      90,
      64,
      pane(0, 46, 84, 11, '#14737a') +
        pane(30, 23, 24, 34, ink) +
        pane(33, 26, 18, 31, '#286481') +
        pane(35, 28, 14, 16, '#ffec93') +
        pane(46, 45, 3, 3, '#ffb34d') +
        pane(33, 50, 18, 4, '#134664') +
        `<g transform="translate(3 23)">${windows(2)}</g><g transform="translate(56 23)">${windows(2)}</g>`,
    ) +
    roof +
    wall('left', 29, 92, 77, envelope) +
    box(30, 89, 43, 36, 11, 4, ['#f9ffda', '#ffd074', '#db8542']) +
    box(33, 92, 0, 30, 5, 7, steel) +
    box(33, 97, 0, 30, 4, 4, foot) +
    box(90, 36, 5, 10, 12, 11, ['#ffdfa1', '#df914c', '#9e5e47']) +
    wall('right', 100, 48, 16, pane(5, 0, 3, 8, '#f9ce87')) +
    box(90, 50, 5, 12, 15, 14, ['#ffdfa1', '#ed9956', '#935348']) +
    wall('right', 102, 65, 19, pane(6, 0, 3, 10, '#f9ce87'))
  )
}

function relay() {
  const antenna = `<g transform="translate(-12 -115)" stroke-linejoin="round">
    <path d="M-10 2L0 -47L10 2M-8 -4l13 -12 -9 -12 7 -8M8 -4l-13 -12 9 -12 -7 -8" fill="none" stroke="${ink}" stroke-width="4"/>
    <path d="M-10 1L0 -47L10 1" stroke="#ffe0a2" stroke-width="2" fill="none"/>
    <rect x="-2" y="-62" width="4" height="25" fill="#d2dfdc" stroke="${ink}" stroke-width="1.5"/>
    <g class="beacon"><circle cy="-62" r="11" fill="#ff704c" opacity=".18"/><circle cy="-62" r="5" fill="#ff5c4e" stroke="${ink}" stroke-width="1.5"/><circle cy="-63" r="2" fill="#ffedd0"/></g>
  </g>`
  const signal = `<rect width="48" height="43" rx="5" fill="#422e39" stroke="${ink}" stroke-width="3"/>
    <g fill="none" stroke="#ffe587" stroke-width="4"><path d="M15 31V11M15 22H24L33 13"/>
    <circle cx="15" cy="10" r="4" fill="#fffacf"/><circle cx="33" cy="12" r="4" fill="#fffacf"/><circle cx="15" cy="32" r="4" fill="#fffacf"/></g>`
  return (
    box(2, 2, 0, 92, 92, 8, foot) +
    box(6, 6, 8, 84, 84, 62, gold) +
    wall(
      'left',
      6,
      90,
      70,
      pane(0, 0, 84, 9, '#cc581f') +
        pane(0, 42, 84, 20, '#9b4524') +
        `<g transform="translate(8 16)">${windows(5)}</g>` +
        pane(49, 39, 28, 23, ink) +
        repeat(4, (i) => pane(51, 42 + i * 5, 24, 3, '#597080')),
    ) +
    wall(
      'right',
      90,
      90,
      70,
      pane(0, 0, 84, 10, '#8e3f2a') +
        pane(0, 45, 84, 17, '#612f32') +
        repeat(3, (i) => pane(i * 26 + 5, 9, 5, 53, '#e08125')) +
        `<g transform="translate(9 15)">${windows(5)}</g>`,
    ) +
    box(3, 3, 70, 90, 90, 5, gold) +
    box(12, 13, 75, 53, 66, 33, gold) +
    wall(
      'right',
      65,
      79,
      108,
      pane(0, 0, 66, 8, '#9e4625') + `<g transform="translate(6 10)">${windows(4)}</g>`,
    ) +
    box(10, 11, 108, 57, 70, 5, gold) +
    box(22, 27, 113, 18, 23, 6, dark) +
    antenna +
    box(70, 18, 75, 13, 20, 18, steel) +
    box(69, 17, 93, 15, 22, 4, dark) +
    box(70, 45, 75, 13, 20, 18, steel) +
    box(69, 44, 93, 15, 22, 4, dark) +
    wall('left', 15, 85, 110, signal) +
    box(51, 88, 31, 37, 8, 4, steel) +
    box(10, 90, 5, 35, 10, 17, dark) +
    wall(
      'left',
      10,
      100,
      22,
      repeat(6, (i) => pane(i * 5 + 2, 4, 2, 10, '#738395')),
    ) +
    box(91, 11, 4, 9, 29, 25, dark) +
    wall(
      'right',
      100,
      40,
      29,
      repeat(4, (i) => pane(3, 4 + i * 5, 23, 2, '#869bb8')),
    )
  )
}

function server() {
  const rack = (n: number) => `<g transform="translate(${n * 23 + 6} 14)">
    ${pane(0, 0, 20, 65, ink)}
    ${repeat(6, (i) => pane(2, 3 + i * 10, 16, 8, '#264572') + pane(4, 5 + i * 10, i === 2 ? 7 : 12, 3, i % 3 ? '#6fe9ff' : '#a2afff'))}
  </g>`
  const fan = `<g transform="matrix(1 .5 -1 .5 0 -120)">
    <circle r="22" fill="${ink}" stroke="#c5dbff" stroke-width="2"/>
    ${repeat(7, (i) => `<path transform="rotate(${(i * 360) / 7})" d="M-2 -3Q-12 -13 -3 -20L4 -17L1 -4Z" fill="#7a90ca"/>`)}
    <circle r="5" fill="#b9d1ff"/><circle r="2" fill="#445073"/>
  </g>`
  return (
    box(2, 2, 0, 92, 92, 8, foot) +
    box(9, 9, 8, 78, 78, 92, ice) +
    wall(
      'left',
      9,
      87,
      100,
      pane(0, 0, 78, 7, '#5861af') + pane(0, 83, 78, 9, '#4c629e') + repeat(3, rack),
    ) +
    wall(
      'right',
      87,
      87,
      100,
      pane(0, 0, 78, 8, '#373f84') +
        pane(0, 77, 78, 15, '#343966') +
        repeat(8, (n) => pane(7, n * 6 + 13, 64, 4, ink) + pane(8, n * 6 + 14, 60, 1, '#3793c7')) +
        repeat(3, (n) => pane(n * 22 + 14, 9, 5, 54, '#7279c6')) +
        pane(0, 67, 78, 4, '#50c0f1'),
    ) +
    box(6, 6, 100, 84, 84, 7, ice) +
    box(20, 20, 107, 56, 56, 13, dark) +
    fan +
    box(14, 13, 107, 7, 7, 13, steel) +
    '<rect class="beacon" x="-1" y="-156" width="5" height="5" fill="#ff777a"/>' +
    box(87, 17, 8, 12, 25, 32, steel) +
    wall(
      'right',
      99,
      42,
      40,
      pane(4, 5, 17, 22, ink) + repeat(4, (n) => pane(6, 7 + n * 5, 13, 2, '#619fda')),
    ) +
    box(87, 49, 8, 12, 25, 32, steel) +
    wall(
      'right',
      99,
      74,
      40,
      pane(4, 5, 17, 22, ink) + repeat(4, (n) => pane(6, 7 + n * 5, 13, 2, '#619fda')),
    )
  )
}

// Static geometry is shared by the timeline and the comparison views.
const sprites = [depot(), relay(), server()]

export function building(id: number): string {
  return `<g>${sprites[id] ?? ''}</g>`
}

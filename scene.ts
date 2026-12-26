import { building } from './buildings.ts'
import { stations } from './case.ts'

// World coordinates use a 2:1 dimetric grid. Each prop's origin is at its feet.
const fill = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`
const put = (x: number, y: number, art: string, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
const repeat = (n: number, make: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => make(i)).join('')

function block(r: number, b: number, h: number, top: string, l: string, d: string) {
  return (
    fill(`M${-r} 0l${r} ${b}v${-h}l${-r} ${-b}Z`, l) +
    fill(`M0 ${b}l${r} ${-b}v${-h}l${-r} ${b}Z`, d) +
    fill(`M${-r} ${-h}l${r} ${b} ${r} ${-b} ${-r} ${-b}Z`, top)
  )
}
function pine(x: number, y: number, s = 1) {
  return put(
    x,
    y,
    `<ellipse rx="15" ry="7" fill="#121c28" opacity=".58"/>` +
      block(4, 2, 14, '#754232', '#a45a3d', '#523233') +
      repeat(3, (i) => {
        const w = [20, 16, 11][i]
        return put(
          0,
          -11 - i * 13,
          `<path stroke="#112c33" stroke-width="2" d="M-${w} 0L0 -29L${w} 0 0 ${w / 2}Z" fill="#116257"/>` +
            fill(`M-${w} 0L0 -29V${w / 2}Z`, ['#18876a', '#20a078', '#37bd85'][i]) +
            fill(`M-${w} 0L0 -29L-5 -9Z`, '#6bc897'),
        )
      }),
    s,
  )
}
function lamp(x: number, y: number) {
  return put(
    x,
    y,
    block(6, 3, 7, '#849baf', '#506779', '#273854') +
      `<path d="M-1 -5v-37l10 -5" fill="none" stroke="#142337" stroke-width="6"/><path d="M-2 -5v-37l10 -5" fill="none" stroke="#8ba8ab" stroke-width="2"/><circle cx="10" cy="-47" r="20" fill="url(#lamp)"/>` +
      put(10, -46, block(7, 3.5, 4, '#e7b864', '#fff8a4', '#ffd569')),
  )
}
function parcel(x: number, y: number, s = 1) {
  return put(
    x,
    y,
    block(12, 6, 14, '#ffd484', '#d88945', '#a05635') +
      fill('M-7 -16.5l12 6v7l4 -2v-7l-12 -6Z', '#ffe8a6'),
    s,
  )
}
function fence(x: number, y: number, count: number, dir = 1) {
  return put(
    x,
    y,
    `<g transform="scale(${dir} 1)"><path d="M0 -9l${count * 20} ${count * 10}" fill="none" stroke="#18283e" stroke-width="6"/><path d="M0 -11l${count * 20} ${count * 10}" fill="none" stroke="#a3a6b0" stroke-width="2"/>${repeat(count + 1, (i) => put(i * 20, i * 10, block(4, 2, 16, '#edf3db', '#a2aec6', '#58627a')))}</g>`,
  )
}
function grass(x: number, y: number, s: number) {
  return put(
    x,
    y,
    block(17, 8.5, 7, '#4ba479', '#1e715f', '#24505b') +
      put(0, -6, block(11, 5.5, 8, '#73bc76', '#40936f', '#266462')),
    s,
  )
}
function island(id: number) {
  const back =
    block(172, 86, 17, '#262e48', '#2b3951', '#17223b') +
    put(0, -17, block(172, 86, 5, '#527a8b', '#628395', '#405774')) +
    put(0, -22, block(167, 83.5, 4, '#426966', '#375361', '#2c405b'))
  const offsets = [-1, 1]
    .map((sign) =>
      repeat(6, (i) =>
        put(
          sign * (12 + i * 27),
          70 - i * 13.5,
          `<path d="M0 0v9" stroke="#0f1b30" stroke-width="3"/>`,
        ),
      ),
    )
    .join('')
  return (
    put(0, 26, back + offsets) +
    block(133, 66.5, 3, '#647785', '#3d5065', '#24344b') +
    put(0, -3, block(126, 63, 1, '#566878', '#435363', '#273953')) +
    `<path d="M-122 -4L0 57L122 -4M-116 -4L0 54L116 -4" stroke="#9cabaa" stroke-dasharray="7 12" fill="none"/>` +
    pine(-110, -14, 1.08) +
    pine(-130, -9, 0.79) +
    pine(116, -13, 0.92) +
    (id === 1 ? pine(97, -20, 1.26) : pine(138, -6, 0.65)) +
    put(0, -4, building(id)) +
    grass(-134, 9, 0.85) +
    grass(-115, 18, 1) +
    grass(131, 11, 0.83) +
    lamp(-93, 25) +
    lamp(99, 22) +
    (id === 0
      ? parcel(-35, 52) +
        parcel(-15, 62) +
        parcel(-22, 47) +
        parcel(-23, 33, 0.93) +
        fence(31, 59, 2, -1)
      : id === 1
        ? fence(-74, 34, 2) + fence(73, 35, 2, -1) + grass(-11, 65, 0.66) + grass(10, 65, 0.85)
        : pine(-69, 33, 0.74) + fence(17, 41, 3) + grass(7, 68, 0.76) + grass(-23, 58, 0.68))
  )
}
function bridge(mirror: boolean, fail: boolean) {
  const paint = fail ? '#ff8b74' : '#cbff7d'
  return `<g transform="translate(${mirror ? 1000 : 0} 0) scale(${mirror ? -1 : 1} 1)">
 <g transform="translate(297 301) matrix(1 -.5 1 .5 0 0)">
 <rect x="-19" y="-18" width="146" height="51" fill="#0b121e"/>
 <rect x="-10" y="-22" width="144" height="44" fill="#607587"/>
 <rect x="-10" y="-19" width="144" height="38" fill="#233042"/>
 <path d="M-10 -15h144M-10 15h144" stroke="#8696a6" stroke-dasharray="5 6" stroke-width="2"/>
 <path d="M-10 0H134" stroke="${paint}" opacity=".24" stroke-width="9"/>
 <path class="flow" d="${mirror ? 'M134 0H-10' : 'M-10 0H134'}" stroke="${paint}" stroke-dasharray="9 7" stroke-width="4"/>
 </g></g>`
}
const xy = [
  [195, 352],
  [500, 199.5],
  [805, 352],
]
const props = [0, 1, 2].map(island)
export function scene(step: number, missing: boolean, focus: number, zoom: number) {
  const active = focus >= 0 ? focus : step === 0 ? 0 : step < 3 ? 1 : 2
  const lost = step >= 2 && missing
  const road = step < 2 ? [348, 276] : [652, 276]
  const moves = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? ''
    : `<animateTransform attributeName="transform" type="translate" from="-31 ${step < 2 ? 15 : -15}" to="0 0" dur=".72s" fill="freeze"/>`
  const z =
    zoom === 1
      ? ''
      : `translate(500 283) scale(${zoom}) translate(${-xy[active][0]} ${12 - xy[active][1]})`
  return `<svg class="world ${zoom === 1 ? 'normal' : ''}" viewBox="0 0 1000 548" aria-label="Parcel request traveling from the client through the HTTP library to the server">
 <defs>
 <radialGradient id="lamp"><stop stop-color="#ffe690" stop-opacity=".75"/><stop offset="1" stop-color="#ff9b32" stop-opacity="0"/></radialGradient>
 <radialGradient id="selected"><stop stop-color="#9bf680" stop-opacity=".19"/><stop offset="1" stop-color="#65bfa1" stop-opacity="0"/></radialGradient>
 <pattern id="grid" width="70" height="35" patternUnits="userSpaceOnUse"><path d="M0 0l70 35M0 35L70 0" fill="none" stroke="#8aa7cd" stroke-opacity=".095"/><circle cx="35" cy="17.5" r="1.3" fill="#6584a7" opacity=".32"/></pattern>
 </defs>
 <rect width="1000" height="548" fill="url(#grid)" />
 <g transform="${z}">
 ${put(xy[active][0], xy[active][1], '<ellipse rx="272" ry="178" fill="url(#selected)"/>')}
 ${bridge(false, false)}${bridge(true, lost)}
 ${xy
   .map(([x, y], i) => {
     const current = active === i
     const color = i === 2 && lost && step >= 3 ? '#ff977f' : current ? '#bdf970' : '#acbbd4'
     return `<g class="station" data-act="inspect:${i}" transform="translate(${x} ${y})" aria-label="Inspect ${stations[i]}" role="button" tabindex="0">
 ${current ? '<path d="M-177 6L0 95L177 6V28L0 117L-177 28Z" fill="' + color + '" opacity=".9"/>' : ''}
 ${props[i]}
 ${
   i === 2 && step >= 3
     ? put(
         0,
         -183,
         `<g class="status">
 <rect x="-108" y="-19" width="216" height="38" rx="8" fill="#121c2c" stroke="${lost ? '#ff9b80' : '#c3fc72'}"/>
 <text y="6" text-anchor="middle" fill="${lost ? '#ff9b80' : '#c3fc72'}" font-family="JetBrains Mono Variable,monospace" font-size="17">${lost ? '41, 42 • QUEUED' : step === 3 ? '41, 42 • RECEIVED' : '41, 42 • REMOVED'}</text></g>`,
       )
     : ''
 }
 <g class="tag" opacity="${current || zoom === 1 ? 1 : 0}" transform="translate(0 143)">
 <rect x="-${i === 1 ? 97 : 70}" y="-21" width="${i === 1 ? 194 : 140}" height="42" rx="9" stroke="${color}" stroke-width="1.6" fill="#101825"/>
 <text y="7" text-anchor="middle" fill="${color}" font-family="Inter Variable, sans-serif" font-weight="650" font-size="21">${stations[i]}</text>
 </g></g>`
   })
   .join('')}
 ${put(road[0], road[1], `<g>${moves}<g class="bob"><ellipse cy="0" rx="22" ry="9" fill="#070e19" opacity=".55"/>${lost ? '<circle cy="-24" r="17" stroke="#ff9a89" stroke-width="3" fill="#703c41"/><path d="M-6 -30l12 12m0 -12l-12 12" stroke="#ffa090" stroke-width="4"/>' : put(0, -10, block(20, 10, 20, '#ebffbb', '#bef96a', '#6eb657') + fill('M-12 -24l20 10v10l6 -3v-10l-20 -10Z', '#f6ffd4'))}</g></g>`)}
 </g></svg>`
}

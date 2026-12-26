import { button, reduceMotion, type Factory } from './api.ts'

type Course = {
  name: string
  start: number
  target: number
  samples: number[]
  red: number[]
  steps: number[]
}
const courses: Course[] = [
  { name: 'First orbit', start: 2, target: 3, samples: [5], red: [6, 7], steps: [5, -2] },
  { name: 'Return to base', start: 5, target: 3, samples: [2], red: [0, 1], steps: [-5, 4, -3, 1] },
  { name: 'Tight quarters', start: 4, target: 4, samples: [2, 5], red: [0, 7], steps: [-5, 6, -1] },
]
const ink = '#170f3b',
  cyan = '#62ffff',
  hot = '#ff6787',
  lime = '#dcff63'
const x = (i: number) => 68 + i * 72
const rect = (x: number, y: number, w: number, h: number, c: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const text = (x: number, y: number, t: string, size = 20, color = '#fff') =>
  `<text x="${x}" y="${y}" font-family="monospace" font-weight="bold" font-size="${size}" text-anchor="middle" fill="${color}">${t}</text>`
const each = (n: number, callback: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => callback(i)).join('')
const space = `<defs><linearGradient id="lunar" x2="0" y2="1"><stop stop-color="#150d40"/><stop offset="1" stop-color="#944ec3"/></linearGradient><clipPath id="jupiter"><circle cx="496" cy="106" r="85"/></clipPath></defs>
 <rect width="640" height="320" fill="url(#lunar)"/>
 ${each(76, (i) => rect((i * 71) % 628, (i * 37) % 140, 2 + (i % 3), 2 + (i % 3), '#dabaff'))}
 <g transform="rotate(-16 496 106)">
 <circle cx="496" cy="106" r="85" fill="#e477b6"/>
 <g clip-path="url(#jupiter)">
 ${[19, 41, 62, 69, 85, 110, 141, 160].map((y, i) => rect(390, y, 200, [15, 9, 3, 7, 24, 8, 7, 20][i], ['#ffb572', '#ff92b7', '#8d5ddd'][i % 3])).join('')}
 <circle cx="537" cy="125" r="86" fill="#451b8555"/></g>
 <path d="M413 95C308 128 424 147 598 110Q684 90 575 83" stroke="#b48bff" fill="none" stroke-width="13"/>
 <path d="M413 95C308 128 424 147 598 110Q684 90 575 83" stroke="#ffe0bf" fill="none" stroke-width="5"/></g>
 <path fill="#613998" d="M0 119l50 -15 59 27 68 -49 64 38 102 -55 100 74 40 -17 49 24 108 -57V230H0Z"/>
 <path fill="#372563" d="M0 134l104 25 58 -36 32 7 28 -19 44 31 39 -5 76 35 64 -33 57 16 70 -44 68 23V240H0Z"/>
 ${rect(0, 231, 640, 90, ink)}
 ${each(17, (i) => rect(i * 39, 235, 26, 6, '#675287'))}
 ${rect(0, 218, 640, 9, '#a09ed8')}${rect(0, 228, 640, 4, '#393160')}`
function art(
  c: Course,
  lo: number,
  hi: number,
  pos: number,
  seen: Set<number>,
  at: number,
  crash: boolean,
  from: number,
) {
  const amber = '#ffd881'
  const bot = `<g transform="translate(${x(pos)} 186)">
 ${from === pos || reduceMotion() ? '' : `<animateTransform attributeName="transform" type="translate" from="${x(from)} 186" to="${x(pos)} 186" dur=".36s"/>`}
 <path d="M-21 -31v-26h-10" fill="none" stroke="#dbd0ff" stroke-width="4"/>
 <rect x="-36" y="-62" width="11" height="10" fill="${crash ? hot : lime}"/>
 ${rect(-23, -38, 46, 43, ink)}${rect(-20, -35, 40, 33, '#f1eafa')}${rect(-18, -31, 36, 19, '#26214a')}
 ${crash ? text(0, -15, '× ×', 16, hot) : rect(-12, -27, 6, 9, cyan) + rect(6, -27, 6, 9, cyan)}
 ${rect(-29, 0, 58, 18, ink)}${rect(-26, 2, 52, 10, amber)}
 ${[-22, 0, 22].map((p) => `<circle cx="${p}" cy="18" r="11" fill="${ink}"/><circle cx="${p}" cy="18" r="5" fill="#e6c6ff"/>`).join('')}</g>`
  return (
    space +
    rect(18, 16, 351, 57, ink) +
    text(80, 51, 'TAPE', 20, amber) +
    c.steps
      .map(
        (n, i) =>
          rect(130 + i * 58, 24, 51, 40, i === at ? '#6c4a99' : '#312651') +
          text(155 + i * 58, 51, (n > 0 ? '→' : '←') + Math.abs(n), 23, i < at ? cyan : '#fff'),
      )
      .join('') +
    each(8, (i) => {
      const red = c.red.includes(i),
        dock = c.target === i,
        gem = c.samples.includes(i)
      const tint = red ? hot : dock ? lime : i >= lo && i <= hi ? '#ad8df4' : '#675186'
      return (
        rect(x(i) - 34, 217, 68, 17, tint) +
        rect(x(i) - 34, 247, 68, 62, '#31244d') +
        text(x(i), 273, String(i + 1), 23, tint) +
        text(
          x(i),
          298,
          red ? 'CORE' : dock ? 'DOCK' : gem ? (seen.has(i) ? 'GOT' : 'CELL') : '·',
          17,
          gem ? cyan : tint,
        ) +
        (gem && !seen.has(i)
          ? `<path d="M${x(i)} 167l15 19-15 19-15-19z" fill="#5cffee" stroke="#e1fffd" stroke-width="3"/>`
          : '') +
        (red ? text(x(i), 205, '☒', 38, hot) : '')
      )
    }) +
    [x(lo) - 36, x(hi) + 36]
      .map(
        (p, i) =>
          rect(p - 5, 117, 10, 101, cyan) +
          rect(p - 16, 101, 32, 28, ink) +
          text(p, 122, i ? 'R' : 'L', 21, cyan),
      )
      .join('') +
    bot
  )
}
export const orbit: Factory = () => {
  let i = 0,
    lo = 0,
    hi = 7,
    pos = courses[i].start,
    from = pos,
    at = 0
  let seen = new Set<number>(),
    message = '',
    failed = false
  const reset = () => {
    pos = courses[i].start
    from = pos
    at = 0
    message = ''
    failed = false
    seen = new Set()
  }
  function passed() {
    return !failed && at === courses[i].steps.length
  }
  return {
    act(k) {
      const c = courses[i]
      if (passed()) {
        if (k === 'next' && i < 2) {
          i++
          lo = 0
          hi = 7
          reset()
        }
        return
      }
      if (k === 'reset') {
        reset()
        return
      }
      if (failed) return
      if (!at) {
        if (k === 'lo+') lo = Math.min(lo + 1, c.start)
        if (k === 'lo-') lo = Math.max(0, lo - 1)
        if (k === 'hi+') hi = Math.min(hi + 1, 7)
        if (k === 'hi-') hi = Math.max(c.start, hi - 1)
      }
      if (k !== 'step') return
      const move = c.steps[at++]
      const dest = Math.max(lo, Math.min(hi, pos + move))
      from = pos
      while (pos !== dest) {
        pos += Math.sign(move)
        if (c.red.includes(pos)) {
          failed = true
          message = 'Core contact on tile ' + (pos + 1) + '. Move the barrier inside the safe area.'
          return
        }
        if (c.samples.includes(pos)) seen.add(pos)
      }
      message = `Tile ${from + 1} → ${pos + 1}. ${dest !== from + move ? 'The shield stopped the rover.' : ''}`
      if (at === c.steps.length) {
        failed = seen.size !== c.samples.length || pos !== c.target
        message =
          seen.size !== c.samples.length
            ? `Missed a cell on tile ${c.samples.find((tile) => !seen.has(tile))! + 1}. Adjust the fences.`
            : pos !== c.target
              ? `Ended on tile ${pos + 1}. The dock is on ${c.target + 1}. Replan the route.`
              : 'Cells collected. The rover is docked and the cores are intact.'
      }
    },
    read() {
      const c = courses[i],
        won = passed() && i === 2
      return {
        title: c.name,
        stage: i + 1,
        total: 3,
        won,
        goal: `Set the blue fences to stop long moves. Follow the tape, collect every cell and dock on tile ${c.target + 1}. Avoid red cores.`,
        scene: art(c, lo, hi, pos, seen, at, failed, from),
        controls: passed()
          ? button('next', 'Next orbit →')
          : failed
            ? button('reset', 'Replan')
            : (at
                ? ''
                : button('lo-', 'L ←', false, lo === 0) +
                  button('lo+', 'L →', false, lo === c.start) +
                  button('hi-', 'R ←', false, hi === c.start) +
                  button('hi+', 'R →', false, hi === 7)) +
              button('step', 'Step ' + (at + 1), true) +
              (at ? button('reset', 'Reset tape') : ''),
        status:
          message ||
          `Range ${lo + 1}–${hi + 1}. The first command moves ${Math.abs(c.steps[0])} tiles ${c.steps[0] > 0 ? 'right' : 'left'} from tile ${c.start + 1}.`,
        mood: failed ? 'bad' : passed() ? 'good' : 'neutral',
      }
    },
  }
}

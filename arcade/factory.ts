import { button, type Factory } from './api.ts'

type Ticket = [string, boolean, boolean]
const shifts: Ticket[][] = [
  [
    ['DANCE', false, false],
    ['WAVE', true, false],
    ['TURN', true, false],
    ['WAVE', false, false],
  ],
  [
    ['JUMP', true, true],
    ['BEEP', true, false],
    ['BEEP', false, true],
    ['WAVE', false, false],
    ['TURN', true, false],
  ],
]
const gold = '#fff46e'
const aqua = '#64fff1'
const pink = '#ff779b'
const label = (x: number, y: number, text: string, size: number, c = '#fff') =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle" font-weight="900" font-family="monospace">${text}</text>`
const series = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('')
function scene(
  ticket: Ticket,
  progress: number,
  total: number,
  alarm: boolean,
  good: boolean,
  previous?: Ticket,
) {
  const [word, machine, guest] = ticket
  const c = alarm ? pink : good ? aqua : gold
  const move = previous?.[1] && !previous[2] ? previous[0] : ''
  const receipt =
    previous && !move
      ? `<g class="slip">
 <path d="M182 212h146v43H182Z" fill="#ffffbf" stroke="#311634" stroke-width="4"/>
 ${label(255, 241, '✓ ' + previous[0], 23, '#2a1839')}</g>`
      : ''
  const arm = `<g stroke="#23173d" stroke-width="6"><path fill="#d33f2a" d="M75 26h28v48H75z"/><path fill="#f88540" d="M70 18h36v34H70z"/><path fill="#fbd25a" d="M68 64h36v22H68z"/><path fill="#b3a5c4" d="M72 85h26v12H72z"/></g>`
  return `<defs>
 <linearGradient id="factory-sky" x2="0" y2="1"><stop stop-color="#4f1d59"/><stop offset="1" stop-color="#f38140"/></linearGradient>
 <linearGradient id="bot-coat" x2="0" y2="1"><stop stop-color="#ffeb87"/><stop offset=".25" stop-color="#ffb332"/><stop offset=".95" stop-color="#fb6637"/></linearGradient>
 <pattern width="24" height="24" id="warning" patternUnits="userSpaceOnUse"><path d="M0 24L24 0" stroke="#38203d" stroke-width="14"/></pattern>
 </defs>
 <rect width="640" height="320" fill="url(#factory-sky)"/>
 <circle cx="92" cy="112" r="77" fill="#ffb65c"/>
 ${series(16, (i) => `<rect x="${i * 41}" y="${92 + ((i * 29) % 68)}" width="38" height="160" fill="#642457"/><path d="M${i * 41 + 8} ${100 + ((i * 29) % 68)}v77" stroke="#ff9262" stroke-width="6" stroke-dasharray="6 7"/>`)}
 <path fill="none" stroke="#31183e" stroke-width="13" d="M0 0H640V224H0Z M109 0v220M223 0v225M444 0v224M560 0v220M0 56H640M0 176H640"/>
 <path d="M0 8Q30 140 146 16M442 0Q570 186 648 39" stroke="#261634" stroke-width="6" fill="none"/>
 <path d="M0 0H640V22H0Z" fill="#312147"/>
 ${series(6, (i) => `<rect x="${9 + i * 115}" y="11" width="64" height="6" fill="#ffa368"/>`)}
 <path fill="#311f45" d="M0 209H640V320H0Z"/>
 ${series(12, (i) => `<path d="M${i * 72 - 73} 320L${i * 54} 209" stroke="#533455" stroke-width="3"/>`)}
 <path d="M0 247H640M0 286H640" stroke="#533455" stroke-width="3"/>
 <path d="M50 296V238H624V296" stroke="#18162d" fill="none" stroke-width="25"/>
 <rect y="197" width="640" height="66" fill="#1e1535"/>
 <rect y="202" width="640" height="14" fill="#ffaa37"/>
 <rect y="202" width="640" height="14" fill="url(#warning)"/>
 ${series(16, (i) => `<circle cx="${19 + 40 * i}" cy="238" r="15" fill="#735980"/><circle cx="${19 + 40 * i}" cy="238" r="7" fill="#382442"/>`)}
 <g transform="translate(22 99)"><path d="M0 18H93V97H0Z" fill="#a34839" stroke="#321833" stroke-width="5"/><path d="M0 18L15 0H109L93 18Z" fill="#f5a455"/><path d="M93 18L109 0V80L93 97Z" fill="#662b42"/><path d="M12 30L80 85M12 85L80 30" stroke="#ea7d48" stroke-width="8"/><rect x="24" y="46" width="46" height="28" fill="#ffc375"/>${label(47, 67, 'IN', 19, '#402642')}</g>
 ${receipt}
 <g transform="translate(150 39)">
 <path d="M61 -30V0M144 -30V0" stroke="#261936" stroke-width="9"/>
 <path d="M0 0h210v147H0z" fill="#1a1b37" stroke="#201933" stroke-width="9"/>
 <path d="M0 1h210v145H0z" fill="none" stroke="${c}" stroke-width="4"/>
 <rect x="9" y="10" width="192" height="30" fill="${machine ? aqua : pink}"/>
 ${label(105, 32, machine ? 'CREW STAMP' : 'VISITOR', 20, '#211634')}
 ${label(105, 86, word, 38)}
 ${label(105, 127, guest ? 'GUEST INSERT' : 'SINGLE CARD', 20, guest ? pink : '#b9b1d5')}
 </g>
 <g transform="translate(483 115)"><g class="${alarm ? 'alarm' : move}">
 <g transform="translate(-19 22) rotate(${alarm ? 30 : -9})"><g class="wrist">${arm}</g></g>
 <g transform="translate(6 25) scale(-1 1) rotate(${good ? 60 : -12})">${arm}</g>
 <path d="M-64 19H61V99H-64Z" fill="url(#bot-coat)" stroke="#251731" stroke-width="8"/>
 <path d="M-33 47H33V81H-33Z" fill="#563149"/>
 ${series(3, (i) => `<path d="M-21 ${54 + i * 10}h42" stroke="#1b1836" stroke-width="5"/>`)}
 <path d="M-41 -50v-29h29" fill="none" stroke="#191831" stroke-width="6"/>
 <circle class="led" cx="-10" cy="-79" r="10" fill="${c}"/>
 <path d="M-84 -23H84V20H-84Z" fill="#f34d2c" stroke="#20132d" stroke-width="7"/>
 <path fill="url(#bot-coat)" stroke="#241635" stroke-width="7" d="M-67 -40l14 -14H55l13 14v59L54 33H-52l-15 -14Z"/>
 <path d="M-56 -33H55V17H-56Z" fill="#261931"/>
 ${alarm ? label(0, 5, '×  ×', 32, pink) : `<path d="M-28 -21V0m54 -21V0" stroke="${aqua}" stroke-width="15"/><path d="M-9 2v5H9V2" stroke="${aqua}" stroke-width="4" fill="none"/>`}
 </g></g>
 <rect x="113" y="272" width="416" height="37" rx="6" fill="#201936"/>
 ${label(213, 298, 'SORTED ' + progress + '/' + total, 20, c)}
 ${series(total, (i) => `<rect x="${323 + 36 * i}" y="284" width="28" height="13" fill="${i < progress ? aqua : '#684777'}"/>`)}
 `
}
export const factory: Factory = () => {
  let shift = 0,
    pos = 0,
    alarm = false,
    last = '',
    printed = 0,
    built = 0
  const done = () => pos === shifts[shift].length
  return {
    read() {
      const cards = shifts[shift],
        end = done()
      const card = cards[Math.min(pos, cards.length - 1)]
      return {
        title: shift ? 'A box inside a box' : 'A word is just ink',
        goal: shift
          ? 'Run only a single crew card. Print all visitor cards and anything with a guest insert, even inside a crew card.'
          : 'Print every visitor card as artwork. Run only cards with a crew stamp. The same word can appear on both.',
        scene: scene(card, pos, cards.length, alarm, end, alarm ? undefined : cards[pos - 1]),
        controls: end
          ? button('next', 'Next shift →')
          : button('print', 'Print artwork') + button('run', 'Run robot'),
        status: end
          ? `Sorted ${printed + built} cards. ${printed} prints and ${built} robot moves.`
          : last || 'Look at the stamp above the word. Who sent the card?',
        mood: alarm ? 'bad' : last || end ? 'good' : 'neutral',
        stage: shift + 1,
        total: 2,
        won: end && shift === 1,
      }
    },
    act(k) {
      if (done()) {
        if (k === 'next' && shift === 0) {
          shift++
          pos = printed = built = 0
          last = ''
        }
        return
      }
      if (k !== 'print' && k !== 'run') return
      const [word, crew, guest] = shifts[shift][pos]
      alarm = (k === 'run') !== (crew && !guest)
      if (alarm) {
        last =
          k === 'run'
            ? `Emergency stop! ${guest ? 'A guest insert' : 'Visitor artwork'} reached the controls. Route this card again.`
            : 'The robot missed a valid order. Try this stamped card again.'
        return
      }
      if (k === 'run') {
        built++
        last = `Card ${pos + 1} ran ${word}. Now sorting card ${pos + 2}.`
      } else {
        printed++
        last = `Card ${pos + 1} printed “${word}”. Now sorting card ${pos + 2}.`
      }
      pos++
    },
  }
}

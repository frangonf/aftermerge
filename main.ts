import './fonts.css'
import './style.css'
import {
  type IconNode,
  Box,
  ScanSearch,
  GitCompare,
  CircleHelp,
  Volume2,
  VolumeX,
  BookOpen,
  Play,
  Pause,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Plus,
  Minus,
  X,
  FileCode2,
  Check,
  History,
  ChevronRight,
  Package,
  SkipBack,
  SkipForward,
  Braces,
  MousePointer2,
  Server,
  Cpu,
  CodeXml,
  CheckCircle2,
  ArrowUpRight,
  MessageSquareText,
  GitPullRequest,
  Activity,
  FileText,
  Split,
} from 'lucide'
import { scene } from './scene.ts'
import { type Version, phases, stations, trace, urls } from './case.ts'

const app = document.querySelector<HTMLElement>('#app')!
const modal = document.querySelector<HTMLDialogElement>('#modal')!
const modes = ['Simulation', 'Investigation', 'Timelines']
const icons = [Box, ScanSearch, GitCompare]
const labels = [
  'Request created',
  'Options merged',
  'On the wire',
  'Request received',
  'Queue checked',
]
const pad = (n: number) => String(n).padStart(2, '0')
const icon = (node: IconNode, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${node
    .map(
      ([tag, a]) =>
        `<${tag} ${Object.entries(a)
          .map(([k, v]) => `${k}="${v}"`)
          .join(' ')}/>`,
    )
    .join('')}</svg>`
const tool = (act: string, i: IconNode, title: string, extra = '') =>
  `<button class="tool" data-act="${act}" aria-label="${title}" title="${title}" ${extra}>${icon(i)}</button>`
const go = (act: string, label: string, i: IconNode = ArrowRight, disabled = false) =>
  `<button class="primary" data-act="${act}" ${disabled ? 'disabled' : ''}>${label}${icon(i, 19)}</button>`
const card = (label: string, body: string, i: IconNode = FileCode2) =>
  `<div class="snippet"><div class="snippet-name">${icon(i, 15)}${label}</div><pre>${body}</pre></div>`
const small = (txt: string) => `<span class="mono">${txt}</span>`
const choice = (act: string, label: string, sel = false) =>
  `<button class="choice ${sel ? 'picked' : ''}" data-act="${act}">${label}${icon(sel ? Check : ChevronRight, 17)}</button>`
let mode = 0,
  step = 0,
  zoom = 1,
  inspected = -1,
  playing = false,
  speed = 1
let version: Version = 'refactor',
  alternative: Version = 'forward'
let sound = false,
  guess = -1,
  evidence = 0,
  retry = false,
  solved = false,
  timelineGuess = -1
let opened = new Set<number>([0])
let timer: number | undefined
let context: AudioContext | undefined
function tick() {
  if (!sound || !window.AudioContext) return
  context ??= new AudioContext()
  const osc = context.createOscillator(),
    gain = context.createGain()
  osc.frequency.value = step === 4 ? 810 : 380 + step * 55
  gain.gain.value = 0.045
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.09)
  osc.connect(gain).connect(context.destination)
  osc.start()
  osc.stop(context.currentTime + 0.1)
}
function stop() {
  playing = false
  window.clearTimeout(timer)
}
function schedule() {
  window.clearTimeout(timer)
  if (playing)
    timer = window.setTimeout(() => {
      step++
      if (step === 4) {
        stop()
        if (mode === 2) solved = true
      }
      tick()
      render()
    }, 4300 / speed)
}
const sender = `client.<b>delete</b>(<i>'/parcels'</i>, {
  data: { ids: [<em>41</em>, <em>42</em>] }
})`
function merge(v: Version) {
  return `<b>mergeConfig</b>(config, {
  method: <i>'DELETE'</i>,
  url: <i>'/parcels'</i>${
    v === 'forward'
      ? `,
  <mark>data: config.data</mark>`
      : ''
  }
})`
}
const files = [
  [
    'Dispatch note',
    'Operations',
    'Cancel the two shipments selected this morning. They still appear in the queue after I click remove. Leave parcel 43 alone.',
    MessageSquareText,
  ],
  [
    'Client call',
    'Client',
    'The app uses the short form of the HTTP call. Calling the long form with the exact same data succeeds.',
    CodeXml,
  ],
  [
    'Refactor diff',
    'HTTP library',
    'A helper combines the caller’s settings with new request options. The new helper reads data only from the second argument.',
    GitPullRequest,
  ],
  [
    'Transfer log',
    'Network',
    'The transfer completed without a timeout. The packet that left the library is identical to what arrived at the server.',
    Activity,
  ],
  [
    'Queue rules',
    'Server',
    'The depot only removes explicitly listed IDs. It keeps every parcel if a request arrives without a list.',
    Server,
  ],
] as const
function caseHistory() {
  return `<p>This is a reconstruction of an Axios regression. The parcel depot, queue, IDs, timings and messages are fictional. The snippets simplify the original JavaScript.</p>
 <ol class="sources">${[
   [
     '08 JUN 2020',
     'The refactor',
     'Axios switched the shortcut to a field-specific settings merger.',
     urls.refactor,
   ],
   [
     '21 AUG 2020',
     'The bug report',
     'A user reported that DELETE requests lost their data in 0.20.0.',
     urls.report,
   ],
   [
     '12 SEP 2020',
     'Downstream evidence',
     'A developer reported that six failing mocked DELETE tests passed with the proposed patch.',
     urls.tests,
   ],
   [
     '01 OCT 2020',
     'The fix',
     'The shortcut now passes the caller’s data in the second argument.',
     urls.fix,
   ],
   ['23 OCT 2020', 'Release 0.21.0', 'The repaired shortcut ships.', urls.release],
 ]
   .map(
     ([date, title, detail, link]) =>
       `<li>${small(date)}<a target="_blank" rel="noopener noreferrer" href="${link}">${title} ${icon(ArrowUpRight, 16)}</a><p>${detail}</p></li>`,
   )
   .join('')}</ol>`
}
function show(title: string, html: string) {
  stop()
  render()
  modal.innerHTML = `<div class="dialog-body"><div class="between"><h2 id="modal-heading">${title}</h2>${tool('close', X, 'Close')}</div>${html}</div>`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function brief() {
  show(
    'How to play',
    `<p>You’re on call for a parcel depot. Two cancelled parcels are still in the queue. Find out why and fix the request.</p>
 <div class="help-list">${modes
   .map(
     (m, i) =>
       `<section>${icon(icons[i], 21)}<div><strong>${m}</strong><p>${
         [
           'Follow the green packet. Select any building to examine its state. Step through the trace, then choose a patch and replay it.',
           'Read the case files in any order. Identify the component responsible for losing the parcel IDs.',
           'Predict when the two requests first differ. Scrub through both versions together and compare outcomes.',
         ][i]
       }</p></div></section>`,
   )
   .join('')}</div>
 <p>These are three ways to explore one incident. The clock uses simulated time. The case history reveals the answer.</p>
 <p class="keys"><kbd>←</kbd><kbd>→</kbd> Step <kbd>Space</kbd> Play or pause <kbd>Esc</kbd> Close</p>${go('close', 'Back to case')}`,
  )
}
function transport() {
  const disabled = mode === 2 && timelineGuess < 0
  return `<div class="transport">
 <div class="buttons">${tool('prev', SkipBack, 'Previous step', step === 0 || disabled ? 'disabled' : '')}
 ${tool('play', playing ? Pause : step === 4 ? RotateCcw : Play, playing ? 'Pause' : step === 4 ? 'Replay' : 'Play', disabled ? 'disabled' : '')}
 ${tool('next', SkipForward, 'Next step', step === 4 || disabled ? 'disabled' : '')}</div>
 <div class="scrub" style="--pct:${25 * step}%"><div class="track"></div>
 ${phases.map((name, i) => `<button data-act="step:${i}" class="${i === step ? 'now' : i < step ? 'past' : ''}" aria-label="${name}" ${disabled ? 'disabled' : ''} ${i === step ? 'aria-current="step"' : ''}><span></span><b>${name}</b></button>`).join('')}
 </div><button class="speed" data-act="speed" aria-label="Playback speed ${speed}x">${speed}×</button></div>`
}
function mapView() {
  return `<section class="view"><div class="map">
 <div class="overlay"><span class="mono badge"><span class="dot"></span>${playing ? 'REPLAYING' : version === 'forward' ? 'PATCHED' : 'LIVE TRACE'}</span>
 <div class="zoom">${tool('less', Minus, 'Zoom out', zoom === 1 ? 'disabled' : '')}${tool('more', Plus, 'Zoom in', zoom > 1.3 ? 'disabled' : '')}</div></div>
 ${scene(step, version === 'refactor', inspected, zoom)}
 <div class="hint" ${zoom > 1 ? 'hidden' : ''}>${icon(MousePointer2, 14)} Select a building to inspect</div>
 </div>${transport()}</section>`
}
function railHeader(txt: string, i: IconNode, n: number, total: number) {
  return `<div class="rail-head">${icon(i, 17)} ${small(txt)} <span class="count">${pad(n)} <span>/</span> ${pad(total)}</span></div>`
}
function inspector() {
  const t = trace(version),
    ok = !!t.body
  if (inspected !== -1) {
    const idx = inspected
    return `<aside>${railHeader('INSPECTOR', ScanSearch, idx + 1, 3)}<div class="inside" aria-live="polite">
    <h2>${stations[idx]}</h2><p>${
      [
        'The dispatch app picks two parcels. The list is present in the settings passed to the HTTP shortcut.',
        step < 1
          ? 'The request hasn’t reached this building yet. The shortcut will combine user settings and method options.'
          : 'The helper reads data only from the method options. Check whether the shortcut put it there.',
        step < 3
          ? 'The depot is waiting for a request. Only IDs explicitly listed in the body can be removed.'
          : 'The depot removes the IDs it receives. Unlisted parcels stay in the queue.',
      ][idx]
    }</p>${[card('CALLER', sender), step < 1 ? card('INBOX', 'Waiting for client…') : card('METHOD OPTIONS', merge(version)), card('DEPOT', `body: ${step < 3 ? 'pending' : (t.body ?? 'none')}\nqueue: [${step < 4 ? '41, 42, 43' : t.queue.join(', ')}]`)][idx]}</div>
    <div class="rail-foot">${go('back', 'Back to trace', ArrowLeft)}</div></aside>`
  }
  const desc = [
    'A dispatcher wants to remove parcels 41 and 42 from the queue. The app passes both IDs to its HTTP client.',
    'The HTTP shortcut combines your settings with the method and URL. The helper reads data only from its second argument.',
    ok
      ? 'The request leaves the library with both IDs in the body.'
      : 'The method and URL survive, but the outgoing request has no body. The parcel IDs have disappeared.',
    ok
      ? 'The server receives the two IDs. It can remove exactly those parcels.'
      : 'The server gets the request, but no list of parcels. It leaves the entire queue untouched.',
    ok
      ? 'The request carries both IDs. Only parcel 43 remains, just as the dispatcher expected.'
      : 'The new merge helper reads data only from the second argument. How would you restore the missing IDs?',
  ][step]
  const title = [
    'Request created',
    'Settings combined',
    ok ? 'Payload attached' : 'Payload missing',
    ok ? 'Two IDs received' : 'No IDs received',
    ok ? 'Parcels removed' : 'Choose a fix',
  ][step]
  const code = [
    card('CLIENT REQUEST', sender),
    card('HTTP SHORTCUT', merge(version)),
    card(
      'OUTGOING REQUEST',
      `<b>DELETE</b> /parcels\n\nbody: ${ok ? `<i>${t.body}</i>` : '<strong>empty</strong>'}`,
      Braces,
    ),
    card(
      'SERVER LOG',
      `method: <i>'DELETE'</i>\nreceived IDs: ${ok ? '[41, 42]' : '<strong>[]</strong>'}`,
      Server,
    ),
    ok ? card('QUEUE', '<del>41   42</del>   <i>43</i>', Package) : '',
  ][step]
  const note =
    step === 4
      ? ok
        ? 'FIX VERIFIED'
        : 'YOUR DECISION'
      : step === 2 && !ok
        ? 'ANOMALY'
        : stations[step === 0 ? 0 : step < 3 ? 1 : 2].toUpperCase()
  return `<aside>${railHeader('EVENT TRACE', Activity, step + 1, 5)}
 <div class="inside" aria-live="polite"><div class="eyebrow ${!ok && step > 1 ? 'warn' : ''}">${icon([Package, Cpu, Braces, Server, ok ? CheckCircle2 : Split][step], 16)}${note}</div>
 <h2>${title}</h2><p>${desc}</p>${code}
 ${step === 4 && !ok ? `<div class="options">${choice('retry', 'Retry the same request')}${choice('patch', 'Forward data in the options')}</div>${retry ? '<p class="feedback warn">The same call lost the IDs again. Check what the helper reads.</p>' : ''}` : ''}
 </div>
 <div class="rail-foot">${step === 4 ? (ok ? go('history', 'Reveal the real incident', BookOpen) : '<button class="quiet" data-act="step:1">Revisit the merge</button>') : go('next', step === 3 ? (ok ? 'Verify the fix' : 'Decide how to fix it') : 'Next step')}</div>
 </aside>`
}
function investigate() {
  const [title, origin, description] = files[evidence]
  const exhibit = [
    card(
      'DISPATCH QUEUE',
      `41    <strong>still queued</strong>\n42    <strong>still queued</strong>\n43    queued`,
      Package,
    ),
    card('CALL SITE', sender),
    card(
      'SHORTCUT',
      `const options = {\n  method: <i>'DELETE'</i>,\n  url: <i>'/parcels'</i>\n}\n\n<del>− mergeAll(config, options)</del>\n<i>+ mergeConfig(config, options)</i>`,
    ),
    card(
      'TRANSFER',
      `<b>DELETE</b> /parcels\n\nSent:     0 body bytes\nReceived: 0 body bytes`,
      Activity,
    ),
    card('SERVER RULE', `<b>if</b> (!ids?.length) {\n  <b>return</b> queue\n}`),
  ][evidence]
  return `<section class="desk">
 <nav aria-label="Evidence">${files.map(([name, , , pic], i) => `<button data-act="file:${i}" class="${i === evidence ? 'active' : ''}">${icon(pic)}${name}${opened.has(i) ? icon(Check, 14) : ''}</button>`).join('')}</nav>
 <article>${small('FILE 0' + (evidence + 1) + '   /   ' + origin.toUpperCase())}<h2>${title}</h2><p>${description}</p>${exhibit}
 <button class="quiet" data-act="file:${(evidence + 1) % 5}">Next file ${icon(ArrowRight, 16)}</button></article></section>
 <aside>${railHeader('FILES READ', FileText, opened.size, 5)}<div class="inside" aria-live="polite">
 <h2>Who lost the IDs?</h2><p>Inspect the evidence and identify the first component that dropped the parcel list.</p>
 <div class="options">${stations.map((s, i) => choice('guess:' + i, s, guess === i)).join('')}</div>
 ${
   guess === -1
     ? ''
     : `<p class="feedback ${guess === 1 ? '' : 'warn'}">${
         [
           'The client included both IDs. Follow the call into the library.',
           'Correct. The shortcut changed how settings combine. The new helper ignores data passed only in the first argument.',
           'The body was already empty on the wire. Look upstream.',
         ][guess]
       }</p>`
 }</div>
 <div class="rail-foot">${guess === 1 ? go('history', 'Read the case history', BookOpen) : go('mode:0', 'Explore simulation', Box)}</div></aside>`
}
function compare() {
  const locked = timelineGuess < 0
  const names = ['Refactor', 'Forward the data', 'Original merger']
  const lane = (v: Version) => {
    const t = trace(v)
    const text =
      step === 0
        ? 'data: { ids: [41, 42] }'
        : step === 1
          ? `merged.data = ${t.result.data ? '{ ids: [41, 42] }' : 'undefined'}`
          : step === 2
            ? `body: ${t.body ?? 'empty'}`
            : step === 3
              ? `received: ${t.received?.ids.join(', ') ?? 'no IDs'}`
              : `queue: [${t.queue.join(', ')}]`
    return `<div class="lane ${v === 'refactor' && step > 0 ? 'lost' : ''}"><div class="between">${small(v === 'refactor' ? 'A  /  SHIPPED' : 'B  /  ALTERNATIVE')}<strong>${names[v === 'refactor' ? 0 : v === 'forward' ? 1 : 2]}</strong></div>
 <div class="route">${[Box, Cpu, Activity, Server, Package].map((p, i) => `<span class="${i <= step ? 'reached' : ''} ${i === step ? 'here' : ''}">${icon(p, 23)}</span>`).join('')}</div>
 <code>${text}</code></div>`
  }
  const correct = timelineGuess === 1
  return `<section class="view"><div class="comparison">${lane('refactor')}${lane(alternative)}</div>${transport()}</section>
 <aside>${railHeader('SPLIT VIEW', GitCompare, step + 1, 5)}<div class="inside" aria-live="polite"><h2>${locked ? 'Where do they diverge?' : labels[step]}</h2>
 <p>${
   locked
     ? 'Both clients supply the same IDs. At which step will the refactored request first differ from the alternative?'
     : [
         'Both requests start with identical settings.',
         alternative === 'forward'
           ? 'B puts the IDs into the options that the helper reads. A leaves them behind.'
           : 'The original merger retains data from the first input when the second omits it.',
         'Only B carries the parcel IDs over the network.',
         'The servers apply identical rules to different inputs.',
         'B removes parcels 41 and 42. A leaves the queue unchanged.',
       ][step]
 }</p>
 ${
   locked
     ? `<div class="options">${phases
         .slice(1, 4)
         .map((p, i) => choice('predict:' + (i + 1), p))
         .join('')}</div>`
     : `<p class="feedback ${correct ? '' : 'warn'}">${correct ? 'Correct.' : 'You picked ' + phases[timelineGuess] + '.'} The two paths first diverge at Merge.</p>`
 }
 <label>Alternative B<select aria-label="Alternative B"><option value="forward">Forward the data</option><option value="original" ${alternative === 'original' ? 'selected' : ''}>Original merger</option></select></label></div>
 <div class="rail-foot">${locked ? '' : step === 4 ? go('history', 'See the real fix', History) : go('next', 'Next step')}</div></aside>`
}
function render() {
  const old = document.activeElement?.getAttribute('data-act')
  app.innerHTML = `<header><div class="wrap bar">
 <div class="brand"><img src="/mark.svg" alt="" width="31">Aftermerge</div>
 <nav aria-label="Play mode">${modes.map((m, i) => `<button data-act="mode:${i}" ${mode === i ? 'aria-current="page"' : ''}>${icon(icons[i], 18)}${m}</button>`).join('')}</nav>
 <div class="extras">${tool('sound', sound ? Volume2 : VolumeX, sound ? 'Mute sounds' : 'Enable sounds')}<button aria-label="How to play" class="help" data-act="help">${icon(CircleHelp, 17)}<span>How to play</span></button></div>
 </div></header>
 <main class="wrap">
 <div class="heading"><div><div class="meta">${small('CASE 01')}<span>/</span> HTTP REGRESSION</div><h1>The missing payload</h1></div>
 <div class="utilities"><button class="quiet" aria-label="Restart" data-act="reset">${icon(RotateCcw, 16)}<span>Restart</span></button><button class="outline" data-act="history">${icon(BookOpen, 17)}Case history</button></div></div>
 <div class="stage mode${mode}">${mode === 0 ? mapView() + inspector() : mode === 1 ? investigate() : compare()}</div>
 <footer>${icon(ScanSearch, 17)}<span>${mode === 1 ? 'Open a file to inspect the evidence.' : mode === 2 ? 'Compare both requests at the same instant.' : 'Trace the request, find the missing IDs, and fix the regression.'} ${location.protocol === 'file:' ? '' : '<a href="/arcade/">Play Patch Arcade →</a>'}</span>
 ${mode !== 1 ? '<div><kbd>←</kbd><kbd>→</kbd> Step &nbsp; <kbd>Space</kbd> Play</div>' : ''}</footer>
 </main>`
  if (mode === 1) {
    const menu = app.querySelector('.desk nav')!
    const item = menu.querySelector<HTMLElement>('.active')!
    menu.scrollLeft = item.offsetLeft - menu.clientWidth / 2 + item.clientWidth / 2
  }
  if (old)
    app.querySelector<HTMLElement>('[data-act="' + old + '"]')?.focus({ preventScroll: true })
  schedule()
}
function act(key: string) {
  const [action, arg] = key.split(':')
  const n = Number(arg)
  if (action !== 'speed' && action !== 'sound' && action !== 'play') stop()
  switch (action) {
    case 'help':
      return brief()
    case 'history':
      return solved || modal.open
        ? show('What happened in Axios', caseHistory())
        : show(
            'Reveal the incident?',
            `<p>Case history includes the cause, the fix and links to the original pull requests. You can continue playing after reading it.</p>${go('history', 'Reveal history', BookOpen)}`,
          )
    case 'reset':
      return show(
        'Restart this case?',
        `<p>Clear your attempts and start again in this mode.</p>${go('confirm', 'Restart', RotateCcw)}`,
      )
    case 'confirm':
      modal.close()
      opened = new Set([0])
      guess = timelineGuess = -1
      evidence = step = 0
      version = 'refactor'
      zoom = 1
      retry = solved = false
      inspected = -1
      alternative = 'forward'
      break
    case 'close':
      modal.close()
      return
    case 'sound':
      sound = !sound
      break
    case 'mode':
      if (mode === n) break
      mode = n
      inspected = -1
      zoom = 1
      step = 0
      break
    case 'inspect':
      inspected = inspected === n ? -1 : n
      break
    case 'back':
      inspected = -1
      zoom = 1
      break
    case 'more':
      zoom = Math.min(1.4, zoom + 0.2)
      break
    case 'less':
      zoom = Math.max(1, zoom - 0.2)
      break
    case 'file':
      evidence = n
      opened.add(n)
      break
    case 'guess':
      guess = n
      if (n === 1) solved = true
      break
    case 'predict':
      timelineGuess = n
      step = 1
      break
    case 'patch':
      version = 'forward'
      solved = true
      step = 1
      playing = true
      break
    case 'retry':
      retry = true
      break
    case 'speed':
      speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1
      break
    case 'play':
      if (step === 4) step = 0
      playing = !playing
      inspected = -1
      break
    case 'step':
    case 'prev':
    case 'next':
      step = Math.max(0, Math.min(4, action === 'step' ? n : step + (action === 'next' ? 1 : -1)))
      inspected = -1
      if (mode === 2 && step === 4) solved = true
      break
  }
  tick()
  render()
}
document.addEventListener('click', (e) => {
  const target = e.target as Element
  const el = target.closest('[data-act]')
  if (el) act(el.getAttribute('data-act')!)
  else if (target === modal) modal.close()
})
app.addEventListener('change', (e) => {
  if (e.target instanceof HTMLSelectElement) {
    alternative = e.target.value as Version
    stop()
    render()
    app.querySelector('select')?.focus()
  }
})
document.addEventListener('keydown', (e) => {
  if (modal.open || e.altKey || e.metaKey || e.ctrlKey) return
  const target = e.target as Element
  if (target.matches('select')) return
  if ((e.key === 'Enter' || e.key === ' ') && target.matches('.station')) {
    e.preventDefault()
    act(target.getAttribute('data-act')!)
    return
  }
  if (mode === 1 || (mode === 2 && timelineGuess === -1)) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    act(e.key === 'ArrowRight' ? 'next' : 'prev')
  }
  if (e.key === ' ' && !target.closest('button')) {
    e.preventDefault()
    act('play')
  }
})
render()

// Capture on the persistent shell because scrubbing replaces the view.
let drag: { id: number; left: number; width: number } | undefined
function seek(e: PointerEvent) {
  if (!drag || e.pointerId !== drag.id) return
  const position = (e.clientX - drag.left) / drag.width
  const next = Math.max(0, Math.min(4, Math.round(position * 4)))
  if (next !== step || playing || inspected !== -1) act('step:' + next)
}
app.addEventListener('pointerdown', (e) => {
  const target = e.target as Element
  const track = target.closest('.scrub')?.querySelector('.track')
  if (!track || !e.isPrimary || e.button !== 0 || (mode === 2 && timelineGuess < 0)) return
  const { left, width } = track.getBoundingClientRect()
  drag = { id: e.pointerId, left, width }
  app.setPointerCapture(e.pointerId)
  seek(e)
})
app.addEventListener('pointermove', seek)
app.addEventListener('lostpointercapture', () => {
  drag = undefined
})

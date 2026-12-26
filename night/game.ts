import '../fonts.css'
import './night.css'
import { createWorld, type Frame } from './world.ts'
import { trace, urls } from '../case.ts'

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!
const canvas = $<HTMLCanvasElement>('#city'),
  modal = $<HTMLDialogElement>('dialog')
const story = $('#story'),
  depot = $('#depot')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const parcels = [41, 42, 43]
const cameras = ['Street', 'Chase', 'Overhead']
const frame: Frame = { x: -40, z: 1.75, yaw: 0, cam: 0, ids: [], queue: [...parcels] }
type Stop = 'dispatch' | 'review' | 'repair' | 'receipt' | 'check' | 'complete'
type Rule = 'broken' | 'copy' | 'stamp'
type Leg = { from: number; to: number; duration: number; destination: Stop; progress: number }
let stage: Stop = 'dispatch'
let leg: Leg | undefined
let rule: Rule = 'broken'
let first: number[] = []
let requested: number[] = []
let predicted: boolean | undefined
let comparison = false
let camera = 0,
  previous = 0
let timeout: number | undefined, raf: number | undefined
let draw: ReturnType<typeof createWorld>
let failed = false
const ids = (list: number[]) => list.map((n) => '#' + n).join(' + ') || 'Empty'
const numbers = (list: number[]) => list.join(' + ') || 'EMPTY'
const allOther = (list: number[]) => parcels.filter((id) => !list.includes(id))
const heading = (label: string, title: string) =>
  `<div class="kicker"><i></i>${label}</div><h2>${title}</h2>`
const next = (label: string, disabled = false) =>
  `<button class="launch" data-next ${disabled ? 'disabled' : ''}>${label} <svg viewBox="0 0 30 18"><path d="M0 9h27M19 1l8 8-8 8"/></svg></button>`
const runRule = (list: number[]) =>
  trace(rule === 'broken' ? 'refactor' : 'forward', list, rule === 'stamp' ? first : undefined)
const current = () => runRule(requested)
const incoming = () => current().config.data!.ids
const outgoing = () => current().received?.ids ?? []
const startOver = () => {
  first = []
  requested = []
  rule = 'broken'
  predicted = undefined
  arrive('dispatch')
}

function unavailable() {
  failed = true
  halt()
  document.body.classList.add('unavailable')
  story.hidden = false
  story.innerHTML =
    '<h2>3D is unavailable</h2><p>Night Shift needs WebGL 2. Try a hardware-accelerated browser or play the illustrated edition.</p><a href="../">Open the 2D game →</a>'
}
function cam(n: number) {
  frame.cam = n
  $('#cam span').textContent = cameras[n]
}
function paint() {
  if (failed) return
  const truck = $('#payload')
  $('#order').textContent = numbers(requested)
  truck.textContent = numbers(frame.ids)
  truck.classList.toggle('bad', numbers(requested) !== numbers(frame.ids))
  $('#pointer').style.left = (frame.x + 40) / 0.8 + '%'
  draw(frame)
}
function paintQueue() {
  const before = comparison ? trace('refactor', requested) : current()
  if (comparison) {
    $('#story h2').textContent = 'Broken relay'
    $('#explanation').textContent =
      'Your IDs stayed on the incoming slip. An empty request reached the depot, so all three parcels would ship.'
  }
  frame.queue = before.queue
  frame.ids = before.received?.ids ?? []
  const delivered = allOther(frame.queue)
  depot.innerHTML = `<div class="ticket-head">DEPOT QUEUE <b>${delivered.length} CANCELLED</b></div>
 <div class="slots">${parcels
   .map((id) => {
     const cancelled = delivered.includes(id)
     const mismatch = cancelled !== requested.includes(id)
     return `<div class="slot ${cancelled ? 'removed' : ''} ${mismatch ? 'wrong' : ''}"><strong>${cancelled ? '× ' : ''}#${id}</strong>${cancelled ? 'Cancelled' : 'Queued'}${mismatch ? ' !' : ''}</div>`
   })
   .join('')}</div>
 ${rule === 'broken' ? '' : `<div class="compare"><button data-view="before" aria-pressed="${comparison}">Broken relay</button><button data-view="after" aria-pressed="${!comparison}">Your patch</button></div>`}`
  $('#result-line').innerHTML =
    `IDs received: <b>${frame.ids.length ? ids(frame.ids) : 'none'}</b><br>Still shipping: <b>${ids(frame.queue)}</b>`
  paint()
}
function picker() {
  story.innerHTML =
    heading('01 / DISPATCH', 'Stop two shipments') +
    `<p>Pick two parcels to cancel. Your truck carries their <b>ID list</b> to the depot. The third parcel must ship.</p>
 <div class="pickers">${parcels.map((id, i) => `<button aria-label="Parcel ${id}" aria-pressed="${requested.includes(id)}" data-id="${id}"><span>${requested.includes(id) ? '✓' : '+'}</span>#${id}<small>${['Headphones', 'Camera', 'Gamepad'][i]}</small></button>`).join('')}</div>
 ${next(requested.length === 2 ? 'Send cancellation' : 'Select ' + (2 - requested.length) + ' more', requested.length !== 2)}`
  frame.ids = [...requested]
  paint()
}
function selectId(id: number) {
  if (stage !== 'dispatch' || leg) return
  if (requested.includes(id)) requested = requested.filter((n) => n !== id)
  else if (requested.length < 2) requested.push(id)
  else requested = [requested[1], id]
  const focus = document.activeElement?.hasAttribute('data-id')
  picker()
  if (focus) $('[data-id="' + id + '"]').focus({ preventScroll: true })
}
function review() {
  story.innerHTML =
    heading('02 / CODE REVIEW', 'Will the IDs survive?') +
    `<p>The truck is your HTTP request. The old relay took IDs from either box. After a code change, it loads IDs <b>only from box 2</b>.</p>
 <div class="forms"><div><small>1 · INCOMING SLIP</small><strong>${ids(requested)}</strong></div><b>→</b><div class="empty"><small>2 · SEND OPTIONS</small><strong>DELETE /parcels</strong><span>IDs missing</span></div></div>
 <p>What will the depot cancel after the change?</p>
 <div class="votes"><button data-vote="both">${ids(requested)}</button><button data-vote="none">Nothing</button></div>`
}
function repair() {
  const result = outgoing()
  const altered = rule !== 'broken'
  story.innerHTML =
    heading('02 / REWOUND', 'Repair the relay') +
    `<p>Box 1 still holds <b>${ids(requested)}</b>. How should box 2 get its IDs? The depot will reuse your rule on every order.</p>
 <div class="patch-choice">
 <button data-rule="stamp" aria-pressed="${rule === 'stamp'}">Stamp ${ids(first)} every time<code>data: { ids: [${first.join(', ')}] }</code></button>
 <button data-rule="copy" aria-pressed="${rule === 'copy'}">Copy the incoming slip<code>data: config.data</code></button>
 </div>
 <div class="preview ${numbers(result) !== numbers(requested) ? 'mismatch' : ''}"><small>BOX 2 · DELETE /parcels</small><strong>${ids(result)}</strong></div>${next('Run this patch', !altered)}`
  frame.ids = result
  paint()
}
function receipt() {
  const report = current()
  const lost = report.queue.filter((id) => requested.includes(id))
  const extra = allOther(report.queue).filter((id) => !requested.includes(id))
  const correct = !lost.length && !extra.length
  const initial = rule === 'broken'
  const round = first.length && numbers(first) === numbers(requested) ? 1 : 2
  let title = '',
    text = ''
  if (initial) {
    title = 'Nothing cancelled'
    text = `${predicted ? 'You called it.' : 'You expected both to stop.'} The relay sent DELETE without your slip. <b>${ids(requested)}</b> will still ship. Rewind to where the IDs disappeared.`
  } else if (!correct) {
    title = 'Wrong parcel stopped'
    text = `The stamp reused the first list. <b>${ids(extra)}</b> should ship, and <b>${ids(lost)}</b> should be cancelled. Try a rule that adapts.`
  } else if (round === 1) {
    title = 'Two stopped, one ships'
    text = `This time the relay sent <b>${ids(requested)}</b>. Compare the two runs, then test the same patch on a fresh order.`
  } else {
    // Recheck the first order too when a player changes the rule after the second run.
    if (numbers(runRule(first).queue) !== numbers(allOther(first)))
      throw new Error('First slip regression')
    stage = 'complete'
    title = 'Both orders passed'
    text = `The relay now copies whichever IDs the customer sends. With <b>${ids(requested)}</b> on this slip, only <b>${ids(report.queue)}</b> ships.`
  }
  story.innerHTML =
    heading(`03 / DEPOT · ORDER 0${round}`, title) +
    `<p id="explanation">${text}</p><p id="result-line"></p>${next(!correct ? 'Rewind to relay' : round === 1 ? 'Test a new order' : 'Real incident')}${stage === 'complete' ? '<button class="again" data-again>Play again</button>' : ''}`
  depot.hidden = false
  paintQueue()
}
function check() {
  story.innerHTML =
    heading('ORDER 02 / SAME PATCH', 'A different list') +
    `<p>New shift, fresh parcels. Cancel <b>${ids(requested)}</b> and let <b>${ids(allOther(requested))}</b> ship. Your relay is still running the patch you chose.</p>
 <div class="preview"><small>RULE IN USE</small><strong>${rule === 'stamp' ? 'Stamp ' + ids(first) : 'Copy each slip'}</strong></div>
 ${next('Send new order')}`
}
function halt() {
  clearTimeout(timeout)
  if (raf !== undefined) cancelAnimationFrame(raf)
  previous = 0
}
function arrive(at: Stop) {
  halt()
  leg = undefined
  stage = at
  comparison = false
  frame.x = at === 'dispatch' ? -40 : at === 'receipt' ? 40 : 0
  frame.queue = [...parcels]
  frame.ids = incoming()
  document.body.classList.remove('driving')
  story.hidden = false
  depot.hidden = true
  $('#drive').hidden = true
  cam(camera)
  if (at === 'dispatch') picker()
  if (at === 'review') review()
  if (at === 'receipt') receipt()
  if (at === 'repair') repair()
  if (at === 'check') check()
  document.body.dataset.stage = stage
  story.scrollTop = 0
  if (at === 'review' || at === 'check') paint()
}
function ride(to: number, destination: Stop, seconds: number, label: string) {
  halt()
  leg = { from: frame.x, to, duration: seconds, progress: 0, destination }
  document.body.classList.add('driving')
  story.hidden = depot.hidden = true
  $('#drive').hidden = false
  $('#toast').textContent = label
  cam(camera === 0 ? 1 : camera)
  frame.queue = [...parcels]
  paint()
  run()
}
function run() {
  if (!leg || modal.open || document.hidden || failed) return
  raf = requestAnimationFrame((time) => {
    if (!leg || modal.open || document.hidden || failed) return
    const dt = previous ? Math.max(0, Math.min(0.4, (time - previous) / 1000)) : 0
    previous = time
    leg.progress = Math.min(1, leg.progress + dt / leg.duration)
    const t = leg.progress,
      x = leg.from
    frame.x = x + (leg.to - x) * t * t * (3 - 2 * t)
    const kmh = Math.round(3.6 * Math.abs(((leg.to - x) * 6 * t * (1 - t)) / leg.duration))
    $('#speed').textContent = String(kmh).padStart(3, '0')
    $('.meter div').style.width = Math.min(100, kmh) + '%'
    if (t === 1) return arrive(leg.destination)
    if (!reduced.matches) paint()
    else $('#pointer').style.left = (frame.x + 40) / 0.8 + '%'
    timeout = window.setTimeout(
      run,
      reduced.matches ? 150 : Math.max(0, 50 - (performance.now() - time)),
    )
  })
}
function send() {
  frame.ids = outgoing()
  ride(
    40,
    'receipt',
    2.45,
    frame.ids.length
      ? 'Sending cancellation  /  ' + ids(frame.ids)
      : 'IDs lost at relay  /  Empty request',
  )
}
function advance() {
  if (failed || modal.open) return
  if (leg) return arrive(leg.destination)
  if (stage === 'dispatch' && requested.length === 2) {
    first = [...requested]
    ride(0, 'review', 2.65, 'Incoming slip  /  ' + ids(requested))
  } else if (stage === 'receipt') {
    if (numbers(outgoing()) !== numbers(requested)) {
      rule = 'broken'
      ride(0, 'repair', 1.25, '◀◀   Rewind  /  Recover original slip')
    } else {
      requested = parcels.filter((id) => id !== first[0])
      frame.ids = incoming()
      ride(0, 'check', 1.15, 'New order  /  ' + ids(requested))
    }
  } else if ((stage === 'repair' && rule !== 'broken') || stage === 'check') send()
  else if (stage === 'complete') pop('history')
}
function pop(page: 'help' | 'history' | 'pause') {
  halt()
  const help = `<p>The truck represents an HTTP request. Its cargo is a list of IDs to cancel. The depot keeps every parcel whose ID is missing.</p><p>Choose two parcels. Predict what happens at the relay, rewind and test your change twice. The trip is automatic.</p><p><b>1 / 2 / 3</b> pick parcels. <b>← / →</b> choose the left or right answer or patch. <b>Space</b> continues or skips a drive. <b>C</b> switches camera. <b>Esc</b> pauses.</p>`
  const history = `<p>In 2020, the Axios DELETE shortcut started passing settings to a helper that only read data from its second argument. The fix copied the caller’s data into that argument.</p><pre>mergeConfig(config, {\n  method, url,\n  <b>data: config.data</b>\n})</pre><p>A developer reported six failing tests passed with the patch. The depot, parcels and fixed stamp are fictional.</p>
 <div class="sources">${Object.values(urls)
   .map(
     (url, i) =>
       `<a href="${url}" target="_blank" rel="noopener noreferrer">${['Refactor #2844', 'Bug report #3220', 'Six downstream tests', 'Repair #3282', 'Release 0.21.0'][i]} ↗</a>`,
   )
   .join('')}</div>`
  modal.innerHTML = `<div class="kicker">AFTERMERGE / NIGHT SHIFT</div>
 <h2 id="modal-heading">${page === 'help' ? 'Controls' : page === 'history' ? 'Axios, 2020' : 'Paused'}</h2>
 ${page === 'history' ? history : page === 'help' ? help : '<p>Port district · Case 01</p>'}
 <div class="choices"><button data-dismiss>${leg ? 'Resume' : 'Back'}</button>
 ${page === 'help' ? '' : '<button data-again>Restart run</button><a href="../">2D edition ↗</a>'}</div>`
  modal.showModal()
}
modal.addEventListener('close', () => {
  previous = 0
  run()
})
$('#cam').onclick = () => {
  camera = (frame.cam + 1) % 3
  cam(camera)
  paint()
}
$('#help').onclick = () => pop('help')
$('#menu').onclick = () => pop('pause')
document.addEventListener('click', (e) => {
  const button = (e.target as Element).closest('button')
  if (!button || failed) return
  const d = button.dataset
  if ('dismiss' in d) modal.close()
  if ('again' in d) {
    modal.close()
    startOver()
  }
  if ('id' in d) selectId(Number(d.id))
  if ('next' in d || 'skip' in d) advance()
  if ('vote' in d && stage === 'review' && !leg) {
    predicted = d.vote === 'none'
    send()
  }
  if ('rule' in d && stage === 'repair' && !leg) {
    rule = d.rule === 'stamp' ? 'stamp' : 'copy'
    repair()
    $('[data-rule="' + rule + '"]').focus({ preventScroll: true })
  }
  if ('view' in d && !leg) {
    comparison = d.view === 'before'
    receipt()
    $('[data-view="' + d.view + '"]').focus({ preventScroll: true })
  }
})
document.addEventListener('keydown', (e) => {
  if (modal.open || e.altKey || e.ctrlKey || e.metaKey || failed || e.repeat) return
  if (e.key === 'Escape') {
    e.preventDefault()
    pop('pause')
  }
  if (e.code === 'KeyC') $('#cam').click()
  if (e.code === 'Space') {
    if (stage === 'review' && !leg) return
    e.preventDefault()
    advance()
  }
  if (/^[123]$/.test(e.key)) selectId(40 + Number(e.key))
  if (
    !leg &&
    stage !== 'dispatch' &&
    stage !== 'check' &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
  ) {
    const index = e.key === 'ArrowLeft' ? 0 : 1
    const choices =
      stage === 'review' ? '[data-vote]' : stage === 'repair' ? '[data-rule]' : '[data-view]'
    document.querySelectorAll<HTMLButtonElement>(choices)[index]?.click()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && leg && !modal.open) pop('pause')
})
window.addEventListener('resize', () => paint())
canvas.addEventListener('webglcontextlost', unavailable)
try {
  draw = createWorld(canvas)
  startOver()
} catch (e) {
  console.error(e)
  unavailable()
}

import '../fonts.css'
import './arcade.css'
import { games, type Entry } from './games.ts'
import type { Game, Round } from './api.ts'

const $ = (s: string) => document.querySelector<HTMLElement>(s)!
const root = $('#main')
const cleared = new Set<string>()
const saves = new Map<string, Game>()
const screenKey = 'aftermerge.arcade.v1'
try {
  for (const id of JSON.parse(localStorage.getItem(screenKey) ?? '[]')) {
    if (games.some((g) => g.id === id)) cleared.add(id)
  }
} catch {
  /* progress stays in this tab if storage is unavailable */
}
let selected: Entry | undefined
let fx = false,
  audio: AudioContext | undefined
function blip(kind: string) {
  if (!fx || !window.AudioContext) return
  audio ??= new AudioContext()
  const notes =
    kind === 'win' ? [392, 494, 587, 784] : [kind === 'bad' ? 110 : kind === 'good' ? 660 : 330]
  notes.forEach((hz, i) => {
    const osc = audio!.createOscillator(),
      gain = audio!.createGain(),
      t = audio!.currentTime + i * 0.07
    osc.type = 'triangle'
    osc.frequency.value = hz
    gain.gain.setValueAtTime(0.052, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11)
    osc.connect(gain).connect(audio!.destination)
    osc.start(t)
    osc.stop(t + 0.12)
  })
}
function drawSound() {
  $('#fx').setAttribute('aria-pressed', String(fx))
  $('#fx').innerHTML =
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="${fx ? 'M16 8Q20 12 16 16M19 5Q26 12 19 19' : 'M16 9l6 6M16 15l6-6'}"/></svg>`
}
$('#fx').onclick = () => {
  fx = !fx
  drawSound()
  blip('good')
}
drawSound()
function svg(r: Round, cover = false) {
  const picture = cover
    ? r.scene.replace(/\s(?:role|tabindex|aria-label|aria-pressed|data-do)="[^"]*"/g, '')
    : r.scene
  return `<svg class="picture" viewBox="0 0 640 320" ${cover ? 'aria-hidden="true"' : `aria-label="${r.title} game board"`}>${picture}</svg>`
}
function tone(g: Entry) {
  return `style="--tone:${g.hue}"`
}
const serial = (g: Entry) => String(games.indexOf(g) + 1).padStart(2, '0')
function badges(g: Entry) {
  return `<span class="byline">${g.studio} <i>/</i> CVE-${g.cve}</span>`
}
function shelf() {
  return `<section class="intro">
 <div><div class="kicker"><b>VOL. 01</b> <span>SECURITY EDITION</span></div>
 <h1>PATCH <em>ARCADE</em></h1>
 <p>Five real vulnerabilities. Five playable worlds. Pick a game.</p></div>
 <div class="score"><strong>${cleared.size} <span>/ 5</span></strong><div>GAMES CLEARED</div>
 <div class="pips">${games.map((g) => `<i ${tone(g)} class="${cleared.has(g.id) ? 'full' : ''}"></i>`).join('')}</div></div></section>
 <div class="grid">${games
   .map((g) => {
     const done = cleared.has(g.id),
       saved = saves.get(g.id)
     const stage = saved?.read()
     return `<a class="box" href="#${g.id}" ${tone(g)}>
 <div class="preview">${svg(g.make().read(), true)}</div>
 <div class="caption"><div class="number">${serial(g)}</div><div class="summary"><h2>${g.name}</h2><p>${g.teaser}</p></div></div>
 <div class="bottom">${badges(g)}<span>${stage && !stage.won ? 'Resume' : done ? '✓ Cleared' : 'Play'} <b>→</b></span></div></a>`
   })
   .join('')}
 <aside class="library"><div class="stack"><div></div><div></div><div>✸</div></div>
 <h2>Behind the games</h2><p>Read the real incidents and see the changes maintainers shipped.</p>
 <a href="#files">Open case files ↗</a></aside></div>`
}
function reference(g: Entry) {
  return `<div class="refs"><a target="_blank" rel="noopener noreferrer" href="https://github.com/advisories/GHSA-${g.ref}">CVE-${g.cve} ↗</a><a target="_blank" rel="noopener noreferrer" href="${g.patch}">${g.credit} ↗</a></div>`
}
function dossier(g: Entry) {
  return `<article class="dossier" ${tone(g)} id="case-${g.id}">
 <div class="kicker">${g.studio} · ${g.date}</div><h2>${g.type}</h2><p>${g.story}</p>
 <h3>In ${g.name}</h3><p>${g.connection}</p>${reference(g)}</article>`
}
function files() {
  return `<section class="intro"><div><a class="back" href="#home">← All games</a><h1>CASE <em>FILES</em></h1>
 <p>Each game models one defensive lesson. The worlds and outcomes are fictional.</p></div></section>
 <div class="records">${games.map((g) => `<div class="record" ${tone(g)}><a href="#${g.id}">${svg(g.make().read(), true)}<strong>Play ${g.name} →</strong></a>${dossier(g)}</div>`).join('')}</div>`
}
function gamePage(g: Entry, state?: Round) {
  const game = saves.get(g.id) ?? g.make()
  saves.set(g.id, game)
  const r = state ?? game.read()
  const next =
    games.find((other, i) => i > games.indexOf(g) && !cleared.has(other.id)) ??
    games.find((other) => !cleared.has(other.id))
  const winBlock = `<div class="win"><div class="kicker">✓ GAME CLEARED</div>
 <h2>${cleared.size === 5 ? 'Arcade cleared!' : 'Case closed!'}</h2><p>${g.lesson}</p>
 <a href="#${next?.id ?? 'home'}" class="primary">${next ? 'Next • ' + next.name : 'Back to arcade'} →</a>
 <button class="replay" data-reset>Play again</button></div>`
  return `<section class="play" ${tone(g)}>
 <div class="topline"><a class="back" href="#home">← All games</a>${badges(g)}</div>
 <div class="play-head"><h1>${g.name}</h1><button data-reset>↻ Restart</button></div>
 <div class="cabinet">
 <div class="machine"><div class="display">${svg(r)}</div>
 <div class="readout ${r.mood}" role="status"><b>${r.mood === 'good' ? '✓' : r.mood === 'bad' ? '!' : '◆'}</b><span>${r.status}</span></div></div>
 <div class="console">${
   r.won
     ? winBlock
     : `<div class="track"><span>ROUND ${r.stage} / ${r.total}</span><div>${Array.from({ length: r.total }, (_, i) => `<i class="${i < r.stage ? 'on' : ''}"></i>`).join('')}</div></div>
 <h2>${r.title}</h2><p>${r.goal}</p>
 <div class="bridge"><strong>${g.studio}</strong> ${g.bridge}</div>
 <div class="pads">${r.controls}</div>`
 }</div>
 </div>
 ${r.won ? dossier(g) : `<details><summary>How this relates to ${g.studio} <span>+</span></summary>${dossier(g)}</details>`}
 </section>`
}
function render() {
  const hash = location.hash.slice(1)
  selected = games.find((g) => g.id === hash)
  $('#nav-home').classList.toggle('on', hash !== 'files')
  $('#nav-files').classList.toggle('on', hash === 'files')
  document.title =
    (selected?.name ?? (hash === 'files' ? 'Case files' : 'Patch Arcade')) + ' · Aftermerge'
  root.innerHTML = selected ? gamePage(selected) : hash === 'files' ? files() : shelf()
}
function act(key: string, reset = false) {
  if (!selected) return
  const g = selected
  const active = document.activeElement
  const keyboard = active?.matches(':focus-visible')
  const selector = active?.matches('button') ? 'button' : '[role="button"]'
  let game = saves.get(g.id)!
  if (reset) {
    game = g.make()
    saves.set(g.id, game)
  } else if (root.querySelector('.win')) return
  else game.act(key)
  const r = game.read()
  if (r.won) {
    cleared.add(g.id)
    try {
      localStorage.setItem(screenKey, JSON.stringify([...cleared]))
    } catch {}
  }
  blip(r.won ? 'win' : r.mood)
  const open = root.querySelector('details')?.open
  root.innerHTML = gamePage(g, r)
  const details = root.querySelector('details')
  if (open && details) details.open = true
  if (keyboard) {
    const control = Array.from(root.querySelectorAll<HTMLElement>(selector + '[data-do]')).find(
      (el) => el.dataset.do === key,
    )
    const fallback = root.querySelector<HTMLElement>('.pad:not(:disabled), .primary')
    ;(control?.matches(':disabled') ? fallback : (control ?? fallback))?.focus({
      preventScroll: true,
    })
  }
}
root.addEventListener('click', (e) => {
  const target = (e.target as Element).closest<HTMLElement>('[data-do],[data-reset]')
  if (target) act(target.dataset.do ?? '', target.hasAttribute('data-reset'))
})
root.addEventListener('keydown', (e) => {
  const action = (e.target as Element).closest<HTMLElement>('svg [data-do]')
  if (action && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault()
    act(action.dataset.do!)
  }
})
window.addEventListener('hashchange', () => {
  render()
  window.scrollTo(0, 0)
})
render()

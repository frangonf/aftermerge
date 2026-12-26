export type Round = {
  title: string // short headline of this stage
  goal: string // concise direction
  scene: string // SVG INNER markup in viewBox 0 0 640 320 (unique per game), may use data-do keys
  controls: string // HTML markup; use button helper or custom accessible data-do buttons
  status: string // Feedback message for player
  mood: 'neutral' | 'good' | 'bad'
  stage: number // 1-based
  total: number
  won: boolean
}
export type Game = { read: () => Round; act: (key: string) => void }
export const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export type Factory = () => Game
export const button = (key: string, label: string, active = false, disabled = false) =>
  '<button class="pad' +
  (active ? ' active' : '') +
  '" data-do="' +
  key +
  '"' +
  (disabled ? ' disabled' : '') +
  '>' +
  label +
  '</button>'

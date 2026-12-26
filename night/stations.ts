import * as THREE from 'three'

// Each lot faces the waterfront (+Z). Lit panels are deliberately unshaded,
// like the bright pixels in a baked texture on an early console.
const ink = 0x14203d
const steel = 0x3d5270
const rim = 0x859cb5
const ice = 0xd0ffff
const honey = 0xffde82
const box = new THREE.BoxGeometry(1, 1, 1)
const tube = new THREE.CylinderGeometry(1, 1, 1, 10)
const tau = Math.PI * 2

function neon(label: string, tint: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 112
  const p = canvas.getContext('2d')!
  p.fillStyle = '#100f27'
  p.fillRect(0, 0, canvas.width, canvas.height)
  p.shadowColor = tint
  p.shadowBlur = 17
  p.strokeStyle = tint
  p.lineWidth = 5
  p.strokeRect(7, 7, 498, 98)
  p.strokeStyle = '#fffaff'
  p.lineWidth = 2
  p.strokeRect(7, 7, 498, 98)
  p.translate(256, 56)
  p.transform(1, 0, -0.13, 1, 0, 0)
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  p.font = '1000 88px sans-serif'
  p.fillStyle = tint
  for (let i = 0; i < 3; i++) p.fillText(label, 0, 3, 399)
  p.fillStyle = '#fff5ef'
  p.fillText(label, 0, 3, 399)
  p.shadowBlur = 0
  p.fillStyle = tint
  for (let x = 0; x < 2; x++)
    for (let y = -1; y < 2; y++) p.fillRect(x * 439 - 229, y * 12 - 3, 19, 6)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.magFilter = THREE.NearestFilter
  return new THREE.MeshBasicMaterial({ map })
}

export function station(id: number): THREE.Group {
  const group = new THREE.Group()
  const main = [0x229c99, 0xe18037, 0x766aa7][id]
  const trim = [0x7ad0cc, 0xffb244, 0xb7b5ee][id]
  const light = [0x4effe1, 0xffb945, 0x59deff][id]
  const solid = new Map<number, THREE.Material>()
  const lit = new Map<number, THREE.Material>()
  function shape(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    emit = false,
    geo: THREE.BufferGeometry = box,
  ) {
    const cache = emit ? lit : solid
    if (!cache.has(c))
      cache.set(
        c,
        emit
          ? new THREE.MeshBasicMaterial({ color: c })
          : new THREE.MeshLambertMaterial({ color: c }),
      )
    const m = new THREE.Mesh(geo, cache.get(c)!)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    group.add(m)
    return m
  }
  function sign(x: number, y: number, z: number, width: number) {
    const h = (width * 112) / 512
    shape(x, y, z, width + 0.16, h + 0.16, 0.32, ink)
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width, h),
      neon(['PARCEL', 'RELAY', 'DATA'][id], ['#ff238a', '#ff9116', '#3680ff'][id]),
    )
    panel.position.set(x, y, z + 0.17)
    group.add(panel)
  }
  function radio(x: number, y: number, z: number, h: number) {
    shape(x, y + 0.13, z, 0.54, 0.26, 0.54, steel)
    shape(x, y + h / 2, z, 0.085, h, 0.085, rim)
    shape(x, y + h * 0.63, z, 0.75, 0.075, 0.08, steel)
    shape(x, y + h * 0.8, z, 0.49, 0.075, 0.08, steel)
    shape(x, y + h, z, 0.15, 0.15, 0.15, 0xff345c, true)
  }
  function unit(x: number, y: number, z: number, s: number) {
    shape(x, y + 0.24, z, s, 0.48, s, steel)
    shape(x, y + 0.5, z, s * 1.03, 0.07, s * 1.03, rim)
    shape(x, y + 0.55, z, s * 0.42, 0.08, s * 0.42, ink, false, tube)
    for (let i = 0; i < 4; i++)
      shape(x, y + 0.6, z, s * 0.73, 0.04, s * 0.09, steel).rotation.y = (i * tau) / 8
    shape(x, y + 0.63, z, s * 0.1, 0.08, s * 0.1, rim, false, tube)
  }
  function bay(x: number, z: number, w: number, h: number, open = false) {
    shape(x, h / 2, z, w + 0.22, h + 0.26, 0.25, ink)
    shape(x, h / 2, z + 0.14, w, h, 0.06, steel)
    for (let i = 0; i < 6; i++) shape(x, h * (1 - (i + 0.55) / 6), z + 0.19, w, 0.045, 0.04, rim)
    if (open) {
      shape(x, h * 0.32, z + 0.22, w, h * 0.66, 0.06, 0x1e1b31)
      shape(x, h * 0.64, z + 0.26, w, 0.07, 0.07, honey, true)
    }
    for (const dir of [-1, 1]) {
      shape(x + dir * w * 0.55, h * 0.5, z + 0.19, 0.12, h, 0.16, trim)
      shape(x + dir * w * 0.53, 0.32, z + 0.38, 0.12, 0.64, 0.12, 0xffbf39)
      shape(x + dir * w * 0.53, 0.43, z + 0.38, 0.13, 0.14, 0.13, ink)
    }
    shape(x, h + 0.19, z + 0.16, w * 0.74, 0.08, 0.08, ice, true)
  }
  function carton(x: number, y: number, z: number, s = 0.57) {
    shape(x, y + s / 2, z, s, s, s, 0xc57836)
    shape(x, y + s + 0.01, z, s * 0.2, 0.02, s, 0xffd586)
    shape(x, y + s * 0.68, z + s * 0.5, s * 0.2, s * 0.64, 0.025, 0xffd586)
    shape(x + s * 0.5, y + s * 0.47, z, 0.025, s * 0.24, s * 0.45, 0xf5ebca)
  }
  function windows(
    x: number,
    y: number,
    z: number,
    count: number,
    spacing: number,
    h: number,
    side = false,
  ) {
    for (let i = 0; i < count; i++) {
      const c = [honey, light, 0x30637c, ice, light, 0xffbd66][i % 6]
      const a = i * spacing
      shape(
        x + (side ? 0 : a),
        y,
        z + (side ? a : 0),
        side ? 0.07 : spacing * 0.83,
        h,
        side ? spacing * 0.83 : 0.07,
        c,
        true,
      )
    }
  }

  // Concrete verge, curb line and paint at the parcel bays.
  shape(0, 0.01, 0, 9.98, 0.12, 7.99, steel)
  shape(0, 0.08, 3.8, 9.87, 0.05, 0.22, rim)
  for (let i = 0; i < 11; i++) shape(-4.4 + i * 0.88, 0.09, 3.45, 0.42, 0.02, 0.1, trim)

  if (id === 0) {
    // A broad cantilever canopy in front of a setback dispatch office.
    shape(0, 1.52, -0.72, 8.65, 3, 5.55, main)
    shape(0, 2.95, -0.35, 9.18, 0.32, 6.6, ink)
    shape(0, 3.19, -0.35, 9.25, 0.18, 6.68, trim)
    shape(0, 3.03, 2.99, 9.25, 0.085, 0.09, light, true)
    shape(4.62, 3.03, -0.35, 0.08, 0.085, 6.64, light, true)
    shape(-0.8, 3.97, -1.16, 6.65, 1.47, 3.95, main)
    shape(-0.8, 4.01, 0.84, 6.66, 0.97, 0.16, ink)
    windows(-3.57, 4.01, 0.95, 9, 0.69, 0.66)
    shape(2.56, 4.01, -1.2, 0.15, 0.97, 3.91, ink)
    windows(2.65, 4.01, -2.8, 6, 0.64, 0.66, true)
    shape(-0.8, 4.76, -1.16, 7.06, 0.22, 4.33, trim)
    shape(-0.8, 4.91, -1.16, 7.14, 0.11, 4.36, ink)
    for (let i = 0; i < 3; i++) bay(-2.78 + i * 2.7, 2.09, 2.11, 2.17, i === 0)
    for (let i = 0; i < 3; i++) shape(-2.9 + i * 2.1, 5.29, 0.49, 0.11, 0.73, 0.11, steel)
    sign(-0.8, 5.81, 0.59, 6.35)
    unit(3.55, 3.28, -1.9, 1.42)
    unit(3.55, 3.28, -0.04, 1.42)
    radio(2.1, 4.96, -2.75, 1.7)
    for (let i = 0; i < 4; i++) shape(4.36, 1.51, -3 + i * 1.39, 0.16, 2.75, 0.15, trim)
    shape(4.39, 1.75, -0.78, 0.09, 0.75, 4.08, ink)
    windows(4.45, 1.75, -2.42, 6, 0.64, 0.53, true)
    carton(-3.22, 0.07, 2.81)
    carton(-2.52, 0.07, 2.81)
    carton(-3.22, 0.67, 2.81, 0.49)
    carton(3.87, 0.07, 2.9, 0.7)
    return group
  }

  if (id === 1) {
    // Sorting station: exposed rollers, lit inspection gate, banded stacks.
    shape(-1.1, 2.19, -0.9, 6.8, 4.3, 5.38, main)
    shape(-1.1, 4.45, -0.9, 7.15, 0.33, 5.72, trim)
    shape(-1.1, 4.64, -0.9, 7.25, 0.13, 5.86, ink)
    for (let i = 0; i < 9; i++) shape(-4.34 + i * 0.82, 3.18, 1.85, 0.13, 2.09, 0.15, trim)
    sign(-1.1, 3.57, 2, 5.55)
    bay(-2.38, 1.86, 2.68, 2.23, true)
    for (let i = 0; i < 6; i++) shape(0.8, 1.02 + i * 0.19, 1.85, 1.66, 0.1, 0.19, ink)
    shape(-1.4, 5.47, -1.6, 4.84, 1.49, 2.97, steel)
    shape(-1.4, 6.23, -1.6, 5.16, 0.22, 3.33, trim)
    windows(-3.36, 5.5, -0.1, 7, 0.65, 0.82)
    windows(1.05, 5.5, -2.72, 4, 0.72, 0.82, true)
    unit(-2.5, 6.34, -1.34, 1.23)
    radio(-0.35, 6.34, -1.84, 2.75)
    for (const [x, z, height] of [
      [3.09, -2.61, 8.26],
      [4.12, -1.51, 6.77],
    ]) {
      shape(x, height / 2, z, 0.51, height, 0.51, steel, false, tube)
      for (let j = 0; j < 4; j++)
        shape(x, height - 0.42 - j * 0.87, z, 0.54, 0.34, 0.54, main, false, tube)
      shape(x, height, z, 0.59, 0.22, 0.59, ink, false, tube)
      shape(x, height - 0.22, z, 0.57, 0.11, 0.57, light, true, tube)
      shape(x, height + 0.13, z, 0.46, 0.05, 0.46, ink, false, tube)
      shape(x + 0.33, height + 0.21, z, 0.13, 0.15, 0.13, 0xff3542, true)
    }
    shape(3.49, 1.75, -0.33, 2.52, 3.42, 0.59, ink)
    shape(3.49, 2.98, 0.01, 2.42, 0.37, 0.09, light, true)
    shape(3.49, 0.62, 1.53, 2.19, 0.96, 3.33, steel)
    for (let j = 0; j < 11; j++)
      shape(3.49, 1.13, 0.13 + j * 0.29, 0.16, 2.06, 0.16, rim, false, tube).rotation.z = tau / 4
    for (const x of [2.4, 4.58]) shape(x, 1.33, 1.54, 0.12, 0.48, 3.42, trim)
    carton(3.46, 1.31, 0.88, 0.84)
    carton(3.46, 1.31, 2.45, 0.67)
    return group
  }

  // A cool blue datacenter edged with illuminated vertical cooling fins.
  shape(0, 1.31, -0.27, 8.99, 2.53, 6.01, steel)
  shape(0, 2.57, -0.27, 9.27, 0.33, 6.25, trim)
  shape(0, 2.68, 2.9, 9.29, 0.13, 0.09, light, true)
  shape(4.66, 2.68, -0.27, 0.09, 0.13, 6.36, light, true)
  for (const x of [-3.23, 3.23]) bay(x, 2.75, 1.75, 2)
  shape(0, 1.2, 2.8, 3.47, 2.37, 0.29, ink)
  for (const x of [-0.61, 0.61]) shape(x, 1.16, 2.96, 1.11, 2.13, 0.08, 0x2082a3)
  shape(0, 2.25, 3, 2.89, 0.09, 0.08, ice, true)
  shape(-0.59, 5.36, -0.62, 5.98, 5.31, 5.12, ink)
  for (let i = 0; i < 6; i++) {
    shape(-0.59, 3.12 + i * 0.82, 1.96, 5.8, 0.26, 0.04, i % 3 === 0 ? light : 0x2765bf, true)
    shape(2.41, 3.12 + i * 0.82, -0.59, 0.04, 0.26, 4.74, i % 3 === 0 ? light : 0x2765bf, true)
  }
  for (let i = 0; i < 8; i++) shape(-3.5 + i * 0.83, 5.35, 2.1, 0.29, 5.32, 0.37, main)
  for (let i = 0; i < 6; i++) shape(2.62, 5.35, -2.81 + i * 0.86, 0.52, 5.32, 0.31, trim)
  shape(-0.59, 8.13, -0.62, 6.59, 0.29, 5.95, main)
  shape(-0.59, 8.32, -0.62, 6.63, 0.092, 6, light, true)
  shape(-0.59, 8.44, -0.62, 6.7, 0.16, 6.1, ink)
  sign(-0.59, 7.35, 2.45, 5.42)
  for (let i = 0; i < 2; i++) unit(-2.18 + i * 3.07, 8.52, -0.47, 2.52)
  radio(2.21, 8.52, -2.9, 1.92)
  radio(-3.43, 8.52, -2.9, 1.33)
  for (let i = 0; i < 3; i++) unit(3.73, 2.74, -2.09 + 1.62 * i, 1.21)
  return group
}

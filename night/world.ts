import * as T from 'three'
import { station } from './stations.ts'
import { truck } from './truck.ts'

// Collapse the static scene into a few color batches. Directional lighting is
// baked into vertices on load so the port needs no dynamic shadow maps.
const sun = new T.Vector3(-0.45, 0.9, 0.4).normalize()
function bake(group: T.Group) {
  const pos: number[] = [],
    col: number[] = []
  const baked = new T.Group()
  group.updateMatrixWorld(true)
  const normalMat = new T.Matrix3(),
    v = new T.Vector3(),
    n = new T.Vector3()
  group.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return
    const g = mesh.geometry as T.BufferGeometry
    const m = mesh.material
    if (m.map || m.transparent || Array.isArray(m)) {
      const o = new T.Mesh(g, m)
      mesh.matrixWorld.decompose(o.position, o.quaternion, o.scale)
      o.renderOrder = mesh.renderOrder
      baked.add(o)
      return
    }
    const p = g.attributes.position
    normalMat.getNormalMatrix(mesh.matrixWorld)
    for (let i = 0; i < (g.index?.count ?? p.count); i++) {
      const j = g.index ? g.index.getX(i) : i
      v.fromBufferAttribute(p, j).applyMatrix4(mesh.matrixWorld)
      pos.push(v.x, v.y, v.z)
      const lit = !m.isMeshBasicMaterial
      if (lit) n.fromBufferAttribute(g.attributes.normal, j).applyMatrix3(normalMat).normalize()
      const lum = lit ? Math.max(0, n.dot(sun)) : 1
      const { r, g: green, b } = m.color
      col.push(
        lit ? r * (0.39 + lum * 0.91) : r,
        lit ? green * (0.45 + lum * 0.66) : green,
        lit ? b * (0.68 + lum * 0.39) : b,
      )
    }
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  baked.add(
    new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })),
  )
  return baked
}
const cube = new T.BoxGeometry()
const paint = (color: string, lit = true) =>
  lit ? new T.MeshLambertMaterial({ color }) : new T.MeshBasicMaterial({ color })
function brick(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
  lit = true,
) {
  const item = new T.Mesh(cube, paint(c, lit))
  item.position.set(x, y, z)
  item.scale.set(w, h, d)
  parent.add(item)
  return item
}
function bar(group: T.Group, a: number[], b: number[], d: number, c: string, lit = true) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b)
  const o = brick(group, 0, 0, 0, d, d, u.distanceTo(v), c, lit)
  o.position.addVectors(u, v).multiplyScalar(0.5)
  o.lookAt(v)
}
let seed = 621
function rnd() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function texture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.magFilter = T.NearestFilter
  return t
}
const plane = new T.PlaneGeometry(1, 1)
function ground(
  parent: T.Object3D,
  t: T.Texture,
  width: number,
  depth: number,
  x: number,
  z: number,
  y: number,
  alpha = false,
) {
  const mesh = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({ map: t, transparent: alpha, depthWrite: !alpha }),
  )
  mesh.scale.set(width, depth, 1)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function glowTex(color: string) {
  return texture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  })
}
function makeRoad() {
  const t = texture(4096, 256, (c) => {
    c.fillStyle = '#353552'
    c.fillRect(0, 0, 4096, 256)
    for (let i = 0; i < 60000; i++) {
      c.fillStyle = rnd() > 0.48 ? '#06072822' : '#b3c6ec13'
      c.fillRect(rnd() * 4096, rnd() * 256, 1 + rnd() * 3, 1)
    }
    for (const z of [0, 256]) {
      const g = c.createLinearGradient(0, z, 0, 128)
      g.addColorStop(0, '#1b163bbd')
      g.addColorStop(1, '#4e4b7f00')
      c.fillStyle = g
      c.fillRect(0, Math.min(z, 128), 4096, 128)
    }
    for (let i = 0; i < 40; i++) {
      const x = i * 112
      c.fillStyle = '#9997b4'
      c.fillRect(x, 126, 56, 4)
      c.fillStyle = '#28213c'
      c.fillRect(x, 3, 14, 9)
      c.fillRect(x, 244, 14, 9)
    }
    for (const z of [14, 239]) {
      c.fillStyle = '#e99c64'
      c.fillRect(0, z, 4096, 3)
    }
    for (let x = 0; x < 4096; x += 128) {
      c.fillStyle = '#aba9bb'
      c.fillRect(x, 30, 3, 12)
      c.fillRect(x, 214, 3, 12)
    }
    for (const x of [1024, 2048, 3072]) {
      for (let z = 32; z < 230; z += 19) {
        c.fillStyle = '#cdccdf99'
        c.fillRect(x + 102, z, 42, 10)
      }
      c.save()
      c.translate(x, 210)
      c.font = '900 27px monospace'
      c.fillStyle = '#c9cce851'
      c.fillText('BAY 0' + x / 1024, -80, 0)
      c.restore()
    }
    for (let i = 0; i < 42; i++) {
      const x = rnd() * 4096,
        z = 10 + rnd() * 239
      c.fillStyle = '#7677a232'
      c.fillRect(x, z, rnd() * 52, 1 + rnd() * 3)
    }
  })
  return t
}

function skyline(group: T.Group) {
  // Mountains and apartment blocks across the water.
  for (let i = 0; i < 80; i++) {
    const x = rnd() * 260 - 130,
      z = -53 - rnd() * 43
    const w = rnd() * 17 + 8,
      h = 6 + rnd() * 20
    const hill = new T.Mesh(new T.ConeGeometry(w, h, 5), paint('#43416e'))
    hill.position.set(x, h * 0.5 - 2, z)
    group.add(hill)
  }
  for (let i = 0; i < 84; i++) {
    const x = rnd() * 225 - 112,
      z = -34 - rnd() * 27,
      w = 1.9 + rnd() * 5,
      h = 2 + rnd() ** 2 * 15
    brick(group, x, h / 2 - 1, z, w, h, 4, '#323151')
    if (i % 3 === 0) brick(group, x, h - 1, z, 1.3, 1.2, 1.3, '#454565')
    for (let j = 0; j < Math.ceil(h / 1.45); j++) {
      brick(
        group,
        x,
        j * 1.35,
        z + 2.01,
        w * 0.79,
        0.28,
        0.05,
        ['#f6a678', '#827cb0', '#df7f84', '#77bbdc'][i % 4],
        false,
      )
    }
    if (h > 12) {
      brick(group, x, h, z, 0.09, 3, 0.09, '#252640')
      brick(group, x, h + 1.5, z, 0.23, 0.22, 0.23, '#ff4960', false)
    }
  }
}
function crane(group: T.Group, x: number, z: number) {
  const red = '#e9724a',
    iron = '#36354f'
  for (const side of [-1, 1]) {
    const X = x + side * 0.8
    for (const dir of [-1, 1])
      bar(group, [X, -1, z + dir * 2.7], [X, 8.5, z + dir * 0.6], 0.42, red)
    bar(group, [X, 3, z - 1.6], [X, 5, z + 1.5], 0.17, iron)
    bar(group, [X, 3, z + 1.6], [X, 5, z - 1.5], 0.17, iron)
  }
  brick(group, x, 8.8, z, 3, 1.2, 2.4, iron)
  brick(group, x, 9.7, z, 1.6, 1.1, 1.7, '#ff9b46')
  brick(group, x, 9.8, z + 0.87, 1.2, 0.6, 0.1, '#8cfffe', false)
  bar(group, [x - 4, 9, z], [x + 10, 12.5, z], 0.41, red)
  bar(group, [x, 9, z], [x, 14, z], 0.3, red)
  bar(group, [x, 14, z], [x + 10, 12.5, z], 0.09, iron)
  bar(group, [x, 14, z], [x - 4, 9, z], 0.09, iron)
  brick(group, x + 8, 9, z, 0.055, 6, 0.05, iron)
  brick(group, x + 8, 5.8, z, 0.8, 0.42, 0.6, '#ffd24b')
  brick(group, x, 14, z, 0.27, 0.25, 0.27, '#ff5679', false)
}
function light(group: T.Group, x: number, z: number) {
  brick(group, x, 2.1, z, 0.13, 4.2, 0.13, '#36375a')
  brick(group, x, 0.5, z, 0.3, 0.95, 0.3, '#24263f')
  bar(group, [x, 4, z], [x, 4.8, z + 1.2], 0.14, '#536483')
  brick(group, x, 4.8, z + 1.5, 0.4, 0.18, 0.98, '#ffc397')
  brick(group, x, 4.7, z + 1.5, 0.39, 0.11, 0.93, '#fff5b2', false)
}
function container(group: T.Group, x: number, z: number, h: number, c: string) {
  brick(group, x, h + 1, z, 4.2, 2, 2, c)
  for (let j = 0; j < 10; j++)
    brick(group, x - 1.93 + j * 0.43, h + 1, z + 1, 0.077, 1.87, 0.08, '#353252')
  brick(group, x, h + 1.6, z + 1.05, 1.3, 0.22, 0.03, '#ffda9d')
}
function palm(group: T.Group, x: number, z: number) {
  const size = rnd() * 1.8 + 3
  bar(group, [x, 0, z], [x + 0.42, size, z], 0.24, '#593d5b')
  for (let j = 0; j < 8; j++) {
    const dx = Math.cos(j * 0.8),
      dz = Math.sin(j * 0.8)
    bar(
      group,
      [x + 0.42, size, z],
      [x + 0.42 + dx * 0.92, size + 0.47, z + dz * 0.92],
      0.29,
      '#137176',
    )
    bar(
      group,
      [x + 0.42 + dx * 0.92, size + 0.47, z + dz * 0.92],
      [x + 0.42 + dx * 1.88, size - 0.4 + rnd(), z + dz * 1.88],
      0.31,
      j % 2 ? '#1f8782' : '#17485a',
    )
  }
}
function port() {
  const g = new T.Group()
  ground(g, makeRoad(), 160, 10, 0, 0, 0.002)
  brick(g, 0, -0.55, -4, 180, 1.08, 21, '#606485')
  brick(g, 0, -0.2, 5.8, 180, 0.7, 1.6, '#70758a')
  brick(g, 0, -0.92, 0, 600, 0.08, 600, '#2e6384', false)
  const halo = glowTex('#ff874758')
  for (let i = 0; i < 460; i++) {
    const x = rnd() * 200 - 100,
      z = rnd() > 0.5 ? rnd() * 36 + 7 : -rnd() * 25 - 15
    brick(
      g,
      x,
      -0.85,
      z,
      0.5 + rnd() * 3,
      0.015,
      0.045 + rnd() * 0.16,
      i % 7 === 0 ? '#df8b9b' : '#5482a4',
      false,
    )
  }
  // A navigational landmark visible beyond the bridge on the chase camera.
  for (const [x, z] of [
    [-16, 28],
    [22, 36],
    [58, 23],
    [74, 47],
  ]) {
    brick(g, x, -0.36, z, 9, 1.7, 3.8, '#202841')
    brick(g, x, 0.45, z, 8.9, 0.26, 3.78, '#f77d4e')
    brick(g, x - 2.6, 1.7, z, 2.1, 2.4, 2.8, '#efe4b6')
    brick(g, x - 2.6, 2.7, z, 2.28, 0.6, 3, '#85eff9', false)
    brick(g, x - 2.6, 3.16, z, 2.42, 0.27, 3.36, '#2d3560')
    brick(g, x - 2.6, 4.2, z, 0.17, 2, 0.17, '#17243a')
    brick(g, x - 2.6, 5.25, z, 0.2, 0.26, 0.2, '#ffb847', false)
    brick(g, x + 1.4, 1.18, z, 4, 1.3, 2.7, '#c63e76')
  }
  skyline(g)
  for (let x = -80; x < 90; x += 2) {
    brick(g, x, 0.06, -5.24, 1.97, 0.2, 0.5, x % 4 ? '#ecabb1' : '#403e63')
    brick(g, x, 0.06, 5.15, 1.97, 0.23, 0.33, x % 4 ? '#ffd272' : '#3e425f')
    if (x % 4 === 0) {
      brick(g, x, 0.5, 6.35, 0.17, 1, 0.19, '#48536d')
      brick(g, x, 1.03, 6.35, 0.22, 0.09, 0.2, '#90f4ff', false)
    }
  }
  brick(g, 0, 0.77, 6.34, 180, 0.09, 0.12, '#858799')
  brick(g, 0, 0.42, 6.34, 180, 0.07, 0.07, '#55586a')
  for (const x of [-65, -55, -26, -13, 15, 28, 54, 67]) {
    light(g, x, -5.8)
    ground(g, halo, 7, 10, x, -2, 0.033, true)
    palm(g, x - 2, -7)
    palm(g, x - 1, -9)
  }
  for (const x of [-62, -31, -10, 11, 33, 58]) crane(g, x, -21)
  for (const x of [-53, -29, -17, 9, 24, 31, 53]) {
    container(g, x, -11, 0, '#bd5351')
    container(g, x + 0.5, -11, 2, '#20878e')
    container(g, x + 1, -8.6, 0, '#714c7e')
  }
  for (const [id, x] of [-40, 0, 40].entries()) {
    const place = station(id)
    place.position.set(x, 0, -9.6)
    g.add(place)
    const colors = ['#48f6ef', '#ffac35', '#c687ff']
    ground(g, glowTex(colors[id] + '88'), 16, 7, x, -4.4, 0.021, true)
    for (let j = 0; j < 5; j++) {
      brick(g, x - 4 + j * 2, 0.24, -5.2, 1.83, 0.08, 0.2, colors[id], false)
    }
    for (const side of [-1, 1]) {
      brick(g, x + side * 5.7, 1.39, -5.8, 0.22, 2.78, 0.22, '#363358')
      brick(g, x + side * 5.7, 2.44, -5.8, 0.26, 0.88, 0.26, colors[id], false)
    }
  }
  // Chevron signs establish the direction of travel.
  for (const x of [-33, -18, -6, 7, 23, 35, 50]) {
    brick(g, x, 1.24, -5.6, 2.6, 1.38, 0.22, '#151931')
    for (let j = -1; j < 2; j++) {
      const u = x + j * 0.68
      for (const dir of [-1, 1])
        bar(
          g,
          [u - 0.22, 1.24 + dir * 0.39, -5.46],
          [u + 0.21, 1.24, -5.46],
          0.15,
          '#ffef63',
          false,
        )
    }
    brick(g, x, 0.34, -5.6, 0.18, 0.68, 0.18, '#323655')
  }
  return bake(g)
}

function skyTexture() {
  return texture(1024, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024)
    g.addColorStop(0, '#1c173f')
    g.addColorStop(0.21, '#503880')
    g.addColorStop(0.41, '#c56899')
    g.addColorStop(0.505, '#ff857c')
    g.addColorStop(0.56, '#ffc178')
    g.addColorStop(1, '#ffb18a')
    c.fillStyle = g
    c.fillRect(0, 0, 1024, 1024)
    for (let j = 0; j < 300; j++) {
      c.fillStyle = '#ffe2d499'
      c.fillRect(rnd() * 1024, rnd() * 400, 1, 1)
    }
    for (let j = 0; j < 26; j++) {
      c.fillStyle = '#ffb3aa3a'
      c.fillRect(rnd() * 1024, rnd() * 137 + 349, rnd() * 160 + 22, 2 + rnd() * 5)
    }
  })
}
// Paint one ticket for all truck faces, only when the contents change.
function manifest() {
  const map = texture(320, 180, () => {})
  const ctx = map.image.getContext('2d')!
  const material = new T.MeshBasicMaterial({ map, fog: false })
  let last = ''
  function show(ids: number[]) {
    const label = ids.length ? ids.join(' + ') : 'EMPTY'
    if (last === label) return
    last = label
    const stripe = ids.length ? '#76ffeb' : '#ff776b'
    ctx.fillStyle = '#141936'
    ctx.fillRect(0, 0, 320, 180)
    ctx.fillStyle = stripe
    ctx.fillRect(0, 0, 320, 42)
    ctx.fillRect(0, 166, 320, 14)
    ctx.fillStyle = '#171d3c'
    ctx.textAlign = 'center'
    ctx.font = '900 26px monospace'
    ctx.fillText('CANCEL', 160, 30)
    for (const x of [10, 34, 252, 276]) {
      ctx.beginPath()
      ctx.moveTo(x, 6)
      ctx.lineTo(x + 14, 6)
      ctx.lineTo(x + 36, 21)
      ctx.lineTo(x + 14, 36)
      ctx.lineTo(x, 36)
      ctx.lineTo(x + 20, 21)
      ctx.fill()
    }
    ctx.fillStyle = ids.length ? '#fff6dc' : stripe
    ctx.font = '900 88px monospace'
    ctx.fillText(label, 160, 136, 298)
    map.needsUpdate = true
  }
  return { material, show }
}

// Each parcel stays at the server. A cancelled parcel is still readable
// under the red straps when comparing it with the original shipping queue.
function parcel(id: number, cancelled: boolean) {
  const g = new T.Group()
  const edge = '#2c2d4d'
  const box = cancelled ? '#4a4659' : '#f5ae51'
  const tape = cancelled ? '#373451' : '#ffe5a7'
  const signal = cancelled ? '#ff4c56' : '#85ffdb'
  brick(g, 0, 0.13, 0, 2.64, 0.25, 1.88, edge)
  brick(g, 0, 1.34, 0, 2.46, 2.18, 1.73, box)
  brick(g, 0, 2.43, 0, 2.54, 0.16, 1.78, box)
  brick(g, 0, 2.52, 0, 2.55, 0.04, 0.3, tape)
  for (const side of [-1, 1]) {
    brick(g, 1.23 * side, 1.38, 0, 0.045, 2.13, 0.3, tape)
    brick(g, 1.06 * side, 1.36, 0, 0.13, 2.35, 1.8, edge)
    brick(g, 0.91 * side, 0.22, 0.95, 0.51, 0.05, 0.04, signal, false)
    if (cancelled) {
      bar(g, [-1.17, 2.59, 0.78 * side], [1.17, 2.59, -0.78 * side], 0.16, signal, false)
    }
  }
  const face = texture(256, 224, (c) => {
    c.fillStyle = '#181934'
    c.fillRect(0, 0, 256, 224)
    c.fillStyle = cancelled ? '#ffc0ba' : '#fff4dc'
    c.textAlign = 'center'
    c.font = '900 135px sans-serif'
    c.fillText(String(id), 128, 132)
    c.fillStyle = signal
    c.fillRect(0, 158, 256, 66)
    c.fillStyle = '#181934'
    c.font = '900 40px monospace'
    c.fillText(cancelled ? 'CANCELLED' : 'QUEUED', 128, 205, 239)
    if (cancelled) {
      c.lineWidth = 12
      c.strokeStyle = signal
      c.beginPath()
      c.moveTo(6, 8)
      c.lineTo(250, 150)
      c.moveTo(250, 8)
      c.lineTo(6, 150)
      c.stroke()
    }
  })
  const badge = new T.Mesh(plane, new T.MeshBasicMaterial({ map: face, fog: false }))
  badge.scale.set(1.99, 1.75, 1)
  badge.position.set(0, 1.37, 0.92)
  g.add(badge)
  const crate = bake(g)
  crate.position.set(41.38 + (id - 41) * 2.93, 0.02, -3.94)
  return crate
}

export type Frame = {
  x: number
  z: number
  yaw: number
  cam: number
  ids: number[]
  queue: number[]
}
export function createWorld(canvas: HTMLCanvasElement) {
  const gpu = new T.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'low-power',
    alpha: false,
  })
  gpu.outputColorSpace = T.SRGBColorSpace
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xcb809b, 0.02)
  const sky = new T.Mesh(
    new T.SphereGeometry(220, 32, 32),
    new T.MeshBasicMaterial({ map: skyTexture(), side: T.BackSide, fog: false, depthWrite: false }),
  )
  sky.renderOrder = -10
  scene.add(sky)
  const world = port()
  const slip = manifest()
  const van = bake(truck(slip.material))
  scene.add(world, van)
  const shade = ground(scene, glowTex('#080919f2'), 8, 4.5, 0, 0, 0.045, true)
  const lights = new T.Group()
  for (const side of [-1, 1]) {
    ground(lights, glowTex('#fffda08c'), 5.6, 2.2, 3.8, side * 0.73, 0.04, true)
    ground(lights, glowTex('#fe283692'), 2, 1.6, -2.14, side * 0.67, 0.04, true)
  }
  van.add(lights)
  const parcels = [41, 42, 43].map((id) => {
    const queued = parcel(id, false)
    const cancelled = parcel(id, true)
    scene.add(queued, cancelled)
    return { id, queued, cancelled }
  })
  const camera = new T.PerspectiveCamera(52, 1, 0.19, 280)
  const sunset = texture(256, 256, (ctx) => {
    const glow = ctx.createRadialGradient(128, 128, 42, 128, 128, 127)
    glow.addColorStop(0, '#ffb237ee')
    glow.addColorStop(1, '#ff947700')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 256, 256)
    ctx.beginPath()
    ctx.arc(128, 128, 58, 0, Math.PI * 2)
    ctx.clip()
    const band = ctx.createLinearGradient(0, 75, 0, 185)
    band.addColorStop(0, '#fffacc')
    band.addColorStop(0.7, '#ffcb71')
    band.addColorStop(1, '#ff8250')
    ctx.fillStyle = band
    ctx.fillRect(65, 65, 125, 65)
    for (let y = 133; y < 186; y += 10) ctx.fillRect(65, y, 125, 7 - (y - 133) / 14)
  })
  const disc = new T.Sprite(
    new T.SpriteMaterial({ map: sunset, fog: false, depthWrite: false, transparent: true }),
  )
  disc.scale.setScalar(66)
  disc.renderOrder = -2
  scene.add(disc)
  function draw(f: Frame) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.min(1.4, 1080 / w, 720 / h)
    if (canvas.width !== Math.floor(w * scale) || canvas.height !== Math.floor(h * scale))
      gpu.setSize(w * scale, h * scale, false)
    camera.aspect = w / h
    camera.fov = f.cam === 1 ? 52 : Math.max(49, Math.min(76, 51 / camera.aspect))
    // Clear the lower-left control panel at the relay. At the depot give
    // the crates more space above the receipt and comparison controls.
    if (f.cam === 0) {
      const arrival = T.MathUtils.smoothstep(f.x, 28, 40)
      const wide = w > 760 || w > h
      const shiftRight = wide ? 0.136 - 0.111 * arrival : 0
      const shiftUp = wide ? 0.088 * arrival : 0.1 * (1 - arrival)
      camera.setViewOffset(w, h, -w * shiftRight, h * shiftUp, w, h)
    } else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    van.position.set(f.x, 0.06, f.z)
    van.rotation.y = f.yaw
    shade.position.set(f.x, 0.05, f.z)
    shade.rotation.z = f.yaw
    slip.show(f.ids)
    for (const { id, queued, cancelled } of parcels) {
      queued.visible = f.queue.includes(id)
      cancelled.visible = !queued.visible
    }
    if (f.cam === 0) {
      // As the van parks, fit the three parcels alongside the manifest.
      const arriving = T.MathUtils.smoothstep(f.x, 28, 40)
      const portrait = 1 - T.MathUtils.smoothstep(camera.aspect, 0.45, 1.3)
      camera.position.set(
        f.x + 7 + arriving * portrait * 2.8,
        6.6,
        13 + f.z * 0.55 + arriving * portrait * 4.5,
      )
      camera.lookAt(
        f.x - 0.6 + arriving * (1.09 + portrait * 2.73),
        1.6 - arriving * 0.4,
        -1.9 + f.z * 0.5,
      )
    } else if (f.cam === 1) {
      camera.position.set(f.x - 7.8, 4.5, f.z + 0.2)
      camera.lookAt(f.x + 5, 1.12, f.z * 0.55)
    } else {
      camera.position.set(f.x, 22, 12)
      camera.lookAt(f.x + 1, 0, -1.2)
    }
    sky.position.copy(camera.position)
    disc.position.copy(camera.position).add(new T.Vector3(154, 8, 31))
    gpu.render(scene, camera)
  }
  return draw
}

import * as THREE from 'three'

// A cab-over courier. Local X runs from the loading shutter to the grille.
export function truck(livery: THREE.MeshBasicMaterial): THREE.Group {
  const root = new THREE.Group()
  const paint = (color: number) => new THREE.MeshLambertMaterial({ color })
  const lamp = (color: number) => new THREE.MeshBasicMaterial({ color })
  const ink = paint(0x15213f)
  const blue = paint(0x253961)
  const rubber = paint(0x0d1526)
  const alloy = paint(0x8eabc1)
  const cream = paint(0xffedc4)
  const yellow = paint(0xffac20)
  const orange = paint(0xf3500e)
  const glass = paint(0x1d5975)
  const aqua = lamp(0x55fcff)
  const beam = lamp(0xfffce0)
  const red = lamp(0xff204b)
  const amber = lamp(0xffad27)

  const cube = new THREE.BoxGeometry()
  function box(
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    l: number,
    h: number,
    w: number,
    tilt = 0,
  ) {
    const mesh = new THREE.Mesh(cube, m)
    mesh.position.set(x, y, z)
    mesh.scale.set(l, h, w)
    mesh.rotation.z = tilt
    root.add(mesh)
  }

  // Every face uses the same dispatch slip. Updating the source canvas also
  // changes what players see when switching between street and chase views.
  const panel = new THREE.PlaneGeometry(2.42, 1.36)
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.51, 0.85), livery)
  rear.position.set(-2.13, 1.63, 0)
  rear.rotation.y = -Math.PI / 2
  root.add(rear)
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 1.27), livery)
  roof.position.set(-0.76, 2.39, 0)
  roof.rotation.x = -Math.PI / 2
  root.add(roof)

  // Chassis, suspension and raised parcel box.
  box(ink, 0, 0.56, 0, 3.94, 0.36, 1.52)
  box(blue, -0.76, 0.77, 0, 2.64, 0.19, 1.85)
  box(cream, -0.76, 1.54, 0, 2.56, 1.48, 1.79)
  box(yellow, -0.76, 2.285, 0, 2.64, 0.095, 1.86)
  box(cream, -0.76, 2.337, 0, 2.45, 0.035, 1.63)
  box(orange, -0.76, 2.36, 0.34, 2.44, 0.016, 0.32)
  box(ink, -0.76, 2.36, 0.08, 2.44, 0.016, 0.09)
  for (const x of [-1.76, -1.57, -1.38]) box(alloy, x, 2.36, -0.44, 0.08, 0.02, 0.44)

  // Cab with inset panes, pitched windshield and projecting visor.
  box(yellow, 1.29, 0.975, 0, 1.47, 0.64, 1.79)
  box(ink, 1.21, 1.632, 0, 1.25, 0.71, 1.74)
  box(glass, 1.907, 1.617, 0, 0.12, 0.72, 1.54, 0.215)
  box(aqua, 1.923, 1.87, 0, 0.038, 0.046, 1.5, 0.215)
  box(yellow, 1.234, 2.015, 0, 1.4, 0.145, 1.87)
  box(orange, 1.825, 2.006, 0, 0.34, 0.075, 1.87)
  box(blue, 1.03, 2.103, 0, 0.37, 0.075, 1.31)
  box(aqua, 1.033, 2.18, 0, 0.31, 0.092, 0.94)
  box(ink, 1.47, 2.09, 0.08, 0.56, 0.023, 0.09)
  box(cream, 1.47, 2.09, 0.34, 0.56, 0.023, 0.32)
  box(ink, 2.027, 0.954, 0, 0.049, 0.32, 1.68)
  box(blue, 2.027, 0.614, 0, 0.18, 0.236, 1.83)
  box(aqua, 2.12, 0.653, 0, 0.025, 0.049, 1.13)
  box(cream, 2.125, 0.525, 0, 0.025, 0.114, 0.38)
  for (const y of [0.88, 0.97, 1.06]) box(alloy, 2.061, y, 0, 0.035, 0.031, 0.53)

  // Roll-up door and rear impact bar.
  box(blue, -2.052, 1.538, 0, 0.04, 1.45, 1.66)
  box(alloy, -2.077, 1.52, 0, 0.024, 1.28, 1.52)
  for (let n = 0; n < 6; n++) box(blue, -2.091, 1 + 0.19 * n, 0, 0.016, 0.023, 1.53)
  box(ink, -2.103, 1.08, 0, 0.045, 0.12, 0.42)
  box(ink, -2.027, 0.585, 0, 0.135, 0.23, 1.84)
  box(amber, -2.103, 0.585, 0, 0.03, 0.15, 0.41)

  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 12)
  function wheelPart(m: THREE.Material, x: number, z: number, r: number, depth: number) {
    const part = new THREE.Mesh(cylinder, m)
    part.position.set(x, 0.36, z)
    part.scale.set(r, depth, r)
    part.rotation.x = Math.PI / 2
    root.add(part)
  }
  for (const s of [-1, 1]) {
    const badge = new THREE.Mesh(panel, livery)
    badge.position.set(-0.76, 1.546, s * 0.9)
    if (s < 0) badge.rotation.y = Math.PI
    root.add(badge)
    for (const x of [-2.008, 0.487]) box(orange, x, 1.54, s * 0.899, 0.069, 1.45, 0.066)
    box(ink, 0.06, 0.48, s * 0.81, 1.18, 0.29, 0.15)
    box(aqua, 0.06, 0.502, s * 0.896, 0.97, 0.057, 0.028)
    box(glass, 1.219, 1.637, s * 0.877, 1.034, 0.527, 0.044)
    box(yellow, 0.656, 1.635, s * 0.883, 0.094, 0.672, 0.074)
    box(yellow, 1.833, 1.627, s * 0.861, 0.103, 0.694, 0.098, 0.215)
    box(orange, 1.285, 0.853, s * 0.899, 1.429, 0.133, 0.036)
    box(ink, 0.789, 1.179, s * 0.906, 0.232, 0.064, 0.052)
    box(ink, 1.729, 1.491, s * 0.981, 0.07, 0.063, 0.323)
    box(blue, 1.726, 1.589, s * 1.086, 0.124, 0.225, 0.105)
    box(beam, 2.064, 0.976, s * 0.564, 0.046, 0.181, 0.396)
    box(amber, 2.065, 0.976, s * 0.808, 0.043, 0.176, 0.06)
    box(red, -2.109, 0.636, s * 0.655, 0.031, 0.136, 0.323)
    box(red, -2.111, 2.245, s * 0.734, 0.058, 0.085, 0.153)
    for (const x of [-1.395, 1.382]) {
      wheelPart(rubber, x, s * 0.813, 0.36, 0.28)
      wheelPart(blue, x, s * 0.958, 0.245, 0.037)
      wheelPart(alloy, x, s * 0.982, 0.162, 0.025)
      wheelPart(yellow, x, s * 0.999, 0.088, 0.02)
    }
  }
  return root
}

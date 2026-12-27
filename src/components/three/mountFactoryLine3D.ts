import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { assetUrl } from '../../utils/assetUrl'

export interface FactoryLine3DHandle {
  setProgress: (p: number) => void
  resize: () => void
  destroy: () => void
}

interface JointRest {
  obj: THREE.Object3D
  rx: number
  ry: number
  rz: number
  px: number
  py: number
  pz: number
}

// Measured directly from home-ship.avif (731x3579): center white container
// sits at (49.79%, 49.96%), width = 11.22% of ship width, L/W = 4.610, roof RGB ~(204,204,204)
const CONTAINER_WIDTH = 1.68
const CONTAINER_LEN = 7.75 // 7.75 / 1.68 = 4.613 (exact 40ft ISO ratio matching ship)
const SHIP_WHITE_CONTAINER_WIDTH_RATIO = 0.1122

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Procedural dark ribbed rubber belt texture with subtle SKS orange directional chevrons.
 */
function createBeltTexture(): THREE.CanvasTexture {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#15181e'
  ctx.fillRect(0, 0, w, h)

  for (let y = 0; y < h; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.25)'
    ctx.fillRect(0, y, w, 2)
  }

  // SKS orange edge guide stripes
  ctx.fillStyle = 'rgba(255, 85, 0, 0.82)'
  ctx.fillRect(0, 8, w, 5)
  ctx.fillRect(0, h - 13, w, 5)

  // Cleats & forward chevrons
  for (let x = 0; x < w; x += 64) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.fillRect(x, 18, 4, h - 36)

    ctx.strokeStyle = 'rgba(255, 85, 0, 0.58)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(x + 22, h * 0.34)
    ctx.lineTo(x + 42, h * 0.5)
    ctx.lineTo(x + 22, h * 0.66)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(12, 1)
  tex.anisotropy = 4
  return tex
}

/**
 * Creates a procedural corrugated matte-white ISO shipping container texture
 * tuned to blend invisibly into home-ship.avif's center white container (~RGB 204,204,204).
 */
function createCorrugatedWhiteTexture(): THREE.CanvasTexture {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#d7dbe0'
  ctx.fillRect(0, 0, w, h)

  // Crisp transverse steel corrugation ribs
  for (let x = 0; x < w; x += 16) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)'
    ctx.fillRect(x, 0, 5, h)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)'
    ctx.fillRect(x + 6, 0, 4, h)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)'
    ctx.fillRect(x + 10, 0, 2, h)
  }

  // Subtle horizontal panel weld seam
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)'
  ctx.fillRect(0, h * 0.5, w, 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 1)
  tex.anisotropy = 4
  return tex
}

/**
 * Builds an open-door corrugated white 40ft ISO shipping container aligned flush at `entryX`
 * with exact 4.61:1 L/W proportion matching home-ship.avif's center white container slot.
 */
function createWhiteShippingContainer(beltTopY: number): {
  group: THREE.Group
  tex: THREE.CanvasTexture
  mats: THREE.Material[]
  updateAt: (entryX: number, topY: number) => void
  setDoorsOpen: (open01: number) => void
} {
  const group = new THREE.Group()
  const tex = createCorrugatedWhiteTexture()

  const shellMat = new THREE.MeshStandardMaterial({
    map: tex,
    color: '#d2d6dc',
    metalness: 0.22,
    roughness: 0.56,
  })
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#94a3b8',
    metalness: 0.78,
    roughness: 0.34,
  })
  const innerWallMat = new THREE.MeshStandardMaterial({
    color: '#0d1015',
    roughness: 0.9,
    metalness: 0.15,
  })
  const innerFloorMat = new THREE.MeshStandardMaterial({
    color: '#14171d',
    roughness: 0.82,
    metalness: 0.22,
  })

  const LEN = CONTAINER_LEN
  const WIDTH = CONTAINER_WIDTH
  const WALL_T = 0.08
  const CLEAR_H = 1.24 // Clear interior height above belt deck

  // Sub-base rail frame under container floor
  const subBase = new THREE.Mesh(new THREE.BoxGeometry(LEN, 1.0, WIDTH), frameMat)
  subBase.castShadow = true
  subBase.receiveShadow = true
  group.add(subBase)

  // Dark interior floor flush with conveyor belt surface
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(LEN - 0.08, 0.08, WIDTH - 0.12), innerFloorMat)
  floorDeck.receiveShadow = true
  group.add(floorDeck)

  // Side walls (outer corrugated white + dark shadowed inner liner)
  const sideGeo = new THREE.BoxGeometry(LEN, CLEAR_H, WALL_T)
  const leftWall = new THREE.Mesh(sideGeo, shellMat)
  const rightWall = new THREE.Mesh(sideGeo, shellMat)
  leftWall.castShadow = leftWall.receiveShadow = true
  rightWall.castShadow = rightWall.receiveShadow = true
  group.add(leftWall, rightWall)

  const innerSideGeo = new THREE.BoxGeometry(LEN - 0.16, CLEAR_H - 0.06, 0.03)
  const leftInner = new THREE.Mesh(innerSideGeo, innerWallMat)
  const rightInner = new THREE.Mesh(innerSideGeo, innerWallMat)
  group.add(leftInner, rightInner)

  // Far closed end wall
  const farWall = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, CLEAR_H, WIDTH), shellMat)
  farWall.castShadow = farWall.receiveShadow = true
  group.add(farWall)

  // Full corrugated white roof (LEN - 0.14) leaving a clean hinge reveal when open and sealing solid when closed
  const ROOF_LEN = LEN - 0.14
  const roof = new THREE.Mesh(new THREE.BoxGeometry(ROOF_LEN, 0.08, WIDTH + 0.02), shellMat)
  roof.castShadow = roof.receiveShadow = true
  group.add(roof)

  // Rear portal header bar & 4 brushed galvanized ISO corner posts + corner castings
  const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, WIDTH + 0.04), frameMat)
  group.add(headerBar)

  const postGeo = new THREE.BoxGeometry(0.11, CLEAR_H + 0.13, 0.11)
  const posts = [
    new THREE.Mesh(postGeo, frameMat),
    new THREE.Mesh(postGeo, frameMat),
    new THREE.Mesh(postGeo, frameMat),
    new THREE.Mesh(postGeo, frameMat),
  ]
  group.add(...posts)

  const castingGeo = new THREE.BoxGeometry(0.15, 0.13, 0.15)
  const castings = Array.from({ length: 8 }, () => new THREE.Mesh(castingGeo, frameMat))
  group.add(...castings)

  // Two swung-open rear loading doors (±125° around entry frame hinges, zero clip at 0°)
  const DOOR_W = WIDTH * 0.455
  const doorGeo = new THREE.BoxGeometry(0.055, CLEAR_H - 0.07, DOOR_W)
  const doorLeftPivot = new THREE.Group()
  const doorLeft = new THREE.Mesh(doorGeo, shellMat)
  doorLeft.position.set(0, 0, DOOR_W / 2)
  doorLeft.castShadow = true
  doorLeftPivot.add(doorLeft)
  doorLeftPivot.rotation.y = (-125 * Math.PI) / 180

  const doorRightPivot = new THREE.Group()
  const doorRight = new THREE.Mesh(doorGeo, shellMat)
  doorRight.position.set(0, 0, -DOOR_W / 2)
  doorRight.castShadow = true
  doorRightPivot.add(doorRight)
  doorRightPivot.rotation.y = (125 * Math.PI) / 180
  group.add(doorLeftPivot, doorRightPivot)

  const updateAt = (entryX: number, topY: number) => {
    const midX = entryX + LEN / 2
    const floorH = Math.max(0.25, topY - 0.06)
    const wallMidY = topY + CLEAR_H / 2 - 0.04
    const roofY = topY + CLEAR_H - 0.02

    subBase.scale.set(1, floorH, 1)
    subBase.position.set(midX, floorH / 2, 0)
    floorDeck.position.set(midX, topY - 0.05, 0)

    leftWall.position.set(midX, wallMidY, -(WIDTH - WALL_T) / 2)
    rightWall.position.set(midX, wallMidY, (WIDTH - WALL_T) / 2)
    leftInner.position.set(midX, wallMidY, -(WIDTH / 2 - WALL_T - 0.015))
    rightInner.position.set(midX, wallMidY, WIDTH / 2 - WALL_T - 0.015)

    farWall.position.set(entryX + LEN - WALL_T / 2, wallMidY, 0)
    roof.position.set(entryX + 0.14 + ROOF_LEN / 2, roofY, 0)
    headerBar.position.set(entryX + 0.14, roofY, 0)

    // 4 corner posts
    posts[0].position.set(entryX + 0.045, wallMidY + 0.02, -WIDTH / 2 + 0.04)
    posts[1].position.set(entryX + 0.045, wallMidY + 0.02, WIDTH / 2 - 0.04)
    posts[2].position.set(entryX + LEN - 0.045, wallMidY + 0.02, -WIDTH / 2 + 0.04)
    posts[3].position.set(entryX + LEN - 0.045, wallMidY + 0.02, WIDTH / 2 - 0.04)

    // 8 ISO corner castings
    const xs = [entryX + 0.04, entryX + LEN - 0.04]
    const zs = [-WIDTH / 2 + 0.04, WIDTH / 2 - 0.04]
    const ys = [topY - 0.02, roofY + 0.01]
    let ci = 0
    for (const x of xs) {
      for (const z of zs) {
        for (const y of ys) {
          castings[ci++].position.set(x, y, z)
        }
      }
    }

    // Swung-open doors framing the entry mouth
    doorLeftPivot.position.set(entryX + 0.015, wallMidY - 0.015, -WIDTH / 2 + 0.045)
    doorRightPivot.position.set(entryX + 0.015, wallMidY - 0.015, WIDTH / 2 - 0.045)
  }

  const setDoorsOpen = (open01: number) => {
    const rad = (clamp01(open01) * 125 * Math.PI) / 180
    doorLeftPivot.rotation.y = -rad
    doorRightPivot.rotation.y = rad
  }

  updateAt(20.6, beltTopY)
  return {
    group,
    tex,
    mats: [shellMat, frameMat, innerWallMat, innerFloorMat],
    updateAt,
    setDoorsOpen,
  }
}

/**
 * Builds the single QC Continuity & Pull-Test Laser Scanner Arch straddling the conveyor line.
 */
function createQcScannerArch(beltTopY: number): {
  group: THREE.Group
  laserLine: THREE.Mesh
  frameMat: THREE.MeshStandardMaterial
  accentMat: THREE.MeshStandardMaterial
  updateHeight: (newBeltY: number) => void
} {
  const group = new THREE.Group()
  const frameMat = new THREE.MeshStandardMaterial({
    color: '#1b2028',
    metalness: 0.82,
    roughness: 0.28,
  })
  const accentMat = new THREE.MeshStandardMaterial({
    color: '#ff5500',
    emissive: '#ff5500',
    emissiveIntensity: 0.9,
    roughness: 0.3,
  })

  const pillarGeo = new THREE.BoxGeometry(0.24, 1.5, 0.22)
  const pBack = new THREE.Mesh(pillarGeo, frameMat)
  pBack.castShadow = true
  const pFront = pBack.clone()
  group.add(pBack, pFront)

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 1.8), frameMat)
  top.castShadow = true
  group.add(top)

  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 1.48), accentMat)
  group.add(strip)

  const laserMat = new THREE.MeshBasicMaterial({
    color: '#ff5500',
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const laserLine = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 1.32), laserMat)
  laserLine.rotation.y = Math.PI / 2
  group.add(laserLine)

  const updateHeight = (y: number) => {
    pBack.position.set(0, y + 0.55, -0.78)
    pFront.position.set(0, y + 0.55, 0.78)
    top.position.set(0, y + 1.25, 0)
    strip.position.set(0, y + 1.11, 0)
    laserLine.position.set(0, y + 0.58, 0)
    laserLine.scale.set(1.3, 0.72, 1)
  }
  updateHeight(beltTopY)

  return { group, laserLine, frameMat, accentMat, updateHeight }
}

/**
 * Helper to normalize a loaded GLTF prop so its largest horizontal span equals `targetSpan`
 * and its bottom rests cleanly at local `y = 0`.
 */
function normalizePropModel(
  root: THREE.Object3D,
  targetSpan: number,
): { wrapper: THREE.Group; height: number } {
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)
  const maxHoriz = Math.max(size.x, size.z, 0.001)
  const s = targetSpan / maxHoriz

  const wrapper = new THREE.Group()
  root.scale.setScalar(s)
  root.position.set(-center.x * s, -box.min.y * s, -center.z * s)
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh
      m.castShadow = true
      m.receiveShadow = true
    }
  })
  wrapper.add(root)
  return { wrapper, height: size.y * s }
}

/**
 * Optimized 3D SKS Wirecraft Factory Line:
 *  - Exact forward-kinematic FBX Robotic Arm with 7-stage pick/pause/carry/place/release choreography
 *  - Optimized indexed GLB conveyor assembly (`belt-assembly-line.glb`, 6.89 MB vs 14.42 MB STL, 6× fewer vertices)
 *    with lightweight 12-triangle shadow proxy and flush runway clearances (zero Z-fighting or door clipping)
 *  - 3 unique free CC0 Poly Haven PBR `.gltf` items entering smoothly before doors seal shut
 *  - Exact 4.61:1 corrugated white 40ft ISO container scaled & centered onto home-ship.avif's center bay
 */
export function mountFactoryLine3D(canvas: HTMLCanvasElement): FactoryLine3DHandle {
  const parent = (canvas.parentElement || document.body) as HTMLElement
  let destroyed = false
  let visible = true
  let rafId = 0
  let targetProgress = 0
  let currentProgress = 0
  let cachedShipFrac = 0.282
  let lastRenderedOpacity = 1

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, window.innerWidth <= 991 ? 1.5 : 1.75),
  )
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.22
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 250)
  camera.position.set(-4.6, 3.3, 5.4)
  camera.lookAt(-2.1, 1.35, -0.3)

  // Lighting
  scene.add(new THREE.HemisphereLight('#ffffff', '#1e293b', 0.9))

  const keyLight = new THREE.DirectionalLight('#fff8f0', 2.35)
  keyLight.position.set(5, 13, 9)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(512, 512)
  keyLight.shadow.camera.near = 1
  keyLight.shadow.camera.far = 45
  keyLight.shadow.camera.left = -20
  keyLight.shadow.camera.right = 20
  keyLight.shadow.camera.top = 12
  keyLight.shadow.camera.bottom = -12
  keyLight.shadow.bias = -0.0004
  scene.add(keyLight)

  const fillLight = new THREE.DirectionalLight('#cfe0ff', 0.95)
  fillLight.position.set(-8, 6, -4)
  scene.add(fillLight)

  const rimLight = new THREE.DirectionalLight('#ff5500', 1.5)
  rimLight.position.set(-4, 4, -7)
  scene.add(rimLight)

  const colStudio = new THREE.Color('#f4f5f7')
  const colMid = new THREE.Color('#111318')
  const colDock = new THREE.Color('#0c0c0c')
  const activeBg = new THREE.Color('#f4f5f7')
  scene.background = null

  const worldGroup = new THREE.Group()
  scene.add(worldGroup)

  // Ground plane + subtle industrial grid
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#e5e7eb',
    roughness: 0.88,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 44), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(9, -0.005, 0)
  floor.receiveShadow = true
  worldGroup.add(floor)

  const grid = new THREE.GridHelper(64, 48, '#cbd5e1', '#d8dee6')
  grid.position.set(9, 0.0, 0)
  ;(grid.material as THREE.Material).transparent = true
  ;(grid.material as THREE.Material).opacity = 0.42
  worldGroup.add(grid)

  // Dynamic calibrated dimensions (updated seamlessly on FBX / GLB load!)
  let beltZ = 0.0
  let beltTopY = 1.15
  let pickWorldPos = new THREE.Vector3(-3.33, 1.15, -1.28)
  let placeWorldPos = new THREE.Vector3(-1.95, 1.15, 0.0)
  let heroHalfH = 0.08

  // ── Pickup Workstation Pedestal (aligned strictly beneath PICK_GRAB tip) ──
  const pedestalGroup = new THREE.Group()
  const pedMat = new THREE.MeshStandardMaterial({
    color: '#252b34',
    metalness: 0.72,
    roughness: 0.34,
  })
  const pedTopMat = new THREE.MeshStandardMaterial({
    color: '#ff5500',
    metalness: 0.35,
    roughness: 0.38,
  })
  const pedColumn = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.0, 0.92), pedMat)
  pedColumn.castShadow = true
  pedColumn.receiveShadow = true
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.055, 1.06), pedTopMat)
  pedTop.castShadow = true
  pedTop.receiveShadow = true
  pedestalGroup.add(pedColumn, pedTop)
  worldGroup.add(pedestalGroup)

  // ── Conveyor Line Assembly (1 indexed GLB CAD unit + 1 seamless runway extension) ──
  const conveyorAssembly = new THREE.Group()
  worldGroup.add(conveyorAssembly)

  const beltTex = createBeltTexture()
  const beltDeckMat = new THREE.MeshStandardMaterial({
    map: beltTex,
    roughness: 0.72,
    metalness: 0.14,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const railMat = new THREE.MeshStandardMaterial({
    color: '#64748b',
    metalness: 0.85,
    roughness: 0.25,
  })
  const legMat = new THREE.MeshStandardMaterial({
    color: '#1e242d',
    metalness: 0.78,
    roughness: 0.35,
  })
  const conveyorMat = new THREE.MeshStandardMaterial({
    color: '#2c333d',
    metalness: 0.72,
    roughness: 0.34,
  })

  // Runway container (starts flush at discharge end of GLB machine -> stops cleanly before container door hinges)
  const runwayGroup = new THREE.Group()
  conveyorAssembly.add(runwayGroup)

  const RUNWAY_START_X = 2.0
  const RUNWAY_END_X = 19.8
  const RUNWAY_LEN = RUNWAY_END_X - RUNWAY_START_X

  const runwayDeck = new THREE.Mesh(new THREE.BoxGeometry(RUNWAY_LEN, 0.08, 0.92), beltDeckMat)
  runwayDeck.receiveShadow = true
  runwayDeck.castShadow = true
  runwayGroup.add(runwayDeck)

  const railGeo = new THREE.BoxGeometry(RUNWAY_LEN, 0.12, 0.06)
  const railBack = new THREE.Mesh(railGeo, railMat)
  const railFront = railBack.clone()
  runwayGroup.add(railBack, railFront)

  // Clean support stanchions along runway
  const stanchions: THREE.Mesh[] = []
  for (let x = RUNWAY_START_X + 1.4; x <= RUNWAY_END_X - 1.0; x += 3.6) {
    const legGeo = new THREE.BoxGeometry(0.14, 1.0, 0.88)
    const leg = new THREE.Mesh(legGeo, legMat)
    leg.castShadow = true
    leg.receiveShadow = true
    leg.userData.x = x
    stanchions.push(leg)
    runwayGroup.add(leg)
  }

  // Thin belt surface overlay fitted strictly inside the real GLB conveyor bed (zero overhang / Z-fighting)
  const stlBeltOverlay = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.016, 0.72), beltDeckMat)
  stlBeltOverlay.receiveShadow = true
  conveyorAssembly.add(stlBeltOverlay)

  // Lightweight 12-triangle shadow proxy inside the conveyor frame (saves 302k tris per shadow pass!)
  const stlShadowProxyMat = new THREE.MeshBasicMaterial({ color: '#1b2028' })
  const stlShadowBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), stlShadowProxyMat)
  stlShadowBox.castShadow = true
  stlShadowBox.visible = false
  conveyorAssembly.add(stlShadowBox)

  // Open-door corrugated white 40ft ISO shipping container receiving all 3 products directly inside
  const whiteContainer = createWhiteShippingContainer(beltTopY)
  conveyorAssembly.add(whiteContainer.group)

  // QC Continuity Laser Scanner Arch
  const qc = createQcScannerArch(beltTopY)
  qc.group.position.set(8.6, 0, 0)
  conveyorAssembly.add(qc.group)

  // Single indexed GLB conveyor mesh holder + exact measured raw dimensions
  let conveyorMesh: THREE.Object3D | null = null
  let stlTopRawY = 852.46
  let stlRawLen = 2605.86 // raw Z span before PI/2 Y-rotation
  let stlRawWidth = 593.96 // raw X span before PI/2 Y-rotation

  const syncGeometryHeights = () => {
    // 1. Align pickup pedestal top flush beneath PCB rest bottom
    const pedTopY = Math.max(0.2, pickWorldPos.y - heroHalfH)
    pedColumn.scale.set(1, Math.max(0.15, pedTopY - 0.055), 1)
    pedColumn.position.set(pickWorldPos.x, (pedTopY - 0.055) / 2, pickWorldPos.z)
    pedTop.position.set(pickWorldPos.x, pedTopY - 0.0275, pickWorldPos.z)

    // 2. Align conveyor assembly centerline & exact belt surface height beneath PLACE_DROP tip
    conveyorAssembly.position.set(0, 0, beltZ)
    const s = beltTopY / Math.max(100, stlTopRawY)
    const stlScaledLen = stlRawLen * s
    const stlScaledWidth = stlRawWidth * s
    const stlCenterX = placeWorldPos.x + 1.4
    const beltDeckTopY = beltTopY + 0.012

    if (conveyorMesh) {
      conveyorMesh.scale.setScalar(s)
      conveyorMesh.position.set(stlCenterX, 0, 0)
      stlShadowBox.visible = true
      stlShadowBox.scale.set(stlScaledLen * 0.96, beltTopY * 0.82, stlScaledWidth * 0.84)
      stlShadowBox.position.set(stlCenterX, beltTopY * 0.42, 0)
    }

    // Fit belt overlay strictly inside the GLB conveyor bed (top surface = beltTopY + 0.012)
    stlBeltOverlay.scale.set(
      Math.max(0.1, (stlScaledLen - 0.12) / 4.0),
      1,
      Math.max(0.1, (stlScaledWidth * 0.76) / 0.72),
    )
    stlBeltOverlay.position.set(stlCenterX, beltDeckTopY - 0.008, 0)

    // Butt-join runway flush at GLB discharge end, stopping 0.12 before container mouth for door clearance
    const rStart = stlCenterX + stlScaledLen / 2 - 0.02
    const rEnd = RUNWAY_END_X - 0.12
    const rLen = Math.max(0.5, rEnd - rStart)
    const rMid = (rStart + rEnd) / 2
    runwayDeck.scale.set(rLen / RUNWAY_LEN, 1, 1)
    runwayDeck.position.set(rMid, beltDeckTopY - 0.04, 0)
    railBack.scale.set(rLen / RUNWAY_LEN, 1, 1)
    railFront.scale.set(rLen / RUNWAY_LEN, 1, 1)
    railBack.position.set(rMid, beltDeckTopY + 0.04, -0.49)
    railFront.position.set(rMid, beltDeckTopY + 0.04, 0.49)

    stanchions.forEach((leg) => {
      const lx = leg.userData.x as number
      leg.visible = lx > rStart + 0.4 && lx < rEnd - 0.5
      leg.scale.set(1, Math.max(0.2, beltDeckTopY - 0.08), 1)
      leg.position.set(lx, (beltDeckTopY - 0.08) / 2, 0)
    })

    // Exact 0.12 unit clearance so swinging rear doors NEVER clip the belt or side rails; interior floor flush at beltDeckTopY
    whiteContainer.updateAt(RUNWAY_END_X, beltDeckTopY)
    qc.updateHeight(beltDeckTopY)
  }
  syncGeometryHeights()

  // ── 3 UNIQUE CC0 Poly Haven Prop Items (Zero duplicates, zero wrapping!) ──
  const prop1Group = new THREE.Group() // Hero PCB: circuit_board (picked by robot arm!)
  const prop2Group = new THREE.Group() // Electrical / PDU Box: utility_box_01
  const prop3Group = new THREE.Group() // Export Parts Bin: industrial_pastic_container
  worldGroup.add(prop1Group, prop2Group, prop3Group)

  // Clean robot container positioned behind belt head, facing +Z (rotation.y = Math.PI)
  const robotContainer = new THREE.Group()
  robotContainer.position.set(-1.95, 0, -1.28)
  robotContainer.rotation.y = Math.PI
  worldGroup.add(robotContainer)

  const joints: Record<string, JointRest> = {}
  let tipSocket: THREE.Object3D | null = null
  let armReady = false

  const applyArmPose = (tz: number, sx: number, ex: number, wz: number, jawOpen: number) => {
    const base = joints['robot_arm']
    const sh = joints['robot_arm_large']
    const el = joints['Robot_arm_2']
    const wr = joints['robot_arm_end']
    const h1 = joints['Grabber_hand_1']
    const h2 = joints['Grabber_hand_2']
    if (base) base.obj.rotation.z = base.rz + tz
    if (sh) sh.obj.rotation.x = sh.rx + sx
    if (el) el.obj.rotation.x = el.rx + ex
    if (wr) wr.obj.rotation.z = wr.rz + wz
    if (h1) h1.obj.position.x = h1.px - jawOpen
    if (h2) h2.obj.position.x = h2.px + jawOpen
    robotContainer.updateMatrixWorld(true)
  }

  const texLoader = new THREE.TextureLoader()
  const fbxLoader = new FBXLoader()
  const gltfLoader = new GLTFLoader()

  const loadedTextures: THREE.Texture[] = [envTex, beltTex, whiteContainer.tex]
  const loadedGeos: THREE.BufferGeometry[] = []
  const loadedMats: THREE.Material[] = [
    floorMat,
    pedMat,
    pedTopMat,
    beltDeckMat,
    railMat,
    legMat,
    conveyorMat,
    stlShadowProxyMat,
    qc.frameMat,
    qc.accentMat,
    ...whiteContainer.mats,
  ]

  // Load real FBX Industrial Robotic Arm + PBR textures
  const colorTex = texLoader.load(assetUrl('models/robot-arm/color.webp'))
  colorTex.colorSpace = THREE.SRGBColorSpace
  const normalTex = texLoader.load(assetUrl('models/robot-arm/normal.webp'))
  const roughTex = texLoader.load(assetUrl('models/robot-arm/roughness.webp'))
  loadedTextures.push(colorTex, normalTex, roughTex)

  const armMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    normalMap: normalTex,
    roughnessMap: roughTex,
    metalness: 0.48,
    roughness: 0.52,
  })
  loadedMats.push(armMat)

  // Materials faded cleanly during Act 3 dock dissolve (zero 1-frame pop!)
  const upstreamMats: THREE.Material[] = [
    conveyorMat,
    beltDeckMat,
    railMat,
    legMat,
    pedMat,
    pedTopMat,
    armMat,
    qc.frameMat,
    qc.accentMat,
    stlShadowProxyMat,
  ]
  let prevUpstreamTransparent = false

  const setUpstreamFade = (opacity: number) => {
    const isTransparent = opacity < 0.999
    if (isTransparent !== prevUpstreamTransparent) {
      prevUpstreamTransparent = isTransparent
      for (const m of upstreamMats) {
        m.transparent = isTransparent
        m.depthWrite = !isTransparent
        m.needsUpdate = true
      }
    }
    for (const m of upstreamMats) {
      m.opacity = opacity
    }
    const vis = opacity > 0.01
    runwayGroup.visible = vis
    stlBeltOverlay.visible = vis
    qc.group.visible = vis
    pedestalGroup.visible = vis
    robotContainer.visible = vis
    if (conveyorMesh) conveyorMesh.visible = vis
    stlShadowBox.visible = vis && conveyorMesh !== null
  }

  const clock = new THREE.Clock()

  fbxLoader.load(
    assetUrl('models/robot-arm/industrial-robot-arm.fbx'),
    (fbx) => {
      if (destroyed) return
      fbx.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh
          m.material = armMat
          m.castShadow = true
          m.receiveShadow = true
        }
        if (child.name) {
          joints[child.name] = {
            obj: child,
            rx: child.rotation.x,
            ry: child.rotation.y,
            rz: child.rotation.z,
            px: child.position.x,
            py: child.position.y,
            pz: child.position.z,
          }
        }
      })

      fbx.updateMatrixWorld(true)
      const fullBox = new THREE.Box3().setFromObject(fbx)
      const fullSize = new THREE.Vector3()
      fullBox.getSize(fullSize)
      const S = 3.2 / Math.max(0.001, fullSize.y)

      // Center on base cylinder so turret pivots around exact base axis
      const baseMesh = joints['robot_arm_base']?.obj
      const baseCtr = new THREE.Vector3()
      if (baseMesh) {
        new THREE.Box3().setFromObject(baseMesh).getCenter(baseCtr)
      } else {
        fullBox.getCenter(baseCtr)
      }
      fbx.scale.setScalar(S)
      fbx.position.set(-baseCtr.x * S, -fullBox.min.y * S, -baseCtr.z * S)
      robotContainer.add(fbx)
      robotContainer.updateMatrixWorld(true)

      // Attach exact tipSocket at inner finger pad height between Grabber_hand_1 & Grabber_hand_2
      const grab = joints['Grabber']?.obj
      const h1 = joints['Grabber_hand_1']?.obj
      const h2 = joints['Grabber_hand_2']?.obj
      if (grab && h1 && h2) {
        const b1 = new THREE.Box3().setFromObject(h1)
        const b2 = new THREE.Box3().setFromObject(h2)
        const restTipW = new THREE.Vector3(
          (b1.min.x + b2.max.x) / 2,
          Math.min(b1.min.y, b2.min.y) + 0.025,
          (b1.min.z + b2.max.z) / 2,
        )
        tipSocket = new THREE.Object3D()
        tipSocket.position.copy(restTipW.applyMatrix4(grab.matrixWorld.clone().invert()))
        grab.add(tipSocket)

        // Calibrate exact zero-gap pick/place world poses (matching Stage 2 & Stage 5 joint angles!)
        applyArmPose(-Math.PI / 2, -0.3, 0.14, 0, 0)
        tipSocket.getWorldPosition(pickWorldPos)

        applyArmPose(0, -0.3, 0.14, 0, 0)
        tipSocket.getWorldPosition(placeWorldPos)

        beltZ = placeWorldPos.z
        beltTopY = Math.max(0.75, placeWorldPos.y - Math.max(0.025, heroHalfH * 0.55) - 0.016)
        syncGeometryHeights()
      }
      armReady = true
      applyFrame(currentProgress, clock.getElapsedTime())
      renderer.render(scene, camera)
    },
    undefined,
    (err) => console.warn('[FactoryLine3D] FBX load error:', err),
  )

  // Load compact indexed GLB conveyor assembly (pre-oriented legs-down, normals precomputed!)
  gltfLoader.load(
    assetUrl('models/conveyor/belt-assembly-line.glb'),
    (gltf) => {
      if (destroyed) return
      const root = gltf.scene
      root.updateMatrixWorld(true)
      const bb = new THREE.Box3().setFromObject(root)
      const size = new THREE.Vector3()
      bb.getSize(size)
      stlRawWidth = Math.max(1, size.x)
      stlTopRawY = Math.max(1, size.y)
      stlRawLen = Math.max(1, size.z)

      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh
          m.material = conveyorMat
          // Disable expensive 302k-tri shadow cast (handled by 12-tri stlShadowBox proxy!)
          m.castShadow = false
          m.receiveShadow = true
          if (m.geometry) loadedGeos.push(m.geometry)
        }
      })

      root.rotation.y = Math.PI / 2 // Runs left-to-right along +X
      conveyorMesh = root
      conveyorAssembly.add(root)
      syncGeometryHeights()
      applyFrame(currentProgress, clock.getElapsedTime())
      renderer.render(scene, camera)
    },
    undefined,
    (err) => console.warn('[FactoryLine3D] Conveyor GLB load error:', err),
  )

  // Load 3 UNIQUE free CC0 Poly Haven PBR GLTF models
  gltfLoader.load(
    assetUrl('models/props/circuit_board/circuit_board_1k.gltf'),
    (gltf) => {
      if (destroyed) return
      const { wrapper, height } = normalizePropModel(gltf.scene, 0.54)
      heroHalfH = Math.max(0.035, height * 0.5)
      prop1Group.add(wrapper)
      if (armReady) {
        beltTopY = Math.max(0.75, placeWorldPos.y - Math.max(0.025, heroHalfH * 0.55) - 0.016)
        syncGeometryHeights()
      }
      applyFrame(currentProgress, clock.getElapsedTime())
      renderer.render(scene, camera)
    },
    undefined,
    (err) => console.warn('[FactoryLine3D] circuit_board load error:', err),
  )

  gltfLoader.load(
    assetUrl('models/props/utility_box_01/utility_box_01_1k.gltf'),
    (gltf) => {
      if (destroyed) return
      const { wrapper } = normalizePropModel(gltf.scene, 0.58)
      prop2Group.add(wrapper)
      applyFrame(currentProgress, clock.getElapsedTime())
      renderer.render(scene, camera)
    },
    undefined,
    (err) => console.warn('[FactoryLine3D] utility_box_01 load error:', err),
  )

  gltfLoader.load(
    assetUrl('models/props/industrial_pastic_container/industrial_pastic_container_1k.gltf'),
    (gltf) => {
      if (destroyed) return
      const { wrapper } = normalizePropModel(gltf.scene, 0.66)
      prop3Group.add(wrapper)
      applyFrame(currentProgress, clock.getElapsedTime())
      renderer.render(scene, camera)
    },
    undefined,
    (err) => console.warn('[FactoryLine3D] industrial_pastic_container load error:', err),
  )

  // Reusable vectors
  const camPos = new THREE.Vector3()
  const lookTarget = new THREE.Vector3()
  const liveTipW = new THREE.Vector3()
  const heroItemLocal = new THREE.Vector3()
  const heroItemW = new THREE.Vector3()
  const containerCenterLocal = new THREE.Vector3()
  const containerCenterW = new THREE.Vector3()

  const applyFrame = (p: number, timeSec: number): number => {
    const beltSurfaceY = beltTopY + 0.016

    // Smooth studio -> dark industrial dock -> late transparent dissolve over the real 3D ocean ship
    const darkMix = smoothstep(0.32, 0.48, p)
    const dockMix = smoothstep(0.74, 0.88, p)
    const dissolve = smoothstep(0.905, 0.955, p)
    const bgAlpha = 1 - dissolve
    activeBg.copy(colStudio).lerp(colMid, darkMix).lerp(colDock, dockMix)
    renderer.setClearColor(activeBg, bgAlpha)
    floorMat.color.set('#e5e7eb').lerp(new THREE.Color('#0b0d11'), darkMix)
    floorMat.roughness = lerp(0.88, 0.96, darkMix)
    floorMat.metalness = lerp(0.08, 0.02, darkMix)
    floorMat.opacity = 1 - dissolve
    floor.visible = floorMat.opacity > 0.01
    ;(grid.material as THREE.Material).opacity = lerp(0.42, 0.16, darkMix) * (1 - dissolve)

    // Smoothly fade all upstream factory gear after doors seal so there is ZERO 1-frame pop
    setUpstreamFade(1 - smoothstep(0.905, 0.955, p))

    // Swing white shipping container doors smoothly shut right behind the placed product (p: 0.85 -> 0.905)
    const doorsOpen = 1 - smoothstep(0.85, 0.905, p)
    whiteContainer.setDoorsOpen(doorsOpen)

    // Late, silky cross-fade directly into home-ship.avif's exact center white container bay
    const stageFade = 1 - smoothstep(0.965, 1.0, p)
    if (Math.abs(stageFade - lastRenderedOpacity) > 0.002) {
      lastRenderedOpacity = stageFade
      canvas.style.opacity = String(stageFade)
    }

    // ── 7-Stage Clip-Free Mechanical Pick-and-Place Choreography (p: 0.00 -> 0.39) ──
    let tz = 0
    let sx = 0.16
    let ex = -0.14
    const wz = 0
    let jawOpen = 0.038

    if (p < 0.05) {
      // Stage 1: Approach pickup pedestal (hover high, jaws wide open)
      const t = smoothstep(0.0, 0.05, p)
      tz = lerp(-0.45, -Math.PI / 2, t)
      sx = lerp(0.08, -0.04, t)
      ex = lerp(-0.08, -0.04, t)
      jawOpen = 0.038
    } else if (p < 0.11) {
      // Stage 2: Lower smoothly around Hero Item #1 (circuit_board) with jaws open
      const t = smoothstep(0.05, 0.11, p)
      tz = -Math.PI / 2
      sx = lerp(-0.04, -0.3, t)
      ex = lerp(-0.04, 0.14, t)
      jawOpen = 0.038
    } else if (p < 0.15) {
      // Stage 3: Hold arm stationary at pickWorldPos while jaws clamp shut
      const t = smoothstep(0.11, 0.15, p)
      tz = -Math.PI / 2
      sx = -0.3
      ex = 0.14
      jawOpen = lerp(0.038, -0.004, t)
    } else if (p < 0.25) {
      // Stage 4: Smooth high parabolic lift + 90° turret slew over conveyor belt
      const t = smoothstep(0.15, 0.25, p)
      const lift = Math.sin(t * Math.PI)
      tz = lerp(-Math.PI / 2, 0, t)
      sx = lerp(-0.3, -0.04, t) + lift * 0.22
      ex = lerp(0.14, -0.04, t) - lift * 0.14
      jawOpen = -0.004
    } else if (p < 0.31) {
      // Stage 5: Lower straight down to exact placeWorldPos on conveyor deck
      const t = smoothstep(0.25, 0.31, p)
      tz = 0
      sx = lerp(-0.04, -0.3, t)
      ex = lerp(-0.04, 0.14, t)
      jawOpen = -0.004
    } else if (p < 0.34) {
      // Stage 6: Release pause — hold arm completely still while jaws open
      const t = smoothstep(0.31, 0.34, p)
      tz = 0
      sx = -0.3
      ex = 0.14
      jawOpen = lerp(-0.004, 0.038, t)
    } else if (p < 0.39) {
      // Stage 7: Retract arm smoothly upward once jaws clear PCB
      const t = smoothstep(0.34, 0.39, p)
      tz = 0
      sx = lerp(-0.3, 0.16, t)
      ex = lerp(0.14, -0.14, t)
      jawOpen = 0.038
    } else {
      // Gentle ready hover above belt head while conveyor runs
      tz = 0
      sx = 0.16 + Math.sin(timeSec * 1.2) * 0.014
      ex = -0.14 - Math.sin(timeSec * 1.2) * 0.014
      jawOpen = 0.038
    }

    if (armReady) {
      applyArmPose(tz, sx, ex, wz, jawOpen)
    }

    // ── Continuous Center-Tracked Conveyor Ride (Zero Empty Belt, Zero Belt Clipping!) ──
    const rideT = clamp01((p - 0.36) / 0.52)
    const x1 = lerp(placeWorldPos.x, RUNWAY_END_X + 1.8, rideT)
    const hideInsideX = RUNWAY_END_X + 1.25
    const gripOffsetY = Math.max(0.025, heroHalfH * 0.55)

    // Item 1: circuit_board (hero placed product — always tracked dead-center from release straight into container!)
    if (p < 0.15) {
      prop1Group.visible = true
      prop1Group.position.set(pickWorldPos.x, Math.max(0.2, pickWorldPos.y - heroHalfH), pickWorldPos.z)
      prop1Group.rotation.set(0, -Math.PI / 2, 0)
    } else if (p < 0.31 && tipSocket) {
      prop1Group.visible = true
      tipSocket.getWorldPosition(liveTipW)
      prop1Group.position.set(liveTipW.x, liveTipW.y - gripOffsetY, liveTipW.z)
      prop1Group.rotation.set(0, lerp(-Math.PI / 2, 0, smoothstep(0.15, 0.25, p)), 0)
    } else {
      prop1Group.visible = x1 < hideInsideX
      prop1Group.position.set(x1, beltSurfaceY, beltZ)
      prop1Group.rotation.set(0, 0, 0)
    }

    // Companion Item 2: utility_box_01 (leads cleanly ahead so conveyor is always lively ahead of placed part)
    const x2 = x1 + 4.8
    prop2Group.visible = x2 >= placeWorldPos.x + 1.2 && x2 < hideInsideX
    prop2Group.position.set(x2, beltSurfaceY, beltZ)
    prop2Group.rotation.set(0, Math.PI / 2, 0)

    // Companion Item 3: industrial_pastic_container (trails cleanly behind once robot arm retracts)
    const x3 = x1 - 4.8
    prop3Group.visible = p >= 0.42 && x3 >= placeWorldPos.x + 0.4 && x3 < hideInsideX
    prop3Group.position.set(x3, beltSurfaceY, beltZ)
    prop3Group.rotation.set(0, 0, 0)

    // Conveyor belt texture UV moves smoothly once jaws clear at p=0.36
    beltTex.offset.x = -(rideT * 8.6 + (p >= 0.36 && p < 0.9 ? timeSec * 0.08 : 0))

    // QC Laser pulse (fades cleanly alongside upstream fade)
    ;(qc.laserLine.material as THREE.MeshBasicMaterial).opacity =
      (0.16 + Math.abs(Math.sin(timeSec * 3.4)) * 0.22) * (1 - dissolve)

    // ── Portrait-Aware 3-Act Camera: Center-Tracks Placed Part -> Exact (50%, 50%) Ship-Bay Lock ──
    const aspect = camera.aspect || 16 / 9
    const pullback = aspect < 1 ? Math.min(1.58, 1.0 / Math.max(0.62, aspect)) : aspect < 1.3 ? 1.18 : 1.0
    const yLift = 1 + (pullback - 1) * 0.45
    const portraitBiasY = aspect < 1 ? -0.25 : 0

    if (p <= 0.37) {
      // Act 1: 3/4 view framing robot arm pick-and-place, converging smoothly onto placeWorldPos
      const t = smoothstep(0.0, 0.37, p)
      worldGroup.rotation.y = 0
      camPos.set(
        lerp(-4.5, placeWorldPos.x, t),
        lerp(3.25, 2.85, t) * yLift,
        lerp(5.1, 5.4, t) * pullback,
      )
      lookTarget.set(
        lerp(-2.35, placeWorldPos.x, t),
        lerp(1.25, beltSurfaceY - 0.35, t) + portraitBiasY,
        lerp(-0.55, beltZ, t),
      )
    } else if (p <= 0.74) {
      // Act 2: Placed circuit board stays DEAD CENTER horizontally throughout the entire conveyor journey!
      worldGroup.rotation.y = 0
      camPos.set(x1, 2.85 * yLift, 5.4 * pullback)
      lookTarget.set(x1, beltSurfaceY - 0.35 + portraitBiasY, beltZ)
    } else {
      // Act 3 (Later & Exact): Transform worldGroup BEFORE computing exact world coords so zero +/-beltZ shift!
      const flip = smoothstep(0.74, 0.85, p)
      const lockT = smoothstep(0.88, 0.975, p)
      worldGroup.rotation.y = lerp(0, -Math.PI / 2, flip)
      worldGroup.updateMatrixWorld(true)

      const containerMidX = RUNWAY_END_X + CONTAINER_LEN / 2
      heroItemLocal.set(Math.min(x1, RUNWAY_END_X + 0.4), beltSurfaceY, beltZ)
      heroItemW.copy(heroItemLocal).applyMatrix4(worldGroup.matrixWorld)

      containerCenterLocal.set(containerMidX, beltSurfaceY, beltZ)
      containerCenterW.copy(containerCenterLocal).applyMatrix4(worldGroup.matrixWorld)

      // Exact measured pixel width ratio of center white container on home-ship.avif (11.22% of ship width)
      const targetWidthFrac = cachedShipFrac * SHIP_WHITE_CONTAINER_WIDTH_RATIO
      const vFovRad = (camera.fov * Math.PI) / 180
      const visibleWorldW = CONTAINER_WIDTH / Math.max(0.015, targetWidthFrac)
      const visibleWorldH = visibleWorldW / Math.max(0.25, aspect)
      const targetHeightForMatch = visibleWorldH / (2 * Math.tan(vFovRad / 2))
      const clampedMatchH = Math.min(220, Math.max(12, targetHeightForMatch))

      const baseTopHeight = 12.2 * Math.min(1.45, pullback)
      const topHeight = lerp(baseTopHeight, beltSurfaceY + clampedMatchH, lockT)

      const trackX = lerp(heroItemW.x, containerCenterW.x, lockT)
      const trackZ = lerp(heroItemW.z, containerCenterW.z, lockT)

      // Side-offset smoothly blends to exact top-down (trackX, topHeight, trackZ) -> dead center (50%, 50%)!
      camPos.set(
        trackX,
        lerp(2.85 * yLift, topHeight, flip),
        lerp(heroItemW.z + 5.4 * pullback, trackZ, flip),
      )
      lookTarget.set(
        trackX,
        lerp(beltSurfaceY - 0.35 + portraitBiasY, beltSurfaceY, flip),
        trackZ,
      )
    }

    camera.position.copy(camPos)
    const flipUp = smoothstep(0.74, 0.85, p)
    camera.up.set(0, lerp(1, 0, flipUp), lerp(0, -1, flipUp)).normalize()
    camera.lookAt(lookTarget)

    return stageFade
  }

  const resize = () => {
    if (destroyed) return
    const w = Math.max(1, parent.clientWidth || window.innerWidth)
    const h = Math.max(1, parent.clientHeight || window.innerHeight)
    const aspect = w / h
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, window.innerWidth <= 991 ? 1.5 : 1.75),
    )
    renderer.setSize(w, h, false)
    camera.aspect = aspect
    camera.fov =
      aspect < 1
        ? Math.min(58, 36 / Math.pow(Math.max(0.48, aspect), 0.55))
        : aspect < 1.35
          ? 42
          : 36
    camera.updateProjectionMatrix()

    // Cache live ship CSS layout width ratio (offsetWidth is immune to GSAP scale transforms!)
    const shipEl = document.querySelector('.home-why-ship-img') as HTMLElement | null
    const vw = Math.max(1, window.innerWidth)
    const rawFrac = shipEl && shipEl.offsetWidth > 0 ? shipEl.offsetWidth / vw : 0.282
    cachedShipFrac = rawFrac > 0.05 && rawFrac < 1.5 ? rawFrac : 0.282
  }

  let hadNonZeroSize = (parent.clientWidth || 0) > 0 && (parent.clientHeight || 0) > 0
  const ro = new ResizeObserver(() => {
    resize()
    const nowNonZero = (parent.clientWidth || 0) > 0 && (parent.clientHeight || 0) > 0
    if (nowNonZero) {
      hadNonZeroSize = true
      const fade = applyFrame(currentProgress, clock.getElapsedTime())
      if (fade > 0.005) renderer.render(scene, camera)
    } else if (!hadNonZeroSize) {
      hadNonZeroSize = false
    }
  })
  ro.observe(parent)
  resize()

  const ioTarget = canvas.closest('.home-service') || parent
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true
    },
    { rootMargin: '300px' },
  )
  io.observe(ioTarget)

  const tick = () => {
    if (destroyed) return
    rafId = requestAnimationFrame(tick)
    if (!visible) return
    currentProgress += (targetProgress - currentProgress) * 0.14
    const fade = applyFrame(currentProgress, clock.getElapsedTime())
    if (fade > 0.005) renderer.render(scene, camera)
  }
  applyFrame(0, 0)
  renderer.render(scene, camera)
  rafId = requestAnimationFrame(tick)

  const destroy = () => {
    destroyed = true
    cancelAnimationFrame(rafId)
    ro.disconnect()
    io.disconnect()
    loadedGeos.forEach((g) => g.dispose())
    loadedMats.forEach((m) => m.dispose())
    loadedTextures.forEach((t) => t.dispose())
    scene.traverse((obj) => {
      const m = obj as THREE.Mesh
      if (m.geometry && !loadedGeos.includes(m.geometry)) m.geometry.dispose()
      if (m.material) {
        const arr = Array.isArray(m.material) ? m.material : [m.material]
        arr.forEach((mat) => {
          if (!loadedMats.includes(mat)) mat.dispose()
        })
      }
    })
    pmrem.dispose()
    renderer.dispose()
    canvas.style.opacity = ''
  }

  return {
    setProgress: (p: number) => {
      targetProgress = clamp01(p)
    },
    resize,
    destroy,
  }
}

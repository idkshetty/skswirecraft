import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import landAtlas from 'world-atlas/land-110m.json'
import { AIRPORTS, FLIGHTS } from '../../data/unitedCarriersContent'

export interface HeroGlobeHandle {
  start: () => void
  stop: () => void
  resize: (w?: number, h?: number) => void
  destroy: () => void
}

const DEFAULT_CFG = {
  pointSize: 0.005,
  edgeColor: '#ffffff',
  fillColor: '#e2e8f0',
  backOpacity: 0.15,
  pinDotColor: '#F45300',
  arcColor: '#F45300',
  killBack: true,
  pinSize: 0.006,
  pinAltitude: 0.008,
  haloScale: 7.5,
  showArcs: true,
  arcThickness: 0.002,
  arcAltBase: 0.02,
  arcAltMultiplier: 0.01,
  globeRotationX: 0.15,
  globeRotationZ: 0.05,
  initialPhi: 3.36,
  autoRotatePerFrame: 0.0015,
}

function latLngToVec3(latDeg: number, lngDeg: number, radius = 1): THREE.Vector3 {
  const phi = ((90 - latDeg) * Math.PI) / 180
  const theta = ((lngDeg + 180) * Math.PI) / 180
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  )
}

function createSoftDotTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const half = size / 2
  const grad = ctx.createRadialGradient(half, half, half * 0.82, half, half, half)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(half, half, half - 0.5, 0, Math.PI * 2)
  ctx.closePath()
  ctx.fill()
  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  return tex
}

function createHaloTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const half = size / 2
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, 'rgba(255,255,255,0.4)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  return tex
}

function createPointsMaterial(
  colorHex: string,
  size: number,
  backOpacity: number,
  map: THREE.Texture,
  killBack: boolean,
): THREE.PointsMaterial {
  const mat = new THREE.PointsMaterial({
    color: new THREE.Color(colorHex),
    size,
    sizeAttenuation: true,
    depthWrite: false,
    transparent: true,
    map,
    alphaTest: 0,
    opacity: 1,
  })

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCamPos = { value: new THREE.Vector3() }
    shader.uniforms.uBackOpacity = { value: backOpacity }
    shader.defines = shader.defines || {}
    if (killBack) shader.defines.KILL_BACK = 1

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vWorldPos;\nuniform vec3 uCamPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>\nfloat ndv = dot(normalize(uCamPos - vWorldPos), normalize(vWorldPos));\ngl_PointSize *= mix(0.6, 1.0, smoothstep(0.0, 0.25, ndv));`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vWorldPos;\nuniform vec3 uCamPos;\nuniform float uBackOpacity;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec3 viewDir = normalize(uCamPos - vWorldPos);
  vec3 normalDir = normalize(vWorldPos);
  float nd = dot(viewDir, normalDir);
  #ifdef KILL_BACK
    if (nd <= 0.0) discard;
  #else
    diffuseColor.a *= mix(uBackOpacity, 1.0, smoothstep(0.0, 0.25, nd));
  #endif
}`,
      )

    mat.userData.shader = shader
  }
  return mat
}

function decodeLandAtlas() {
  const topo = landAtlas as unknown as Topology<{ land: GeometryCollection }>
  const fc = feature(topo, topo.objects.land)
  const polygons: Float32Array[][] = []
  const geoPolygons: { type: 'Polygon'; coordinates: number[][][] }[] = []

  const flattenRing = (ring: number[][]) => {
    const out = new Float32Array(2 * (ring.length + 1))
    let idx = 0
    for (let i = 0; i < ring.length; i++) {
      out[idx++] = ring[i][0]
      out[idx++] = ring[i][1]
    }
    if (ring.length > 0) {
      out[idx++] = ring[0][0]
      out[idx++] = ring[0][1]
    }
    return out
  }

  const features = 'features' in fc ? fc.features : [fc]
  features.forEach((f) => {
    const g = f.geometry
    if (!g) return
    if (g.type === 'Polygon') {
      polygons.push(g.coordinates.map(flattenRing))
      geoPolygons.push({ type: 'Polygon', coordinates: g.coordinates })
    } else if (g.type === 'MultiPolygon') {
      g.coordinates.forEach((poly) => {
        polygons.push(poly.map(flattenRing))
        geoPolygons.push({ type: 'Polygon', coordinates: poly })
      })
    }
  })

  return { polygons, geoPolygons }
}

const EDGE_WORKER_CODE = `
function wrapLon(lon){ return ((lon + 540) % 360) - 180; }
function sampleEdgeFlat(ring, maxDegStep){
  var out = [];
  var currentDist = 0;
  if (ring.length >= 2) out.push(wrapLon(ring[0]), ring[1]);
  for (var i=0; i<ring.length-2; i+=2){
    var lon1 = ring[i], lat1 = ring[i+1], lon2 = ring[i+2], lat2 = ring[i+3];
    var dLon = lon2 - lon1, lon2n = lon2;
    if (Math.abs(dLon)>180){ lon2n += dLon>0?-360:360; dLon = lon2n - lon1; }
    var dLat = lat2 - lat1;
    var cosLat = Math.cos(((lat1 + lat2) * 0.5) * Math.PI / 180);
    var segLen = Math.sqrt((dLon * cosLat) * (dLon * cosLat) + dLat * dLat);
    var remain = segLen, t = 0;
    while (currentDist + remain >= maxDegStep && segLen > 0) {
      var move = maxDegStep - currentDist;
      t += move / segLen;
      out.push(wrapLon(lon1 + dLon * t), lat1 + dLat * t);
      remain -= move; currentDist = 0;
    }
    currentDist += remain;
  }
  return new Float32Array(out);
}
function lonLatToVec3(lon,lat){
  var phi = (90 - lat) * Math.PI/180, theta = (lon + 180) * Math.PI/180;
  return [-Math.sin(phi)*Math.cos(theta), Math.cos(phi), Math.sin(phi)*Math.sin(theta)];
}
onmessage = function(e){
  var densityDeg = e.data.densityDeg, polysIn = e.data.polysIn, edgeOut = [];
  for (var p=0;p<polysIn.length;p++){
    for (var r=0;r<polysIn[p].length;r++){
      var sampled = sampleEdgeFlat(polysIn[p][r], densityDeg * 0.7);
      for (var i=0;i<sampled.length;i+=2){
        var v = lonLatToVec3(sampled[i], sampled[i+1]);
        edgeOut.push(v[0],v[1],v[2]);
      }
    }
  }
  var arr = new Float32Array(edgeOut);
  postMessage({ ok:true, edge:arr }, [arr.buffer]);
};
`

const FILL_WORKER_CODE = `
var PI=Math.PI;
function wrap180(lon){ return ((lon+540)%360)-180; }
function vec3(lon,lat){
  var phi=(90-lat)*PI/180, th=(lon+180)*PI/180;
  return [-Math.sin(phi)*Math.cos(th), Math.cos(phi), Math.sin(phi)*Math.sin(th)];
}
function unwrapRing(ring, refLon){
  var out=new Array(ring.length), prev=null;
  for(var i=0;i<ring.length;i++){
    var L=ring[i][0], A=ring[i][1], d=L-refLon;
    if(d>180) L-=360; else if(d<-180) L+=360;
    if(prev){ var step=L-prev[0]; if(step>180) L-=360; else if(step<-180) L+=360; }
    out[i]=[L,A]; prev=out[i];
  }
  return out;
}
function pointInRing(pt, ring){
  var x=pt[0], y=pt[1], inside=false, n=ring.length;
  for(var i=0,j=n-1;i<n;j=i++){
    var xi=ring[i][0], yi=ring[i][1], xj=ring[j][0], yj=ring[j][1];
    var denom=yj-yi; if(denom===0) continue;
    if(((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/denom + xi)) inside=!inside;
  }
  return inside;
}
function containsUnwrapped(poly, refLon, lon, lat){
  var rings=poly.coordinates; if(!rings||!rings.length) return false;
  if(!pointInRing([lon,lat], unwrapRing(rings[0], refLon))) return false;
  for(var k=1;k<rings.length;k++) if(pointInRing([lon,lat], unwrapRing(rings[k], refLon))) return false;
  return true;
}
function bbox(r){
  var minLon=1e9,maxLon=-1e9,minLat=90,maxLat=-90;
  for(var i=0;i<r.length;i++){
    var L=r[i][0], A=r[i][1];
    if(L<minLon)minLon=L; if(L>maxLon)maxLon=L; if(A<minLat)minLat=A; if(A>maxLat)maxLat=A;
  }
  return {minLon,maxLon,minLat,maxLat};
}
onmessage=function(e){
  var geos=e.data.geos, step=Math.max(0.2, Math.min(6.0, e.data.tileDeg||1.2)), out=[];
  for(var p=0;p<geos.length;p++){
    var bb=bbox(unwrapRing(geos[p].coordinates[0], 0));
    var refLon=(bb.minLon+bb.maxLon)/2;
    bb=bbox(unwrapRing(geos[p].coordinates[0], refLon));
    for(var lat=Math.floor((bb.minLat-1)/step)*step; lat<=Math.ceil((bb.maxLat+1)/step)*step; lat+=step){
      var odd=Math.round(Math.abs(lat/step))%2;
      var lonStep=step/Math.max(0.15, Math.cos(lat*PI/180));
      for(var lon=Math.floor((bb.minLon-1)/lonStep)*lonStep+(odd?lonStep*0.5:0); lon<=Math.ceil((bb.maxLon+1)/lonStep)*lonStep; lon+=lonStep){
        var llLat=Math.max(-90, Math.min(90, lat));
        if(containsUnwrapped(geos[p], refLon, lon, llLat)){
          var v=vec3(wrap180(lon), llLat);
          out.push(v[0],v[1],v[2]);
        }
      }
    }
  }
  var arr=new Float32Array(out);
  postMessage({ok:true, fill:arr}, [arr.buffer]);
};
`

function runWorker<T>(code: string, payload: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([code], { type: 'application/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)
    worker.onmessage = (e) => {
      URL.revokeObjectURL(url)
      worker.terminate()
      if (e.data?.ok) resolve(e.data)
      else reject(new Error('Worker failed'))
    }
    worker.onerror = (err) => {
      URL.revokeObjectURL(url)
      worker.terminate()
      reject(err)
    }
    worker.postMessage(payload)
  })
}

export function mountHeroGlobe(canvas: HTMLCanvasElement): HeroGlobeHandle {
  const parent = canvas.parentElement
  const vw = window.innerWidth
  const isMobile = vw <= 767
  const isTablet = vw > 767 && vw <= 991
  const cameraZ = isMobile ? 2.7 : isTablet ? 2.8 : 2.23
  const tileDeg = isMobile ? 1.5 : 1.2

  let destroyed = false
  let running = false
  let visible = true
  let rafId = 0

  const width = Math.max(1, parent?.clientWidth || canvas.clientWidth || 800)
  const height = Math.max(1, parent?.clientHeight || canvas.clientHeight || width)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  })
  const maxDpr = window.matchMedia('(pointer: coarse)').matches ? 1.25 : 1.75
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
  renderer.setClearColor(0, 0)
  renderer.setSize(width, height, false)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100)
  camera.position.set(0, 0, cameraZ)

  const labelRenderer = new CSS2DRenderer()
  labelRenderer.setSize(width, height)
  labelRenderer.domElement.style.position = 'absolute'
  labelRenderer.domElement.style.top = '0px'
  labelRenderer.domElement.style.left = '0px'
  labelRenderer.domElement.style.pointerEvents = 'none'
  labelRenderer.domElement.style.zIndex = '4'
  parent?.appendChild(labelRenderer.domElement)

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.enableZoom = false
  controls.enablePan = false
  controls.enabled = !isMobile

  let isInteracting = false
  if (controls.enabled) {
    canvas.setAttribute('data-cursor', 'drag')
    canvas.style.cursor = 'grab'
  }
  const onStart = () => {
    isInteracting = true
    canvas.style.cursor = 'grabbing'
  }
  const onEnd = () => {
    isInteracting = false
    canvas.style.cursor = 'grab'
  }
  controls.addEventListener('start', onStart)
  controls.addEventListener('end', onEnd)

  const globeGroup = new THREE.Group()
  globeGroup.rotation.x = DEFAULT_CFG.globeRotationX
  globeGroup.rotation.z = DEFAULT_CFG.globeRotationZ
  globeGroup.rotation.y = DEFAULT_CFG.initialPhi
  scene.add(globeGroup)

  const occluder = new THREE.Mesh(
    new THREE.SphereGeometry(0.99, 32, 32),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true }),
  )
  occluder.renderOrder = -1
  globeGroup.add(occluder)

  const pointMats: THREE.PointsMaterial[] = []

  ;(async () => {
    try {
      const { polygons, geoPolygons } = decodeLandAtlas()
      const dotTex = createSoftDotTexture(64)
      const edgeMat = createPointsMaterial(
        DEFAULT_CFG.edgeColor,
        DEFAULT_CFG.pointSize,
        DEFAULT_CFG.backOpacity,
        dotTex,
        DEFAULT_CFG.killBack,
      )
      const fillMat = createPointsMaterial(
        DEFAULT_CFG.fillColor,
        Math.max(0.75 * DEFAULT_CFG.pointSize, 0.003),
        DEFAULT_CFG.backOpacity,
        dotTex,
        DEFAULT_CFG.killBack,
      )
      pointMats.push(edgeMat, fillMat)

      const [edgeRes, fillRes] = await Promise.all([
        runWorker<{ edge: Float32Array }>(EDGE_WORKER_CODE, { densityDeg: tileDeg, polysIn: polygons }),
        runWorker<{ fill: Float32Array }>(FILL_WORKER_CODE, { tileDeg, geos: geoPolygons }),
      ])
      if (destroyed) return

      const edgeGeo = new THREE.BufferGeometry()
      edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgeRes.edge, 3))
      globeGroup.add(new THREE.Points(edgeGeo, edgeMat))

      const fillGeo = new THREE.BufferGeometry()
      fillGeo.setAttribute('position', new THREE.BufferAttribute(fillRes.fill, 3))
      globeGroup.add(new THREE.Points(fillGeo, fillMat))
    } catch {
      // safe fallback
    }
  })()

  const haloTex = createHaloTexture(64)
  const pinGeo = new THREE.CylinderGeometry(
    DEFAULT_CFG.pinSize,
    DEFAULT_CFG.pinSize,
    DEFAULT_CFG.pinAltitude,
    12,
    1,
    false,
  )
  pinGeo.rotateX(Math.PI / 2)
  pinGeo.translate(0, 0, DEFAULT_CFG.pinAltitude / 2)
  const pinMat = new THREE.MeshBasicMaterial({ color: DEFAULT_CFG.pinDotColor })
  const haloMat = new THREE.SpriteMaterial({
    color: DEFAULT_CFG.pinDotColor,
    map: haloTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })

  const activeFlights = FLIGHTS.filter((f) => f.status)
  const arrivalData = activeFlights.map((f, idx) => {
    const offset = (0.6180339887 * idx) % 1
    const dist = latLngToVec3(f.startLat, f.startLng).distanceTo(latLngToVec3(f.endLat, f.endLng))
    return {
      to: [f.endLat, f.endLng] as [number, number],
      offset,
      delay: Math.min(0.08, (dist / 1.5) * 0.08),
    }
  })

  const hubs = AIRPORTS.map((airport) => {
    const lat = parseFloat(airport.lat)
    const lng = parseFloat(airport.lng)
    const pos = latLngToVec3(lat, lng, 1.002)
    const g = new THREE.Group()
    g.position.copy(pos)
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize())

    const pin = new THREE.Mesh(pinGeo, pinMat)
    pin.scale.set(airport.size || 1, airport.size || 1, 1)
    g.add(pin)

    const halo = new THREE.Sprite(haloMat)
    const hs = DEFAULT_CFG.pinSize * DEFAULT_CFG.haloScale
    halo.scale.set(hs, hs, 1)
    g.add(halo)

    const d = document.createElement('div')
    d.className = 'globe-label'
    const t = document.createElement('div')
    t.className = 'globe-label-text'
    t.textContent = airport.country
    d.appendChild(t)
    const labelObj = new CSS2DObject(d)
    g.add(labelObj)

    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1, 32),
      new THREE.MeshBasicMaterial({
        color: DEFAULT_CFG.pinDotColor,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    g.add(ringMesh)
    globeGroup.add(g)

    return {
      group: g,
      ringMesh,
      labelObj,
      labelVisible: null as boolean | null,
      arrivingArcs: arrivalData.filter(
        (a) => Math.abs(a.to[0] - lat) < 0.01 && Math.abs(a.to[1] - lng) < 0.01,
      ),
    }
  })

  const uTime = { value: DEFAULT_CFG.initialPhi }
  const arcMat = new THREE.MeshBasicMaterial({
    color: DEFAULT_CFG.arcColor,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  })
  arcMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute float aOffset;\nvarying float vProgress;\nvarying float vOffset;`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvProgress = uv.x;\nvOffset = aOffset;`)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying float vProgress;\nvarying float vOffset;\nuniform float uTime;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float pr = mod(uTime * 2.0 + vOffset, 2.5);
float st = clamp(pr - 1.0, 0.0, 1.0);
float en = clamp(pr, 0.0, 1.0);
if (vProgress < st || vProgress > en) discard;
diffuseColor.a *= smoothstep(st, en + 0.001, vProgress);`,
      )
  }

  activeFlights.forEach((f, idx) => {
    const start = latLngToVec3(f.startLat, f.startLng, 1.002)
    const end = latLngToVec3(f.endLat, f.endLng, 1.002)
    const dist = start.distanceTo(end)
    const alt = DEFAULT_CFG.arcAltBase + Math.min(0.5, dist * DEFAULT_CFG.arcAltMultiplier * 14)
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      const v = new THREE.Vector3().copy(start).lerp(end, t).normalize()
      v.multiplyScalar(1.002 + 4 * alt * t * (1 - t))
      pts.push(v)
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, DEFAULT_CFG.arcThickness, 4, false)
    const offsets = new Float32Array(geo.attributes.position.count)
    offsets.fill(((0.6180339887 * idx) % 1) * 2.5)
    geo.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1))
    globeGroup.add(new THREE.Mesh(geo, arcMat))
  })

  const resize = (w?: number, h?: number) => {
    if (destroyed) return
    const nw = Math.max(1, Math.round(w ?? parent?.clientWidth ?? canvas.clientWidth ?? 1))
    const nh = Math.max(1, Math.round(h ?? parent?.clientHeight ?? canvas.clientHeight ?? nw))
    renderer.setSize(nw, nh, false)
    camera.aspect = nw / nh
    camera.updateProjectionMatrix()
    labelRenderer.setSize(nw, nh)
  }

  const ro = new ResizeObserver((entries) => {
    const cr = entries[entries.length - 1]?.contentRect
    if (cr) resize(cr.width, cr.height)
  })
  if (parent) ro.observe(parent)

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true
    },
    { rootMargin: '120px' },
  )
  if (parent) io.observe(parent)

  let phi = DEFAULT_CFG.initialPhi
  let arcTime = DEFAULT_CFG.initialPhi
  let lastTs = performance.now()
  const worldCenter = new THREE.Vector3()
  const hubPos = new THREE.Vector3()
  const nDir = new THREE.Vector3()
  const vDir = new THREE.Vector3()

  const tick = (now: number) => {
    if (destroyed || !running) return
    rafId = requestAnimationFrame(tick)
    const dt = Math.min(50, now - lastTs)
    lastTs = now
    if (!visible) return

    const step = dt / 16.666
    if (!isInteracting) phi += DEFAULT_CFG.autoRotatePerFrame * step
    arcTime += 0.0028 * step
    uTime.value = arcTime
    globeGroup.rotation.y = phi
    globeGroup.getWorldPosition(worldCenter)

    const cw = Math.max(1, parent?.clientWidth ?? canvas.clientWidth ?? 1)
    const ch = Math.max(1, parent?.clientHeight ?? canvas.clientHeight ?? cw)
    const labelCandidates: { idx: number; ndv: number; sx: number; sy: number }[] = []

    const isCompact = cw < 520
    const minDx = isCompact ? 96 : 76
    const minDy = isCompact ? 30 : 24
    const maxLabels = isCompact ? 5 : 12
    const topPad = isCompact ? 56 : 72

    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i]
      let maxN = 0
      let maxA = 0
      for (let j = 0; j < h.arrivingArcs.length; j++) {
        const arc = h.arrivingArcs[j]
        let pr = (2 * arcTime + 2.5 * arc.offset) % 2.5
        if (pr < 0) pr += 2.5
        const start = 1 + arc.delay - 0.05
        if (pr >= start && pr <= start + 0.5) {
          const p = (pr - start) / 0.5
          const ease = 1 - Math.pow(1 - p, 3)
          const s = 0.02 * ease
          if (s > maxN) {
            maxN = s
            maxA = ease
          }
        }
      }
      if (maxN > 0) {
        const sc = 0.02 + maxN
        h.ringMesh.scale.set(sc, sc, 1)
        h.ringMesh.material.opacity = 1 - maxA
      } else {
        h.ringMesh.material.opacity = 0
      }

      h.group.getWorldPosition(hubPos)
      nDir.subVectors(hubPos, worldCenter).normalize()
      vDir.subVectors(camera.position, hubPos).normalize()
      const ndv = nDir.dot(vDir)
      if (ndv > 0.05) {
        const ndc = hubPos.clone().project(camera)
        const sx = (ndc.x * 0.5 + 0.5) * cw
        const sy = (-ndc.y * 0.5 + 0.5) * ch
        // Avoid floating labels colliding with the top ticker/header strip
        if (sy > topPad && sy < ch - 28) {
          labelCandidates.push({ idx: i, ndv, sx, sy })
        }
      }
    }

    // Prioritize front-most labels and suppress overlapping screen-space boxes
    labelCandidates.sort((a, b) => b.ndv - a.ndv)
    const placed: { sx: number; sy: number }[] = []
    const visibleFlags = new Array<boolean>(hubs.length).fill(false)
    for (const c of labelCandidates) {
      if (placed.length >= maxLabels) break
      const collides = placed.some((p) => Math.abs(p.sx - c.sx) < minDx && Math.abs(p.sy - c.sy) < minDy)
      if (!collides) {
        visibleFlags[c.idx] = true
        placed.push({ sx: c.sx, sy: c.sy })
      }
    }

    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i]
      const show = visibleFlags[i]
      if (h.labelVisible !== show) {
        h.labelVisible = show
        h.labelObj.element.style.opacity = show ? '1' : '0'
        h.labelObj.element.style.filter = show ? 'blur(0px)' : 'blur(4px)'
      }
    }

    pointMats.forEach((m) => {
      if (m.userData.shader) m.userData.shader.uniforms.uCamPos.value.copy(camera.position)
    })

    controls.update()
    renderer.render(scene, camera)
    labelRenderer.render(scene, camera)
  }

  const start = () => {
    if (destroyed || running) return
    running = true
    lastTs = performance.now()
    rafId = requestAnimationFrame(tick)
  }

  const stop = () => {
    running = false
    cancelAnimationFrame(rafId)
  }

  const destroy = () => {
    destroyed = true
    stop()
    ro.disconnect()
    io.disconnect()
    controls.removeEventListener('start', onStart)
    controls.removeEventListener('end', onEnd)
    controls.dispose()
    if (labelRenderer.domElement.parentNode === parent) {
      parent?.removeChild(labelRenderer.domElement)
    }
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose()
      const mat = (obj as THREE.Mesh).material
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
      else if (mat) mat.dispose()
    })
    renderer.dispose()
  }

  // Render an initial frame immediately
  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
  start()

  return { start, stop, resize, destroy }
}

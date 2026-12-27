import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import landAtlas from 'world-atlas/land-110m.json'
import { AIRPORTS, FLIGHTS } from '../../data/unitedCarriersContent'

interface GlobeProps {
  className?: string
}

const GLOBE_CONFIG = {
  pointSize: 0.006,
  edgeColor: '#ffffff',
  fillColor: '#e2e8f0',
  backOpacity: 0.15,
  pinDotColor: '#F45300',
  arcColor: '#F45300',
  killBack: true,
  pinSize: 0.0065,
  pinAltitude: 0.009,
  haloScale: 7.5,
  showArcs: true,
  arcThickness: 0.0022,
  arcAltBase: 0.02,
  arcAltMultiplier: 0.01,
  globeRotationX: 0.15,
  globeRotationZ: 0.05,
  initialPhi: 3.8,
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
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const half = size / 2
  const grad = ctx.createRadialGradient(half, half, half * 0.78, half, half, half)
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
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const half = size / 2
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, 'rgba(255,255,255,0.45)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.12)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  return tex
}

function createGlobePointsMaterial(
  hexColor: string,
  size: number,
  backOpacity: number,
  map: THREE.Texture,
  killBack: boolean,
): THREE.PointsMaterial {
  const mat = new THREE.PointsMaterial({
    color: new THREE.Color(hexColor),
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
        `#include <common>
varying vec3 vWorldPos;
uniform vec3 uCamPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
float ndv = dot(normalize(uCamPos - vWorldPos), normalize(vWorldPos));
gl_PointSize *= mix(0.6, 1.0, smoothstep(0.0, 0.25, ndv));`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vWorldPos;
uniform vec3 uCamPos;
uniform float uBackOpacity;`,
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

function decodeLandAtlas(): { polygons: Float32Array[][]; geoPolygons: { type: 'Polygon'; coordinates: number[][][] }[] } {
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
  for (var i = 0; i < ring.length - 2; i += 2){
    var lon1 = ring[i], lat1 = ring[i+1];
    var lon2 = ring[i+2], lat2 = ring[i+3];
    var dLon = lon2 - lon1, lon2n = lon2;
    if (Math.abs(dLon) > 180){ lon2n += dLon > 0 ? -360 : 360; dLon = lon2n - lon1; }
    var dLat = lat2 - lat1;
    var avgLat = (lat1 + lat2) * 0.5;
    var cosLat = Math.cos(avgLat * Math.PI / 180);
    var segLen = Math.sqrt((dLon * cosLat) * (dLon * cosLat) + dLat * dLat);
    var remain = segLen;
    var t = 0;
    while (currentDist + remain >= maxDegStep && segLen > 0) {
      var move = maxDegStep - currentDist;
      t += move / segLen;
      var lon = lon1 + dLon * t;
      var lat = lat1 + dLat * t;
      out.push(wrapLon(lon), lat);
      remain -= move;
      currentDist = 0;
    }
    currentDist += remain;
  }
  return new Float32Array(out);
}
function lonLatToVec3(lon, lat, r){
  if (r === void 0) r = 1;
  var phi = (90 - lat) * Math.PI / 180;
  var theta = (lon + 180) * Math.PI / 180;
  return [-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
}
onmessage = function(e){
  var densityDeg = e.data.densityDeg, polysIn = e.data.polysIn;
  var edgeOut = [];
  for (var p = 0; p < polysIn.length; p++){
    var poly = polysIn[p];
    for (var r = 0; r < poly.length; r++){
      var sampled = sampleEdgeFlat(poly[r], densityDeg * 0.7);
      for (var i = 0; i < sampled.length; i += 2){
        var v = lonLatToVec3(sampled[i], sampled[i+1], 1);
        edgeOut.push(v[0], v[1], v[2]);
      }
    }
  }
  var arr = new Float32Array(edgeOut);
  postMessage({ ok: true, edge: arr }, [arr.buffer]);
};
`

const FILL_WORKER_CODE = `
var PI = Math.PI;
function wrap180(lon){ return ((lon + 540) % 360) - 180; }
function vec3(lon, lat){
  var phi = (90 - lat) * PI / 180, th = (lon + 180) * PI / 180;
  return [-Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th)];
}
function unwrapRing(ring, refLon){
  var out = new Array(ring.length), prev = null;
  for (var i = 0; i < ring.length; i++){
    var L = ring[i][0], A = ring[i][1];
    var d = L - refLon;
    if (d > 180) L -= 360; else if (d < -180) L += 360;
    if (prev){
      var step = L - prev[0];
      if (step > 180) L -= 360; else if (step < -180) L += 360;
    }
    out[i] = [L, A]; prev = out[i];
  }
  return out;
}
function pointInRing(pt, ring){
  var x = pt[0], y = pt[1], inside = false, n = ring.length;
  for (var i = 0, j = n - 1; i < n; j = i++){
    var xi = ring[i][0], yi = ring[i][1];
    var xj = ring[j][0], yj = ring[j][1];
    var denom = yj - yi; if (denom === 0) continue;
    var inter = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / denom + xi);
    if (inter) inside = !inside;
  }
  return inside;
}
function containsUnwrapped(poly, refLon, lon, lat){
  var rings = poly.coordinates; if (!rings || !rings.length) return false;
  var r0 = unwrapRing(rings[0], refLon);
  var pt = [lon, lat];
  if (!pointInRing(pt, r0)) return false;
  for (var k = 1; k < rings.length; k++){
    var rk = unwrapRing(rings[k], refLon);
    if (pointInRing(pt, rk)) return false;
  }
  return true;
}
function bbox(r){
  var minLon = 1e9, maxLon = -1e9, minLat = 90, maxLat = -90;
  for (var i = 0; i < r.length; i++){
    var L = r[i][0], A = r[i][1];
    if (L < minLon) minLon = L; if (L > maxLon) maxLon = L;
    if (A < minLat) minLat = A; if (A > maxLat) maxLat = A;
  }
  return { minLon, maxLon, minLat, maxLat };
}
onmessage = function(e){
  var geos = e.data.geos, step = Math.max(0.2, Math.min(6.0, e.data.tileDeg || 1.2));
  var out = [];
  for (var p = 0; p < geos.length; p++){
    var r0 = unwrapRing(geos[p].coordinates[0], 0);
    var bb = bbox(r0);
    var refLon = (bb.minLon + bb.maxLon) / 2;
    r0 = unwrapRing(geos[p].coordinates[0], refLon);
    bb = bbox(r0);
    var latStart = Math.floor((bb.minLat - 1) / step) * step;
    var latEnd = Math.ceil((bb.maxLat + 1) / step) * step;
    for (var lat = latStart; lat <= latEnd; lat += step){
      var odd = Math.round(Math.abs(lat / step)) % 2;
      var cosLat = Math.cos(lat * PI / 180);
      var lonStep = step / Math.max(0.15, cosLat);
      var lonStart = Math.floor((bb.minLon - 1) / lonStep) * lonStep + (odd ? lonStep * 0.5 : 0);
      var lonEnd = Math.ceil((bb.maxLon + 1) / lonStep) * lonStep;
      for (var lon = lonStart; lon <= lonEnd; lon += lonStep){
        var llLat = Math.max(-90, Math.min(90, lat));
        if (containsUnwrapped(geos[p], refLon, lon, llLat)){
          var v = vec3(wrap180(lon), llLat);
          out.push(v[0], v[1], v[2]);
        }
      }
    }
  }
  var arr = new Float32Array(out);
  postMessage({ ok: true, fill: arr }, [arr.buffer]);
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
      if (e.data && e.data.ok) resolve(e.data)
      else reject(new Error('Globe worker failed'))
    }
    worker.onerror = (err) => {
      URL.revokeObjectURL(url)
      worker.terminate()
      reject(err)
    }
    worker.postMessage(payload)
  })
}

export const HeroGlobe3D: React.FC<GlobeProps> = ({ className = '' }) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    let destroyed = false
    let isVisible = true
    const w = window.innerWidth
    const isMobile = w <= 767
    const isTablet = w > 767 && w <= 991
    const cameraZ = isMobile ? 2.85 : isTablet ? 2.85 : 2.32
    const tileDeg = isMobile ? 1.65 : 1.25

    const width = Math.max(1, wrap.clientWidth || 720)
    const height = Math.max(1, wrap.clientHeight || 720)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
    renderer.setClearColor(0x000000, 0)
    renderer.setSize(width, height, false)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100)
    camera.position.set(0, 0, cameraZ)

    const labelRenderer = new CSS2DRenderer()
    labelRenderer.setSize(width, height)
    labelRenderer.domElement.style.position = 'absolute'
    labelRenderer.domElement.style.inset = '0'
    labelRenderer.domElement.style.pointerEvents = 'none'
    wrap.appendChild(labelRenderer.domElement)

    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.enableZoom = false
    controls.enablePan = false
    controls.enabled = !isMobile

    let isInteracting = false
    controls.addEventListener('start', () => {
      isInteracting = true
    })
    controls.addEventListener('end', () => {
      isInteracting = false
    })

    const globeGroup = new THREE.Group()
    globeGroup.rotation.x = GLOBE_CONFIG.globeRotationX
    globeGroup.rotation.z = GLOBE_CONFIG.globeRotationZ
    globeGroup.rotation.y = GLOBE_CONFIG.initialPhi
    scene.add(globeGroup)

    // Invisible occlusion sphere for back-face depth culling
    const occluder = new THREE.Mesh(
      new THREE.SphereGeometry(0.99, 32, 32),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true }),
    )
    occluder.renderOrder = -1
    globeGroup.add(occluder)

    const pointMats: THREE.PointsMaterial[] = []

    // Build continent dots from bundled world-atlas TopoJSON
    ;(async () => {
      try {
        const { polygons, geoPolygons } = decodeLandAtlas()
        const dotTex = createSoftDotTexture(64)
        const edgeMat = createGlobePointsMaterial(
          GLOBE_CONFIG.edgeColor,
          GLOBE_CONFIG.pointSize,
          GLOBE_CONFIG.backOpacity,
          dotTex,
          GLOBE_CONFIG.killBack,
        )
        const fillMat = createGlobePointsMaterial(
          GLOBE_CONFIG.fillColor,
          Math.max(GLOBE_CONFIG.pointSize * 0.78, 0.0035),
          GLOBE_CONFIG.backOpacity,
          dotTex,
          GLOBE_CONFIG.killBack,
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
        // graceful no-op if worker fails
      }
    })()

    // 25 Hub Pins + Halos + Arrival Pulse Rings + CSS2D Country Labels
    const haloTex = createHaloTexture(64)
    const pinGeo = new THREE.CylinderGeometry(
      GLOBE_CONFIG.pinSize,
      GLOBE_CONFIG.pinSize,
      GLOBE_CONFIG.pinAltitude,
      12,
      1,
      false,
    )
    pinGeo.rotateX(Math.PI / 2)
    pinGeo.translate(0, 0, GLOBE_CONFIG.pinAltitude / 2)
    const pinMat = new THREE.MeshBasicMaterial({ color: GLOBE_CONFIG.pinDotColor })
    const haloMat = new THREE.SpriteMaterial({
      color: GLOBE_CONFIG.pinDotColor,
      map: haloTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    interface HubRecord {
      group: THREE.Group
      ringMesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
      labelObj: CSS2DObject
      labelVisible: boolean | null
      arrivingArcs: { offset: number; delay: number }[]
    }

    const activeFlights = FLIGHTS.filter((f) => f.status)
    const arrivalDescriptors = activeFlights.map((f, idx) => {
      const offset = (0.6180339887 * idx) % 1
      const dist = latLngToVec3(f.startLat, f.startLng).distanceTo(latLngToVec3(f.endLat, f.endLng))
      return {
        to: [f.endLat, f.endLng] as [number, number],
        offset,
        delay: Math.min(0.08, (dist / 1.5) * 0.08),
      }
    })

    const hubs: HubRecord[] = AIRPORTS.map((airport) => {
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
      const hs = GLOBE_CONFIG.pinSize * GLOBE_CONFIG.haloScale
      halo.scale.set(hs, hs, 1)
      g.add(halo)

      const labelWrap = document.createElement('div')
      labelWrap.className = 'globe-label'
      const labelText = document.createElement('div')
      labelText.className = 'globe-label-text'
      labelText.textContent = airport.country
      labelWrap.appendChild(labelText)
      const labelObj = new CSS2DObject(labelWrap)
      g.add(labelObj)

      const ringMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.92, 1, 32),
        new THREE.MeshBasicMaterial({
          color: GLOBE_CONFIG.pinDotColor,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      )
      g.add(ringMesh)
      globeGroup.add(g)

      const arrivingArcs = arrivalDescriptors.filter(
        (d) => Math.abs(d.to[0] - lat) < 0.05 && Math.abs(d.to[1] - lng) < 0.05,
      )

      return { group: g, ringMesh, labelObj, labelVisible: null, arrivingArcs }
    })

    // Animated Flight Arcs
    const timeUniform = { value: GLOBE_CONFIG.initialPhi }
    const arcMat = new THREE.MeshBasicMaterial({
      color: GLOBE_CONFIG.arcColor,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })

    arcMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
attribute float aOffset;
varying float vProgress;
varying float vOffset;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vProgress = uv.x;
vOffset = aOffset;`,
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying float vProgress;
varying float vOffset;
uniform float uTime;`,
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
      const alt = GLOBE_CONFIG.arcAltBase + Math.min(0.45, dist * GLOBE_CONFIG.arcAltMultiplier * 14)
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 32; i++) {
        const t = i / 32
        const v = new THREE.Vector3().copy(start).lerp(end, t).normalize()
        v.multiplyScalar(1.002 + 4 * alt * t * (1 - t))
        pts.push(v)
      }
      const curve = new THREE.CatmullRomCurve3(pts)
      const geo = new THREE.TubeGeometry(curve, 32, GLOBE_CONFIG.arcThickness, 4, false)
      const count = geo.attributes.position.count
      const offsets = new Float32Array(count)
      const seed = ((0.6180339887 * idx) % 1) * 2.5
      offsets.fill(seed)
      geo.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1))
      globeGroup.add(new THREE.Mesh(geo, arcMat))
    })

    // Resize observer
    const onResize = () => {
      if (destroyed || !wrap) return
      const rw = Math.max(1, wrap.clientWidth)
      const rh = Math.max(1, wrap.clientHeight)
      renderer.setSize(rw, rh, false)
      camera.aspect = rw / rh
      camera.updateProjectionMatrix()
      labelRenderer.setSize(rw, rh)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(wrap)

    // Visibility observer to pause off-screen
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { rootMargin: '120px' },
    )
    io.observe(wrap)

    let phi = GLOBE_CONFIG.initialPhi
    let arcTime = GLOBE_CONFIG.initialPhi
    let lastTs = performance.now()
    let rafId = 0

    const worldCenter = new THREE.Vector3()
    const hubPos = new THREE.Vector3()
    const nDir = new THREE.Vector3()
    const vDir = new THREE.Vector3()

    const animate = (now: number) => {
      if (destroyed) return
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(50, now - lastTs)
      lastTs = now
      if (!isVisible) return

      const step = dt / 16.666
      if (!isInteracting) {
        phi += GLOBE_CONFIG.autoRotatePerFrame * step
      }
      arcTime += 0.004 * step
      timeUniform.value = arcTime
      globeGroup.rotation.y = phi
      globeGroup.getWorldPosition(worldCenter)

      for (let i = 0; i < hubs.length; i++) {
        const h = hubs[i]
        // Pulse arrival rings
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
            const s = 0.032 * ease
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

        // Front-hemisphere visibility for CSS2D labels
        h.group.getWorldPosition(hubPos)
        nDir.subVectors(hubPos, worldCenter).normalize()
        vDir.subVectors(camera.position, hubPos).normalize()
        const front = nDir.dot(vDir) > 0.14
        if (h.labelVisible !== front) {
          h.labelVisible = front
          h.labelObj.element.style.opacity = front ? '1' : '0'
          h.labelObj.element.style.filter = front ? 'blur(0px)' : 'blur(4px)'
        }
      }

      pointMats.forEach((m) => {
        if (m.userData.shader) {
          m.userData.shader.uniforms.uCamPos.value.copy(camera.position)
        }
      })

      controls.update()
      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      destroyed = true
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      controls.dispose()
      if (labelRenderer.domElement.parentNode === wrap) {
        wrap.removeChild(labelRenderer.domElement)
      }
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose()
        const mat = (obj as THREE.Mesh).material
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else if (mat) mat.dispose()
      })
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className={`relative aspect-square w-full ${className}`}
      data-cursor="drag"
    >
      {/* 4-Layer Planetary CSS Atmospheric Glow */}
      <div className="pointer-events-none absolute inset-[6%] rounded-full overflow-hidden">
        <div className="uc-globe-shadow blue" />
        <div className="uc-globe-shadow orange" />
        <div className="uc-globe-shadow blue-plus" />
        <div className="uc-globe-shadow orange-plus" />
      </div>

      {/* Subtle internal limb rim */}
      <div
        className="pointer-events-none absolute inset-[6%] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(0,22,203,0.16) 0%, rgba(2,10,36,0.65) 58%, rgba(0,0,0,0.92) 88%)',
        }}
      />

      <canvas
        ref={canvasRef}
        className="relative z-10 block h-full w-full cursor-grab active:cursor-grabbing"
      />
    </div>
  )
}

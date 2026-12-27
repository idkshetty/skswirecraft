import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { UC_IMAGES } from '../../data/unitedCarriersAssets'
import { createWakeSimulation } from './WakeSimulation'

export interface OceanControls {
  fov: number
  zoomFactor: number
  wakeCenterY: number
  wakeSpeed: number
  wakeIntensity: number
  wakeWidth: number
  height: number
  overlayScale: number
  overlayStrength: number
  overlayBrightness: number
  overlaySaturation: number
  radialGlowStrength: number
  sunHighlightKnee: number
  sunHighlightCompression: number
  wakeSmoothing: number
}

const SNOISE_CHUNK = /* glsl */ `
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1. + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`

// Procedural fallbacks guarantee crisp WebGL rendering even if external Netlify textures hit CORS
function createProceduralWaterNormal(size = 256): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(size, size)
  const d = img.data
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2
      const v = (y / size) * Math.PI * 2
      const nx =
        Math.sin(u * 4 + Math.cos(v * 3)) * 0.25 +
        Math.cos(u * 8 - v * 6) * 0.12 +
        Math.sin(u * 13 + v * 11) * 0.06
      const ny =
        Math.cos(v * 4 + Math.sin(u * 3)) * 0.25 +
        Math.sin(v * 8 + u * 5) * 0.12 +
        Math.cos(v * 14 - u * 9) * 0.06
      const idx = (y * size + x) * 4
      d[idx] = Math.round((nx * 0.5 + 0.5) * 255)
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255)
      d[idx + 2] = 242
      d[idx + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

function createProceduralEnvMap(w = 256, h = 128): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#5a94c9')
  g.addColorStop(0.45, '#194570')
  g.addColorStop(0.55, '#0b2547')
  g.addColorStop(1, '#021436')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const sun = ctx.createRadialGradient(w * 0.52, h * 0.24, 2, w * 0.52, h * 0.24, 48)
  sun.addColorStop(0, 'rgba(255,255,255,0.9)')
  sun.addColorStop(0.3, 'rgba(130,200,255,0.35)')
  sun.addColorStop(1, 'rgba(25,69,112,0)')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, w, h)
  const t = new THREE.CanvasTexture(c)
  t.mapping = THREE.EquirectangularReflectionMapping
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function createProceduralOverlay(w = 512, h = 512): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, w * 0.6)
  g.addColorStop(0, '#0077c8')
  g.addColorStop(0.5, '#0d3f73')
  g.addColorStop(1, '#021436')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function loadTextureWithFallback(
  loader: THREE.TextureLoader,
  url: string,
  fallbackFactory: () => THREE.CanvasTexture,
): Promise<THREE.Texture> {
  return new Promise((resolve) => {
    loader.load(
      url,
      (tex) => resolve(tex),
      undefined,
      () => resolve(fallbackFactory()),
    )
  })
}

interface OceanSceneProps {
  controlsRef: React.MutableRefObject<OceanControls>
  className?: string
}

export const OceanScene3D: React.FC<OceanSceneProps> = ({ controlsRef, className = '' }) => {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let destroyed = false
    let visible = false
    const isTabletCoarse =
      window.matchMedia('(pointer: coarse)').matches &&
      window.innerWidth > 767 &&
      window.innerWidth <= 1024
    const wakeRes = isTabletCoarse ? 128 : 256

    const w = host.clientWidth || window.innerWidth
    const h = host.clientHeight || window.innerHeight

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setSize(w, h)
    renderer.setPixelRatio(1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x021436, 1)
    host.innerHTML = ''
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 5000)
    camera.position.set(0, 80, 10)
    camera.up.set(0, 1, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 0.9)
    scene.add(ambient)

    const sun = new THREE.DirectionalLight(0xffffff, 3.9)
    sun.position.set(26 * Math.sin(6.28), 53.3, 26 * Math.cos(6.28))
    scene.add(sun)

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
      },
      { rootMargin: '200px' },
    )
    io.observe(host)

    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')

    let rafId = 0
    let oceanGeo: THREE.PlaneGeometry | null = null
    let oceanMat: THREE.MeshStandardMaterial | null = null
    let wakeSim: ReturnType<typeof createWakeSimulation> | null = null
    let envTex: THREE.Texture | null = null
    let normalTex: THREE.Texture | null = null
    let overlayTex: THREE.Texture | null = null
    let pmremTarget: THREE.WebGLRenderTarget | null = null

    const onResize = () => {
      if (destroyed) return
      const nw = host.clientWidth || window.innerWidth
      const nh = host.clientHeight || window.innerHeight
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
      if (oceanMat?.userData.shader) {
        renderer.getDrawingBufferSize(oceanMat.userData.shader.uniforms.uResolution.value)
      }
    }
    window.addEventListener('resize', onResize)

    Promise.all([
      loadTextureWithFallback(loader, UC_IMAGES.oceanWaterNormal, () => createProceduralWaterNormal(256)),
      loadTextureWithFallback(loader, UC_IMAGES.oceanEnvMap, () => createProceduralEnvMap(256, 128)),
      loadTextureWithFallback(loader, UC_IMAGES.oceanOverlay, () => createProceduralOverlay(512, 512)),
    ]).then(([nTex, eTex, oTex]) => {
      if (destroyed) {
        nTex.dispose()
        eTex.dispose()
        oTex.dispose()
        return
      }

      const pmrem = new THREE.PMREMGenerator(renderer)
      pmrem.compileEquirectangularShader()
      envTex = eTex
      eTex.colorSpace = THREE.SRGBColorSpace
      eTex.mapping = THREE.EquirectangularReflectionMapping
      pmremTarget = pmrem.fromEquirectangular(eTex)
      scene.environment = pmremTarget.texture
      scene.environmentRotation.y = 1.47
      pmrem.dispose()

      normalTex = nTex
      nTex.wrapS = nTex.wrapT = THREE.RepeatWrapping
      nTex.generateMipmaps = false
      nTex.minFilter = THREE.LinearFilter
      nTex.magFilter = THREE.LinearFilter
      nTex.center.set(0.5, 0.5)
      nTex.rotation = 1.2
      nTex.repeat.set(68, 68)

      overlayTex = oTex
      oTex.colorSpace = THREE.SRGBColorSpace
      oTex.generateMipmaps = false
      oTex.minFilter = THREE.LinearFilter
      oTex.magFilter = THREE.LinearFilter

      const ctrl = controlsRef.current
      wakeSim = createWakeSimulation(renderer, {
        resolution: wakeRes,
        bounds: 60,
        shipWidth: ctrl.wakeWidth / 60,
        shipLength: 11 / 60,
        shipSpeed: ctrl.wakeSpeed,
        wakeIntensity: ctrl.wakeIntensity,
        snoiseChunk: SNOISE_CHUNK,
        noiseScale: 1.1,
        smoothing: ctrl.wakeSmoothing,
      })

      const customUniforms = {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color('#193653') },
        uBottomColor: { value: new THREE.Color('#021436') },
        uHeightmap: { value: wakeSim.getHeightmapTexture() },
        uHeightScale: { value: ctrl.height },
        uWakeZoneSize: { value: 60 },
        uFoamThreshold: { value: 0.83 },
        uFoamIntensity: { value: 0.22 },
        uWashFoam: { value: 0.78 },
        uWakeIntensity: { value: ctrl.wakeIntensity },
        uEdgeFade: { value: 0.25 },
        uFoamEnabled: { value: true },
        uWakeOffsetY: { value: ctrl.wakeCenterY },
        uOceanSpeed: { value: 0.9 },
        uOceanOverlay: { value: oTex },
        uResolution: { value: renderer.getDrawingBufferSize(new THREE.Vector2()) },
        uOverlayResolution: {
          value: new THREE.Vector2(
            (oTex.image as { width?: number; height?: number } | null)?.width || 1920,
            (oTex.image as { width?: number; height?: number } | null)?.height || 1280,
          ),
        },
        uOverlayBrightness: { value: ctrl.overlayBrightness },
        uOverlaySaturation: { value: ctrl.overlaySaturation },
        uOverlayScale: { value: ctrl.overlayScale },
        uOverlayStrength: { value: ctrl.overlayStrength },
        uRadialGlowStrength: { value: ctrl.radialGlowStrength },
        uSunHighlightKnee: { value: ctrl.sunHighlightKnee },
        uSunHighlightCompression: { value: ctrl.sunHighlightCompression },
      }

      oceanMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#204462'),
        roughness: 0.04,
        metalness: 0.61,
        normalMap: nTex,
        normalScale: new THREE.Vector2(0.7, 0.7),
      })

      oceanMat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, customUniforms)
        shader.vertexShader = `#define NOISE_SCALE 1.1\n` + shader.vertexShader
        shader.fragmentShader = `#define NOISE_SCALE 1.1\n` + shader.fragmentShader

        shader.vertexShader = `
#define BOUNDS 60.0
uniform float uTime;
uniform sampler2D uHeightmap;
uniform float uHeightScale;
uniform float uWakeOffsetY;
uniform float uOceanSpeed;
varying float vWakeHeight;
varying vec2 vWakeUv;
varying vec2 vOceanUv;
varying vec3 vOceanWorldPosition;
${SNOISE_CHUNK}
${shader.vertexShader}`.replace(
          '#include <begin_vertex>',
          `
#include <begin_vertex>
vOceanUv = uv;
vOceanWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
vec2 wakeUv = vec2(0.5 + position.x / BOUNDS, 0.5 + (position.y - uWakeOffsetY) / BOUNDS);
vec4 heightData = texture2D(uHeightmap, wakeUv);
float wakeHeight = heightData.r * uHeightScale;

float elevation = snoise(vec3(position.x * 0.01 * NOISE_SCALE, position.y * 0.01 * NOISE_SCALE, uTime * 0.5 * uOceanSpeed)) * 0.15;
elevation += snoise(vec3(position.x * 0.02 * NOISE_SCALE, position.y * 0.02 * NOISE_SCALE, uTime * 1.0 * uOceanSpeed)) * 0.05;

vec2 p_damp = vec2(position.x, position.y - uWakeOffsetY);
float depth_damp = max(0.0, p_damp.y);
float bowCenterCutout = (1.0 - smoothstep(-5.5, -0.4, p_damp.y)) * (1.0 - smoothstep(0.4, 1.05, abs(p_damp.x)));
wakeHeight *= 1.0 - bowCenterCutout;

float wakeHalfWidth = 2.2 + depth_damp * 0.28;
float dampEnvelope = smoothstep(wakeHalfWidth, wakeHalfWidth * 0.35, abs(p_damp.x)) * smoothstep(24.0, 0.0, depth_damp);
dampEnvelope *= smoothstep(-1.5, 0.0, p_damp.y);
dampEnvelope *= smoothstep(0.0, 0.08, wakeUv.x) * smoothstep(0.0, 0.08, 1.0 - wakeUv.x)
              * smoothstep(0.0, 0.08, wakeUv.y) * smoothstep(0.0, 0.08, 1.0 - wakeUv.y);
elevation *= (1.0 - dampEnvelope * 0.85);
transformed.z += elevation + wakeHeight;
vWakeHeight = wakeHeight;
vWakeUv = wakeUv;`,
        )

        shader.fragmentShader = `
#define WAKE_RESOLUTION ${wakeRes.toFixed(1)}
#define WAKE_NORMAL_STRENGTH 2.5
uniform sampler2D uHeightmap;
uniform float uHeightScale;
uniform float uWakeOffsetY;
uniform float uOceanSpeed;
uniform sampler2D uOceanOverlay;
uniform vec2 uResolution;
uniform vec2 uOverlayResolution;
uniform float uOverlayBrightness;
uniform float uOverlaySaturation;
uniform float uOverlayScale;
uniform float uOverlayStrength;
uniform float uRadialGlowStrength;
uniform float uSunHighlightKnee;
uniform float uSunHighlightCompression;
uniform float uFoamThreshold;
uniform float uFoamIntensity;
uniform float uWashFoam;
uniform float uWakeIntensity;
uniform float uEdgeFade;
uniform bool uFoamEnabled;
uniform float uTime;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
varying float vWakeHeight;
varying vec2 vWakeUv;
varying vec2 vOceanUv;
varying vec3 vOceanWorldPosition;

float foamFactor = 0.0;
float edgeAlpha = 0.0;

float blendLum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
float blendSat(vec3 c) { return max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b); }
vec3 clipBlendColor(vec3 c) {
  float lum = blendLum(c);
  float mn = min(min(c.r, c.g), c.b);
  float mx = max(max(c.r, c.g), c.b);
  if (mn < 0.0) c = lum + ((c - lum) * lum) / max(lum - mn, 0.00001);
  if (mx > 1.0) c = lum + ((c - lum) * (1.0 - lum)) / max(mx - lum, 0.00001);
  return c;
}
vec3 setBlendLum(vec3 c, float lum) { return clipBlendColor(c + (lum - blendLum(c))); }
vec3 setBlendSat(vec3 c, float sat) {
  float mn = min(min(c.r, c.g), c.b);
  float mx = max(max(c.r, c.g), c.b);
  if (mx <= mn) return vec3(0.0);
  return (c - mn) * sat / (mx - mn);
}
vec3 saturationBlend(vec3 bg, vec3 src) {
  return setBlendLum(setBlendSat(bg, blendSat(src)), blendLum(bg));
}
vec3 linearToSrgb(vec3 c) {
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
vec3 srgbToLinear(vec3 c) {
  vec3 lo = c / 12.92;
  vec3 hi = pow((max(c, vec3(0.0)) + 0.055) / 1.055, vec3(2.4));
  return mix(lo, hi, step(vec3(0.04045), c));
}
vec2 coverTextureUv(vec2 screenUv, vec2 screenSize, vec2 texSize) {
  float sA = screenSize.x / max(screenSize.y, 1.0);
  float tA = texSize.x / max(texSize.y, 1.0);
  vec2 vr = vec2(1.0);
  if (sA > tA) vr.y = tA / sA; else vr.x = sA / tA;
  return (screenUv - 0.5) * vr + 0.5;
}
float radialGradientAlpha(vec2 screenUv, vec2 center, vec2 screenSize) {
  vec2 metric = vec2(screenSize.x / max(screenSize.y, 1.0), 1.0);
  vec2 pt = screenUv * metric;
  vec2 org = center * metric;
  float farCorner = max(
    max(distance(org, vec2(0.0, 0.0)), distance(org, vec2(metric.x, 0.0))),
    max(distance(org, vec2(0.0, 1.0)), distance(org, vec2(metric.x, 1.0)))
  );
  return clamp(1.0 - distance(pt, org) / max(farCorner * 0.35, 0.0001), 0.0, 1.0) * 0.15;
}
${SNOISE_CHUNK}
${shader.fragmentShader}`
          .replace(
            '#include <color_fragment>',
            `
#include <color_fragment>
float fluidNoise = snoise(vec3(vOceanWorldPosition.xz * 0.01 * NOISE_SCALE, uTime * 0.5));
vec3 baseColor = mix(uTopColor, uBottomColor, 0.5 + fluidNoise * 0.05);

foamFactor = 0.0;
float vFoam = 0.0;
vec2 foamGateOrigin = vec2(0.5, 0.5 + uWakeOffsetY / 60.0);
float foamGateDepth = vWakeUv.y - foamGateOrigin.y;
float foamGateHalfWidth = 0.05 + max(foamGateDepth, 0.0) * 0.3;
bool insideWake = foamGateDepth >= -0.15 && foamGateDepth <= 0.4 && abs(vWakeUv.x - foamGateOrigin.x) <= foamGateHalfWidth;
if (uFoamEnabled && insideWake) {
  vec2 cellSize = 1.0 / vec2(WAKE_RESOLUTION);
  float hVal = texture2D(uHeightmap, vWakeUv).x;
  float hL = texture2D(uHeightmap, vWakeUv + vec2(-cellSize.x, 0.0)).x;
  float hR = texture2D(uHeightmap, vWakeUv + vec2(cellSize.x, 0.0)).x;
  float hU = texture2D(uHeightmap, vWakeUv + vec2(0.0, cellSize.y)).x;
  float hD = texture2D(uHeightmap, vWakeUv + vec2(0.0, -cellSize.y)).x;
  float laplacian = (hL + hR + hU + hD) - 4.0 * hVal;
  float crest = max(0.0, -laplacian) * 38.0;

  vec2 foamUv = vec2(vOceanWorldPosition.x * 2.4, vOceanWorldPosition.z * 0.32);
  float n1 = 1.0 - abs(snoise(vec3(foamUv * 1.5, uTime * 0.15)));
  float n2 = 1.0 - abs(snoise(vec3(foamUv * 3.5 + vec2(0.0, uTime * 0.4), uTime * 0.25)));
  float n = (n1 * 0.6 + n2 * 0.4);
  vec2 fineUv = vec2(vOceanWorldPosition.x * 30.0, vOceanWorldPosition.z * 2.0);
  float fineNoise = snoise(vec3(fineUv + vec2(0.0, uTime * 1.0), uTime * 0.5)) * 0.5 + 0.5;
  float fineFoam = smoothstep(0.4, 0.75, fineNoise);

  float distBehindShip = max(0.0, vWakeUv.y - 0.6);
  float dynamicThreshold = uFoamThreshold * clamp(1.0 - distBehindShip * 0.95, 0.4, 1.0);
  float erodedThreshold = dynamicThreshold * (1.7 - n * 1.1);
  foamFactor = smoothstep(erodedThreshold, erodedThreshold + 0.08, crest) * fineFoam * n * 2.2;
  foamFactor *= smoothstep(0.55, 0.10, distBehindShip) * uFoamIntensity;

  vec2 p = (vWakeUv - vec2(0.5, 0.5 + uWakeOffsetY / 60.0)) * 16.0;
  float depth = max(0.0, p.y);
  float normX = p.x / (0.70 + depth * 0.06);
  float vMask = exp(-pow(abs(normX) - 0.45, 2.0) * 18.0);
  float fadeOut = smoothstep(12.0, 0.0, depth) * smoothstep(-0.5, 0.2, p.y);
  vec2 fuv = p * 5.8;
  fuv.y -= uTime * 0.3 * uOceanSpeed;
  fuv.y *= mix(1.0, 0.15, smoothstep(3.0, 12.0, depth));
  float fnv = 0.5 * (1.0 - abs(snoise(vec3(fuv, uTime * 0.036))))
            + 0.25 * (1.0 - abs(snoise(vec3(fuv * 2.1, -uTime * 0.36))))
            + 0.125 * (1.0 - abs(snoise(vec3(fuv * 4.3, uTime * 0.45))));
  float vBubbles = smoothstep(0.55, 0.85, fnv) * mix(1.0, fineFoam * 1.5, smoothstep(0.0, 6.0, depth));
  float foamArea = smoothstep(0.55, 0.9, (fadeOut * 0.7) + (n * 0.5));
  vFoam = vMask * vBubbles * mix(1.0, foamArea, smoothstep(1.5, 9.0, depth)) * fadeOut;
  vFoam *= smoothstep(-0.05, 0.25, crest + hVal * 0.5);
  foamFactor = max(foamFactor, vFoam * uFoamIntensity * 1.2);

  float distBehind = max(0.0, vWakeUv.y - 0.6);
  if (distBehind > 0.0) {
    float washHalfWidth = 0.03 + distBehind * 0.15;
    float washEnv = smoothstep(washHalfWidth, washHalfWidth * 0.25, abs(vWakeUv.x - 0.5));
    float washFade = smoothstep(0.32, 0.02, distBehind);
    foamFactor = max(foamFactor, washEnv * n * fineFoam * washFade * uWashFoam * 0.4 * uFoamIntensity);
  }
  float bowCenterCutout = (1.0 - smoothstep(-1.5, -0.1, p.y)) * (1.0 - smoothstep(0.10, 0.28, abs(p.x)));
  foamFactor *= 1.0 - bowCenterCutout;
}

edgeAlpha = smoothstep(0.0, uEdgeFade, vWakeUv.x) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.x)
          * smoothstep(0.0, uEdgeFade, vWakeUv.y) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.y);
vec2 p_color = (vWakeUv - vec2(0.5, 0.5 + uWakeOffsetY / 60.0)) * 16.0;
vec3 currentFoamColor = mix(vec3(1.0), vec3(0.545, 0.714, 0.871), clamp(max(0.0, p_color.y) / 9.0, 0.0, 1.0));
vec3 mixedFoamColor = mix(vec3(0.88, 0.94, 0.97), currentFoamColor, clamp(vFoam * 2.0, 0.0, 1.0));
baseColor = mix(baseColor, mixedFoamColor, clamp(foamFactor * edgeAlpha, 0.0, 1.0));
diffuseColor = vec4(baseColor, diffuseColor.a);`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `#ifdef USE_NORMALMAP_TANGENTSPACE
vec2 wakeDiff = vOceanWorldPosition.xz - vec2(0.0, uWakeOffsetY);
float depth = max(0.0, -wakeDiff.y);
float normX = wakeDiff.x / (2.5 + depth * 0.25);
float pushForce = normX * exp(-normX * normX * 2.0);
float pushY = exp(-normX * normX * 2.0);
float fadeOut = smoothstep(60.0, 0.0, depth) * smoothstep(-6.0, 3.0, wakeDiff.y);
float partingStrength = 2.2 * uWakeIntensity;
vec2 uvOffset = vec2(-pushForce * partingStrength * fadeOut, -pushY * (partingStrength * 0.5) * fadeOut) * 0.002;
vec3 mapN1 = texture2D(normalMap, vNormalMapUv + vec2(-uTime * 0.02 * uOceanSpeed, -uTime * 0.01 * uOceanSpeed) + uvOffset).xyz * 2.0 - 1.0;
mapN1.xy *= normalScale;
vec3 mapN2 = texture2D(normalMap, vNormalMapUv * 2.0 + vec2(uTime * 0.01 * uOceanSpeed, -uTime * 0.015 * uOceanSpeed) + uvOffset * 2.0).xyz * 2.0 - 1.0;
mapN2.xy = -mapN2.xy * normalScale;
vec3 oceanNormal = vec3(mapN1.xy + mapN2.xy, mapN1.z * mapN2.z);

vec2 normCell = 3.2 / vec2(WAKE_RESOLUTION);
float normHL = texture2D(uHeightmap, vWakeUv + vec2(-normCell.x, 0.0)).x;
float normHR = texture2D(uHeightmap, vWakeUv + vec2(normCell.x, 0.0)).x;
float normHU = texture2D(uHeightmap, vWakeUv + vec2(0.0, normCell.y)).x;
float normHD = texture2D(uHeightmap, vWakeUv + vec2(0.0, -normCell.y)).x;
vec3 wakeNormal = vec3((normHL - normHR) * WAKE_NORMAL_STRENGTH * uHeightScale, (normHD - normHU) * WAKE_NORMAL_STRENGTH * uHeightScale, 0.0);
float nEdge = smoothstep(0.0, uEdgeFade, vWakeUv.x) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.x)
            * smoothstep(0.0, uEdgeFade, vWakeUv.y) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.y);
normal = normalize(tbn * normalize(oceanNormal + wakeNormal * nEdge * 1.1));
#endif`,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.97, clamp(foamFactor * edgeAlpha, 0.0, 1.0));`,
          )
          .replace(
            '#include <metalnessmap_fragment>',
            `#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, 0.0, clamp(foamFactor * edgeAlpha, 0.0, 1.0));`,
          )
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
float specPeak = max(max(reflectedLight.directSpecular.r, reflectedLight.directSpecular.g), reflectedLight.directSpecular.b);
if (specPeak > uSunHighlightKnee) {
  float ex = specPeak - uSunHighlightKnee;
  reflectedLight.directSpecular *= (uSunHighlightKnee + ex / (1.0 + uSunHighlightCompression * ex)) / max(specPeak, 0.00001);
}`,
          )
          .replace(
            '#include <opaque_fragment>',
            `vec2 oScreenUv = gl_FragCoord.xy / uResolution;
oScreenUv.y = 1.0 - oScreenUv.y;
vec2 oUv = (coverTextureUv(oScreenUv, uResolution, uOverlayResolution) - 0.5) / max(uOverlayScale, 0.0001) + 0.5;
vec3 oCol = clamp(texture2D(uOceanOverlay, oUv).rgb * uOverlayBrightness, 0.0, 1.0);
float oLum = dot(oCol, vec3(0.213, 0.715, 0.072));
oCol = clamp(mix(vec3(oLum), oCol, uOverlaySaturation), 0.0, 1.0);
vec3 oBg = linearToSrgb(clamp(outgoingLight, 0.0, 1.0));
vec3 oBlend = mix(oBg, saturationBlend(oBg, oCol), uOverlayStrength);
vec3 glowCol = vec3(0.0, 160.0 / 255.0, 1.0);
oBlend = mix(oBlend, glowCol, clamp(radialGradientAlpha(oScreenUv, vec2(0.25, 0.35), uResolution) * uRadialGlowStrength, 0.0, 1.0));
oBlend = mix(oBlend, glowCol, clamp(radialGradientAlpha(oScreenUv, vec2(0.75, 0.35), uResolution) * uRadialGlowStrength, 0.0, 1.0));
oBlend = mix(oBlend, glowCol, clamp(radialGradientAlpha(oScreenUv, vec2(0.50, 0.70), uResolution) * uRadialGlowStrength, 0.0, 1.0));
outgoingLight = srgbToLinear(clamp(oBlend, 0.0, 1.0)) + max(outgoingLight - 1.0, 0.0);
#include <opaque_fragment>`,
          )

        oceanMat!.userData.shader = shader
      }

      oceanGeo = new THREE.PlaneGeometry(2000, 2000, 150, 150)
      const mesh = new THREE.Mesh(oceanGeo, oceanMat)
      mesh.rotation.x = -Math.PI / 2
      scene.add(mesh)

      const startTime = performance.now()
      let lastFrame = performance.now()
      let accumulator = 0
      let simTime = 0
      let warmup = 90
      const fixedDt = 1 / 60
      const shipVec = new THREE.Vector3(0, 0, ctrl.wakeCenterY)

      // Prime wake simulation
      wakeSim.update(shipVec, fixedDt, 0)
      customUniforms.uHeightmap.value = wakeSim.getHeightmapTexture()

      const tick = () => {
        if (destroyed) return
        rafId = requestAnimationFrame(tick)
        const now = performance.now()
        if (!visible && warmup <= 0) {
          lastFrame = now
          accumulator = 0
          return
        }

        const c = controlsRef.current
        const dt = Math.min((now - lastFrame) / 1000, 0.05)
        lastFrame = now
        accumulator += dt
        customUniforms.uTime.value = (now - startTime) / 1000

        wakeSim!.setShipSpeed(c.wakeSpeed)
        wakeSim!.setWakeIntensity(c.wakeIntensity)
        wakeSim!.setSmoothing(c.wakeSmoothing)
        wakeSim!.setShipSize(c.wakeWidth / 60, 11 / 60)

        customUniforms.uHeightScale.value = c.height
        customUniforms.uWakeIntensity.value = c.wakeIntensity
        customUniforms.uWakeOffsetY.value = c.wakeCenterY
        customUniforms.uOverlayScale.value = c.overlayScale
        customUniforms.uOverlayStrength.value = c.overlayStrength
        customUniforms.uOverlayBrightness.value = c.overlayBrightness
        customUniforms.uOverlaySaturation.value = c.overlaySaturation
        customUniforms.uRadialGlowStrength.value = c.radialGlowStrength

        shipVec.set(0, 0, c.wakeCenterY)
        let steps = 0
        while (accumulator >= fixedDt && steps < 3) {
          simTime += fixedDt
          wakeSim!.update(shipVec, fixedDt, simTime)
          accumulator -= fixedDt
          steps++
        }
        if (steps > 0) {
          customUniforms.uHeightmap.value = wakeSim!.getHeightmapTexture()
          warmup = Math.max(0, warmup - steps)
        }

        if (visible) {
          if (camera.fov !== c.fov) {
            camera.fov = c.fov
            camera.updateProjectionMatrix()
          }
          const aspect = (host.clientWidth || window.innerWidth) / (host.clientHeight || window.innerHeight)
          const aspectScale = aspect > 1 ? 1920 / 1080 / aspect : 1
          camera.position.y = c.zoomFactor * aspectScale
          camera.position.z = 0.01
          camera.lookAt(0, 0, 0)
          renderer.render(scene, camera)
        }
      }

      rafId = requestAnimationFrame(tick)
    })

    return () => {
      destroyed = true
      cancelAnimationFrame(rafId)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      oceanGeo?.dispose()
      oceanMat?.dispose()
      normalTex?.dispose()
      envTex?.dispose()
      overlayTex?.dispose()
      pmremTarget?.dispose()
      wakeSim?.dispose()
      renderer.dispose()
    }
  }, [controlsRef])

  return <div ref={hostRef} className={`h-full w-full ${className}`} />
}

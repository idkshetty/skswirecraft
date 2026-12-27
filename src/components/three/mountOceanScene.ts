import * as THREE from 'three'
import { createWakeSimulation } from './WakeSimulation'
import { assetUrl } from '../../utils/assetUrl'

export interface WebflowOceanControls {
  fov: number
  zoomFactor: number
  wakeCenterY: number
  wakeSpeed: number
  wakeIntensity: number
  wakeWidth: number
  height: number
  overlayStrength: number
  overlayBrightness: number
  overlaySaturation: number
  overlayScale: number
  radialGlowStrength: number
  sunHighlightKnee: number
  sunHighlightCompression: number
  wakeSmoothing: number
  minDistance: number
  maxDistance: number
}

export interface WebflowOceanElement extends HTMLElement {
  controls?: Partial<WebflowOceanControls>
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

export function mountOceanScene(container: WebflowOceanElement): { destroy: () => void } {
  const isTabletCoarse =
    window.matchMedia('(pointer: coarse)').matches &&
    window.innerWidth > 767 &&
    window.innerWidth <= 1024
  const wakeRes = isTabletCoarse ? 128 : 256
  const defaultWakeIntensity = 0.4
  const defaultWakeOffsetY = -0.4

  const width = container.clientWidth || window.innerWidth
  const height = container.clientHeight || window.innerHeight

  container.controls = container.controls || {}
  const c = container.controls
  c.fov ??= 35
  c.zoomFactor ??= 8
  c.wakeCenterY ??= defaultWakeOffsetY
  c.wakeSpeed ??= 50
  c.wakeIntensity ??= defaultWakeIntensity
  c.wakeWidth ??= 2.2
  c.height ??= 1.7
  c.overlayStrength ??= 1
  c.overlayBrightness ??= 1.8
  c.overlaySaturation ??= 1.2
  c.overlayScale ??= 1
  c.radialGlowStrength ??= 1
  c.sunHighlightKnee ??= 0.25
  c.sunHighlightCompression ??= 4
  c.wakeSmoothing ??= 0.55
  c.minDistance ??= 8
  c.maxDistance ??= 94.3

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setSize(width, height)
  renderer.setPixelRatio(1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.setClearColor(0x021436, 1)
  container.innerHTML = ''
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 5000)
  camera.position.set(0, 80, 10)
  camera.up.set(0, 1, 0)

  scene.add(new THREE.AmbientLight(0xffffff, 0.9))
  const sun = new THREE.DirectionalLight(0xffffff, 3.9)
  sun.position.set(26 * Math.sin(6.28), 53.3, 26 * Math.cos(6.28))
  scene.add(sun)

  let destroyed = false
  let visible = true
  let rafId = 0

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true
    },
    { rootMargin: '200px' },
  )
  io.observe(container)

  const loader = new THREE.TextureLoader()
  const loadTex = (url: string) =>
    new Promise<THREE.Texture>((resolve, reject) => {
      loader.load(url, resolve, undefined, reject)
    })

  let oceanGeo: THREE.PlaneGeometry | null = null
  let oceanMat: THREE.MeshStandardMaterial | null = null
  let wakeSim: ReturnType<typeof createWakeSimulation> | null = null
  let envTex: THREE.Texture | null = null
  let normalTex: THREE.Texture | null = null
  let overlayTex: THREE.Texture | null = null
  let pmremTarget: THREE.WebGLRenderTarget | null = null

  const onResize = () => {
    if (destroyed) return
    const nw = container.clientWidth || window.innerWidth
    const nh = container.clientHeight || window.innerHeight
    camera.aspect = nw / nh
    camera.updateProjectionMatrix()
    renderer.setSize(nw, nh)
    if (oceanMat?.userData.shader) {
      renderer.getDrawingBufferSize(oceanMat.userData.shader.uniforms.uResolution.value)
    }
  }
  window.addEventListener('resize', onResize)

  // Load 100% local byte-for-byte decoded textures from /images/ocean/ (zero CORS errors!)
  Promise.all([
    loadTex(assetUrl('images/ocean/water-normal.webp')),
    loadTex(assetUrl('images/ocean/ocean-envmap.webp')),
    loadTex(assetUrl('images/ocean/ocean-overlay.webp')),
  ])
    .then(([nTex, eTex, oTex]) => {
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
      nTex.anisotropy = 16
      nTex.center.set(0.5, 0.5)
      nTex.rotation = 1.2
      nTex.repeat.set(68, 68)

      overlayTex = oTex
      oTex.colorSpace = THREE.SRGBColorSpace
      oTex.generateMipmaps = false
      oTex.minFilter = THREE.LinearFilter
      oTex.magFilter = THREE.LinearFilter
      oTex.anisotropy = 1
      oTex.needsUpdate = true

      const wakeW = container.controls?.wakeWidth ?? 2.2
      wakeSim = createWakeSimulation(renderer, {
        resolution: wakeRes,
        bounds: 60,
        shipWidth: wakeW / 60,
        shipLength: 11 / 60,
        shipSpeed: 65,
        wakeIntensity: defaultWakeIntensity,
        snoiseChunk: SNOISE_CHUNK,
        noiseScale: 1.1,
        smoothing: 0.55,
      })

      const oImg = oTex.image as { width?: number; height?: number } | null
      const uniforms = {
        uTime: { value: 0 },
        uTopColor: { value: new THREE.Color('#193653') },
        uBottomColor: { value: new THREE.Color('#021436') },
        uHeightmap: { value: wakeSim.getHeightmapTexture() },
        uHeightScale: { value: 1.7 },
        uWakeZoneSize: { value: 60 },
        uFoamThreshold: { value: 0.83 },
        uFoamIntensity: { value: 0.2 },
        uWashFoam: { value: 0.75 },
        uWakeIntensity: { value: defaultWakeIntensity },
        uEdgeFade: { value: 0.25 },
        uFoamEnabled: { value: true },
        uWakeOffsetY: { value: defaultWakeOffsetY },
        uOceanSpeed: { value: 0.9 },
        uOceanOverlay: { value: oTex },
        uResolution: { value: renderer.getDrawingBufferSize(new THREE.Vector2()) },
        uOverlayResolution: { value: new THREE.Vector2(oImg?.width || 1920, oImg?.height || 1288) },
        uOverlayBrightness: { value: 1.8 },
        uOverlaySaturation: { value: 1.2 },
        uOverlayScale: { value: container.controls?.overlayScale ?? 1 },
        uOverlayStrength: { value: 1 },
        uRadialGlowStrength: { value: 1 },
        uSunHighlightKnee: { value: 0.25 },
        uSunHighlightCompression: { value: 4 },
      }

      oceanMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#204462'),
        roughness: 0,
        metalness: 0.61,
        normalMap: nTex,
        normalScale: new THREE.Vector2(0.7, 0.7),
      })

      oceanMat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms)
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
float wakeHeight = texture2D(uHeightmap, wakeUv).r * uHeightScale;
float elevation = snoise(vec3(position.x * 0.01 * NOISE_SCALE, position.y * 0.01 * NOISE_SCALE, uTime * 0.5 * uOceanSpeed)) * 0.15;
elevation += snoise(vec3(position.x * 0.02 * NOISE_SCALE, position.y * 0.02 * NOISE_SCALE, uTime * 1.0 * uOceanSpeed)) * 0.05;
vec2 p_damp = vec2(position.x, position.y - uWakeOffsetY);
float depth_damp = max(0.0, p_damp.y);
float bowCut = (1.0 - smoothstep(-5.5, -0.4, p_damp.y)) * (1.0 - smoothstep(0.4, 1.05, abs(p_damp.x)));
wakeHeight *= 1.0 - bowCut;
float wakeHW = 2.2 + depth_damp * 0.28;
float dampEnv = smoothstep(wakeHW, wakeHW * 0.35, abs(p_damp.x)) * smoothstep(24.0, 0.0, depth_damp);
dampEnv *= smoothstep(-1.5, 0.0, p_damp.y);
dampEnv *= smoothstep(0.0, 0.08, wakeUv.x) * smoothstep(0.0, 0.08, 1.0 - wakeUv.x)
         * smoothstep(0.0, 0.08, wakeUv.y) * smoothstep(0.0, 0.08, 1.0 - wakeUv.y);
elevation *= (1.0 - dampEnv * 0.85);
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
vec3 saturationBlend(vec3 bg, vec3 src) {
  float sat = blendSat(src);
  float mn = min(min(bg.r, bg.g), bg.b);
  float mx = max(max(bg.r, bg.g), bg.b);
  vec3 satC = mx <= mn ? vec3(0.0) : (bg - mn) * sat / (mx - mn);
  float lum = blendLum(bg);
  return clipBlendColor(satC + (lum - blendLum(satC)));
}
vec3 linearToSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
vec3 srgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((max(c, vec3(0.0)) + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
vec2 coverTextureUv(vec2 sUv, vec2 sSize, vec2 tSize) {
  float sA = sSize.x / max(sSize.y, 1.0), tA = tSize.x / max(tSize.y, 1.0);
  vec2 vr = vec2(1.0);
  if (sA > tA) vr.y = tA / sA; else vr.x = sA / tA;
  return (sUv - 0.5) * vr + 0.5;
}
float radialGradientAlpha(vec2 sUv, vec2 center, vec2 sSize) {
  vec2 metric = vec2(sSize.x / max(sSize.y, 1.0), 1.0);
  vec2 pt = sUv * metric, org = center * metric;
  float far = max(max(distance(org, vec2(0.0, 0.0)), distance(org, vec2(metric.x, 0.0))),
                  max(distance(org, vec2(0.0, 1.0)), distance(org, vec2(metric.x, 1.0))));
  return clamp(1.0 - distance(pt, org) / max(far * 0.35, 0.0001), 0.0, 1.0) * 0.15;
}
${SNOISE_CHUNK}
${shader.fragmentShader}`
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
float fluidNoise = snoise(vec3(vOceanWorldPosition.xz * 0.01 * NOISE_SCALE, uTime * 0.5));
vec3 baseColor = mix(uTopColor, uBottomColor, 0.5 + fluidNoise * 0.05);
foamFactor = 0.0;
float vFoam = 0.0;
vec2 fgOrg = vec2(0.5, 0.5 + uWakeOffsetY / 60.0);
float fgDepth = vWakeUv.y - fgOrg.y;
bool insideWake = fgDepth >= -0.15 && fgDepth <= 0.4 && abs(vWakeUv.x - fgOrg.x) <= (0.05 + max(fgDepth, 0.0) * 0.3);
if (uFoamEnabled && insideWake) {
  vec2 cs = 1.0 / vec2(WAKE_RESOLUTION);
  float hv = texture2D(uHeightmap, vWakeUv).x;
  float hl = texture2D(uHeightmap, vWakeUv + vec2(-cs.x, 0.0)).x;
  float hr = texture2D(uHeightmap, vWakeUv + vec2(cs.x, 0.0)).x;
  float hu = texture2D(uHeightmap, vWakeUv + vec2(0.0, cs.y)).x;
  float hd = texture2D(uHeightmap, vWakeUv + vec2(0.0, -cs.y)).x;
  float crest = max(0.0, -((hl + hr + hu + hd) - 4.0 * hv)) * 38.0;
  vec2 fuv0 = vec2(vOceanWorldPosition.x * 2.4, vOceanWorldPosition.z * 0.32);
  float n = 0.6 * (1.0 - abs(snoise(vec3(fuv0 * 1.5, uTime * 0.15))))
          + 0.4 * (1.0 - abs(snoise(vec3(fuv0 * 3.5 + vec2(0.0, uTime * 0.4), uTime * 0.25))));
  float fineFoam = smoothstep(0.4, 0.75, snoise(vec3(vec2(vOceanWorldPosition.x * 30.0, vOceanWorldPosition.z * 2.0) + vec2(0.0, uTime), uTime * 0.5)) * 0.5 + 0.5);
  float dBehind = max(0.0, vWakeUv.y - 0.6);
  float erThr = uFoamThreshold * clamp(1.0 - dBehind * 0.95, 0.4, 1.0) * (1.7 - n * 1.1);
  foamFactor = smoothstep(erThr, erThr + 0.08, crest) * fineFoam * n * 2.2 * smoothstep(0.55, 0.10, dBehind) * uFoamIntensity;
  vec2 p = (vWakeUv - fgOrg) * 16.0;
  float dep = max(0.0, p.y);
  float vMask = exp(-pow(abs(p.x / (0.70 + dep * 0.06)) - 0.45, 2.0) * 18.0);
  float fadeOut = smoothstep(12.0, 0.0, dep) * smoothstep(-0.5, 0.2, p.y);
  vec2 fuv = p * 5.8; fuv.y -= uTime * 0.3 * uOceanSpeed; fuv.y *= mix(1.0, 0.15, smoothstep(3.0, 12.0, dep));
  float fnv = 0.5 * (1.0 - abs(snoise(vec3(fuv, uTime * 0.036)))) + 0.25 * (1.0 - abs(snoise(vec3(fuv * 2.1, -uTime * 0.36)))) + 0.125 * (1.0 - abs(snoise(vec3(fuv * 4.3, uTime * 0.45))));
  vFoam = vMask * smoothstep(0.55, 0.85, fnv) * mix(1.0, fineFoam * 1.5, smoothstep(0.0, 6.0, dep)) * mix(1.0, smoothstep(0.55, 0.9, fadeOut * 0.7 + n * 0.5), smoothstep(1.5, 9.0, dep)) * fadeOut;
  vFoam *= smoothstep(-0.05, 0.25, crest + hv * 0.5);
  foamFactor = max(foamFactor, vFoam * uFoamIntensity * 1.2);
  if (dBehind > 0.0) {
    float whw = 0.03 + dBehind * 0.15;
    foamFactor = max(foamFactor, smoothstep(whw, whw * 0.25, abs(vWakeUv.x - 0.5)) * n * fineFoam * smoothstep(0.32, 0.02, dBehind) * uWashFoam * 0.4 * uFoamIntensity);
  }
  foamFactor *= 1.0 - ((1.0 - smoothstep(-1.5, -0.1, p.y)) * (1.0 - smoothstep(0.10, 0.28, abs(p.x))));
}
edgeAlpha = smoothstep(0.0, uEdgeFade, vWakeUv.x) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.x)
          * smoothstep(0.0, uEdgeFade, vWakeUv.y) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.y);
vec2 pc = (vWakeUv - fgOrg) * 16.0;
vec3 mixFoam = mix(vec3(0.88, 0.94, 0.97), mix(vec3(1.0), vec3(0.545, 0.714, 0.871), clamp(max(0.0, pc.y) / 9.0, 0.0, 1.0)), clamp(vFoam * 2.0, 0.0, 1.0));
diffuseColor = vec4(mix(baseColor, mixFoam, clamp(foamFactor * edgeAlpha, 0.0, 1.0)), diffuseColor.a);`,
          )
          .replace(
            '#include <normal_fragment_maps>',
            `#ifdef USE_NORMALMAP_TANGENTSPACE
vec2 wd = vOceanWorldPosition.xz - vec2(0.0, uWakeOffsetY);
float dep = max(0.0, -wd.y);
float nx = wd.x / (2.5 + dep * 0.25);
float fo = smoothstep(60.0, 0.0, dep) * smoothstep(-6.0, 3.0, wd.y);
vec2 uo = vec2(-nx * exp(-nx * nx * 2.0) * 2.2 * uWakeIntensity * fo, -exp(-nx * nx * 2.0) * 1.1 * uWakeIntensity * fo) * 0.002;
vec3 m1 = texture2D(normalMap, vNormalMapUv + vec2(-uTime * 0.02 * uOceanSpeed, -uTime * 0.01 * uOceanSpeed) + uo).xyz * 2.0 - 1.0; m1.xy *= normalScale;
vec3 m2 = texture2D(normalMap, vNormalMapUv * 2.0 + vec2(uTime * 0.01 * uOceanSpeed, -uTime * 0.015 * uOceanSpeed) + uo * 2.0).xyz * 2.0 - 1.0; m2.xy = -m2.xy * normalScale;
vec3 oN = vec3(m1.xy + m2.xy, m1.z * m2.z);
vec2 nc = 3.2 / vec2(WAKE_RESOLUTION);
vec3 wN = vec3((texture2D(uHeightmap, vWakeUv + vec2(-nc.x, 0.0)).x - texture2D(uHeightmap, vWakeUv + vec2(nc.x, 0.0)).x) * WAKE_NORMAL_STRENGTH * uHeightScale,
               (texture2D(uHeightmap, vWakeUv + vec2(0.0, -nc.y)).x - texture2D(uHeightmap, vWakeUv + vec2(0.0, nc.y)).x) * WAKE_NORMAL_STRENGTH * uHeightScale, 0.0);
float ne = smoothstep(0.0, uEdgeFade, vWakeUv.x) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.x) * smoothstep(0.0, uEdgeFade, vWakeUv.y) * smoothstep(0.0, uEdgeFade, 1.0 - vWakeUv.y);
normal = normalize(tbn * normalize(oN + wN * ne * 1.1));
#endif`,
          )
          .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.97, clamp(foamFactor * edgeAlpha, 0.0, 1.0));`)
          .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, clamp(foamFactor * edgeAlpha, 0.0, 1.0));`)
          .replace(
            '#include <lights_fragment_end>',
            `#include <lights_fragment_end>
float sp = max(max(reflectedLight.directSpecular.r, reflectedLight.directSpecular.g), reflectedLight.directSpecular.b);
if (sp > uSunHighlightKnee) {
  reflectedLight.directSpecular *= (uSunHighlightKnee + (sp - uSunHighlightKnee) / (1.0 + uSunHighlightCompression * (sp - uSunHighlightKnee))) / max(sp, 0.00001);
}`,
          )
          .replace(
            '#include <opaque_fragment>',
            `vec2 osUv = gl_FragCoord.xy / uResolution; osUv.y = 1.0 - osUv.y;
vec2 ovUv = (coverTextureUv(osUv, uResolution, uOverlayResolution) - 0.5) / max(uOverlayScale, 0.0001) + 0.5;
vec3 oCol = clamp(texture2D(uOceanOverlay, ovUv).rgb * uOverlayBrightness, 0.0, 1.0);
oCol = clamp(mix(vec3(dot(oCol, vec3(0.213, 0.715, 0.072))), oCol, uOverlaySaturation), 0.0, 1.0);
vec3 oBg = linearToSrgb(clamp(outgoingLight, 0.0, 1.0));
vec3 oBl = mix(oBg, saturationBlend(oBg, oCol), uOverlayStrength);
vec3 rg = vec3(0.0, 160.0 / 255.0, 1.0);
oBl = mix(oBl, rg, clamp(radialGradientAlpha(osUv, vec2(0.25, 0.35), uResolution) * uRadialGlowStrength, 0.0, 1.0));
oBl = mix(oBl, rg, clamp(radialGradientAlpha(osUv, vec2(0.75, 0.35), uResolution) * uRadialGlowStrength, 0.0, 1.0));
oBl = mix(oBl, rg, clamp(radialGradientAlpha(osUv, vec2(0.50, 0.70), uResolution) * uRadialGlowStrength, 0.0, 1.0));
outgoingLight = srgbToLinear(clamp(oBl, 0.0, 1.0)) + max(outgoingLight - 1.0, 0.0);
#include <opaque_fragment>`,
          )

        oceanMat!.userData.shader = shader
      }

      oceanGeo = new THREE.PlaneGeometry(2000, 2000, 150, 150)
      const mesh = new THREE.Mesh(oceanGeo, oceanMat)
      mesh.rotation.x = -Math.PI / 2
      scene.add(mesh)

      const startTs = performance.now()
      let lastTs = performance.now()
      let acc = 0
      let simTime = 0
      let warmup = 100
      const fixedDt = 1 / 60
      const shipVec = new THREE.Vector3(0, 0, defaultWakeOffsetY)
      wakeSim.update(shipVec, fixedDt, 0)
      uniforms.uHeightmap.value = wakeSim.getHeightmapTexture()

      const tick = () => {
        if (destroyed) return
        rafId = requestAnimationFrame(tick)
        const now = performance.now()
        if (!visible && warmup <= 0) {
          lastTs = now
          acc = 0
          return
        }
        const ctrl = container.controls || {}
        const dt = Math.min((now - lastTs) / 1000, 0.05)
        lastTs = now
        acc += dt
        uniforms.uTime.value = (now - startTs) / 1000

        const sp = ctrl.wakeSpeed ?? 65
        const ht = ctrl.height ?? 1.7
        const wy = ctrl.wakeCenterY ?? defaultWakeOffsetY
        const wi = ctrl.wakeIntensity ?? defaultWakeIntensity
        const ww = ctrl.wakeWidth ?? 2.2
        wakeSim!.setShipSpeed(sp)
        wakeSim!.setSmoothing(ctrl.wakeSmoothing ?? 0.55)
        wakeSim!.setWakeIntensity(wi)
        wakeSim!.setShipSize(ww / 60, 11 / 60)

        uniforms.uHeightScale.value = ht
        uniforms.uWakeIntensity.value = wi
        uniforms.uWakeOffsetY.value = wy
        uniforms.uOverlayStrength.value = ctrl.overlayStrength ?? 1
        uniforms.uOverlayBrightness.value = ctrl.overlayBrightness ?? 1.8
        uniforms.uOverlaySaturation.value = ctrl.overlaySaturation ?? 1.2
        uniforms.uOverlayScale.value = ctrl.overlayScale ?? 1
        uniforms.uRadialGlowStrength.value = ctrl.radialGlowStrength ?? 1

        shipVec.set(0, 0, wy)
        let steps = 0
        while (acc >= fixedDt && steps < 3) {
          simTime += fixedDt
          wakeSim!.update(shipVec, fixedDt, simTime)
          acc -= fixedDt
          steps++
        }
        if (steps > 0) {
          uniforms.uHeightmap.value = wakeSim!.getHeightmapTexture()
          warmup = Math.max(0, warmup - steps)
        }

        if (visible) {
          if (ctrl.fov !== undefined && camera.fov !== ctrl.fov) {
            camera.fov = ctrl.fov
            camera.updateProjectionMatrix()
          }
          if (ctrl.zoomFactor !== undefined) {
            const aspect = (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight)
            const scale = aspect > 1 ? 1920 / 1080 / aspect : 1
            camera.position.y = ctrl.zoomFactor * scale
            camera.position.z = 0.01
            camera.lookAt(0, 0, 0)
          }
          renderer.render(scene, camera)
        }
      }
      rafId = requestAnimationFrame(tick)
    })
    .catch((err) => {
      console.warn('OceanScene local texture error:', err)
    })

  return {
    destroy: () => {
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
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    },
  }
}

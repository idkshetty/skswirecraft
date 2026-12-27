import * as THREE from 'three'
import { GPUComputationRenderer } from 'three/examples/jsm/misc/GPUComputationRenderer.js'

export interface WakeSimulationOptions {
  resolution?: number
  bounds?: number
  viscosity?: number
  wakeIntensity?: number
  shipWidth?: number
  shipLength?: number
  shipAngle?: number
  shipSpeed?: number
  kelvinAngle?: number
  snoiseChunk?: string
  noiseScale?: number
  smoothing?: number
}

export interface WakeSimulationHandle {
  update: (shipPos: THREE.Vector3, dt: number, time: number) => void
  getHeightmapTexture: () => THREE.Texture
  setViscosity: (v: number) => void
  setWakeIntensity: (v: number) => void
  setShipSpeed: (v: number) => void
  setShipSize: (w: number, l: number) => void
  setSmoothing: (v: number) => void
  dispose: () => void
}

/**
 * Verbatim TypeScript port of unitedcarriers.com's WakeSimulation-BBrDm1Iz.js:
 * Ping-pong floating-point heightmap wave-equation simulation with advection,
 * tapered bow/stern hull side crests, turbulent stern propeller wash, and diffusion smoothing.
 */
export function createWakeSimulation(
  renderer: THREE.WebGLRenderer,
  options: WakeSimulationOptions = {},
): WakeSimulationHandle {
  const {
    resolution = 128,
    bounds = 80,
    viscosity = 0.97,
    wakeIntensity = 0.5,
    shipWidth = 0.06,
    shipLength = 0.15,
    shipAngle = 0,
    shipSpeed = 50,
    kelvinAngle = 0.34,
    snoiseChunk = '',
    noiseScale = 1.1,
    smoothing = 0.55,
  } = options

  const gpuCompute = new GPUComputationRenderer(resolution, resolution, renderer)
  const dtHeightmap = gpuCompute.createTexture()
  const imgData = dtHeightmap.image.data as Float32Array
  imgData.fill(0)

  const fragmentShader = /* glsl */ `
#define BOUNDS ${bounds.toFixed(1)}
#define NOISE_SCALE ${noiseScale.toFixed(1)}
${snoiseChunk}
#include <common>

uniform vec2 uShipPos;
uniform vec2 uShipSize;
uniform float uShipAngle;
uniform float uViscosity;
uniform float uWakeIntensity;
uniform float uTime;
uniform float uDelta;
uniform float uShipSpeed;
uniform float uSmoothing;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec2 texel = 1.0 / resolution.xy;

  float dt = min(uDelta, 0.033);
  float uvSpeed = (uShipSpeed / BOUNDS) * 0.38;
  vec2 sourceUv = uv - vec2(0.0, uvSpeed * dt);

  vec4 state = texture2D(heightmap, sourceUv);
  float h = state.r;
  float v = state.g;

  float hL = texture2D(heightmap, sourceUv + vec2(-texel.x, 0.0)).r;
  float hR = texture2D(heightmap, sourceUv + vec2(texel.x, 0.0)).r;
  float hD = texture2D(heightmap, sourceUv + vec2(0.0, -texel.y)).r;
  float hU = texture2D(heightmap, sourceUv + vec2(0.0, texel.y)).r;

  float laplacian = (hL + hR + hD + hU) - 4.0 * h;
  float waveSpeedSq = 0.12;
  v += laplacian * waveSpeedSq;
  v *= 0.95;
  h *= 0.97;
  h += v;

  vec2 relPos = (uv - uShipPos) * BOUNDS;
  float hW = uShipSize.x * 0.5 * BOUNDS;
  float hL_hull = uShipSize.y * 0.5 * BOUNDS;

  vec2 worldPos = (uv - vec2(0.5)) * BOUNDS;
  float ambientHeight = snoise(vec3(worldPos.x * 0.01 * NOISE_SCALE, worldPos.y * 0.01 * NOISE_SCALE, uTime * 0.5)) * 0.15;

  if (relPos.y > -hL_hull && relPos.y < hL_hull) {
    float localHW = hW;
    if (relPos.y < -hL_hull * 0.4) {
      float t = (relPos.y - (-hL_hull)) / (hL_hull * 0.6);
      localHW = hW * smoothstep(0.0, 1.0, t);
    } else if (relPos.y > hL_hull * 0.7) {
      float t = (hL_hull - relPos.y) / (hL_hull * 0.3);
      localHW = hW * smoothstep(0.0, 1.0, t);
    }

    float distToSide = abs(relPos.x) - localHW;
    float peakOffset = hW * 0.08;
    float distFromPeak = distToSide - peakOffset;
    float influenceWidth = max(hW * 0.18, texel.x * BOUNDS * 0.55);

    if (abs(distFromPeak) < influenceWidth) {
      float factor = smoothstep(influenceWidth, 0.0, abs(distFromPeak));
      float speedFactor = clamp(uShipSpeed / 35.0, 0.2, 1.5);
      float longitudinalWeight = smoothstep(-hL_hull, -hL_hull * 0.4, relPos.y);
      float forceStrength = mix(0.12, 0.55, longitudinalWeight) * uWakeIntensity * speedFactor;
      float hullNoise = snoise(vec3(worldPos * 1.6, uTime * 0.4)) * 0.25 + 0.85;
      float force = factor * forceStrength * (hullNoise + max(0.0, ambientHeight) * 2.0);
      h = mix(h, force, 0.45);
      v = 0.0;
    }
  }

  vec2 propPos = vec2(0.0, hL_hull * 0.9);
  float distToProp = length(relPos - propPos);
  float propRadius = hW * 0.8;
  if (distToProp < propRadius) {
    float propNoise = snoise(vec3(relPos * 8.0, uTime * 1.2)) * 0.15 - 0.85;
    float washStrength = smoothstep(propRadius, propRadius * 0.2, distToProp);
    v += propNoise * uWakeIntensity * 0.05 * washStrength;
  }

  float smoothedHeight = (h * 4.0 + hL + hR + hD + hU) / 8.0;
  h = mix(h, smoothedHeight, clamp(uSmoothing, 0.0, 1.0));

  float edge = 0.05;
  float fade = smoothstep(0.0, edge, uv.x) * smoothstep(0.0, edge, 1.0 - uv.x)
             * smoothstep(0.0, edge, uv.y) * smoothstep(0.0, edge, 1.0 - uv.y);

  h = clamp(h * fade, -2.0, 2.0);
  v = clamp(v * fade, -2.0, 2.0);

  gl_FragColor = vec4(h, v, 0.0, 1.0);
}
`

  const heightmapVar = gpuCompute.addVariable('heightmap', fragmentShader, dtHeightmap)
  gpuCompute.setVariableDependencies(heightmapVar, [heightmapVar])

  const uniforms = heightmapVar.material.uniforms
  uniforms.uShipPos = { value: new THREE.Vector2(0.5, 0.5) }
  uniforms.uShipSize = { value: new THREE.Vector2(shipWidth, shipLength) }
  uniforms.uShipAngle = { value: shipAngle }
  uniforms.uViscosity = { value: viscosity }
  uniforms.uWakeIntensity = { value: wakeIntensity }
  uniforms.uTime = { value: 0 }
  uniforms.uDelta = { value: 0.016 }
  uniforms.uShipSpeed = { value: shipSpeed }
  uniforms.uKelvinAngle = { value: kelvinAngle }
  uniforms.uSmoothing = { value: smoothing }

  heightmapVar.wrapS = THREE.ClampToEdgeWrapping
  heightmapVar.wrapT = THREE.ClampToEdgeWrapping
  heightmapVar.minFilter = THREE.LinearFilter
  heightmapVar.magFilter = THREE.LinearFilter

  const error = gpuCompute.init()
  if (error !== null) {
    console.warn('WakeSimulation init warning:', error)
  }

  return {
    update: (shipPos: THREE.Vector3, dt: number, time: number) => {
      uniforms.uShipPos.value.set(0.5 + shipPos.x / bounds, 0.5 + shipPos.z / bounds)
      uniforms.uTime.value = time
      uniforms.uDelta.value = dt
      gpuCompute.compute()
    },
    getHeightmapTexture: () => gpuCompute.getCurrentRenderTarget(heightmapVar).texture,
    setViscosity: (v: number) => {
      uniforms.uViscosity.value = v
    },
    setWakeIntensity: (v: number) => {
      uniforms.uWakeIntensity.value = v
    },
    setShipSpeed: (v: number) => {
      uniforms.uShipSpeed.value = v
    },
    setShipSize: (w: number, l: number) => {
      uniforms.uShipSize.value.set(w, l)
    },
    setSmoothing: (v: number) => {
      uniforms.uSmoothing.value = v
    },
    dispose: () => {
      gpuCompute.dispose()
    },
  }
}

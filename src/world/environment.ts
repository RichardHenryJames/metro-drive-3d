/** Sky, sun, fog, reflections and weather for a chosen time of day. */
import * as THREE from 'three';
import type { Weather } from '../physics/train';
import { viewState, worldUniforms } from './shared';

export type TimeOfDay = 'morning' | 'noon' | 'evening' | 'night';

interface Preset {
  top: number;
  horizon: number;
  sunColor: number;
  sun: number;
  elevation: number;
  azimuth: number;
  hemiSky: number;
  hemiGround: number;
  hemi: number;
  exposure: number;
  /** 0 = day … 1 = night: drives window lights, lamps and headlights. */
  night: number;
}

const PRESETS: Record<TimeOfDay, Preset> = {
  morning: { top: 0x5b93d1, horizon: 0xf0d6b6, sunColor: 0xffd9a8, sun: 2.7, elevation: 17, azimuth: 100, hemiSky: 0xc9dcff, hemiGround: 0x7a6650, hemi: 1.1, exposure: 0.95, night: 0.05 },
  noon: { top: 0x3d7cc9, horizon: 0xc3dbf0, sunColor: 0xfff4e2, sun: 3.0, elevation: 62, azimuth: 160, hemiSky: 0xd6e7ff, hemiGround: 0x857563, hemi: 1.15, exposure: 0.9, night: 0 },
  evening: { top: 0x394b83, horizon: 0xf4955a, sunColor: 0xff8f45, sun: 2.4, elevation: 7, azimuth: 262, hemiSky: 0x99a6d8, hemiGround: 0x5c4436, hemi: 0.95, exposure: 1.0, night: 0.55 },
  // The horizon and ground light carry the orange glow of a city at night.
  night: { top: 0x060b1c, horizon: 0x33284a, sunColor: 0x9db4ff, sun: 0.4, elevation: 45, azimuth: 220, hemiSky: 0x44507c, hemiGround: 0x5a4030, hemi: 1.0, exposure: 1.1, night: 1 },
};

const SKY_VERTEX = `varying vec3 vDir;
void main() {
  vDir = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w;
}`;

const SKY_FRAGMENT = `uniform vec3 topColor, horizonColor, sunColor, sunDir;
uniform float stars, cloudCover, time, glow;
varying vec3 vDir;
// Sine-free hash: stays random at large coordinates on mobile GPUs.
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.53; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(horizonColor, topColor, pow(h, 0.5));
  col = mix(col, horizonColor * 1.06, exp(-h * 18.0) * 0.55);
  col += vec3(0.16, 0.085, 0.035) * glow * exp(-h * 9.0);
  if (d.y < 0.0) col = mix(horizonColor, horizonColor * 0.45, min(1.0, -d.y * 4.0));
  float sd = max(dot(d, sunDir), 0.0);
  col += sunColor * (smoothstep(0.99935, 0.99965, sd) * 4.0 + pow(sd, 500.0) * 0.6 + pow(sd, 40.0) * 0.14 + pow(sd, 5.0) * 0.12 * (1.0 - h));
  if (d.y > 0.0) {
    vec2 p = d.xz / (d.y + 0.12) * 1.3 + vec2(time * 0.004, 0.0);
    float f = fbm(p);
    float c = smoothstep(1.0 - cloudCover, 1.25 - cloudCover, f);
    // Thick parts are shaded, thin edges catch the sun.
    vec3 cloud = mix(horizonColor, vec3(1.0), 0.48) * (0.66 + 0.36 * sunColor) + sunColor * pow(sd, 6.0) * 0.22;
    cloud *= 1.0 - 0.24 * smoothstep(1.12 - cloudCover, 1.45 - cloudCover, f);
    cloud = mix(cloud, horizonColor * 0.9 + vec3(0.05, 0.03, 0.02) * glow, step(0.5, stars + glow * 0.5));
    col = mix(col, cloud, c * smoothstep(0.0, 0.18, d.y) * 0.85);
    vec2 g = floor(d.xz / (d.y + 0.35) * 260.0);
    float star = hash(g);
    col += stars * step(0.9985, star) * (1.0 - c) * smoothstep(0.08, 0.35, d.y) * vec3(0.35 + 0.6 * fract(star * 517.0));
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const RAIN_DROPS = 2400;

/**
 * Shared by every environment on a renderer: the app drops old ones without disposing them,
 * so each new one releases what the last left on the GPU.
 */
const shared = new WeakMap<THREE.WebGLRenderer, { pmrem: THREE.PMREMGenerator; target?: THREE.WebGLRenderTarget; release?: () => void }>();

export class Environment {
  readonly sun = new THREE.DirectionalLight(0xffffff, 3);
  private readonly hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  private readonly sky: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private readonly rain: THREE.LineSegments;
  private readonly drops = new Float32Array(RAIN_DROPS * 3);
  private readonly sunDir = new THREE.Vector3();
  private readonly cache: NonNullable<ReturnType<typeof shared.get>>;
  night = 0;
  weather: Weather = 'clear';
  time: TimeOfDay = 'morning';
  private flash = 0;
  private nextFlash = 8;
  onThunder?: () => void;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly viewDistance: number;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, shadowSize: number, viewDistance: number) {
    this.renderer = renderer;
    this.scene = scene;
    this.viewDistance = viewDistance;
    const uniforms = {
      topColor: { value: new THREE.Color() },
      horizonColor: { value: new THREE.Color() },
      sunColor: { value: new THREE.Color() },
      sunDir: { value: new THREE.Vector3() },
      stars: { value: 0 },
      cloudCover: { value: 0.45 },
      time: { value: 0 },
      glow: { value: 0 },
    };
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(100, 32, 16),
      new THREE.ShaderMaterial({ uniforms, vertexShader: SKY_VERTEX, fragmentShader: SKY_FRAGMENT, side: THREE.BackSide, depthWrite: false, fog: false }),
    );
    this.sky.frustumCulled = false;
    // Drawn after the opaque scene so covered pixels are never shaded.
    this.sky.renderOrder = 10;
    this.cache = shared.get(renderer) ?? { pmrem: new THREE.PMREMGenerator(renderer) };
    shared.set(renderer, this.cache);

    this.sun.castShadow = shadowSize > 0;
    if (shadowSize > 0) {
      this.sun.shadow.mapSize.set(shadowSize, shadowSize);
      const c = this.sun.shadow.camera;
      c.left = c.bottom = -90;
      c.right = c.top = 90;
      c.near = 1;
      c.far = 500;
      this.sun.shadow.bias = -0.0004;
      this.sun.shadow.normalBias = 0.6;
    }

    const rainGeometry = new THREE.BufferGeometry();
    rainGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN_DROPS * 6), 3));
    for (let i = 0; i < RAIN_DROPS; i++) this.drops.set([(Math.random() - 0.5) * 60, Math.random() * 25, (Math.random() - 0.5) * 60], i * 3);
    this.rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xaebfd0, transparent: true, opacity: 0.45 }));
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    scene.add(this.sky, this.sun, this.sun.target, this.hemi, this.rain);
    scene.fog = new THREE.Fog(0xffffff, 100, viewDistance);
    this.cache.release?.();
    this.cache.release = () => {
      for (const o of [this.sky, this.rain]) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    };
  }

  set(time: TimeOfDay, weather: Weather): void {
    this.time = time;
    this.weather = weather;
    const p = PRESETS[time];
    const wet = weather === 'clear' ? 0 : weather === 'rain' ? 0.7 : 1;
    const grey = new THREE.Color(p.night > 0.9 ? 0x151a24 : 0x8a939c);
    const u = this.sky.material.uniforms;
    u.topColor.value.set(p.top).lerp(grey, wet * 0.85);
    u.horizonColor.value.set(p.horizon).lerp(grey.clone().offsetHSL(0, 0, 0.08), wet * 0.85);
    u.sunColor.value.set(p.sunColor).multiplyScalar(1 - wet * 0.9);
    u.stars.value = p.night > 0.9 && !wet ? 1 : 0;
    u.cloudCover.value = 0.42 + wet * 0.45;
    u.glow.value = p.night > 0.9 ? 1 : p.night > 0.3 ? 0.35 : 0;
    const el = THREE.MathUtils.degToRad(p.elevation);
    const az = THREE.MathUtils.degToRad(p.azimuth);
    this.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    u.sunDir.value.copy(this.sunDir);

    this.sun.color.set(p.sunColor);
    this.sun.intensity = p.sun * (1 - wet * 0.75);
    this.hemi.color.set(p.hemiSky).lerp(grey, wet * 0.5);
    this.hemi.groundColor.set(p.hemiGround);
    this.hemi.intensity = p.hemi * (1 + wet * 0.15);
    this.renderer.toneMappingExposure = p.exposure * (1 - wet * 0.08);
    this.night = Math.max(p.night, wet * 0.35);
    worldUniforms.night.value = this.night;
    const fog = this.scene.fog as THREE.Fog;
    fog.color.copy(u.horizonColor.value).multiplyScalar(p.night > 0.9 ? 0.8 : 0.96);
    fog.near = this.viewDistance * (wet ? 0.1 : 0.3);
    fog.far = this.viewDistance * (weather === 'storm' ? 0.65 : weather === 'rain' ? 0.82 : 1);
    this.rain.visible = wet > 0;

    const envScene = new THREE.Scene();
    envScene.add(this.sky.clone());
    this.cache.target?.dispose();
    this.cache.target = this.cache.pmrem.fromScene(envScene, 0.02, 0.1, 500);
    this.scene.environment = this.cache.target.texture;
    this.scene.environmentIntensity = p.night > 0.9 ? 0.4 : 0.55;
  }

  update(dt: number, camera: THREE.Camera, focus: THREE.Vector3): void {
    this.sky.position.copy(camera.position);
    this.sky.material.uniforms.time.value += dt;
    worldUniforms.time.value += dt;
    this.sun.target.position.copy(focus);
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 200);
    if (this.rain.visible) this.updateRain(dt, camera.position);
    if (this.weather === 'storm') {
      this.nextFlash -= dt;
      if (this.nextFlash < 0) {
        this.nextFlash = 7 + Math.random() * 18;
        this.flash = 1;
        this.onThunder?.();
      }
    }
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 3);
      this.hemi.intensity = PRESETS[this.time].hemi * 1.15 + this.flash * 4 * (Math.random() > 0.4 ? 1 : 0);
    }
  }

  private updateRain(dt: number, eye: THREE.Vector3): void {
    const position = this.rain.geometry.attributes.position as THREE.BufferAttribute;
    const count = this.weather === 'storm' ? RAIN_DROPS : RAIN_DROPS / 2;
    const d = this.drops;
    for (let i = 0; i < count; i++) {
      let y = d[i * 3 + 1] - 17 * dt;
      if (y < 0) y += 25;
      d[i * 3 + 1] = y;
      let dx = d[i * 3];
      let dz = d[i * 3 + 2];
      // Inside the train, keep drops outside the car body.
      const near = viewState.indoors ? Math.hypot(dx, dz) : 99;
      if (near < 4.5) {
        const scale = 4.5 / Math.max(near, 0.1);
        dx *= scale;
        dz *= scale;
      }
      const x = eye.x + dx;
      const wy = eye.y - 8 + y;
      const z = eye.z + dz;
      position.setXYZ(i * 2, x, wy, z);
      position.setXYZ(i * 2 + 1, x + 0.05, wy + 0.55, z);
    }
    this.rain.geometry.setDrawRange(0, count * 2);
    position.needsUpdate = true;
  }
}

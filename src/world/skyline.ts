/** The city beyond the built streets: a hazy skyline ring and a plain of distant roofs. */
import * as THREE from 'three';
import type { Track } from '../line/Track';
import { worldUniforms } from './shared';
import type { CityStyle } from './styles';
import { canvasTexture, seeded } from './textures';

/** Silhouettes 2048 px round the ring; red marks lit windows, alpha the buildings. */
function skylineTexture(style: CityStyle): THREE.Texture {
  const texture = canvasTexture(2048, 256, (g, w, h) => {
    const rnd = seeded(23);
    g.clearRect(0, 0, w, h);
    for (let layer = 0; layer < 2; layer++) {
      for (let x = -20; x < w; ) {
        const tall = rnd() < style.towers * 1.5;
        const bw = tall ? 10 + rnd() * 16 : 8 + rnd() * 34;
        const bh = tall ? 70 + rnd() * 90 : 22 + rnd() * rnd() * 52 + layer * 8;
        g.fillStyle = '#000';
        g.fillRect(x, h - bh, bw, bh);
        if (rnd() < 0.3) g.fillRect(x + bw * 0.3, h - bh - 5, bw * 0.3, 5);
        if (rnd() < 0.06) g.fillRect(x + bw * 0.5, h - bh - 22, 2, 22);
        for (let k = 0; k < bh / 9; k++) {
          if (rnd() < 0.3) {
            g.fillStyle = '#f00';
            g.fillRect(x + 2 + rnd() * (bw - 5), h - bh + 4 + rnd() * (bh - 8), 2, 2);
          }
        }
        x += bw + (rnd() < 0.25 ? rnd() * 22 : 0);
      }
    }
    // Tree canopies along the foot.
    g.fillStyle = '#000';
    for (let x = 0; x < w; x += 6) {
      g.beginPath();
      g.arc(x, h - 4 - rnd() * 8, 5 + rnd() * 7, 0, Math.PI * 2);
      g.fill();
    }
  }, false);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

/** Rooftops, greenery and lanes seen from afar; 256 m square. */
function roofTexture(style: CityStyle): THREE.Texture {
  const texture = canvasTexture(256, 256, (g, w, h) => {
    const rnd = seeded(57);
    g.fillStyle = '#9c8f7a';
    g.fillRect(0, 0, w, h);
    const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
    for (let i = 0; i < 520; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const roll = rnd();
      g.fillStyle = roll < 0.3 ? '#56713c' : hex(roll < 0.6 ? style.homes[(rnd() * style.homes.length) | 0] : style.roofs[(rnd() * style.roofs.length) | 0]);
      if (roll < 0.3) {
        g.beginPath();
        g.arc(x, y, 2 + rnd() * 5, 0, Math.PI * 2);
        g.fill();
      } else g.fillRect(x, y, 5 + rnd() * 9, 5 + rnd() * 9);
    }
    g.fillStyle = '#4c4a47';
    for (let x = 30; x < w; x += 85) g.fillRect(x, 0, 4, h);
    for (let y = 50; y < h; y += 110) g.fillRect(0, y, w, 3);
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

const VERTEX = `varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Output without tone mapping so the base of the ring matches the fog colour exactly.
const FRAGMENT = `uniform sampler2D map;
uniform vec3 fogColor;
uniform float night, repeat;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(map, vec2(vUv.x * repeat, vUv.y));
  if (t.a < 0.5) discard;
  vec3 body = mix(fogColor, vec3(0.24, 0.27, 0.34), 0.2 - 0.08 * vUv.y);
  body = mix(body, vec3(0.04, 0.05, 0.08), night * 0.55);
  body += vec3(1.0, 0.72, 0.4) * t.r * night * 0.9;
  gl_FragColor = vec4(mix(fogColor, body, smoothstep(0.03, 0.22, vUv.y)), 1.0);
}`;

export class Skyline {
  readonly group = new THREE.Group();
  private readonly ring: THREE.Mesh;
  private readonly plain: THREE.Mesh;
  private readonly track: Track;
  private level = NaN;
  private readonly here = new THREE.Vector3();

  constructor(track: Track, view: number, style: CityStyle) {
    this.track = track;
    const radius = view * 1.25;
    const ring = new THREE.CylinderGeometry(radius, radius, 200, 96, 1, true);
    const material = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, night: { value: 0 }, repeat: { value: 3 } }]),
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      side: THREE.BackSide,
      fog: true,
    });
    material.uniforms.map.value = skylineTexture(style);
    material.uniforms.night = worldUniforms.night;
    this.ring = new THREE.Mesh(ring, material);
    const plain = new THREE.CircleGeometry(radius * 1.02, 48).rotateX(-Math.PI / 2);
    const map = roofTexture(style);
    const uv = plain.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * radius * 2) / 256, (uv.getY(i) * radius * 2) / 256);
    this.plain = new THREE.Mesh(plain, new THREE.MeshLambertMaterial({ map }));
    this.ring.frustumCulled = false;
    this.group.add(this.ring, this.plain);
  }

  update(s: number): void {
    this.group.visible = this.track.structure(s) !== 'tunnel';
    if (!this.group.visible) return;
    const p = this.track.position(s, 0, 0, this.here);
    // Sit below the lowest ground nearby so nearer streets always cover the plain.
    let low = Infinity;
    for (let d = -600; d <= 900; d += 150) low = Math.min(low, this.track.groundAt(s + d));
    this.level = Number.isNaN(this.level) ? low : this.level + (low - this.level) * 0.02;
    this.group.position.set(p.x, this.level, p.z);
    this.plain.position.y = -8;
    this.ring.position.y = 100 - 9;
  }

  dispose(): void {
    for (const mesh of [this.ring, this.plain]) {
      mesh.geometry.dispose();
      const material = mesh.material as THREE.ShaderMaterial & THREE.MeshLambertMaterial;
      (material.uniforms?.map.value as THREE.Texture | undefined)?.dispose();
      material.map?.dispose();
      material.dispose();
    }
  }
}

/**
 * Static scenery is merged into vertex-coloured meshes that share one material, so a whole
 * chunk or coach costs a handful of draw calls however many colours it uses.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { worldUniforms } from './shared';

/** Roughness, metalness, glow at night and constant glow (both × 4 of the paint colour). */
export type Surface = readonly [number, number, number, number];

export const MATTE: Surface = [0.88, 0, 0, 0];
export const SATIN: Surface = [0.55, 0.05, 0, 0];
export const GLOSS: Surface = [0.25, 0.1, 0, 0];
export const METAL: Surface = [0.38, 0.85, 0, 0];
/** Lit only after dark. */
export const NIGHT_LAMP: Surface = [0.4, 0, 0.55, 0];
export const NIGHT_GLOW: Surface = [0.5, 0, 0.16, 0];
/** Always lit, e.g. tunnel and ceiling lights. */
export const LIT: Surface = [0.4, 0, 0, 0.35];

export class Builder {
  private pos = new Float32Array(768);
  private nor = new Float32Array(768);
  private col = new Uint8Array(1024);
  private sur = new Uint8Array(1024);
  private idx = new Uint32Array(1024);
  private nv = 0;
  private ni = 0;
  private r = 200;
  private g = 200;
  private b = 200;
  private tint = 0;
  private s0 = 224;
  private s1 = 0;
  private s2 = 0;
  private s3 = 0;

  /** Colour (sRGB hex) and surface used by everything added next. */
  paint(color: number, surface: Surface = MATTE, tint = false): this {
    this.r = (color >> 16) & 255;
    this.g = (color >> 8) & 255;
    this.b = color & 255;
    this.tint = tint ? 255 : 0;
    this.s0 = Math.round(surface[0] * 255);
    this.s1 = Math.round(surface[1] * 255);
    this.s2 = Math.round(Math.min(1, surface[2]) * 255);
    this.s3 = Math.round(Math.min(1, surface[3]) * 255);
    return this;
  }

  get vertexCount(): number {
    return this.nv;
  }

  private reserve(vertices: number, indices: number): void {
    if ((this.nv + vertices) * 3 > this.pos.length) {
      let size = this.pos.length;
      while ((this.nv + vertices) * 3 > size) size *= 2;
      this.pos = grow(this.pos, new Float32Array(size));
      this.nor = grow(this.nor, new Float32Array(size));
      this.col = grow(this.col, new Uint8Array((size / 3) * 4));
      this.sur = grow(this.sur, new Uint8Array((size / 3) * 4));
    }
    if (this.ni + indices > this.idx.length) {
      let size = this.idx.length;
      while (this.ni + indices > size) size *= 2;
      this.idx = grow(this.idx, new Uint32Array(size));
    }
  }

  private vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number): number {
    const i = this.nv++;
    const p = i * 3;
    this.pos[p] = x;
    this.pos[p + 1] = y;
    this.pos[p + 2] = z;
    this.nor[p] = nx;
    this.nor[p + 1] = ny;
    this.nor[p + 2] = nz;
    const c = i * 4;
    this.col[c] = this.r;
    this.col[c + 1] = this.g;
    this.col[c + 2] = this.b;
    this.col[c + 3] = this.tint;
    this.sur[c] = this.s0;
    this.sur[c + 1] = this.s1;
    this.sur[c + 2] = this.s2;
    this.sur[c + 3] = this.s3;
    return i;
  }

  /** Quad a, b, c, d counter-clockwise seen from the front. */
  quad(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, dx: number, dy: number, dz: number): void {
    const ux = cx - ax;
    const uy = cy - ay;
    const uz = cz - az;
    const vx = dx - bx;
    const vy = dy - by;
    const vz = dz - bz;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    this.reserve(4, 6);
    const a = this.vertex(ax, ay, az, nx, ny, nz);
    this.vertex(bx, by, bz, nx, ny, nz);
    this.vertex(cx, cy, cz, nx, ny, nz);
    this.vertex(dx, dy, dz, nx, ny, nz);
    const k = this.ni;
    const idx = this.idx;
    idx[k] = a;
    idx[k + 1] = a + 1;
    idx[k + 2] = a + 2;
    idx[k + 3] = a;
    idx[k + 4] = a + 2;
    idx[k + 5] = a + 3;
    this.ni += 6;
  }

  triangle(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number): void {
    const ux = bx - ax;
    const uy = by - ay;
    const uz = bz - az;
    const vx = cx - ax;
    const vy = cy - ay;
    const vz = cz - az;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    this.reserve(3, 3);
    const a = this.vertex(ax, ay, az, nx, ny, nz);
    this.vertex(bx, by, bz, nx, ny, nz);
    this.vertex(cx, cy, cz, nx, ny, nz);
    this.idx[this.ni++] = a;
    this.idx[this.ni++] = a + 1;
    this.idx[this.ni++] = a + 2;
  }

  /** Box of full size (sx, sy, sz) centred at (x, y, z), rotated by yaw. `open` skips faces that are never seen. */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw = 0, open: 'none' | 'bottom' | 'ends' = 'bottom'): void {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    // Local +x maps to (c, 0, -s) and local +z to (s, 0, c), matching Object3D.rotation.y.
    const hx = sx / 2;
    const hz = sz / 2;
    const ax = c * hx;
    const az = -s * hx;
    const bx = s * hz;
    const bz = c * hz;
    const y0 = y - sy / 2;
    const y1 = y + sy / 2;
    const x0 = x - ax - bx;
    const z0 = z - az - bz;
    const x1 = x + ax - bx;
    const z1 = z + az - bz;
    const x2 = x + ax + bx;
    const z2 = z + az + bz;
    const x3 = x - ax + bx;
    const z3 = z - az + bz;
    this.quad(x0, y1, z0, x3, y1, z3, x2, y1, z2, x1, y1, z1);
    if (open === 'none') this.quad(x0, y0, z0, x1, y0, z1, x2, y0, z2, x3, y0, z3);
    this.quad(x3, y0, z3, x2, y0, z2, x2, y1, z2, x3, y1, z3);
    this.quad(x1, y0, z1, x0, y0, z0, x0, y1, z0, x1, y1, z1);
    if (open !== 'ends') {
      this.quad(x2, y0, z2, x1, y0, z1, x1, y1, z1, x2, y1, z2);
      this.quad(x0, y0, z0, x3, y0, z3, x3, y1, z3, x0, y1, z0);
    }
  }

  /** Square tube of width w from a to b. */
  strut(ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number): void {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-4) return;
    // Two unit vectors across the tube.
    let ux = -dz;
    const uy = 0;
    let uz = dx;
    const ul = Math.hypot(ux, uz);
    if (ul < 1e-4) {
      ux = 1;
      uz = 0;
    } else {
      ux /= ul;
      uz /= ul;
    }
    let vx = (dy * uz - dz * uy) / len;
    let vy = (dz * ux - dx * uz) / len;
    let vz = (dx * uy - dy * ux) / len;
    const h = w / 2;
    ux *= h;
    uz *= h;
    vx *= h;
    vy *= h;
    vz *= h;
    const corner = (s: number, t: number, end: number): [number, number, number] => [ax + dx * end + ux * s + vx * t, ay + dy * end + vy * t, az + dz * end + uz * s + vz * t];
    for (const [s0, t0, s1, t1] of [[1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1], [1, -1, 1, 1]]) {
      const a = corner(s0, t0, 0);
      const b = corner(s1, t1, 0);
      const c = corner(s1, t1, 1);
      const d = corner(s0, t0, 1);
      this.quad(...a, ...b, ...c, ...d);
    }
  }

  /** Upright cylinder or cone from y0 to y0 + h with flat-shaded sides. */
  cylinder(x: number, y0: number, z: number, r0: number, r1: number, h: number, segments = 8, cap = true): void {
    const y1 = y0 + h;
    for (let k = 0; k < segments; k++) {
      const a = (k / segments) * Math.PI * 2;
      const b = ((k + 1) / segments) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const cb = Math.cos(b);
      const sb = Math.sin(b);
      if (r1 > 0) this.quad(x + cb * r0, y0, z + sb * r0, x + ca * r0, y0, z + sa * r0, x + ca * r1, y1, z + sa * r1, x + cb * r1, y1, z + sb * r1);
      else this.triangle(x + cb * r0, y0, z + sb * r0, x + ca * r0, y0, z + sa * r0, x, y1, z);
      if (cap && r1 > 0) this.triangle(x, y1, z, x + cb * r1, y1, z + sb * r1, x + ca * r1, y1, z + sa * r1);
    }
  }

  /** Append existing geometry, transformed, in the current paint. */
  geometry(source: THREE.BufferGeometry, matrix?: THREE.Matrix4): void {
    this.append(source, matrix, false);
  }

  /** Append geometry that already carries paint and surface attributes, filling tinted parts. */
  baked(source: THREE.BufferGeometry, matrix?: THREE.Matrix4, tint?: number): void {
    const first = this.nv;
    this.append(source, matrix, true);
    if (tint === undefined) return;
    const col = this.col;
    for (let c = first * 4; c < this.nv * 4; c += 4) {
      if (col[c + 3] < 128) continue;
      col[c] = (tint >> 16) & 255;
      col[c + 1] = (tint >> 8) & 255;
      col[c + 2] = tint & 255;
      col[c + 3] = 0;
    }
  }

  private append(source: THREE.BufferGeometry, matrix: THREE.Matrix4 | undefined, painted: boolean): void {
    const position = source.attributes.position as THREE.BufferAttribute;
    const normal = source.attributes.normal as THREE.BufferAttribute | undefined;
    const index = source.index;
    const count = position.count;
    this.reserve(count, index ? index.count : count);
    const base = this.nv;
    const e = matrix?.elements;
    const normalMatrix = matrix ? scratch.getNormalMatrix(matrix).elements : undefined;
    const paint = painted ? (source.attributes.paint as THREE.BufferAttribute).array : undefined;
    const surface = painted ? (source.attributes.surface as THREE.BufferAttribute).array : undefined;
    for (let i = 0; i < count; i++) {
      let x = position.getX(i);
      let y = position.getY(i);
      let z = position.getZ(i);
      let nx = normal ? normal.getX(i) : 0;
      let ny = normal ? normal.getY(i) : 1;
      let nz = normal ? normal.getZ(i) : 0;
      if (e && normalMatrix) {
        const px = x;
        const py = y;
        const pz = z;
        x = e[0] * px + e[4] * py + e[8] * pz + e[12];
        y = e[1] * px + e[5] * py + e[9] * pz + e[13];
        z = e[2] * px + e[6] * py + e[10] * pz + e[14];
        const n = normalMatrix;
        const mx = n[0] * nx + n[3] * ny + n[6] * nz;
        const my = n[1] * nx + n[4] * ny + n[7] * nz;
        const mz = n[2] * nx + n[5] * ny + n[8] * nz;
        const len = Math.hypot(mx, my, mz) || 1;
        nx = mx / len;
        ny = my / len;
        nz = mz / len;
      }
      const v = this.vertex(x, y, z, nx, ny, nz);
      if (paint && surface) {
        for (let k = 0; k < 4; k++) {
          this.col[v * 4 + k] = paint[i * 4 + k];
          this.sur[v * 4 + k] = surface[i * 4 + k];
        }
      }
    }
    // A mirrored transform flips the winding, so restore it.
    const flip = matrix ? matrix.determinant() < 0 : false;
    const total = index ? index.count : count;
    for (let i = 0; i < total; i += 3) {
      const a = index ? index.getX(i) : i;
      const b = index ? index.getX(i + 1) : i + 1;
      const c = index ? index.getX(i + 2) : i + 2;
      this.idx[this.ni++] = base + a;
      this.idx[this.ni++] = base + (flip ? c : b);
      this.idx[this.ni++] = base + (flip ? b : c);
    }
  }

  build(): THREE.BufferGeometry | null {
    if (!this.ni) return null;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, this.nv * 3), 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(this.nor.slice(0, this.nv * 3), 3));
    geometry.setAttribute('paint', new THREE.BufferAttribute(this.col.slice(0, this.nv * 4), 4, true));
    geometry.setAttribute('surface', new THREE.BufferAttribute(this.sur.slice(0, this.nv * 4), 4, true));
    const index = this.idx.subarray(0, this.ni);
    geometry.setIndex(new THREE.BufferAttribute(this.nv < 65536 ? Uint16Array.from(index) : index.slice(), 1));
    geometry.computeBoundingSphere();
    return geometry;
  }

  mesh(material: THREE.Material = uberMaterial(), castShadow = false, receiveShadow = true): THREE.Mesh | null {
    const geometry = this.build();
    if (!geometry) return null;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    return mesh;
  }
}

const scratch = new THREE.Matrix3();

function grow<T extends Float32Array | Uint8Array | Uint32Array>(from: T, to: T): T {
  to.set(from);
  return to;
}

function patch(lift: { value: number }) {
  return (shader: THREE.WebGLProgramParametersWithUniforms): void => {
    shader.uniforms.uNight = worldUniforms.night;
    shader.uniforms.uLift = lift;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 paint;\nattribute vec4 surface;\nvarying vec3 vPaint;\nvarying vec4 vSurface;')
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
      vPaint = paint.rgb * paint.rgb * (paint.rgb * 0.2 + 0.8);
      #ifdef USE_INSTANCING_COLOR
        if (paint.a > 0.5) vPaint *= instanceColor.rgb;
      #endif
      vSurface = surface;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;\nuniform float uLift;\nvarying vec3 vPaint;\nvarying vec4 vSurface;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vPaint;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurface.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vPaint * ((vSurface.z + uLift) * uNight + vSurface.w) * 4.0;');
  };
}

function painted(name: string, lift: number): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ name });
  material.onBeforeCompile = patch({ value: lift });
  return material;
}

let uber: THREE.MeshStandardMaterial | undefined;
let lit: THREE.MeshStandardMaterial | undefined;

/** The shared material for baked geometry. */
export function uberMaterial(): THREE.MeshStandardMaterial {
  return (uber ??= painted('uber', 0));
}

/** For places with their own lighting after dark, such as station platforms. */
export function litMaterial(): THREE.MeshStandardMaterial {
  return (lit ??= painted('lit', 0.085));
}

const BRIGHT_AT_NIGHT = /lamp|head|tail|glow/;

/** Paint and surface equivalent to a plain glTF material. */
export function paintOf(material: THREE.MeshStandardMaterial): { color: number; surface: Surface; tint: boolean } {
  if (material.name === 'tint') return { color: 0xffffff, surface: [material.roughness, material.metalness, 0, 0], tint: true };
  let night = 0;
  let glow = 0;
  const e = material.emissive;
  const strength = e ? Math.max(e.r, e.g, e.b) * material.emissiveIntensity : 0;
  if (strength > 0.01) {
    if (BRIGHT_AT_NIGHT.test(material.name)) night = Math.min(1, strength / 4);
    else glow = Math.min(1, strength / 8);
  }
  return { color: material.color.getHex(), surface: [material.roughness, material.metalness, night, glow], tint: false };
}

export interface Baked {
  solid: THREE.BufferGeometry | null;
  rest: { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial }[];
}

/**
 * Bake a glTF subtree (in its own space) into one painted geometry. Textured, transparent and
 * `keep` materials stay separate, one geometry each.
 */
export function bake(
  root: THREE.Object3D,
  keep: (material: THREE.MeshStandardMaterial) => boolean = () => false,
  paint: (material: THREE.MeshStandardMaterial) => ReturnType<typeof paintOf> = paintOf,
): Baked {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const builder = new Builder();
  const buckets = new Map<THREE.MeshStandardMaterial, THREE.BufferGeometry[]>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE.MeshStandardMaterial;
    const matrix = inverse.clone().multiply(mesh.matrixWorld);
    if (material.transparent || material.map || keep(material)) {
      let list = buckets.get(material);
      if (!list) buckets.set(material, (list = []));
      list.push(mesh.geometry.clone().applyMatrix4(matrix));
    } else {
      const p = paint(material);
      builder.paint(p.color, p.surface, p.tint).geometry(mesh.geometry, matrix);
    }
  });
  const rest: Baked['rest'] = [];
  for (const [material, list] of buckets) {
    const geometry = list.length > 1 ? mergeGeometries(list) : list[0];
    if (geometry) rest.push({ geometry, material });
  }
  return { solid: builder.build(), rest };
}

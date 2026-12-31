/** Trees: instanced species near the line, low-poly stand-ins farther out. */
import * as THREE from 'three';
import type { Assets } from './assets';
import { Builder, MATTE } from './batch';
import { instanced } from './structures';
import type { CityStyle, Species } from './styles';

const FAR_LEAF: Record<Species, number> = {
  tree_broad: 0x3f6a2a,
  tree_round: 0x355c26,
  tree_gulmohar: 0xa8462a,
  tree_jacaranda: 0x7a5c96,
  tree_amaltas: 0xa89a32,
  tree_palm: 0x4a7a2e,
  tree_ashoka: 0x2d4e22,
  tree_banana: 0x5a8c34,
  bush: 0x44702c,
};
/** Canopy height, radius and vertical squash of the far stand-ins. */
const FAR_SHAPE: Record<Species, [number, number, number]> = {
  tree_broad: [6.4, 4.4, 0.5],
  tree_round: [4.8, 2.6, 0.85],
  tree_gulmohar: [5.2, 3.3, 0.45],
  tree_jacaranda: [5.4, 2.6, 0.7],
  tree_amaltas: [4.0, 2.0, 0.8],
  tree_palm: [8.4, 2.4, 0.35],
  tree_ashoka: [4.2, 1.1, 2.6],
  tree_banana: [2.2, 1.4, 0.7],
  bush: [0.45, 0.75, 0.6],
};

const blob = new THREE.IcosahedronGeometry(1, 0);

export class Planting {
  private readonly near = new Map<Species, { matrices: THREE.Matrix4[]; tints: number[] }>();
  private readonly style: CityStyle;
  private readonly total: number;
  private readonly matrix = new THREE.Matrix4();
  private readonly quaternion = new THREE.Quaternion();
  private readonly position = new THREE.Vector3();
  private readonly scale = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor(style: CityStyle) {
    this.style = style;
    this.total = style.trees.reduce((a, [, w]) => a + w, 0);
  }

  species(r: number): Species {
    let acc = 0;
    for (const [species, weight] of this.style.trees) {
      acc += weight / this.total;
      if (r < acc) return species;
    }
    return this.style.trees[0][0];
  }

  /** `far` receives the stand-in when the tree is too distant for leaves. */
  add(species: Species, x: number, y: number, z: number, scale: number, turn: number, near: boolean, far: Builder): void {
    if (near) {
      let list = this.near.get(species);
      if (!list) this.near.set(species, (list = { matrices: [], tints: [] }));
      this.quaternion.setFromAxisAngle(this.up, turn);
      list.matrices.push(new THREE.Matrix4().compose(this.position.set(x, y, z), this.quaternion, this.scale.setScalar(scale)));
      list.tints.push(0.82 + ((turn * 7.31) % 1) * 0.3);
      return;
    }
    const [h, r, squash] = FAR_SHAPE[species];
    this.quaternion.setFromAxisAngle(this.up, turn);
    this.matrix.compose(this.position.set(x, y + h * scale, z), this.quaternion, this.scale.set(r * scale, r * squash * scale, r * scale));
    far.paint(FAR_LEAF[species], MATTE).geometry(blob, this.matrix);
    if (species !== 'bush') far.paint(species === 'tree_palm' ? 0x8a7a66 : 0x5e4630, MATTE).box(x, y + (h * scale) / 2, z, 0.35, h * scale, 0.35, turn, 'bottom');
  }

  meshes(assets: Assets, castShadow: boolean): THREE.InstancedMesh[] {
    const out: THREE.InstancedMesh[] = [];
    const tint = new THREE.Color();
    for (const [species, list] of this.near) {
      for (const part of assets.props[species]) {
        const mesh = instanced(part.geometry, part.material, list.matrices, castShadow);
        list.tints.forEach((t, i) => mesh.setColorAt(i, tint.setRGB(t, t * 1.02, t * 0.92)));
        out.push(mesh);
      }
    }
    return out;
  }
}

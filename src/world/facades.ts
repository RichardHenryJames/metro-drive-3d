/**
 * Facade bays (3.2 m wide × 3.1 m high) in a texture array, so walls can tile by floor and
 * bay while one material covers every style. Alpha marks what each pixel is: 1 = painted
 * wall (takes the building's colour), 0.5 = fixed colour, 0 = glass (may light up at night).
 */
import * as THREE from 'three';
import { seeded } from './textures';

export const LAYER = {
  wall: 0,
  window: 1,
  balcony: 2,
  pair: 3,
  grill: 4,
  apartment: 5,
  curtain: 6,
  ribbon: 7,
  office: 8,
  arched: 9,
  jharokha: 10,
  tower: 11,
  shutter: 12,
  storefront: 13,
  entry: 14,
  metal: 15,
} as const;

const SIZE = 256;
const LAYERS = 16;

type Kind = 'paint' | 'fixed' | 'glass';
const MASK: Record<Kind, string> = { paint: '#ffffff', fixed: '#808080', glass: '#000000' };

class Tile {
  private readonly colour = document.createElement('canvas');
  private readonly mask = document.createElement('canvas');
  readonly g: CanvasRenderingContext2D;
  readonly m: CanvasRenderingContext2D;

  constructor() {
    this.colour.width = this.colour.height = this.mask.width = this.mask.height = SIZE;
    this.g = this.colour.getContext('2d', { willReadFrequently: true })!;
    this.m = this.mask.getContext('2d', { willReadFrequently: true })!;
  }

  rect(x: number, y: number, w: number, h: number, colour: string | CanvasGradient, kind: Kind = 'fixed'): void {
    this.g.fillStyle = colour;
    this.g.fillRect(x, y, w, h);
    this.m.fillStyle = MASK[kind];
    this.m.fillRect(x, y, w, h);
  }

  path(draw: (c: CanvasRenderingContext2D) => void, colour: string | CanvasGradient, kind: Kind = 'fixed'): void {
    for (const [ctx, style] of [[this.g, colour], [this.m, MASK[kind]]] as const) {
      ctx.fillStyle = style;
      ctx.beginPath();
      draw(ctx);
      ctx.fill();
    }
  }

  /** Overlay shading on the colour only, keeping what each pixel is. */
  shade(x: number, y: number, w: number, h: number, colour: string): void {
    this.g.fillStyle = colour;
    this.g.fillRect(x, y, w, h);
  }

  /** Copy into slice `layer`, flipped so v = 0 is the foot of the wall. */
  write(data: Uint8Array, layer: number): void {
    const rgb = this.g.getImageData(0, 0, SIZE, SIZE).data;
    const alpha = this.m.getImageData(0, 0, SIZE, SIZE).data;
    let o = layer * SIZE * SIZE * 4;
    for (let y = SIZE - 1; y >= 0; y--) {
      for (let x = 0; x < SIZE; x++, o += 4) {
        const i = (y * SIZE + x) * 4;
        data[o] = rgb[i];
        data[o + 1] = rgb[i + 1];
        data[o + 2] = rgb[i + 2];
        data[o + 3] = alpha[i];
      }
    }
  }
}

function plaster(t: Tile, rnd: () => number): void {
  t.rect(0, 0, SIZE, SIZE, '#f2efe8', 'paint');
  for (let i = 0; i < 900; i++) {
    const v = rnd();
    t.shade(rnd() * SIZE, rnd() * SIZE, 2 + rnd() * 5, 1 + rnd() * 3, v < 0.5 ? 'rgba(90,80,60,0.05)' : 'rgba(255,255,255,0.08)');
  }
  // Floor slab line.
  t.shade(0, SIZE - 9, SIZE, 9, 'rgba(70,60,50,0.18)');
  t.shade(0, SIZE - 11, SIZE, 2, 'rgba(255,255,255,0.35)');
}

function stains(t: Tile, rnd: () => number, x: number, y: number, w: number): void {
  for (let i = 0; i < 5; i++) t.shade(x + rnd() * w, y, 2 + rnd() * 5, 18 + rnd() * 50, 'rgba(80,70,55,0.08)');
}

function glassFill(t: Tile, x: number, y: number, w: number, h: number, top = '#8fb0c8', bottom = '#2c3e4e'): void {
  const gradient = t.g.createLinearGradient(x, y, x + w * 0.4, y + h);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  t.rect(x, y, w, h, gradient, 'glass');
  t.shade(x + w * 0.1, y + 2, w * 0.16, h - 4, 'rgba(220,235,250,0.12)');
}

/** Framed window with optional security grill, curtain and sill. */
function window_(t: Tile, rnd: () => number, x: number, y: number, w: number, h: number, panes: number, grill: boolean, frame = '#f4f4f0'): void {
  t.rect(x - 6, y - 6, w + 12, h + 12, frame);
  glassFill(t, x, y, w, h);
  if (rnd() < 0.6) {
    const colours = ['#b86b5a', '#6d8f6a', '#c9a35f', '#7a6ea0', '#a9b7c4'];
    const cw = w * (0.2 + rnd() * 0.3);
    const c = colours[(rnd() * colours.length) | 0];
    t.shade(rnd() < 0.5 ? x : x + w - cw, y, cw, h, `${c}66`);
  }
  for (let i = 1; i < panes; i++) t.rect(x + (w * i) / panes - 2, y, 4, h, frame);
  if (grill) {
    for (let gx = x + 8; gx < x + w - 4; gx += 14) t.rect(gx, y, 2, h, '#3d3d40');
    for (let gy = y + h * 0.33; gy < y + h - 4; gy += h * 0.33) t.rect(x, gy, w, 2, '#3d3d40');
  }
  t.rect(x - 10, y + h + 4, w + 20, 8, '#dcd8cd');
  t.shade(x - 10, y + h + 12, w + 20, 5, 'rgba(0,0,0,0.22)');
  stains(t, rnd, x - 8, y + h + 14, w + 16);
}

/** Shadow cast by a sunshade over an opening. */
const eave = (t: Tile, x: number, y: number, w: number) => {
  t.shade(x - 16, y - 24, w + 32, 9, 'rgba(120,110,95,0.45)');
  t.shade(x - 12, y - 15, w + 24, 12, 'rgba(0,0,0,0.22)');
};

const DRAW: Record<number, (t: Tile, rnd: () => number) => void> = {
  [LAYER.wall]: (t, rnd) => {
    plaster(t, rnd);
    stains(t, rnd, 20, 0, SIZE - 40);
    t.rect(188, 74, 44, 56, '#4b6072', 'glass');
    t.rect(184, 70, 52, 6, '#d9d4c8');
    t.rect(32, 0, 5, SIZE, '#8c8a86');
  },
  [LAYER.window]: (t, rnd) => {
    plaster(t, rnd);
    eave(t, 62, 70, 132);
    window_(t, rnd, 62, 70, 132, 108, 3, true);
  },
  [LAYER.balcony]: (t, rnd) => {
    plaster(t, rnd);
    eave(t, 26, 58, 96);
    t.rect(20, 52, 108, 196, '#e9e6dc');
    t.rect(28, 60, 44, 188, '#6e4a2f');
    glassFill(t, 76, 60, 44, 150);
    t.rect(76, 210, 44, 38, '#7a5436');
    t.rect(62, 150, 6, 16, '#c9a445');
    window_(t, rnd, 162, 74, 66, 92, 2, true);
  },
  [LAYER.pair]: (t, rnd) => {
    plaster(t, rnd);
    for (const x of [34, 164]) {
      eave(t, x, 74, 58);
      window_(t, rnd, x, 74, 58, 100, 2, rnd() < 0.5, '#7b5338');
    }
  },
  [LAYER.grill]: (t, rnd) => {
    plaster(t, rnd);
    eave(t, 36, 58, 184);
    window_(t, rnd, 36, 58, 184, 118, 4, true);
    // Split AC outdoor unit below.
    t.rect(150, 196, 66, 40, '#e8e8e4');
    t.path((c) => c.arc(183, 216, 15, 0, Math.PI * 2), '#9a9c9d');
    t.shade(150, 236, 66, 8, 'rgba(0,0,0,0.2)');
  },
  [LAYER.apartment]: (t, rnd) => {
    plaster(t, rnd);
    t.rect(0, 0, SIZE, 26, '#cfc9bd', 'paint');
    window_(t, rnd, 26, 46, 204, 150, 3, false, '#b9bec3');
    t.rect(20, 204, 216, 6, '#565b60');
    for (let x = 24; x < 232; x += 18) t.rect(x, 210, 3, 30, '#565b60');
    t.rect(20, 238, 216, 5, '#565b60');
  },
  [LAYER.curtain]: (t, rnd) => {
    glassFill(t, 0, 0, SIZE, SIZE, '#9fc3d8', '#23394c');
    for (let i = 0; i < 6; i++) t.shade(rnd() * SIZE, 0, 12 + rnd() * 30, SIZE, 'rgba(255,255,255,0.06)');
    t.rect(0, SIZE - 46, SIZE, 46, '#3c5566', 'glass');
    for (let x = 0; x <= SIZE; x += SIZE / 3) t.rect(x - 3, 0, 6, SIZE, '#c3cbd1');
    t.rect(0, SIZE - 50, SIZE, 6, '#c3cbd1');
    t.rect(0, 0, SIZE, 5, '#c3cbd1');
  },
  [LAYER.ribbon]: (t, rnd) => {
    plaster(t, rnd);
    t.rect(0, 48, SIZE, 124, '#c9cdd0');
    glassFill(t, 0, 56, SIZE, 108, '#86a9c2', '#24384a');
    for (let x = 0; x < SIZE; x += 64) t.rect(x, 56, 5, 108, '#aeb4b8');
    t.shade(0, 172, SIZE, 14, 'rgba(0,0,0,0.2)');
  },
  [LAYER.office]: (t, rnd) => {
    plaster(t, rnd);
    for (const x of [22, 142]) window_(t, rnd, x, 56, 92, 140, 2, false, '#8d949b');
  },
  [LAYER.arched]: (t, rnd) => {
    plaster(t, rnd);
    t.rect(0, 8, SIZE, 14, '#efe7d2');
    t.shade(0, 22, SIZE, 6, 'rgba(0,0,0,0.2)');
    for (const x of [20, 236]) t.rect(x - 8, 28, 16, SIZE - 28, '#ece2c8');
    const arch = (c: CanvasRenderingContext2D, grow: number) => {
      c.moveTo(70 - grow, 214 + grow);
      c.lineTo(70 - grow, 104);
      c.arc(128, 104, 58 + grow, Math.PI, 0);
      c.lineTo(186 + grow, 214 + grow);
    };
    t.path((c) => arch(c, 12), '#efe7d2');
    t.path((c) => arch(c, 0), '#41546a', 'glass');
    // Louvred green shutters, typical of old Kolkata and Mumbai.
    for (const x of [70, 150]) {
      t.rect(x, 112, 36, 102, '#2f6b4a');
      for (let y = 118; y < 210; y += 9) t.shade(x + 3, y, 30, 3, 'rgba(0,0,0,0.3)');
    }
    t.rect(126, 66, 4, 148, '#efe7d2');
    t.rect(56, 214, 144, 12, '#d8ccb0');
    stains(t, rnd, 60, 226, 130);
  },
  [LAYER.jharokha]: (t, rnd) => {
    plaster(t, rnd);
    t.rect(0, 0, SIZE, 10, '#f6ede0');
    const scallop = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
      c.moveTo(x, y + h);
      c.lineTo(x, y + w * 0.4);
      c.quadraticCurveTo(x + w * 0.02, y + w * 0.18, x + w * 0.22, y + w * 0.22);
      c.quadraticCurveTo(x + w * 0.3, y, x + w * 0.5, y);
      c.quadraticCurveTo(x + w * 0.7, y, x + w * 0.78, y + w * 0.22);
      c.quadraticCurveTo(x + w * 0.98, y + w * 0.18, x + w, y + w * 0.4);
      c.lineTo(x + w, y + h);
    };
    for (const x of [26, 142]) {
      t.path((c) => scallop(c, x - 9, 54, 106, 162), '#fbf4e8');
      t.path((c) => scallop(c, x, 66, 88, 146), '#4a3a33', 'glass');
      // Lattice screen.
      for (let y = 120; y < 212; y += 12) t.rect(x, y, 88, 3, '#f3e6d4');
      for (let lx = x + 14; lx < x + 88; lx += 15) t.rect(lx, 116, 3, 96, '#f3e6d4');
      t.rect(x - 12, 214, 112, 10, '#f6ede0');
    }
  },
  [LAYER.tower]: (t, rnd) => {
    t.rect(0, 0, SIZE, SIZE, '#e9e4da', 'paint');
    t.rect(0, 0, 26, SIZE, '#cfc8bb', 'paint');
    t.rect(SIZE - 12, 0, 12, SIZE, '#cfc8bb', 'paint');
    glassFill(t, 44, 46, 96, 150);
    glassFill(t, 160, 86, 68, 110);
    t.rect(44, 196, 184, 10, '#7a7f84');
    t.rect(92, 46, 4, 150, '#c7ccd0');
    t.shade(0, SIZE - 10, SIZE, 10, 'rgba(60,55,50,0.3)');
    stains(t, rnd, 40, 206, 180);
  },
  [LAYER.shutter]: (t, rnd) => {
    plaster(t, rnd);
    t.rect(14, 40, 228, 216, '#3a3c3f');
    const inside = t.g.createLinearGradient(0, 130, 0, SIZE);
    inside.addColorStop(0, '#f5e3bb');
    inside.addColorStop(1, '#a98b5c');
    t.rect(22, 128, 212, 128, inside, 'glass');
    for (let i = 0; i < 46; i++) {
      const colours = ['#c0392b', '#2471a3', '#f1c40f', '#27ae60', '#8e44ad', '#ecf0f1', '#e67e22'];
      t.shade(28 + (i % 12) * 17, 140 + Math.floor(i / 12) * 24, 12, 18 + rnd() * 6, colours[(rnd() * colours.length) | 0]);
    }
    t.rect(22, 214, 212, 30, '#7c5a3a');
    t.rect(22, 48, 212, 80, '#9ea4a8');
    for (let y = 52; y < 128; y += 8) t.shade(22, y, 212, 3, 'rgba(0,0,0,0.3)');
    t.rect(0, 244, SIZE, 12, '#8a847a');
  },
  [LAYER.storefront]: (t, rnd) => {
    plaster(t, rnd);
    t.rect(8, 34, 240, 222, '#54606b');
    glassFill(t, 16, 44, 224, 200, '#d6e4ee', '#5c6f7e');
    for (const x of [16, 88, 168, 238]) t.rect(x, 44, 4, 200, '#c9ced3');
    t.rect(16, 74, 224, 4, '#c9ced3');
    for (let i = 0; i < 3; i++) t.shade(30 + i * 80, 100 + rnd() * 40, 44, 70, ['rgba(220,60,40,0.55)', 'rgba(30,110,190,0.55)', 'rgba(250,190,30,0.55)'][i]);
    t.rect(122, 120, 5, 40, '#eceff1');
    t.rect(0, 244, SIZE, 12, '#8a847a');
  },
  [LAYER.entry]: (t, rnd) => {
    plaster(t, rnd);
    eave(t, 30, 66, 80);
    t.rect(24, 60, 92, 196, '#e3ded2');
    t.rect(32, 68, 76, 188, '#5f3d27');
    t.shade(68, 68, 3, 188, 'rgba(0,0,0,0.35)');
    t.rect(92, 160, 8, 12, '#d1aa45');
    window_(t, rnd, 150, 96, 74, 82, 2, true);
    t.rect(140, 196, 26, 36, '#8f9396');
    t.rect(0, 244, SIZE, 12, '#8a847a');
    stains(t, rnd, 130, 190, 110);
  },
  [LAYER.metal]: (t, rnd) => {
    t.rect(0, 0, SIZE, SIZE, '#e6e8ea', 'paint');
    for (let x = 0; x < SIZE; x += 16) {
      t.shade(x, 0, 5, SIZE, 'rgba(0,0,0,0.18)');
      t.shade(x + 6, 0, 4, SIZE, 'rgba(255,255,255,0.3)');
    }
    for (let i = 0; i < 10; i++) t.shade(rnd() * SIZE, rnd() * SIZE, 4 + rnd() * 10, 20 + rnd() * 60, 'rgba(140,80,40,0.25)');
    t.rect(70, 96, 116, 160, '#6d7378');
    for (let y = 104; y < SIZE; y += 12) t.shade(70, y, 116, 3, 'rgba(0,0,0,0.25)');
  },
};

export function facadeArray(): THREE.DataArrayTexture {
  const data = new Uint8Array(SIZE * SIZE * 4 * LAYERS);
  const tile = new Tile();
  for (let layer = 0; layer < LAYERS; layer++) {
    tile.g.clearRect(0, 0, SIZE, SIZE);
    DRAW[layer](tile, seeded(layer * 131 + 7));
    tile.write(data, layer);
  }
  const texture = new THREE.DataArrayTexture(data, SIZE, SIZE, LAYERS);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Wall material. Geometry needs fuv (bays, floors), facade (layer, seed) and paint attributes.
 * The app drives emissiveIntensity with the time of day to light the windows.
 */
export function facadeMaterial(array: THREE.DataArrayTexture, name: string): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({ name, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.85 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFacade = { value: array };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 fuv;\nattribute vec2 facade;\nattribute vec3 paint;\nvarying vec2 vFuv;\nvarying vec2 vFacade;\nvarying vec3 vPaint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFuv = fuv;\nvFacade = facade;\nvPaint = paint * paint * (paint * 0.2 + 0.8);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uFacade;\nvarying vec2 vFuv;\nvarying vec2 vFacade;\nvarying vec3 vPaint;')
      .replace(
        '#include <map_fragment>',
        `vec4 texel = texture(uFacade, vec3(vFuv, floor(vFacade.x + 0.5)));
        float wallness = clamp(texel.a * 2.0 - 1.0, 0.0, 1.0);
        float glassness = clamp(1.0 - texel.a * 2.0, 0.0, 1.0);
        diffuseColor.rgb = mix(texel.rgb, texel.rgb * vPaint * 1.1, wallness);`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.12, glassness);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = glassness * 0.35;')
      .replace(
        '#include <emissivemap_fragment>',
        `{
          vec2 bay = floor(vFuv);
          // Rounded, so interpolation noise cannot flip single pixels between lit and dark.
          float pick = fract(sin(dot(bay + floor(vFacade.y + 0.5) * 0.37, vec2(12.9898, 78.233))) * 43758.5453);
          // Shops stay open late, so their glass is lit far more often.
          float share = vFacade.x > 11.5 && vFacade.x < 13.5 ? 0.8 : 0.34;
          float lit = step(pick, share);
          vec3 lamp = fract(pick * 17.0) < 0.3 ? vec3(0.75, 0.85, 1.0) : vec3(1.0, 0.74, 0.42);
          totalEmissiveRadiance *= glassness * lit * lamp * (0.5 + fract(pick * 7.0));
        }`,
      );
  };
  return material;
}

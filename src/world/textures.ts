/** Canvas-drawn textures: facades, station signs, adverts, speed boards and road paint. */
import * as THREE from 'three';
import { AD_LINES, type Language } from './styles';

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTexture(width: number, height: number, draw: Draw, srgb = true, gltf = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  // glTF UVs start at the top-left, so textures for model meshes must not be flipped.
  texture.flipY = !gltf;
  texture.anisotropy = 8;
  return texture;
}

export function seeded(seed: number): () => number {
  let t = Math.floor(seed) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const FAMILIES = '"Noto Sans Kannada", "Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gujarati", "Noto Sans Malayalam", "Nirmala UI", "Segoe UI", sans-serif';

/** Draws text at `size` px, shrunk as needed to fit `max`; measuring is slow, so only once. */
function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 700) {
  g.font = `${weight} ${size}px ${FAMILIES}`;
  const width = g.measureText(text).width;
  if (width > max) g.font = `${weight} ${Math.max(10, Math.floor((size * max) / width))}px ${FAMILIES}`;
  g.fillText(text, x, y);
}

export function stationSign(name: string, kn: string | undefined, color: string, uc = false, gltf = false): THREE.Texture {
  return canvasTexture(
    512,
    112,
    (g, w, h) => {
      g.fillStyle = '#0d2147';
      g.fillRect(0, 0, w, h);
      g.fillStyle = color;
      g.fillRect(0, 0, 18, h);
      g.fillRect(0, h - 10, w, 10);
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      if (kn) fitText(g, kn, w / 2, 46, w - 60, 40);
      fitText(g, uc ? `${name} (under construction)` : name, w / 2, kn ? 90 : 66, w - 60, 32);
    },
    true,
    gltf,
  );
}

const ADS = [
  ['HOT COFFEE', '#6b3a1e', '#ffe2b8'],
  ['CRISPY DOSA', '#c4411d', '#fff3d6'],
  ['FRESH SWEETS', '#e8a317', '#3b2400'],
  ['SILK SAREES', '#7b1f5c', '#ffd9ef'],
  ['GREEN CITY', '#1d6b3a', '#e5ffe9'],
  ['WEEKEND TRIPS', '#2a5f9e', '#e8f4ff'],
  ['JOB FAIR', '#202a44', '#8fd0ff'],
  ['FRESH FLOWERS', '#2f7d4a', '#ffffff'],
];

export function advert(index: number, width = 512, height = 256, gltf = false, language: Language = 'kn'): THREE.Texture {
  const i = index % ADS.length;
  const [title, bg, fg] = ADS[i];
  const local = AD_LINES[language][i];
  const draw: Draw = (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, '#000000');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.globalAlpha = 0.15;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.arc(w * 0.85, h * 0.2, h * (0.2 + k * 0.18), 0, Math.PI * 2);
      g.lineWidth = 6;
      g.strokeStyle = fg;
      g.stroke();
    }
    g.globalAlpha = 1;
    g.textAlign = 'left';
    fitText(g, local, w * 0.06, h * 0.42, w * 0.86, h * 0.22);
    fitText(g, title, w * 0.06, h * 0.72, w * 0.86, h * 0.2, 800);
  };
  return canvasTexture(width, height, draw, true, gltf);
}

const SHOP_COLORS = ['#b8231c', '#1b4fa0', '#1c7a3f', '#e0a100', '#6d2a86', '#c5561a', '#0d7c86', '#f4f4f0', '#222a35'];
export const SIGN_COLUMNS = 4;
export const SIGN_ROWS = 8;

/** Atlas of shop name boards: local script large, English below. */
export function shopSignAtlas(names: [string, string][]): THREE.Texture {
  return canvasTexture(1024, 512, (g, w, h) => {
    const rnd = seeded(11);
    const cw = w / SIGN_COLUMNS;
    const ch = h / SIGN_ROWS;
    for (let i = 0; i < SIGN_COLUMNS * SIGN_ROWS; i++) {
      const x = (i % SIGN_COLUMNS) * cw;
      const y = Math.floor(i / SIGN_COLUMNS) * ch;
      const bg = SHOP_COLORS[Math.floor(rnd() * SHOP_COLORS.length)];
      g.fillStyle = bg;
      g.fillRect(x, y, cw, ch);
      g.fillStyle = bg === '#f4f4f0' ? '#c0151b' : bg === '#e0a100' ? '#1c1c1c' : '#ffffff';
      g.textAlign = 'center';
      const [local, english] = names[i % names.length];
      fitText(g, local, x + cw / 2, y + ch * 0.55, cw - 16, ch * 0.52, 800);
      fitText(g, english, x + cw / 2, y + ch * 0.9, cw - 30, ch * 0.3, 700);
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.fillRect(x, y + 1, cw, 2);
      g.fillRect(x, y + ch - 3, cw, 2);
    }
  });
}

export function speedBoard(limit: number): THREE.Texture {
  return canvasTexture(128, 128, (g) => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(64, 64, 62, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#c81e1e';
    g.lineWidth = 12;
    g.beginPath();
    g.arc(64, 64, 55, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#111';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 58px "Segoe UI", sans-serif';
    g.fillText(String(limit), 64, 68);
  });
}

export function markerBoard(text: string, bg: string): THREE.Texture {
  return canvasTexture(128, 128, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#fff';
    g.lineWidth = 8;
    g.strokeRect(6, 6, 116, 116);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 72px "Segoe UI", sans-serif';
    g.fillText(text, 64, 70);
  });
}

/**
 * Foliage atlas for the tree models: a 4 × 4 grid matching CELLS in build_props.py,
 * with alpha cut-out leaves. Colour is kept under transparent pixels so mipmaps stay clean.
 */
export function leafAtlas(size = 512): THREE.DataTexture {
  const colour = document.createElement('canvas');
  const mask = document.createElement('canvas');
  colour.width = colour.height = mask.width = mask.height = size;
  const g = colour.getContext('2d', { willReadFrequently: true })!;
  const a = mask.getContext('2d', { willReadFrequently: true })!;
  const cell = size / 4;
  const rnd = seeded(91);
  const shade = ([r, gg, b]: number[], k: number) => `rgb(${Math.min(255, r * k) | 0},${Math.min(255, gg * k) | 0},${Math.min(255, b * k) | 0})`;
  // Cells are given as in Blender (row 0 at the bottom).
  const origin = (cx: number, cy: number): [number, number] => [cx * cell, (3 - cy) * cell];
  const ellipse = (x: number, y: number, rx: number, ry: number, angle: number, fill: string) => {
    for (const [ctx, style] of [[g, fill], [a, '#fff']] as const) {
      ctx.fillStyle = style;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  const clip = (x: number, y: number, w: number, h: number, draw: () => void) => {
    for (const ctx of [g, a]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
    }
    draw();
    g.restore();
    a.restore();
  };
  const cluster = (cx: number, cy: number, base: number[], count: number, rx: number, ry: number) => {
    const [x0, y0] = origin(cx, cy);
    g.fillStyle = shade(base, 0.85);
    g.fillRect(x0, y0, cell, cell);
    clip(x0, y0, cell, cell, () => {
      for (let i = 0; i < count; i++) {
        const r = Math.sqrt(rnd()) * cell * 0.43;
        const t = rnd() * Math.PI * 2;
        ellipse(x0 + cell / 2 + r * Math.cos(t), y0 + cell / 2 + r * Math.sin(t), rx * cell, ry * cell, rnd() * Math.PI, shade(base, 0.7 + rnd() * 0.6));
      }
    });
  };
  cluster(0, 0, [58, 104, 36], 190, 0.062, 0.032);
  cluster(1, 0, [96, 134, 38], 190, 0.062, 0.032);
  cluster(2, 0, [36, 74, 30], 230, 0.058, 0.03);
  cluster(3, 0, [214, 70, 22], 260, 0.042, 0.032);
  cluster(0, 1, [140, 100, 186], 260, 0.042, 0.032);
  cluster(1, 1, [236, 196, 30], 250, 0.038, 0.03);
  cluster(3, 2, [86, 112, 40], 1, 0.6, 0.6);
  // Palm frond across two cells, rachis left to right.
  {
    const [x0, y0] = origin(2, 1);
    g.fillStyle = '#4c7a2a';
    g.fillRect(x0, y0, cell * 2, cell);
    clip(x0, y0, cell * 2, cell, () => {
      for (let i = 4; i < cell * 2 - 6; i += 5) {
        const length = cell * 0.44 * Math.sin(Math.PI * (i / (cell * 2)) * 0.92 + 0.08);
        for (const side of [-1, 1]) ellipse(x0 + i + 8, y0 + cell / 2 + (side * length) / 2, length / 2, cell * 0.022, side * 1.05, shade([70, 122, 40], 0.75 + rnd() * 0.45));
      }
      ellipse(x0 + cell, y0 + cell / 2, cell, cell * 0.02, 0, '#8a8a3a');
    });
  }
  // Banana leaf: broad blade with a midrib and tears.
  {
    const [x0, y0] = origin(2, 2);
    g.fillStyle = '#4f8a2e';
    g.fillRect(x0, y0, cell, cell);
    clip(x0, y0, cell, cell, () => {
      ellipse(x0 + cell / 2, y0 + cell / 2, cell * 0.5, cell * 0.36, 0, '#5a9a30');
      g.strokeStyle = 'rgba(30,60,15,0.6)';
      a.strokeStyle = '#000';
      for (let i = 0; i < 9; i++) {
        const x = x0 + 8 + i * (cell / 9.5);
        for (const ctx of [g, a]) {
          ctx.lineWidth = ctx === a ? 2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(x, y0 + cell / 2);
          ctx.lineTo(x + 10, y0 + (i % 2 ? cell * 0.14 : cell * 0.86));
          ctx.stroke();
        }
      }
      ellipse(x0 + cell / 2, y0 + cell / 2, cell * 0.5, cell * 0.02, 0, '#b6c95a');
    });
  }
  const bark = (cx: number, cy: number, base: number[], rings: boolean) => {
    const [x0, y0] = origin(cx, cy);
    for (const ctx of [g, a]) {
      ctx.fillStyle = ctx === g ? shade(base, 1) : '#fff';
      ctx.fillRect(x0, y0, cell, cell);
    }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = shade(base, 0.6 + rnd() * 0.65);
      if (rings) g.fillRect(x0, y0 + rnd() * cell, cell, 1 + rnd() * 3);
      else g.fillRect(x0 + rnd() * cell, y0 + rnd() * cell, 2 + rnd() * 3, 6 + rnd() * 18);
    }
  };
  bark(0, 2, [92, 70, 50], false);
  bark(1, 2, [128, 110, 90], true);

  const rgb = g.getImageData(0, 0, size, size).data;
  const alpha = a.getImageData(0, 0, size, size).data;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = rgb[i];
    data[i + 1] = rgb[i + 1];
    data[i + 2] = rgb[i + 2];
    data[i + 3] = alpha[i];
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Bare, dusty ground; vertex colours tint it to earth, paving or grass. */
export function groundTexture(): THREE.Texture {
  const t = canvasTexture(512, 512, (g, w, h) => {
    const rnd = seeded(29);
    g.fillStyle = '#cfc6b6';
    g.fillRect(0, 0, w, h);
    const wrap = (x: number, y: number, r: number, fill: string) => {
      g.fillStyle = fill;
      // Draw across the edges so the tile repeats without seams.
      for (const ox of [-w, 0, w]) {
        for (const oy of [-h, 0, h]) {
          if (x + ox < -r || x + ox > w + r || y + oy < -r || y + oy > h + r) continue;
          g.beginPath();
          g.arc(x + ox, y + oy, r, 0, Math.PI * 2);
          g.fill();
        }
      }
    };
    for (let i = 0; i < 90; i++) wrap(rnd() * w, rnd() * h, 12 + rnd() * 40, rnd() < 0.5 ? 'rgba(150,130,105,0.12)' : 'rgba(235,228,212,0.12)');
    for (let i = 0; i < 5000; i++) {
      const v = 120 + rnd() * 120;
      wrap(rnd() * w, rnd() * h, 0.6 + rnd() * 1.8, `rgba(${v},${v * 0.94},${v * 0.86},0.5)`);
    }
    for (let i = 0; i < 160; i++) wrap(rnd() * w, rnd() * h, 2 + rnd() * 3, 'rgba(110,100,88,0.45)');
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Soft disc of lamp light, for additive patches on the ground. */
export function lightPool(): THREE.Texture {
  return canvasTexture(64, 64, (g) => {
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);
  });
}

/** Bored-tunnel segment joints: one ring per repeat. */
export function tunnelRings(): THREE.Texture {
  const t = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#8b8a85';
    g.fillRect(0, 0, w, h);
    const rnd = seeded(3);
    for (let i = 0; i < 1800; i++) {
      const v = 120 + rnd() * 40;
      g.fillStyle = `rgba(${v},${v},${v - 4},0.35)`;
      g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3);
    }
    g.fillStyle = '#4b4a47';
    g.fillRect(0, 0, w, 4);
    g.fillRect(0, h / 2, w, 2);
    for (let x = 0; x < w; x += w / 3) g.fillRect(x, 0, 3, h);
    g.fillStyle = '#3a3936';
    for (let x = 20; x < w; x += w / 6) g.fillRect(x, 14, 8, 5);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

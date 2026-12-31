/** Canvas-drawn textures: facades, station signs, adverts, speed boards and road paint. */
import * as THREE from 'three';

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

/** One 3.2 m × 3.1 m facade bay: painted wall with a framed window. */
export function facadeTextures(glass: boolean): { map: THREE.Texture; lit: THREE.Texture } {
  const draw = (lit: boolean): Draw => (g, w, h) => {
    g.fillStyle = lit ? '#000' : glass ? '#5d7486' : '#f4f1ea';
    g.fillRect(0, 0, w, h);
    if (glass) {
      const tint = g.createLinearGradient(0, 0, w, h);
      tint.addColorStop(0, lit ? '#ffe2a8' : '#7da2bd');
      tint.addColorStop(1, lit ? '#d9b26f' : '#3d5568');
      g.fillStyle = tint;
      g.fillRect(6, 6, w - 12, h - 24);
      g.fillStyle = lit ? '#000' : '#c9ced3';
      for (let x = 0; x <= w; x += w / 3) g.fillRect(x - 2, 0, 4, h);
      g.fillRect(0, h - 16, w, 16);
      return;
    }
    const wx = w * 0.22;
    const wy = h * 0.22;
    const ww = w * 0.56;
    const wh = h * 0.5;
    g.fillStyle = lit ? '#ffd58a' : '#34495a';
    g.fillRect(wx, wy, ww, wh);
    if (!lit) {
      g.fillStyle = 'rgba(160,190,210,0.35)';
      g.fillRect(wx + 4, wy + 4, ww * 0.4, wh - 8);
      g.fillStyle = '#8a8580';
      g.fillRect(wx - 6, wy - 8, ww + 12, 8);
      g.fillRect(wx - 6, wy + wh, ww + 12, 7);
      g.fillStyle = 'rgba(0,0,0,0.12)';
      g.fillRect(0, h - 6, w, 6);
    }
    g.fillStyle = lit ? '#000' : '#ddd8cf';
    g.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    g.fillRect(wx, wy + wh * 0.3, ww, 3);
  };
  const map = canvasTexture(128, 124, draw(false));
  const lit = canvasTexture(128, 124, draw(true));
  for (const t of [map, lit]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return { map, lit };
}

function fitText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 700) {
  let s = size;
  do g.font = `${weight} ${s--}px "Noto Sans Kannada", "Nirmala UI", "Segoe UI", sans-serif`;
  while (g.measureText(text).width > max && s > 10);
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
  ['FILTER KAAPI', 'ಬಿಸಿ ಬಿಸಿ ಕಾಫಿ', '#6b3a1e', '#ffe2b8'],
  ['MASALA DOSA', 'ಗರಿ ಗರಿ ದೋಸೆ', '#c4411d', '#fff3d6'],
  ['MYSORE PAK', 'ಸಿಹಿ ಮೈಸೂರು ಪಾಕ್', '#e8a317', '#3b2400'],
  ['SILK SAREES', 'ಮೈಸೂರು ರೇಷ್ಮೆ', '#7b1f5c', '#ffd9ef'],
  ['GREEN BENGALURU', 'ಮರ ನೆಡಿ', '#1d6b3a', '#e5ffe9'],
  ['NANDI HILLS', 'ವಾರಾಂತ್ಯದ ಪ್ರವಾಸ', '#2a5f9e', '#e8f4ff'],
  ['TECH PARK', 'ಉದ್ಯೋಗ ಮೇಳ', '#202a44', '#8fd0ff'],
  ['JASMINE FLOWERS', 'ಮಲ್ಲಿಗೆ ಹೂವು', '#2f7d4a', '#ffffff'],
];

export function advert(index: number, width = 512, height = 256, gltf = false): THREE.Texture {
  const [title, kn, bg, fg] = ADS[index % ADS.length];
  const draw: Draw = (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, '#000000');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.globalAlpha = 0.15;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(w * 0.85, h * 0.2, h * (0.2 + i * 0.18), 0, Math.PI * 2);
      g.lineWidth = 6;
      g.strokeStyle = fg;
      g.stroke();
    }
    g.globalAlpha = 1;
    g.textAlign = 'left';
    fitText(g, kn, w * 0.06, h * 0.42, w * 0.86, h * 0.22);
    fitText(g, title, w * 0.06, h * 0.72, w * 0.86, h * 0.2, 800);
  };
  return canvasTexture(width, height, draw, true, gltf);
}

const SHOPS = ['ಮೆಡಿಕಲ್ಸ್', 'ಹೋಟೆಲ್', 'ಬೇಕರಿ', 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್', 'ಸೂಪರ್ ಮಾರ್ಕೆಟ್', 'ಜ್ಯೂಸ್ ಸೆಂಟರ್', 'MOBILES', 'TEXTILES', 'SWEETS', 'HARDWARE', 'ದರ್ಶಿನಿ', 'STATIONERY'];
const SHOP_COLORS = ['#b8231c', '#1b4fa0', '#1c7a3f', '#e0a100', '#6d2a86', '#c5561a', '#0d7c86'];

/** Atlas of 4×4 shop name boards. */
export function shopSignAtlas(): THREE.Texture {
  return canvasTexture(1024, 256, (g, w, h) => {
    const rnd = seeded(11);
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * (w / 4);
      const y = Math.floor(i / 4) * (h / 4);
      g.fillStyle = SHOP_COLORS[Math.floor(rnd() * SHOP_COLORS.length)];
      g.fillRect(x, y, w / 4, h / 4);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      fitText(g, SHOPS[(i * 5) % SHOPS.length], x + w / 8, y + h / 8 + 14, w / 4 - 20, 36);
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

/** Asphalt with a dashed centre line and kerb-side lines; v runs along the road. */
export function roadPaint(): THREE.Texture {
  const t = canvasTexture(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(245,235,200,0.9)';
    g.fillRect(w / 2 - 2, h * 0.05, 4, h * 0.4);
    g.fillRect(w / 2 - 2, h * 0.55, 4, h * 0.4);
    g.fillStyle = 'rgba(255,255,255,0.65)';
    g.fillRect(4, 0, 3, h);
    g.fillRect(w - 7, 0, 3, h);
  });
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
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

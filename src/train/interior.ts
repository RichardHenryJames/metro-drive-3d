/** Canvas artwork seen inside the coaches, and rain on the passenger's window. */
import * as THREE from 'three';
import { canvasTexture, seeded } from '../world/textures';

const FONT = '"Noto Sans Kannada", "Noto Sans Devanagari", "Nirmala UI", "Segoe UI", sans-serif';

const context = (texture: THREE.Texture) => (texture.image as HTMLCanvasElement).getContext('2d')!;

/** Advert cards along the strip above the windows. */
export function adStrip(): THREE.Texture {
  const ads = [
    ['#0f4c81', '#ffffff', 'SMART CARD', 'Tap in. Ride. Save 5%'],
    ['#e8a317', '#2a1a00', 'FILTER COFFEE', 'Fresh at every station'],
    ['#1d6b3a', '#eaffea', 'PLANT A TREE', 'Keep the city green'],
    ['#7b1f5c', '#ffe3f4', 'SILK HOUSE', 'Festival collection'],
    ['#b8231c', '#ffffff', 'STAY SAFE', 'Stand behind the yellow line'],
  ];
  return canvasTexture(
    1024,
    64,
    (g, w, h) => {
      g.fillStyle = '#e9e9e4';
      g.fillRect(0, 0, w, h);
      const card = w / ads.length;
      ads.forEach(([bg, fg, title, line], i) => {
        const x = i * card + 4;
        g.fillStyle = bg;
        g.fillRect(x, 3, card - 8, h - 6);
        g.fillStyle = fg;
        g.textAlign = 'center';
        g.font = `800 22px ${FONT}`;
        g.fillText(title, x + card / 2 - 4, 30, card - 16);
        g.font = `500 14px ${FONT}`;
        g.fillText(line, x + card / 2 - 4, 50, card - 16);
      });
    },
    true,
    true,
  );
}

export interface Board {
  texture: THREE.Texture;
  /** Redraws only when the content key changes. */
  show(key: string, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): void;
}

export function board(width: number, height: number): Board {
  const texture = canvasTexture(width, height, () => {}, true, true);
  let shown = '';
  return {
    texture,
    show(key, draw) {
      if (key === shown) return;
      shown = key;
      draw(context(texture), width, height);
      texture.needsUpdate = true;
    },
  };
}

/** Line diagram above the doors: passed stations greyed, the next one highlighted. */
export function drawRouteMap(g: CanvasRenderingContext2D, w: number, h: number, names: string[], color: string, next: number, blink: boolean): void {
  g.fillStyle = '#f4f4ef';
  g.fillRect(0, 0, w, h);
  const left = 18;
  const right = w - 18;
  const y = h * 0.62;
  const at = (i: number) => left + ((right - left) * i) / Math.max(1, names.length - 1);
  g.lineWidth = 7;
  g.strokeStyle = '#b9b9b3';
  g.beginPath();
  g.moveTo(left, y);
  g.lineTo(at(next), y);
  g.stroke();
  g.strokeStyle = color;
  g.beginPath();
  g.moveTo(at(next), y);
  g.lineTo(right, y);
  g.stroke();
  for (let i = 0; i < names.length; i++) {
    g.fillStyle = i < next ? '#9a9a94' : '#ffffff';
    g.strokeStyle = i < next ? '#77776f' : '#222';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(at(i), y, names.length > 24 ? 3.4 : 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  if (blink) {
    g.strokeStyle = '#e02222';
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(at(next), y, 9, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = '#111';
  g.font = `700 17px ${FONT}`;
  const label = `Next: ${names[next] ?? ''}`;
  const half = Math.min(g.measureText(label).width, w * 0.6) / 2;
  g.textAlign = 'center';
  g.fillText(label, Math.max(half + 6, Math.min(w - half - 6, at(next))), h * 0.3, w * 0.6);
  g.font = `600 12px ${FONT}`;
  g.textAlign = 'right';
  g.fillText(names[names.length - 1] ?? '', right, h - 6, w * 0.3);
  g.textAlign = 'left';
  g.fillText(names[0] ?? '', left - 10, h - 6, w * 0.3);
}

export function drawLed(g: CanvasRenderingContext2D, w: number, h: number, text: string): void {
  g.fillStyle = '#080604';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff9a1f';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${Math.round(h * 0.56)}px ${FONT}`;
  g.fillText(text, w / 2, h / 2 + 1, w - 12);
}

interface Drop {
  x: number;
  y: number;
  r: number;
  v: number;
}

/** Droplets running down the passenger's window while it rains. */
export class WindowRain {
  readonly mesh: THREE.Mesh;
  private readonly canvas = document.createElement('canvas');
  private readonly texture: THREE.CanvasTexture;
  private readonly drops: Drop[] = [];
  private readonly rnd = seeded(77);
  private timer = 0;

  constructor(width: number, height: number) {
    this.canvas.width = 512;
    this.canvas.height = 160;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    );
    this.mesh.renderOrder = 4;
    this.mesh.visible = false;
    for (let i = 0; i < 220; i++) this.drops.push(this.drop(this.rnd() * 160));
  }

  private drop(y: number): Drop {
    const r = 0.8 + this.rnd() * this.rnd() * 3.2;
    return { x: this.rnd() * 512, y, r, v: r > 2.4 && this.rnd() < 0.5 ? 20 + this.rnd() * 40 : 0 };
  }

  update(dt: number, rain: number): void {
    this.mesh.visible = rain > 0;
    if (!this.mesh.visible) return;
    this.timer -= dt;
    if (this.timer > 0) return;
    const step = 0.07;
    this.timer = step;
    const g = this.canvas.getContext('2d')!;
    // Fade old trails rather than clearing them, so sliding drops leave streaks.
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(0, 0, 512, 160);
    g.globalCompositeOperation = 'source-over';
    const count = Math.round(this.drops.length * Math.min(1, rain));
    for (let i = 0; i < count; i++) {
      const d = this.drops[i];
      d.y += d.v * step;
      if (d.y > 164 || this.rnd() < 0.004) Object.assign(d, this.drop(d.v ? -4 : this.rnd() * 160));
      g.fillStyle = 'rgba(205,220,235,0.34)';
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath();
      g.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.35, 0, Math.PI * 2);
      g.fill();
    }
    this.texture.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.texture.dispose();
  }
}

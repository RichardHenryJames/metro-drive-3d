/** Geographic route map of every line, drawn from network.json. */
import type { NetworkData } from '../line/types';

export function drawRouteMap(canvas: HTMLCanvasElement, network: NetworkData): void {
  const g = canvas.getContext('2d')!;
  const { width, height } = canvas;
  g.clearRect(0, 0, width, height);
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const line of network.lines) {
    for (const p of line.paths) {
      for (let i = 0; i < p.length; i += 2) {
        minX = Math.min(minX, p[i]);
        maxX = Math.max(maxX, p[i]);
        minZ = Math.min(minZ, p[i + 1]);
        maxZ = Math.max(maxZ, p[i + 1]);
      }
    }
  }
  const pad = 60;
  const scale = Math.min((width - pad * 2) / (maxX - minX), (height - pad * 2) / (maxZ - minZ));
  const ox = (width - (maxX - minX) * scale) / 2 - minX * scale;
  const oz = (height - (maxZ - minZ) * scale) / 2 - minZ * scale;
  const px = (x: number) => x * scale + ox;
  const pz = (z: number) => z * scale + oz;

  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const line of network.lines) {
    g.strokeStyle = line.color;
    g.lineWidth = line.status === 'planned' ? 4 : 8;
    g.setLineDash(line.status === 'construction' || line.status === 'planned' ? [14, 10] : []);
    g.globalAlpha = line.status === 'planned' ? 0.7 : 1;
    for (const p of line.paths) {
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](px(p[i]), pz(p[i + 1]));
      g.stroke();
    }
  }
  g.setLineDash([]);
  g.globalAlpha = 1;

  const placed: { x: number; y: number; w: number }[] = [];
  const hubs = /Majestic|Vidyalaya|Silk Board|Jayadeva|Whitefield|Challaghatta|Madavara|Silk Institute|Bommasandra|Kalena|Nagawara|KIAL|Mahatma|Krishnaraja|Hebbal|Yeshwantpur|Indiranagar|Electronic/;
  const stations = network.lines.flatMap((l) => l.stations.map((s) => ({ s, color: l.color })));
  for (const { s, color } of stations) {
    const [, x, z, uc] = s;
    g.beginPath();
    g.arc(px(x), pz(z), 6, 0, Math.PI * 2);
    g.fillStyle = uc ? '#0b1426' : '#fff';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = color;
    g.stroke();
  }
  g.font = '600 18px "Segoe UI", sans-serif';
  g.textBaseline = 'middle';
  for (const { s } of stations.sort((a, b) => Number(hubs.test(b.s[0])) - Number(hubs.test(a.s[0])))) {
    const [name, x, z] = s;
    if (!hubs.test(name)) continue;
    const label = name.replace(/Nadaprabhu Kempegowda Station, |Delta Electronics |Rashtreeya Vidyalaya Road/g, (m) => (m.startsWith('Rash') ? 'RV Road' : '')).replace(/ \(.*\)/, '');
    const w = g.measureText(label).width;
    const tx = px(x) + 10;
    const ty = pz(z) - 12;
    if (placed.some((r) => Math.abs(r.y - ty) < 20 && tx < r.x + r.w && r.x < tx + w)) continue;
    placed.push({ x: tx, y: ty, w });
    g.fillStyle = 'rgba(11,20,38,0.8)';
    g.fillRect(tx - 3, ty - 11, w + 6, 22);
    g.fillStyle = '#e2e8f0';
    g.fillText(label, tx, ty);
  }
}

/** Geographic route map of a city's lines, drawn from its network.json. */
import { stationKey } from '../cities';
import type { NetworkData } from '../line/types';

export function drawRouteMap(canvas: HTMLCanvasElement, network: NetworkData): void {
  // Draw at the displayed resolution so labels stay readable on small screens.
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const width = canvas.clientWidth || 800;
  const height = canvas.clientHeight || 600;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const g = canvas.getContext('2d')!;
  g.scale(dpr, dpr);
  const unit = Math.max(0.8, Math.min(1.4, Math.min(width, height) / 480));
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
  const pad = 24;
  const scale = Math.min((width - pad * 2) / (maxX - minX), (height - pad * 2) / (maxZ - minZ));
  const ox = (width - (maxX - minX) * scale) / 2 - minX * scale;
  const oz = (height - (maxZ - minZ) * scale) / 2 - minZ * scale;
  const px = (x: number) => x * scale + ox;
  const pz = (z: number) => z * scale + oz;

  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const line of network.lines) {
    g.strokeStyle = line.color;
    g.lineWidth = (line.status === 'planned' ? 2 : 4) * unit;
    g.setLineDash(line.status === 'construction' || line.status === 'planned' ? [7, 5] : []);
    g.globalAlpha = line.status === 'planned' ? 0.7 : 1;
    for (const p of line.paths) {
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](px(p[i]), pz(p[i + 1]));
      g.stroke();
    }
  }
  g.setLineDash([]);
  g.globalAlpha = 1;

  const placedStations = network.lines.flatMap((l) => l.stations.map((s) => ({ s, color: l.color })));
  for (const { s, color } of placedStations) {
    const [, x, z, uc] = s;
    g.beginPath();
    g.arc(px(x), pz(z), 2.6 * unit, 0, Math.PI * 2);
    g.fillStyle = uc ? '#0b1426' : '#fff';
    g.fill();
    g.lineWidth = 1.5 * unit;
    g.strokeStyle = color;
    g.stroke();
  }
  // Terminals and interchanges are labelled first, then whatever else fits.
  const count = new Map<string, number>();
  for (const line of network.lines) for (const s of line.stations) count.set(stationKey(s[0]), (count.get(stationKey(s[0])) ?? 0) + 1);
  const ranked = network.lines.flatMap((l) =>
    l.stations.map((s, i) => ({ s, rank: (count.get(stationKey(s[0])) ?? 0) > 1 ? 0 : i === 0 || i === l.stations.length - 1 ? 1 : 2 })),
  );
  ranked.sort((a, b) => a.rank - b.rank);
  const size = Math.round(10.5 * unit);
  g.font = `600 ${size}px "Segoe UI", Roboto, sans-serif`;
  g.textBaseline = 'middle';
  const placed: { x: number; y: number; w: number }[] = [];
  const labelled = new Set<string>();
  for (const { s } of ranked) {
    const [name, x, z] = s;
    const key = stationKey(name);
    if (labelled.has(key)) continue;
    const label = name.replace(/ \(.*\)/, '');
    const w = g.measureText(label).width;
    const tx = px(x) + 6 * unit;
    const ty = pz(z) - 8 * unit;
    if (tx + w > width || placed.some((r) => Math.abs(r.y - ty) < size + 3 && tx < r.x + r.w + 5 && r.x < tx + w + 5)) continue;
    labelled.add(key);
    placed.push({ x: tx, y: ty, w });
    g.fillStyle = 'rgba(11,20,38,0.8)';
    g.fillRect(tx - 2, ty - size / 2 - 2, w + 4, size + 4);
    g.fillStyle = '#e2e8f0';
    g.fillText(label, tx, ty);
  }
}

/** Loading screen, main menu, run setup, pause, results, settings, route map and about. */
import { grade, type StationResult } from '../game/scoring';
import type { LineData, NetworkData } from '../line/types';
import { LANGUAGE_NAMES, type Settings } from '../settings';
import type { TimeOfDay } from '../world/environment';
import type { Weather } from '../physics/train';
import { drawRouteMap } from './routeMap';

export interface LineSummary {
  id: string;
  name: string;
  kn: string;
  color: string;
  status: LineData['status'];
  km: number;
  stations: { name: string; uc?: boolean }[];
}

export interface RunConfig {
  lineId: string;
  direction: 'forward' | 'reverse';
  start: number;
  length: 'quick' | 'full';
  time: TimeOfDay;
  weather: Weather;
  livery: 'line' | 'gold';
  autopilot: boolean;
}

export interface MenuHandlers {
  drive(config: RunConfig): void;
  watch(): void;
  resume(): void;
  restart(): void;
  quit(): void;
  returnTrip(): void;
  settingsChanged(settings: Settings): void;
  unlockGold(): Promise<boolean>;
  privacyOptions(): void;
  click(): void;
}

export type MenuScreen = 'loading' | 'main' | 'setup' | 'pause' | 'results' | 'settings' | 'map' | 'about' | 'none';

const STATUS_LABEL = { open: 'OPEN', partial: 'PART OPEN', construction: 'UNDER CONSTRUCTION', planned: 'PLANNED' };
const TIMES: [TimeOfDay, string][] = [['morning', '🌅 Morning'], ['noon', '☀️ Noon'], ['evening', '🌇 Evening'], ['night', '🌙 Night']];
const WEATHERS: [Weather, string][] = [['clear', '🌤 Clear'], ['rain', '🌧 Rain'], ['storm', '⛈ Monsoon storm']];

const h = (strings: TemplateStringsArray, ...values: unknown[]) =>
  strings.reduce((out, part, i) => out + part + (i < values.length ? String(values[i]) : ''), '');

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export class Menu {
  readonly root: HTMLDivElement;
  private current: MenuScreen = 'none';
  private returnTo: MenuScreen = 'main';
  private lines: LineSummary[] = [];
  private network?: NetworkData;
  private results?: { results: StationResult[]; score: number; lineName: string };
  config: RunConfig = { lineId: 'yellow', direction: 'forward', start: 0, length: 'quick', time: 'morning', weather: 'clear', livery: 'line', autopilot: false };

  private readonly handlers: MenuHandlers;
  private readonly settings: Settings;
  private readonly native: boolean;

  constructor(parent: HTMLElement, settings: Settings, handlers: MenuHandlers, native: boolean) {
    this.settings = settings;
    this.handlers = handlers;
    this.native = native;
    this.root = document.createElement('div');
    parent.appendChild(this.root);
    this.root.addEventListener('click', (e) => this.click(e));
    this.root.addEventListener('change', (e) => this.change(e));
    this.root.addEventListener('input', (e) => this.change(e));
  }

  get screen(): MenuScreen {
    return this.current;
  }

  setData(lines: LineSummary[], network: NetworkData): void {
    this.lines = lines;
    this.network = network;
  }

  setResults(results: StationResult[], score: number, lineName: string): void {
    this.results = { results, score, lineName };
  }

  progress(fraction: number, label: string): void {
    const bar = this.root.querySelector<HTMLElement>('.progress i');
    if (bar) bar.style.width = `${Math.round(fraction * 100)}%`;
    const text = this.root.querySelector<HTMLElement>('[data-progress]');
    if (text) text.textContent = label;
  }

  show(screen: MenuScreen): void {
    this.current = screen;
    this.root.innerHTML = this.render(screen);
    if (screen === 'map' && this.network) {
      const canvas = this.root.querySelector<HTMLCanvasElement>('#map-canvas')!;
      drawRouteMap(canvas, this.network);
    }
  }

  back(): boolean {
    if (this.current === 'setup' || this.current === 'about') this.show('main');
    else if (this.current === 'settings' || this.current === 'map') this.show(this.returnTo);
    else if (this.current === 'pause') this.handlers.resume();
    else if (this.current === 'results') this.handlers.quit();
    else return false;
    return true;
  }

  open(screen: 'map' | 'settings'): void {
    this.returnTo = this.current === 'none' ? 'pause' : this.current;
    this.show(screen);
  }

  private render(screen: MenuScreen): string {
    switch (screen) {
      case 'loading':
        return h`<div class="screen solid">${this.title()}<div class="progress"><i></i></div><p class="note" data-progress>Loading…</p></div>`;
      case 'main':
        return h`<div class="screen scrim">${this.title()}
          <div class="stack">
            <button class="btn primary" data-go="setup">▶ Drive</button>
            <button class="btn" data-do="watch">🎬 Watch autopilot</button>
            <button class="btn" data-open="map">🗺️ Route map</button>
            <button class="btn" data-open="settings">⚙️ Settings</button>
            <button class="btn" data-go="about">ℹ️ About & privacy</button>
            ${this.native ? '' : '<a class="btn" href="metro-drive-3d.apk" download>⬇️ Android app (APK)</a>'}
          </div>
          <p class="note">Fan-made simulator of Bengaluru's metro. Not affiliated with BMRCL.</p></div>`;
      case 'setup':
        return this.setup();
      case 'pause':
        return h`<div class="screen scrim"><div class="title"><h1>PAUSED</h1></div>
          <div class="stack">
            <button class="btn primary" data-do="resume">▶ Resume</button>
            <button class="btn" data-do="restart">↻ Restart run</button>
            <button class="btn" data-open="map">🗺️ Route map</button>
            <button class="btn" data-open="settings">⚙️ Settings</button>
            <button class="btn" data-do="quit">⌂ Main menu</button>
          </div>
          <p class="note">Keys: W/S power & brake · Space emergency · Q/E doors · C close · H horn · V camera · R reverser · L wipers · T autopilot</p></div>`;
      case 'results':
        return this.resultsScreen();
      case 'settings':
        return this.settingsScreen();
      case 'map':
        return h`<div class="screen scrim"><div class="panel card">
          <header><h2>Namma Metro route map</h2><button class="btn small" data-back>✕ Close</button></header>
          <canvas id="map-canvas" width="1400" height="1100"></canvas>
          <div class="legend">${(this.network?.lines ?? []).map((l) => `<span style="--c:${l.color}"><i></i>${esc(l.name)}${l.status === 'construction' ? ' (being built)' : l.status === 'partial' ? ' (part open)' : ''}</span>`).join('')}</div>
          <p class="note">Route data © OpenStreetMap contributors. Dashed lines are planned or under construction.</p></div></div>`;
      case 'about':
        return h`<div class="screen scrim"><div class="panel card">
          <header><h2>About</h2><button class="btn small" data-back>✕ Close</button></header>
          <p class="note">Metro Drive 3D is an independent, fan-made train simulator. It is not affiliated with, endorsed by or connected to BMRCL, Namma Metro or any metro operator.</p>
          <h3>Credits</h3>
          <p class="note">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL). Terrain: NASA SRTM via OpenTopoData. Textures: <a href="https://ambientcg.com" target="_blank" rel="noopener">ambientCG</a> (CC0). 3D models made for this game with Blender. Graphics with three.js. Sounds synthesised in the browser.</p>
          <h3>Privacy</h3>
          <p class="note">The game stores settings and scores only on your device. The Android app shows ads through Google AdMob, which may use device identifiers. <a href="privacy.html" target="_blank" rel="noopener">Read the privacy policy</a>.</p>
          ${this.native ? '<div class="footer-actions"><button class="btn small" data-do="privacy">Ad privacy choices</button></div>' : ''}
          </div></div>`;
      default:
        return '';
    }
  }

  private title(): string {
    return h`<div class="title"><h1>METRO DRIVE <span>3D</span></h1><h2>INDIAN METRO SIMULATOR</h2><p>Drive the real Bengaluru metro routes in 3D</p></div>`;
  }

  private setup(): string {
    const line = this.lines.find((l) => l.id === this.config.lineId) ?? this.lines[0];
    const stations = this.config.direction === 'forward' ? line.stations : line.stations.slice().reverse();
    const from = stations[0].name;
    const to = stations[stations.length - 1].name;
    const start = Math.min(this.config.start, stations.length - 2);
    this.config.start = start;
    return h`<div class="screen scrim"><div class="panel card">
      <header><h2>Set up your run</h2><button class="btn small" data-back>✕ Back</button></header>
      <h3>Line</h3>
      <div class="lines">${this.lines.map((l) => h`<button class="line-card ${l.id === line.id ? 'selected' : ''}" style="--c:${l.color}" data-line="${l.id}">
          <b>${esc(l.name)}</b><span>${esc(l.kn)} · ${l.km.toFixed(1)} km · ${l.stations.length} stations</span><i class="tag ${l.status}">${STATUS_LABEL[l.status]}</i></button>`).join('')}</div>
      ${line.status !== 'open' ? `<p class="note">${line.status === 'partial' ? 'The underground part is still being built in real life: drive it as a preview.' : 'Still under construction in real life: drive it early as a preview.'}</p>` : ''}
      <div class="grid2">
        <div><h3>Direction</h3><div class="chips">
          <button class="chip selected" data-dir>${esc(from)} → ${esc(to)} ⇄</button></div></div>
        <div><h3>Start station</h3><select data-start>${stations.slice(0, -1).map((s, i) => `<option value="${i}" ${i === start ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
        <div><h3>Trip</h3><div class="chips">
          ${this.chips('length', [['quick', 'Quick · 4 stops'], ['full', 'To the terminus']], this.config.length)}</div></div>
        <div><h3>Driving</h3><div class="chips">
          ${this.chips('autopilot', [['false', '🧑‍✈️ I drive'], ['true', '🤖 Autopilot']], String(this.config.autopilot))}</div></div>
        <div><h3>Time</h3><div class="chips">${this.chips('time', TIMES, this.config.time)}</div></div>
        <div><h3>Weather</h3><div class="chips">${this.chips('weather', WEATHERS, this.config.weather)}</div></div>
        <div><h3>Train</h3><div class="chips">
          ${this.chips('livery', [['line', 'Line colours'], ['gold', this.settings.goldUnlocked ? '✨ Golden' : this.native ? '🔒 Golden (watch ad)' : '✨ Golden']], this.config.livery)}</div></div>
      </div>
      <div class="footer-actions"><button class="btn primary" data-do="drive">▶ Start driving</button></div>
    </div></div>`;
  }

  private chips(key: string, options: [string, string][], selected: string): string {
    return options.map(([value, label]) => `<button class="chip ${value === selected ? 'selected' : ''}" data-set="${key}" data-value="${value}">${label}</button>`).join('');
  }

  private resultsScreen(): string {
    const r = this.results;
    if (!r) return '';
    const rows = r.results.map((x) => h`<tr><td>${esc(x.station)}</td><td>${x.stopError >= 0 ? '+' : ''}${x.stopError.toFixed(1)} m</td><td>${x.late > 0 ? '+' : ''}${Math.round(x.late)} s</td><td>${x.comfort}</td><td>${x.safety}</td><td><b>${x.total}</b></td></tr>`).join('');
    const best = Math.max(r.score, this.settings.bestScores[this.config.lineId] ?? 0);
    return h`<div class="screen scrim"><div class="panel card">
      <header><div><h2>${esc(r.lineName)} run complete</h2><p class="note">Score ${r.score} · Best on this line ${best}</p></div><div class="grade">${grade(r.score)}</div></header>
      <div class="table-wrap"><table><tr><th>Station</th><th>Stop</th><th>Time</th><th>Comfort</th><th>Safety</th><th>Score</th></tr>${rows}</table></div>
      <div class="footer-actions"><button class="btn" data-do="quit">⌂ Main menu</button><button class="btn" data-do="restart">↻ Again</button><button class="btn primary" data-do="return">⇄ Return trip</button></div>
    </div></div>`;
  }

  private settingsScreen(): string {
    const s = this.settings;
    return h`<div class="screen scrim"><div class="panel card">
      <header><h2>Settings</h2><button class="btn small" data-back>✓ Done</button></header>
      <h3>Graphics</h3><div class="chips">${this.chips('quality', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']], s.quality)}</div>
      <p class="note">Graphics changes apply to the next run.</p>
      <h3>Sound volume</h3><input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-volume>
      <h3>Announcements</h3><div class="chips">${this.chips('announce', [['true', '🔊 On'], ['false', '🔇 Off']], String(s.announce))}</div>
      <h3>Announcement languages</h3><div class="chips">${(Object.keys(LANGUAGE_NAMES) as (keyof typeof LANGUAGE_NAMES)[]).map((l) => `<button class="chip ${s.languages[l] ? 'selected' : ''}" data-lang="${l}">${LANGUAGE_NAMES[l]}</button>`).join('')}</div>
      <p class="note">Kannada and Hindi voices need your device's text-to-speech to have them installed. Subtitles always show.</p>
      ${this.native ? '<div class="footer-actions"><button class="btn small" data-do="privacy">Ad privacy choices</button></div>' : ''}
    </div></div>`;
  }

  private change(e: Event): void {
    const target = e.target as HTMLInputElement | HTMLSelectElement;
    if (target.matches('[data-start]')) this.config.start = Number(target.value);
    if (target.matches('[data-volume]')) {
      this.settings.volume = Number(target.value);
      this.handlers.settingsChanged(this.settings);
    }
  }

  private click(e: MouseEvent): void {
    const el = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!el) return;
    this.handlers.click();
    const { go, open, line, dir, set, value, lang } = el.dataset;
    if (el.hasAttribute('data-back')) return void this.back();
    if (go) return this.show(go as MenuScreen);
    if (open) return this.open(open as 'map' | 'settings');
    if (line) {
      this.config.lineId = line;
      this.config.start = 0;
      return this.show('setup');
    }
    if (dir !== undefined) {
      this.config.direction = this.config.direction === 'forward' ? 'reverse' : 'forward';
      this.config.start = 0;
      return this.show('setup');
    }
    if (lang) {
      const key = lang as keyof Settings['languages'];
      this.settings.languages[key] = !this.settings.languages[key];
      this.handlers.settingsChanged(this.settings);
      return this.show('settings');
    }
    if (set) return void this.set(set, value!);
    switch (el.dataset.do) {
      case 'drive':
        return this.handlers.drive({ ...this.config });
      case 'watch':
        return this.handlers.watch();
      case 'resume':
        return this.handlers.resume();
      case 'restart':
        return this.handlers.restart();
      case 'quit':
        return this.handlers.quit();
      case 'return':
        return this.handlers.returnTrip();
      case 'privacy':
        return this.handlers.privacyOptions();
    }
  }

  private async set(key: string, value: string): Promise<void> {
    if (key === 'quality') this.settings.quality = value as Settings['quality'];
    else if (key === 'announce') this.settings.announce = value === 'true';
    else if (key === 'autopilot') this.config.autopilot = value === 'true';
    else if (key === 'length') this.config.length = value as RunConfig['length'];
    else if (key === 'time') this.config.time = value as TimeOfDay;
    else if (key === 'weather') this.config.weather = value as Weather;
    else if (key === 'livery') {
      if (value === 'gold' && !this.settings.goldUnlocked) {
        if (this.native && !(await this.handlers.unlockGold())) return;
        this.settings.goldUnlocked = true;
        this.handlers.settingsChanged(this.settings);
      }
      this.config.livery = value as RunConfig['livery'];
    }
    if (key === 'quality' || key === 'announce') this.handlers.settingsChanged(this.settings);
    this.show(this.current);
  }
}

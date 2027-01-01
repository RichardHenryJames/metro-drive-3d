/** Wires the simulation, 3D world, audio, UI and platform services together. */
import { App as CapacitorApp } from '@capacitor/app';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { AudioEngine } from './audio/AudioEngine';
import { interchanges, stationKey } from './cities';
import { Session, type GameEvent } from './game/session';
import { Track } from './line/Track';
import type { CityIndex, CityInfo, LineData, NetworkData } from './line/types';
import { SPEC, trainMass } from './physics/train';
import { adsAvailable, initAds, setBanner, showInterstitial, showPrivacyOptions, showRewarded } from './platform/ads';
import { Announcer, announcementLines } from './platform/announcer';
import { loadSettings, saveSettings } from './settings';
import { formatClock, TrainModel } from './train/TrainModel';
import { Hud, NOTCHES, type HudAction } from './ui/Hud';
import { Menu, type RunConfig } from './ui/Menu';
import { Cameras } from './view/Cameras';
import { loadAssets, type Assets } from './world/assets';
import { Environment, type TimeOfDay } from './world/environment';
import { QUALITY, World, type Quality } from './world/world';

const START_CLOCK: Record<TimeOfDay, number> = { morning: 7.5 * 3600, noon: 12 * 3600, evening: 17.7 * 3600, night: 21.4 * 3600 };

interface Run {
  config: RunConfig;
  demo: boolean;
  watch: boolean;
  city: CityInfo;
  changes: Map<string, { id: string; name: string }[]>;
  data: LineData;
  track: Track;
  session: Session;
  scene: THREE.Scene;
  env: Environment;
  world: World;
  train: TrainModel;
  quality: Quality;
  composer?: EffectComposer;
  wipers: boolean;
  camTimer: number;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

export class MetroDrive {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly camera = new THREE.PerspectiveCamera(65, 1, 0.25, 2500);
  private readonly settings = loadSettings();
  private readonly audio = new AudioEngine();
  private readonly announcer = new Announcer();
  private readonly cameras = new Cameras();
  private readonly hud: Hud;
  private readonly menu: Menu;
  private readonly lines = new Map<string, LineData>();
  private readonly networks = new Map<string, NetworkData>();
  private assets!: Assets;
  private run?: Run;
  private paused = false;
  private busy = false;
  private last = performance.now();
  private slow = 0;
  private pixelRatio = 1;

  private readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, ui: HTMLElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.hud = new Hud(ui);
    this.menu = new Menu(
      ui,
      this.settings,
      {
        drive: (c) => void this.startRun(c),
        watch: () => void this.startRun({ ...this.menu.config, autopilot: true, length: 'full' }, false, true),
        resume: () => this.resume(),
        restart: () => void this.afterRun(() => this.startRun(this.run!.config, false, this.run!.watch)),
        quit: () => void this.afterRun(() => this.toMenu()),
        returnTrip: () => void this.afterRun(() => this.returnTrip()),
        settingsChanged: () => this.applySettings(),
        configChanged: (config) => {
          this.settings.city = config.city;
          saveSettings(this.settings);
        },
        unlockGold: () => showRewarded(),
        privacyOptions: () => void showPrivacyOptions(),
        network: (city) => this.network(city),
        click: () => {
          this.audio.start();
          this.audio.click();
        },
      },
      adsAvailable,
    );
    this.hud.onAction = (a, pressed) => this.action(a, pressed);
    this.hud.onNotch = (n, eb) => this.setNotch(n, eb);
    this.announcer.onSubtitle = (lines) => this.hud.subtitle(lines);
    this.applySettings();
    this.listen();
  }

  private applySettings(): void {
    saveSettings(this.settings);
    this.audio.setVolume(this.settings.volume);
    this.announcer.enabled = this.settings.announce;
    this.announcer.muted = this.settings.muted;
  }

  async start(): Promise<void> {
    this.menu.show('loading');
    this.resize();
    const [assets, index] = await Promise.all([
      loadAssets((f) => this.menu.progress(f * 0.6, 'Loading trains and the city…')),
      this.json<CityIndex>('data/index.json'),
    ]);
    this.assets = assets;
    this.menu.config.city = this.settings.city ?? 'bengaluru';
    this.menu.setData(index);
    await this.startRun(this.demoConfig(), true);
    this.menu.show('main');
    void initAds().then(() => {
      if (this.menu.screen === 'main') void setBanner(true);
    });
    this.renderer.setAnimationLoop(() => this.frame());
  }

  /** A random autopilot scene from the selected city, shown behind the menu. */
  private demoConfig(): RunConfig {
    const time: TimeOfDay = (['morning', 'evening', 'evening', 'night'] as const)[Math.floor(Math.random() * 4)];
    const open = this.menu.city().lines.filter((l) => l.status !== 'construction');
    const line = (open.length ? open : this.menu.city().lines)[Math.floor(Math.random() * Math.max(1, open.length))];
    const start = Math.floor(Math.random() * Math.max(1, line.stations.length - 3));
    return { city: this.menu.config.city, lineId: line.id, direction: Math.random() < 0.5 ? 'forward' : 'reverse', start, length: 'full', time, weather: 'clear', livery: 'line', autopilot: true };
  }

  private async json<T>(url: string): Promise<T> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not load ${url}`);
    return (await response.json()) as T;
  }

  private async line(city: string, id: string): Promise<LineData> {
    const key = `${city}/${id}`;
    let data = this.lines.get(key);
    if (!data) {
      data = await this.json<LineData>(`data/${key}.json`);
      // Keep only a few lines in memory; big cities have large files.
      if (this.lines.size >= 3) this.lines.delete(this.lines.keys().next().value!);
      this.lines.set(key, data);
    }
    return data;
  }

  private async network(city: string): Promise<NetworkData> {
    let data = this.networks.get(city);
    if (!data) this.networks.set(city, (data = await this.json<NetworkData>(`data/${city}/network.json`)));
    return data;
  }

  private quality(): Quality {
    if (this.settings.quality !== 'auto') return QUALITY[this.settings.quality];
    const mobile = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/.test(navigator.userAgent);
    const cores = navigator.hardwareConcurrency || 4;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    if (!mobile && cores >= 8) return QUALITY.high;
    return cores >= 6 && memory >= 4 ? QUALITY.medium : QUALITY.low;
  }

  private async startRun(config: RunConfig, demo = false, watch = false): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.announcer.stop();
    this.hud.show(false);
    if (!demo) {
      void setBanner(false);
      this.menu.show('loading');
      this.enterFullscreen();
    }
    this.disposeRun();
    const city = this.menu.city(config.city);
    const data = await this.line(city.key, config.lineId);
    const quality = this.quality();
    this.pixelRatio = Math.min(window.devicePixelRatio, quality.pixelRatio);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.shadowMap.enabled = quality.shadows > 0;

    const scene = new THREE.Scene();
    const env = new Environment(this.renderer, scene, quality.shadows, quality.view);
    env.set(config.time, config.weather);
    env.onThunder = () => this.audio.thunder();
    const m = this.assets.materials;
    m.houses.emissiveIntensity = env.night * 1.3;
    m.offices.emissiveIntensity = env.night * 0.9;
    m.shopSigns.emissiveIntensity = env.night * 0.7;
    this.hud.reset();
    const track = new Track(data, config.direction);
    const lastIndex = track.stations.length - 1;
    let startIndex = Math.min(config.start, lastIndex - 1);
    if (demo) {
      // The menu shows off the city, so the demo starts where the train runs above ground.
      const open = track.stations.slice(0, -3).filter((s) => track.structure(s.s + 200) !== 'tunnel');
      if (open.length) startIndex = open[config.start % open.length].index;
    }
    const endIndex = config.length === 'quick' ? Math.min(startIndex + 4, lastIndex) : lastIndex;
    const changes = interchanges(city);
    const session = new Session(track, {
      startIndex, endIndex, weather: config.weather, startClock: START_CLOCK[config.time], autopilot: demo || watch || config.autopilot,
      isHub: (name) => changes.has(stationKey(name)),
    });
    const world = new World(track, this.assets, quality);
    scene.add(world.group);
    const train = new TrainModel(this.assets, config.livery === 'gold' ? '#d9ad35' : data.color, track);
    scene.add(train.group);

    let remaining = 1;
    let built = 0;
    while (remaining > 0) {
      remaining = world.stream(session.train.s, demo ? 2 : 1, 150);
      built++;
      this.menu.progress(0.6 + (0.38 * built) / (built + remaining), 'Laying track and building the city…');
      await nextFrame();
    }

    const run: Run = { config, demo, watch, city, changes, data, track, session, scene, env, world, train, quality, wipers: config.weather !== 'clear', camTimer: 10 };
    this.cameras.setMode(demo || watch ? 'chase' : 'cab');
    train.setCabView(this.cameras.mode === 'cab');
    train.place(track, session.train.s, 0);
    if (quality.bloom) run.composer = this.composer(scene);
    this.run = run;
    this.resize();
    await this.renderer.compileAsync(scene, this.camera).catch(() => {});
    this.busy = false;
    this.paused = false;
    this.last = performance.now();
    if (!demo) {
      this.menu.show('none');
      this.hud.show(true);
      this.audio.start();
      this.audio.resume();
      void (navigator as Navigator & { wakeLock?: { request(type: 'screen'): Promise<unknown> } }).wakeLock?.request('screen').catch(() => {});
      if (!watch) this.hud.toast(config.autopilot ? 'Autopilot engaged — sit back' : 'Close the doors once boarding is complete, then drive', 'info');
    }
  }

  private composer(scene: THREE.Scene): EffectComposer {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType });
    const composer = new EffectComposer(this.renderer, target);
    composer.addPass(new RenderPass(scene, this.camera));
    composer.addPass(new UnrealBloomPass(size, 0.35, 0.45, 0.92));
    composer.addPass(new OutputPass());
    return composer;
  }

  private disposeRun(): void {
    const run = this.run;
    if (!run) return;
    run.world.dispose();
    run.composer?.dispose();
    run.env.sun.shadow.map?.dispose();
    run.scene.environment?.dispose();
    this.run = undefined;
  }

  private async toMenu(): Promise<void> {
    this.audio.pause();
    await this.startRun(this.demoConfig(), true);
    this.menu.show('main');
    this.audio.resume();
    void setBanner(true);
  }

  private async returnTrip(): Promise<void> {
    const config = this.run!.config;
    const direction = config.direction === 'forward' ? 'reverse' : 'forward';
    const stations = this.run!.track.stations.length;
    const start = stations - 1 - this.run!.session.endIndex;
    this.menu.config = { ...config, direction, start: Math.max(0, start) };
    await this.startRun(this.menu.config);
  }

  /** Leaving a finished run is a natural break, so that is where an interstitial may appear. */
  private async afterRun(then: () => Promise<void>): Promise<void> {
    if (this.run?.session.phase === 'finished') await showInterstitial();
    await then();
  }

  private pause(): void {
    if (!this.run || this.run.demo || this.paused || this.run.session.phase === 'finished') return;
    this.paused = true;
    this.audio.setHorn(false);
    this.audio.pause();
    this.announcer.stop();
    this.hud.show(false);
    this.menu.show('pause');
  }

  private resume(): void {
    this.paused = false;
    this.menu.show('none');
    this.hud.show(true);
    this.audio.resume();
    this.last = performance.now();
  }

  private setNotch(notch: number, emergency: boolean): void {
    const session = this.run?.session;
    if (!session) return;
    if (session.autopilot) {
      session.autopilot = false;
      this.hud.toast('Manual control', 'info');
    }
    session.toggleEmergency(emergency);
    if (!emergency) session.setNotch(notch);
    this.audio.click();
  }

  private stepNotch(direction: 1 | -1): void {
    const session = this.run?.session;
    if (!session) return;
    if (session.emergency) return this.setNotch(direction > 0 ? 0 : -1, direction < 0);
    const levels = [...NOTCHES].reverse();
    const i = levels.reduce<number>((best, n, k) => (Math.abs(n - session.notch) < Math.abs(levels[best] - session.notch) ? k : best), 4);
    this.setNotch(levels[Math.max(0, Math.min(levels.length - 1, i + direction))], false);
  }

  private action(action: HudAction, pressed: boolean): void {
    const run = this.run;
    if (!run) return;
    const session = run.session;
    if (action === 'horn') return this.audio.setHorn(pressed);
    this.audio.click();
    switch (action) {
      case 'openL':
      case 'openR':
        return session.openDoors(action === 'openL' ? 'L' : 'R');
      case 'close':
        return session.closeDoors();
      case 'camera': {
        run.watch = false;
        const mode = this.cameras.next();
        run.train.setCabView(mode === 'cab');
        return this.hud.toast(`${mode[0].toUpperCase()}${mode.slice(1)} view`);
      }
      case 'pause':
        return this.pause();
      case 'map':
        this.pause();
        return this.menu.open('map');
      case 'reverser':
        return session.setReverser(session.reverser > 0 ? -1 : 1);
      case 'wipers':
        run.wipers = !run.wipers;
        return;
      case 'autopilot':
        session.autopilot = !session.autopilot;
        if (!session.autopilot) session.setNotch(0);
        return this.hud.toast(session.autopilot ? 'Autopilot on' : 'Manual control');
    }
  }

  private listen(): void {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (e) => {
      if (this.menu.screen !== 'none') {
        if (e.key === 'Escape') this.menu.back();
        return;
      }
      if (e.repeat && !['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].includes(e.code)) return;
      const keys: Record<string, () => void> = {
        KeyW: () => this.stepNotch(1),
        ArrowUp: () => this.stepNotch(1),
        KeyS: () => this.stepNotch(-1),
        ArrowDown: () => this.stepNotch(-1),
        KeyX: () => this.setNotch(0, false),
        Space: () => this.setNotch(0, !this.run?.session.emergency),
        KeyQ: () => this.action('openL', true),
        KeyE: () => this.action('openR', true),
        KeyC: () => this.action('close', true),
        KeyH: () => this.action('horn', true),
        KeyV: () => this.action('camera', true),
        KeyR: () => this.action('reverser', true),
        KeyL: () => this.action('wipers', true),
        KeyM: () => this.action('map', true),
        KeyT: () => this.action('autopilot', true),
        KeyP: () => this.pause(),
        Escape: () => this.pause(),
      };
      if (keys[e.code]) {
        e.preventDefault();
        keys[e.code]();
      }
    });
    window.addEventListener('keyup', (e) => e.code === 'KeyH' && this.audio.setHorn(false));
    let drag: { x: number; y: number; id: number } | undefined;
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (drag?.id !== e.pointerId) return;
      this.cameras.look(-(e.clientX - drag.x) * 0.004, -(e.clientY - drag.y) * 0.003);
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    for (const type of ['pointerup', 'pointercancel'] as const) this.canvas.addEventListener(type, () => (drag = undefined));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
        this.audio.pause();
      } else if (!this.paused) this.audio.resume();
    });
    if (adsAvailable) {
      void CapacitorApp.addListener('backButton', () => {
        if (this.menu.screen === 'none') this.pause();
        else if (!this.menu.back()) void CapacitorApp.exitApp();
      });
    }
  }

  private enterFullscreen(): void {
    if (adsAvailable || !matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return;
    void document.documentElement
      .requestFullscreen?.()
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
      .catch(() => {});
  }

  private resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.run?.composer?.setPixelRatio(this.pixelRatio);
    this.run?.composer?.setSize(w, h);
  }

  private frame(): void {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const run = this.run;
    if (!run || this.busy) return;
    if (!this.paused) this.step(run, dt);
    if (run.composer && run.env.night > 0.4) run.composer.render();
    else this.renderer.render(run.scene, this.camera);

    // Keep frame rates playable on weaker phones by rendering fewer pixels.
    this.slow = dt > 0.042 ? this.slow + dt : Math.max(0, this.slow - dt * 2);
    if (this.slow > 3 && this.pixelRatio > 0.75) {
      this.slow = 0;
      this.pixelRatio = Math.max(0.75, this.pixelRatio - 0.25);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.resize();
    }
  }

  private step(run: Run, dt: number): void {
    const { session, track, world, train, env } = run;
    session.update(dt);
    this.handle(run, session.events.splice(0));
    if (this.run !== run) return;

    const s = session.renderS;
    const v = session.train.v;
    const curvature = track.curvature(s - track.trainLength / 2, 30);
    const lateral = v * v * curvature;
    world.stream(s, 1, this.cameras.mode === 'cab' ? 0 : 150);
    train.place(track, s, lateral);
    const station = session.station;
    const stopDistance = session.stopDistance;
    const readyToOpen = session.phase === 'arrived' && Math.abs(stopDistance) <= 3;
    const boardingDone = session.phase === 'boarding' && session.boardingProgress >= 1;
    const rain = session.weather === 'clear' ? 0 : session.weather === 'rain' ? 0.6 : 1;
    const terminus = session.terminus;

    train.update(dt, {
      speed: v,
      permitted: session.permittedSpeed(),
      notch: session.notch,
      emergency: session.emergency,
      atp: session.atp,
      doorOpen: session.doorOpen,
      doorSide: session.doorSide,
      requestSide: readyToOpen ? station.side : null,
      passengers: session.passengers,
      nextName: station.name,
      nextKn: station.kn,
      destination: terminus.name,
      destinationKn: terminus.kn,
      distance: stopDistance,
      clock: session.clock,
      lineName: run.data.name,
      lineColor: run.data.color,
      wipers: run.wipers,
      rain,
      night: env.night,
    });
    world.update(dt, (i) => !(i === session.target && ['boarding', 'closing', 'arrived'].includes(session.phase)));

    if (run.demo || run.watch) {
      run.camTimer -= dt;
      if (run.camTimer <= 0) {
        run.camTimer = 14;
        const modes = run.demo ? (['chase', 'trackside', 'aerial'] as const) : (['chase', 'trackside', 'cab', 'window', 'platform', 'aerial'] as const);
        const mode = modes[(modes.indexOf(this.cameras.mode as never) + 1) % modes.length];
        this.cameras.setMode(mode);
        train.setCabView(mode === 'cab');
      }
    }
    this.cameras.update(dt, this.camera, { track, train, front: s, speed: v, nextStation: session.target });
    env.update(dt, this.camera, this.cameras.focus);
    if (run.demo) return;

    this.audio.update(
      {
        speed: v,
        effort: session.train.effort / (trainMass(session.passengers, track.cars) * SPEC.maxServiceBrake),
        lateral: Math.abs(lateral),
        rain,
        tunnel: track.structure(s - 20) === 'tunnel',
        doorsOpen: session.doorOpen > 0.5,
        cab: this.cameras.mode === 'cab' || this.cameras.mode === 'window',
      },
      dt,
    );
    const moving = session.phase === 'running' || session.phase === 'arrived';
    const late = moving ? session.clock + Math.max(0, stopDistance) / 15 - session.schedule[session.target] : session.clock - session.schedule[session.target];
    const restriction = track.nextRestriction(s);
    this.hud.update(dt, {
      lineName: run.data.name,
      lineColor: run.data.color,
      terminus: terminus.name,
      nextName: station.name,
      nextKn: station.kn,
      distance: stopDistance,
      late: session.phase === 'boarding' && session.target === session.startIndex ? 0 : late,
      clock: formatClock(session.clock),
      score: session.score,
      speed: v,
      permitted: session.permittedSpeed(),
      limit: track.speedLimit(s),
      restriction: restriction && restriction.distance < 500 && restriction.limit < track.speedLimit(s) ? restriction : null,
      gradient: track.gradient(s - track.trainLength / 2) * session.reverser,
      passengers: session.passengers,
      notch: session.atp ? -1 : session.notch,
      emergency: session.emergency,
      reverser: session.reverser,
      doorSide: session.doorSide,
      doorOpen: session.doorOpen,
      doorsReady: readyToOpen ? station.side : boardingDone ? 'close' : null,
      wipers: run.wipers,
      raining: rain > 0,
      autopilot: session.autopilot,
      precision: moving && stopDistance < 120 && stopDistance > -30 ? stopDistance : null,
      slipping: session.train.slipping,
    });
  }

  private handle(run: Run, events: GameEvent[]): void {
    const { session } = run;
    for (const e of events) {
      if (run.demo && e.type !== 'doors' && e.type !== 'finished') continue;
      switch (e.type) {
        case 'announce': {
          const lines = run.changes.get(stationKey(e.station.name))?.filter((l) => l.id !== run.data.id) ?? [];
          const change = lines.length ? `the ${lines.map((l) => l.name).join(' and the ')}` : undefined;
          this.announcer.announce(announcementLines(e.key, e.station, { languages: run.city.languages, terminus: session.terminus, change }));
          break;
        }
        case 'message':
          this.hud.toast(e.text, e.tone);
          break;
        case 'chime':
          this.audio.chime();
          break;
        case 'doors':
          if (!run.demo) this.audio.doors();
          if (e.open) run.world.station(session.target)?.crowd.exchange(session.train.s, session.station.side, 14);
          break;
        case 'atpWarning':
          this.audio.warning();
          break;
        case 'atpBrake':
          this.audio.atpBrake();
          break;
        case 'result':
          if (e.result.total >= 85) this.audio.success();
          this.hud.toast(`${e.result.station}: ${e.result.total} points`, e.result.total >= 70 ? 'good' : 'info');
          break;
        case 'finished':
          if (run.demo) void this.startRun(this.demoConfig(), true);
          else this.finish(run);
          break;
      }
    }
  }

  private finish(run: Run): void {
    const score = run.session.score;
    const key = `${run.city.key}/${run.data.id}`;
    const best = this.settings.bestScores[key] ?? 0;
    if (!run.config.autopilot && !run.watch) this.settings.bestScores[key] = Math.max(best, score);
    saveSettings(this.settings);
    this.audio.success();
    this.hud.show(false);
    this.cameras.setMode('chase');
    run.train.setCabView(false);
    this.menu.setResults(run.session.results, score, run.data.name, key, run.session.train);
    this.menu.show('results');
  }
}

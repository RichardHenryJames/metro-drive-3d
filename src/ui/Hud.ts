/** In-game heads-up display: instruments, station card, controller, doors and messages. */
import type { Line } from '../platform/announcer';

export interface HudState {
  lineName: string;
  lineColor: string;
  terminus: string;
  nextName: string;
  nextKn?: string;
  distance: number;
  late: number;
  clock: string;
  score: number;
  speed: number;
  permitted: number;
  limit: number;
  restriction: { distance: number; limit: number } | null;
  gradient: number;
  passengers: number;
  notch: number;
  emergency: boolean;
  reverser: 1 | -1;
  doorSide: 'L' | 'R' | null;
  doorOpen: number;
  doorsReady: 'L' | 'R' | 'close' | null;
  wipers: boolean;
  raining: boolean;
  autopilot: boolean;
  /** Metres to the stop marker while approaching (null otherwise). */
  precision: number | null;
  slipping: boolean;
}

export type HudAction = 'openL' | 'openR' | 'close' | 'horn' | 'camera' | 'pause' | 'reverser' | 'wipers' | 'autopilot' | 'map';

export const NOTCHES = [1, 0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75, -1] as const;
const LABELS = ['P4', 'P3', 'P2', 'P1', 'N', 'B1', 'B2', 'B3', 'B4', 'EB'];
const POSITIONS = LABELS.map((_, i) => 4 + (i / (LABELS.length - 1)) * 92);

export class Hud {
  readonly root: HTMLDivElement;
  private readonly el: Record<string, HTMLElement> = {};
  private toastTimer = 0;
  private subtitleTimer = 0;
  private last = '';
  onAction: (action: HudAction, pressed: boolean) => void = () => {};
  onNotch: (notch: number, emergency: boolean) => void = () => {};

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'hud hidden';
    const marks = LABELS.map((label, i) => `<div class="mark ${label[0] === 'P' ? 'p' : label === 'N' ? '' : 'b'}" style="top:${POSITIONS[i]}%">${label}</div>`).join('');
    this.root.innerHTML = `
      <div class="panel top-left"><div class="line-chip"></div><div><b data-el="line"></b><small data-el="terminus"></small></div></div>
      <div class="panel next"><small>Next station</small><b data-el="next"></b><div class="kn" data-el="kn"></div>
        <div class="meta"><span data-el="distance"></span><span data-el="late"></span></div></div>
      <div class="top-right">
        <div class="panel stat"><b data-el="clock"></b><br><span data-el="score"></span></div>
        <button class="panel icon" data-action="autopilot" title="Autopilot (T)">🤖</button>
        <button class="panel icon" data-action="camera" title="Camera (V)">🎥</button>
        <button class="panel icon" data-action="map" title="Route map (M)">🗺️</button>
        <button class="panel icon" data-action="pause" title="Pause (Esc)">⏸</button>
      </div>
      <div class="panel precision hidden" data-el="precision"><div data-el="precisionText"></div>
        <div class="bar"><div class="zone" style="left:47.5%;width:5%"></div><div class="mark" data-el="precisionMark"></div></div></div>
      <div class="panel speedo">
        <svg viewBox="0 0 150 118">
          <path d="M 30 105 A 60 60 0 1 1 120 105" fill="none" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/>
          <path data-el="arc" d="M 30 105 A 60 60 0 1 1 120 105" fill="none" stroke="#34d17a" stroke-width="11" stroke-linecap="round"/>
          <line data-el="permit" x1="75" y1="4" x2="75" y2="22" stroke="#ffd60a" stroke-width="4"/>
          <text class="value" x="75" y="74" text-anchor="middle" data-el="speed">0</text>
          <text class="unit" x="75" y="90" text-anchor="middle">km/h</text>
          <text class="unit" x="75" y="103" text-anchor="middle" data-el="limit"></text>
        </svg>
        <div class="slip hidden" data-el="slip">⚠ WHEEL SLIP</div>
        <div class="info"><span data-el="gradient"></span><span data-el="load"></span></div>
      </div>
      <div class="panel restriction hidden" data-el="restriction"><i data-el="restrictionLimit"></i><span data-el="restrictionText"></span></div>
      <div class="actions">
        <button class="panel action" data-action="openL"><b>⇤</b>DOORS L</button>
        <button class="panel action" data-action="close"><b>⇥⇤</b>CLOSE</button>
        <button class="panel action" data-action="openR"><b>⇥</b>DOORS R</button>
        <button class="panel action" data-action="horn"><b>📢</b>HORN</button>
        <button class="panel action" data-action="reverser"><b data-el="reverserIcon">⬆</b><span data-el="reverserText">FWD</span></button>
        <button class="panel action hidden" data-action="wipers"><b>☔</b>WIPER</button>
      </div>
      <div class="panel controller" data-el="controller"><div class="rail" data-el="rail">${marks}<div class="knob" data-el="knob">N</div></div></div>
      <div class="panel toast fade" data-el="toast"></div>
      <div class="panel subtitle fade" data-el="subtitle"></div>`;
    parent.appendChild(this.root);
    this.root.querySelectorAll<HTMLElement>('[data-el]').forEach((e) => (this.el[e.dataset.el!] = e));
    this.bind();
  }

  private bind(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
      const action = button.dataset.action as HudAction;
      if (action === 'horn') {
        button.addEventListener('pointerdown', (e) => {
          button.setPointerCapture(e.pointerId);
          this.onAction(action, true);
        });
        for (const type of ['pointerup', 'pointercancel'] as const) button.addEventListener(type, () => this.onAction(action, false));
      } else {
        button.addEventListener('click', () => this.onAction(action, true));
      }
      button.addEventListener('keydown', (e) => e.preventDefault());
    });
    const rail = this.el.rail;
    const pick = (event: PointerEvent) => {
      const rect = rail.getBoundingClientRect();
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      let index = 0;
      POSITIONS.forEach((p, i) => {
        if (Math.abs(p - y) < Math.abs(POSITIONS[index] - y)) index = i;
      });
      if (index === LABELS.length - 1) this.onNotch(-1, true);
      else this.onNotch(NOTCHES[index], false);
    };
    const controller = this.el.controller;
    controller.addEventListener('pointerdown', (e) => {
      controller.setPointerCapture(e.pointerId);
      pick(e);
    });
    controller.addEventListener('pointermove', (e) => {
      if (controller.hasPointerCapture(e.pointerId)) pick(e);
    });
  }

  show(visible: boolean): void {
    this.root.classList.toggle('hidden', !visible);
  }

  /** Clears messages left over from a previous run. */
  reset(): void {
    this.el.toast.classList.add('fade');
    this.el.subtitle.classList.add('fade');
    this.el.subtitle.replaceChildren();
    this.toastTimer = this.subtitleTimer = 0;
    this.last = '';
  }

  toast(text: string, tone: 'info' | 'good' | 'bad' = 'info'): void {
    const t = this.el.toast;
    t.textContent = text;
    t.className = `panel toast ${tone === 'info' ? '' : tone}`;
    this.toastTimer = 3.5;
  }

  subtitle(lines: Line[]): void {
    this.el.subtitle.replaceChildren(
      ...lines.map((l) => {
        const div = document.createElement('div');
        div.textContent = l.text;
        div.lang = l.lang;
        return div;
      }),
    );
    this.el.subtitle.classList.remove('fade');
    this.subtitleTimer = 6;
  }

  private text(key: string, value: string): void {
    if (this.el[key].textContent !== value) this.el[key].textContent = value;
  }

  update(dt: number, s: HudState): void {
    if (this.toastTimer > 0 && (this.toastTimer -= dt) <= 0) this.el.toast.classList.add('fade');
    if (this.subtitleTimer > 0 && (this.subtitleTimer -= dt) <= 0) this.el.subtitle.classList.add('fade');

    const speed = Math.round(s.speed * 3.6);
    const permitted = Math.round(s.permitted * 3.6);
    const key = [s.nextName, speed, permitted, s.limit, Math.round(s.distance), Math.round(s.late), s.clock, s.score, s.notch, s.emergency, s.reverser, s.doorSide, s.doorOpen > 0, s.doorsReady, s.passengers, s.wipers, s.raining, s.autopilot, s.slipping, s.precision?.toFixed(1), s.restriction?.limit, s.restriction && Math.round(s.restriction.distance / 10)].join('|');
    if (key === this.last) return;
    this.last = key;

    this.root.style.setProperty('--line', s.lineColor);
    this.text('line', s.lineName);
    this.text('terminus', `to ${s.terminus}`);
    this.text('next', s.nextName);
    this.text('kn', s.nextKn ?? '');
    this.text('distance', s.distance > 999 ? `${(s.distance / 1000).toFixed(2)} km` : `${Math.max(0, Math.round(s.distance))} m`);
    const late = Math.round(s.late);
    this.text('late', late > 5 ? `${late}s late` : late < -20 ? `${-late}s early` : 'on time');
    this.el.late.className = late > 5 ? 'late' : 'ontime';
    this.text('clock', s.clock);
    this.text('score', `Score ${s.score}`);

    this.text('speed', String(speed));
    this.text('limit', `ATP ${permitted}`);
    const length = (this.el.arc as unknown as SVGPathElement).getTotalLength();
    this.el.arc.style.strokeDasharray = `${(Math.min(100, speed) / 100) * length} ${length}`;
    this.el.arc.style.stroke = speed > permitted + 2 ? '#ff5a52' : speed > permitted - 3 ? '#ffb020' : '#34d17a';
    const angle = -135 + (Math.min(100, permitted) / 100) * 270;
    this.el.permit.setAttribute('transform', `rotate(${angle} 75 62)`);
    this.text('gradient', `${s.gradient >= 0 ? '↗' : '↘'} ${Math.abs(s.gradient * 100).toFixed(1)}%`);
    this.text('load', `👥 ${s.passengers}`);

    this.el.restriction.classList.toggle('hidden', !s.restriction);
    if (s.restriction) {
      this.text('restrictionLimit', String(s.restriction.limit));
      this.text('restrictionText', `in ${Math.round(s.restriction.distance / 10) * 10} m`);
    }

    const index = s.emergency ? LABELS.length - 1 : NOTCHES.reduce<number>((best, n, i) => (Math.abs(n - s.notch) < Math.abs(NOTCHES[best] - s.notch) ? i : best), 4);
    this.el.knob.style.top = `${POSITIONS[index]}%`;
    this.text('knob', LABELS[index]);
    this.el.knob.classList.toggle('eb', s.emergency);

    const button = (action: HudAction) => this.root.querySelector<HTMLElement>(`[data-action="${action}"]`)!;
    for (const side of ['L', 'R'] as const) {
      const b = button(side === 'L' ? 'openL' : 'openR');
      b.classList.toggle('open', s.doorSide === side && s.doorOpen > 0);
      b.classList.toggle('ready', s.doorsReady === side);
    }
    button('close').classList.toggle('ready', s.doorsReady === 'close');
    button('reverser').classList.toggle('on', s.reverser < 0);
    this.text('reverserIcon', s.reverser > 0 ? '⬆' : '⬇');
    this.text('reverserText', s.reverser > 0 ? 'FWD' : 'REV');
    button('wipers').classList.toggle('hidden', !s.raining);
    button('wipers').classList.toggle('on', s.wipers);
    button('autopilot').classList.toggle('on', s.autopilot);

    this.el.precision.classList.toggle('hidden', s.precision === null);
    this.el.slip.classList.toggle('hidden', !s.slipping);
    if (s.precision !== null) {
      const d = s.precision;
      this.text('precisionText', Math.abs(d) <= 0.5 ? '✔ On the marker' : d > 0 ? `Stop marker in ${d < 10 ? d.toFixed(1) : Math.round(d)} m` : `${(-d).toFixed(1)} m past the marker`);
      // The bar spans ±20 m around the marker, green = within 0.5 m.
      this.el.precisionMark.style.left = `calc(${Math.max(0, Math.min(100, 50 - (d / 20) * 50))}% - 2px)`;
    }
  }
}

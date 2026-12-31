import './ui/style.css';
import { MetroDrive } from './app';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const ui = document.querySelector<HTMLElement>('#ui')!;

const fail = (message: string) => {
  ui.innerHTML = '<div class="screen solid"><div class="title"><h1>METRO DRIVE</h1><p></p></div></div>';
  ui.querySelector('p')!.textContent = message;
};

const hasWebGL2 = !!document.createElement('canvas').getContext('webgl2');
if (!hasWebGL2) {
  fail('This device or browser does not support WebGL 2, which the game needs. Try an up-to-date Chrome.');
} else {
  const app = new MetroDrive(canvas, ui);
  // Lets automated browser checks fast-forward a run (development server only).
  if (import.meta.env.DEV) Object.assign(window, { metroDrive: app });
  app.start().catch((error) => {
    console.error(error);
    fail(`Something went wrong while loading: ${error.message ?? error}`);
  });
}

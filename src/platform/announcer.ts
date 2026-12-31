/** Spoken announcements in Kannada, English and Hindi with on-screen subtitles. */
import { TextToSpeech, QueueStrategy } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';
import type { Announcement } from '../game/session';
import type { TrackStation } from '../line/Track';

export type Lang = 'kn' | 'en' | 'hi';
export interface Line {
  lang: Lang;
  text: string;
}

const LOCALE: Record<Lang, string> = { kn: 'kn-IN', en: 'en-IN', hi: 'hi-IN' };

const INTERCHANGES: [RegExp, string][] = [
  [/Vidyalaya Road/, 'Green and Yellow Lines'],
  [/Silk Board/, 'the Yellow and Blue Lines'],
  [/Jayadeva/, 'the Yellow and Pink Lines'],
  [/Majestic/, 'the Purple and Green Lines'],
  [/Mahatma Gandhi/, 'the Purple and Pink Lines'],
  [/Krishnaraja/, 'the Purple and Blue Lines'],
  [/Nagawara/, 'the Pink and Blue Lines'],
];

export interface AnnouncementContext {
  lineName: string;
  lineKn: string;
  terminus: TrackStation;
}

export function announcementLines(key: Announcement, station: TrackStation, context: AnnouncementContext): Line[] {
  const kn = station.kn ?? station.name;
  const hi = station.hi ?? station.name;
  const terminusKn = context.terminus.kn ?? context.terminus.name;
  const terminusHi = context.terminus.hi ?? context.terminus.name;
  const side = station.side === 'L' ? { en: 'left', kn: 'ಎಡಭಾಗದಲ್ಲಿ', hi: 'बाईं' } : { en: 'right', kn: 'ಬಲಭಾಗದಲ್ಲಿ', hi: 'दाईं' };
  const change = INTERCHANGES.find(([re]) => re.test(station.name))?.[1];
  switch (key) {
    case 'welcome':
      return [
        { lang: 'kn', text: `ನಮ್ಮ ಮೆಟ್ರೋಗೆ ಸ್ವಾಗತ. ಈ ರೈಲು ${terminusKn} ಕಡೆಗೆ ಹೋಗುತ್ತದೆ.` },
        { lang: 'en', text: `Welcome aboard. This ${context.lineName} train is for ${context.terminus.name}.` },
        { lang: 'hi', text: `आपका स्वागत है। यह ट्रेन ${terminusHi} जाएगी।` },
      ];
    case 'next':
      return [
        { lang: 'kn', text: `ಮುಂದಿನ ನಿಲ್ದಾಣ ${kn}.` },
        { lang: 'en', text: `Next station, ${station.name}. Doors will open on the ${side.en}.` },
        { lang: 'hi', text: `अगला स्टेशन ${hi}।` },
      ];
    case 'arriving':
      return [
        { lang: 'kn', text: `${kn}. ಬಾಗಿಲುಗಳು ${side.kn} ತೆರೆಯುತ್ತವೆ.` },
        { lang: 'en', text: `${station.name}.${change ? ` Change here for ${change}.` : ''} Please mind the gap.` },
        { lang: 'hi', text: `${hi}। दरवाज़े ${side.hi} ओर खुलेंगे।` },
      ];
    case 'doorsClosing':
      return [
        { lang: 'kn', text: 'ಬಾಗಿಲುಗಳು ಮುಚ್ಚುತ್ತಿವೆ.' },
        { lang: 'en', text: 'Doors are closing.' },
      ];
    case 'terminus':
      return [
        { lang: 'kn', text: `${kn}. ಈ ರೈಲು ಇಲ್ಲಿಗೆ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ.` },
        { lang: 'en', text: `This is ${station.name}. This train terminates here. Please alight.` },
        { lang: 'hi', text: `यह ट्रेन यहीं समाप्त होती है।` },
      ];
  }
}

export class Announcer {
  enabled = true;
  languages: Record<Lang, boolean> = { kn: true, en: true, hi: true };
  onSubtitle: (lines: Line[]) => void = () => {};
  private queue: Line[] = [];
  private speaking = false;
  private generation = 0;
  private readonly native = Capacitor.isNativePlatform();
  private readonly supported = new Map<Lang, boolean>();

  announce(lines: Line[]): void {
    const chosen = lines.filter((l) => this.languages[l.lang]);
    if (!chosen.length) return;
    this.onSubtitle(chosen);
    if (!this.enabled) return;
    // A newer announcement replaces anything not yet spoken.
    this.queue = chosen.slice();
    if (!this.speaking) void this.pump();
  }

  stop(): void {
    this.generation++;
    this.queue = [];
    this.speaking = false;
    if (this.native) void TextToSpeech.stop().catch(() => {});
    else window.speechSynthesis?.cancel();
  }

  private async available(lang: Lang): Promise<boolean> {
    if (!this.native) return true;
    let ok = this.supported.get(lang);
    if (ok === undefined) {
      ok = await TextToSpeech.isLanguageSupported({ lang: LOCALE[lang] }).then((r) => r.supported).catch(() => false);
      this.supported.set(lang, ok);
    }
    return ok;
  }

  private async pump(): Promise<void> {
    const generation = this.generation;
    this.speaking = true;
    while (this.queue.length && generation === this.generation) {
      const line = this.queue.shift()!;
      if (!(await this.available(line.lang))) continue;
      try {
        if (this.native) await TextToSpeech.speak({ text: line.text, lang: LOCALE[line.lang], rate: 0.95, queueStrategy: QueueStrategy.Add });
        else await this.speakWeb(line);
      } catch {
        // A missing voice should never interrupt the game.
      }
    }
    if (generation === this.generation) this.speaking = false;
  }

  private speakWeb(line: Line): Promise<void> {
    const synth = window.speechSynthesis;
    if (!synth) return Promise.resolve();
    const voices = synth.getVoices();
    const prefix = line.lang;
    const voice = voices.find((v) => v.lang.replace('_', '-') === LOCALE[line.lang]) ?? voices.find((v) => v.lang.startsWith(prefix));
    if (voices.length && !voice) return Promise.resolve();
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.lang = LOCALE[line.lang];
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.onend = utterance.onerror = () => resolve();
      synth.speak(utterance);
      setTimeout(resolve, 12_000);
    });
  }
}

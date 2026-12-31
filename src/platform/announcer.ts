/** Spoken announcements in the city's languages with on-screen subtitles. */
import { TextToSpeech, QueueStrategy } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';
import type { Announcement } from '../game/session';
import type { TrackStation } from '../line/Track';
import type { Lang } from '../line/types';
import { TEMPLATES } from './phrases';

export interface Line {
  lang: Lang;
  text: string;
}

export interface AnnouncementContext {
  /** The city's languages, its own first. */
  languages: Lang[];
  terminus: TrackStation;
  /** English note about connecting lines at a station. */
  change?: string;
}

function nameIn(station: TrackStation, lang: Lang, own: Lang): string {
  if (lang === own) return station.kn ?? station.name;
  if (lang === 'hi') return station.hi ?? station.name;
  return station.name;
}

export function announcementLines(key: Announcement, station: TrackStation, context: AnnouncementContext): Line[] {
  const own = context.languages[0];
  // Only the closing-doors call is kept short, without the repeat in every language.
  const languages = key === 'doorsClosing' ? context.languages.filter((l) => l === own || l === 'en') : context.languages;
  return languages.map((lang) => ({
    lang,
    text: TEMPLATES[lang][key]({ station: nameIn(station, lang, own), terminus: nameIn(context.terminus, lang, own), side: station.side, change: context.change }),
  }));
}

export class Announcer {
  enabled = true;
  muted: Partial<Record<Lang, boolean>> = {};
  onSubtitle: (lines: Line[]) => void = () => {};
  private queue: Line[] = [];
  private speaking = false;
  private generation = 0;
  private readonly native = Capacitor.isNativePlatform();
  private readonly supported = new Map<Lang, boolean>();

  announce(lines: Line[]): void {
    const chosen = lines.filter((l) => !this.muted[l.lang]);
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
      ok = await TextToSpeech.isLanguageSupported({ lang: `${lang}-IN` }).then((r) => r.supported).catch(() => false);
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
        if (this.native) await TextToSpeech.speak({ text: line.text, lang: `${line.lang}-IN`, rate: 0.95, queueStrategy: QueueStrategy.Add });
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
    const locale = `${line.lang}-IN`;
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang.replace('_', '-') === locale) ?? voices.find((v) => v.lang.startsWith(line.lang));
    if (voices.length && !voice) return Promise.resolve();
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.lang = locale;
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.onend = utterance.onerror = () => resolve();
      synth.speak(utterance);
      setTimeout(resolve, 12_000);
    });
  }
}

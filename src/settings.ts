import type { Lang } from './line/types';

export interface Settings {
  quality: 'auto' | 'low' | 'medium' | 'high';
  volume: number;
  announce: boolean;
  /** Announcement languages the player has switched off. */
  muted: Partial<Record<Lang, boolean>>;
  /** Last chosen city. */
  city?: string;
  goldUnlocked: boolean;
  /** Best score per "city/line". */
  bestScores: Record<string, number>;
}

const KEY = 'metro-drive-settings';
const DEFAULTS: Settings = { quality: 'auto', volume: 0.8, announce: true, muted: {}, goldUnlocked: false, bestScores: {} };

export function loadSettings(): Settings {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { ...DEFAULTS, ...stored, muted: { ...stored.muted }, bestScores: { ...stored.bestScores } };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Private browsing can block storage; settings then last for the session only.
  }
}

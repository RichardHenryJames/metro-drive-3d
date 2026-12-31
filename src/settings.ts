export interface Settings {
  quality: 'auto' | 'low' | 'medium' | 'high';
  volume: number;
  announce: boolean;
  languages: { kn: boolean; en: boolean; hi: boolean };
  goldUnlocked: boolean;
  bestScores: Record<string, number>;
}

export const LANGUAGE_NAMES = { kn: 'ಕನ್ನಡ', en: 'English', hi: 'हिन्दी' };

const KEY = 'metro-drive-settings';
const DEFAULTS: Settings = { quality: 'auto', volume: 0.8, announce: true, languages: { kn: true, en: true, hi: true }, goldUnlocked: false, bestScores: {} };

export function loadSettings(): Settings {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { ...DEFAULTS, ...stored, languages: { ...DEFAULTS.languages, ...stored.languages }, bestScores: { ...stored.bestScores } };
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

/** City helpers: which stations connect lines, and how to name the change. */
import type { CityInfo } from './line/types';

export const stationKey = (name: string) =>
  name.toLowerCase().replace(/\(.*?\)|station|stn\.?|metro|[^a-z0-9]/g, '');

/** Stations served by more than one line, keyed by stationKey. */
export function interchanges(city: CityInfo): Map<string, { id: string; name: string }[]> {
  const map = new Map<string, { id: string; name: string }[]>();
  for (const line of city.lines) {
    for (const [name] of line.stations) {
      const key = stationKey(name);
      const list = map.get(key) ?? [];
      if (!list.some((l) => l.id === line.id)) list.push({ id: line.id, name: line.name.replace(/\s*\(.*\)/, '') });
      map.set(key, list);
    }
  }
  for (const [key, list] of map) if (list.length < 2) map.delete(key);
  return map;
}

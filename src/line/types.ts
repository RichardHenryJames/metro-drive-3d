export type LineStatus = 'open' | 'partial' | 'construction' | 'planned';
export type Lang = 'en' | 'hi' | 'kn' | 'mr' | 'bn' | 'ta' | 'te' | 'gu' | 'ml';

export interface StationData {
  name: string;
  /** Name in the city's own language and script. */
  kn?: string;
  hi?: string;
  /** Chainage of the platform centre in metres (forward direction). */
  s: number;
  /** Door side in either direction: L = side platforms, R = island platform. */
  side: 'L' | 'R';
  under: boolean;
  /** Under construction: shown, but not yet open to passengers. */
  uc?: boolean;
}

/** Road polyline: class 1 (trunk) .. 5 (residential), bridge level, width and points in decimetres. */
export interface RoadData {
  c: number;
  l: number;
  w: number;
  o: number;
  p: number[];
}

/** Polygon footprints for buildings near the line: [vertexCount, height, type, x0, z0, …] in dm. */
export type Footprints = number[];

/** A named landmark placed near the line (metres, local coordinates). Models live in landmarks.glb. */
export interface LandmarkData {
  id: string;
  name: string;
  x: number;
  z: number;
  /** Yaw in radians. */
  heading: number;
}

/** File format of public/data/{line}.json (x/z/buildings/roads in dm, heights in cm). */
export interface LineData {
  id: string;
  name: string;
  color: string;
  status: LineStatus;
  step: number;
  x: number[];
  z: number[];
  ground: number[];
  rail: number[];
  under: [number, number][];
  stations: StationData[];
  buildings: number[];
  roads: RoadData[];
  water: number[][];
  parks: number[][];
  /** City key, e.g. "bengaluru"; also selects the city's visual style. */
  city?: string;
  cars?: number;
  /** Track gauge in mm. */
  gauge?: 1435 | 1676;
  power?: 'third_rail' | 'overhead';
  maxKmh?: number;
  footprints?: Footprints;
  landmarks?: LandmarkData[];
}

/** A line as listed in public/data/index.json. */
export interface LineInfo {
  id: string;
  name: string;
  color: string;
  status: LineStatus;
  cars: number;
  power: 'third_rail' | 'overhead';
  gauge: number;
  km: number;
  /** [name, name in the city's language, under construction] */
  stations: [string, string, number][];
}

export interface CityInfo {
  key: string;
  name: string;
  local: string;
  system: string;
  /** Announcement and signage languages, the city's own first. */
  languages: Lang[];
  lines: LineInfo[];
}

export interface CityIndex {
  cities: CityInfo[];
}

export interface NetworkData {
  lines: {
    id: string;
    name: string;
    color: string;
    status: LineStatus;
    paths: number[][];
    stations: [string, number, number, number][];
  }[];
}

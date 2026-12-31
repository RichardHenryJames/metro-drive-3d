// Every metro line in India that the game covers. Facts (train length, gauge, power, top speed,
// colours and status) were researched as of 31 Dec 2026; geometry and station names come from
// OpenStreetMap. `relation` is an OSM route relation; `ways` selects tracks by name instead.

const OHE = 'overhead';
const RAIL = 'third_rail';

/** bbox = [south, west, north, east] */
export const CITIES = [
  {
    key: 'bengaluru', name: 'Bengaluru', local: 'ಬೆಂಗಳೂರು', system: 'Namma Metro', languages: ['kn', 'en', 'hi'], bbox: [12.7, 77.3, 13.3, 77.9],
    lines: [
      { id: 'yellow', name: 'Yellow Line', color: '#f2b900', relation: 19421944, power: RAIL, doubleDecker: ['Ragigudda', 'Central Silk Board'] },
      { id: 'purple', name: 'Purple Line', color: '#8b2d8f', relation: 1798771, power: RAIL },
      { id: 'green', name: 'Green Line', color: '#1e9e4a', relation: 7842287, power: RAIL },
      { id: 'pink', name: 'Pink Line', color: '#e0358b', status: 'partial', power: RAIL, openUntil: 'S.G. Palya', ways: { names: [/Pink Line \(Nagawara - Kalena/], from: [12.8712, 77.5936], to: [13.0412, 77.625] } },
      { id: 'blue', name: 'Blue Line (Airport)', color: '#1b78d0', status: 'construction', power: RAIL, ways: { names: [/Phase 2A/, /Phase 2B/], from: [12.9166, 77.6206], to: [13.1982, 77.7129] } },
    ],
  },
  {
    key: 'delhi', name: 'Delhi NCR', local: 'दिल्ली', system: 'Delhi Metro', languages: ['hi', 'en'], bbox: [28.3, 76.85, 28.95, 77.6],
    lines: [
      { id: 'red', name: 'Red Line', color: '#e31b23', relation: 447214, cars: 8, gauge: 1676, power: OHE },
      { id: 'yellow', name: 'Yellow Line', color: '#f8d000', relation: 447210, cars: 8, gauge: 1676, power: OHE },
      { id: 'blue', name: 'Blue Line', color: '#1769aa', relation: 8037669, cars: 8, gauge: 1676, power: OHE },
      { id: 'blue-vaishali', name: 'Blue Line (Vaishali branch)', color: '#1769aa', relation: 2535795, cars: 8, gauge: 1676, power: OHE },
      { id: 'green', name: 'Green Line', color: '#2b9b52', relation: 8037666, cars: 6, power: OHE },
      { id: 'violet', name: 'Violet Line', color: '#71368a', relation: 2535797, power: OHE },
      { id: 'pink', name: 'Pink Line', color: '#e783ae', power: OHE, ways: { names: [/Delhi Metro Pink Line/], from: [28.7245, 77.1824], to: [28.7215, 77.2895], avoid: [28.7, 77.19, 28.76, 77.262] } },
      { id: 'magenta', name: 'Magenta Line', color: '#c52b8e', relation: 8385429, power: OHE },
      { id: 'grey', name: 'Grey Line', color: '#8e9397', relation: 3537978, power: OHE },
      { id: 'airport', name: 'Airport Express', color: '#f58220', relation: 2535798, power: OHE, maxKmh: 120 },
      { id: 'noida-aqua', name: 'Noida Aqua Line', color: '#00aeb3', relation: 9268569, cars: 4, power: OHE },
      { id: 'gurugram-rapid', name: 'Gurugram Rapid Metro', color: '#5b6e8c', relation: 7890002, cars: 3, power: RAIL },
    ],
  },
  {
    key: 'mumbai', name: 'Mumbai', local: 'मुंबई', system: 'Mumbai Metro', languages: ['mr', 'hi', 'en'], bbox: [18.85, 72.75, 19.35, 73.15],
    lines: [
      { id: 'line1', name: 'Line 1 (Versova–Ghatkopar)', color: '#1976b9', relation: 3808111, cars: 4, power: OHE },
      { id: 'line2a', name: 'Line 2A (Yellow)', color: '#f4d328', relation: 13989913, power: OHE },
      { id: 'line2b', name: 'Line 2B (Yellow)', color: '#f4d328', relation: 20403808, status: 'partial', power: OHE },
      { id: 'line3', name: 'Line 3 (Aqua, underground)', color: '#00aeb5', relation: 17876723, cars: 8, power: OHE },
      { id: 'line4', name: 'Line 4 (Green)', color: '#3e9b55', relation: 7898732, status: 'construction', power: OHE },
      { id: 'line7', name: 'Line 7 (Red)', color: '#e23b3d', relation: 13989914, power: OHE },
      { id: 'line9', name: 'Line 9 (Red)', color: '#e23b3d', relation: 20403864, status: 'partial', power: OHE },
      { id: 'navi1', name: 'Navi Mumbai Line 1', color: '#77248b', relation: 16533436, cars: 3, power: OHE },
    ],
  },
  {
    key: 'kolkata', name: 'Kolkata', local: 'কলকাতা', system: 'Kolkata Metro', languages: ['bn', 'hi', 'en'], bbox: [22.4, 88.2, 22.75, 88.55],
    lines: [
      { id: 'blue', name: 'Blue Line', color: '#1462aa', relation: 8034180, status: 'partial', cars: 8, gauge: 1676, power: RAIL, maxKmh: 65 },
      { id: 'green', name: 'Green Line (under the Hooghly)', color: '#42a85a', relation: 11720071, power: RAIL },
      { id: 'purple', name: 'Purple Line', color: '#803e98', relation: 15068962, status: 'partial', cars: 8, gauge: 1676, power: RAIL, maxKmh: 70 },
      { id: 'yellow', name: 'Yellow Line', color: '#e9c21c', relation: 19508983, status: 'partial', cars: 8, gauge: 1676, power: RAIL },
      { id: 'orange', name: 'Orange Line', color: '#ee8b2c', relation: 17320238, status: 'partial', cars: 8, gauge: 1676, power: RAIL },
    ],
  },
  {
    key: 'chennai', name: 'Chennai', local: 'சென்னை', system: 'Chennai Metro', languages: ['ta', 'en'], bbox: [12.75, 79.95, 13.25, 80.35],
    lines: [
      { id: 'blue', name: 'Blue Line', color: '#1687c5', relation: 8037595, cars: 4, power: OHE },
      { id: 'green', name: 'Green Line', color: '#18a65a', relation: 8037605, cars: 4, power: OHE },
      { id: 'yellow', name: 'Yellow Line (Corridor 4)', color: '#e8c32a', relation: 12824987, status: 'partial', cars: 3, power: OHE },
      { id: 'red', name: 'Red Line (Corridor 5)', color: '#e53c42', relation: 12828618, status: 'construction', cars: 3, power: OHE },
    ],
  },
  {
    key: 'hyderabad', name: 'Hyderabad', local: 'హైదరాబాద్', system: 'Hyderabad Metro', languages: ['te', 'en', 'hi'], bbox: [17.25, 78.25, 17.6, 78.65],
    lines: [
      { id: 'red', name: 'Red Line', color: '#e32d32', relation: 8297636, cars: 3, power: OHE },
      { id: 'blue', name: 'Blue Line', color: '#1479c9', relation: 8297688, cars: 3, power: OHE },
      { id: 'green', name: 'Green Line', color: '#20a258', relation: 10692235, status: 'partial', cars: 3, power: OHE },
    ],
  },
  {
    key: 'pune', name: 'Pune', local: 'पुणे', system: 'Pune Metro', languages: ['mr', 'hi', 'en'], bbox: [18.4, 73.65, 18.7, 74.0],
    lines: [
      { id: 'purple', name: 'Purple Line', color: '#823b96', relation: 13917123, status: 'partial', cars: 3, power: OHE },
      { id: 'aqua', name: 'Aqua Line', color: '#00a9ac', relation: 13916710, status: 'partial', cars: 3, power: OHE },
      { id: 'pink', name: 'Line 3 (Hinjawadi)', color: '#e0358b', relation: 21872220, status: 'partial', cars: 3, power: RAIL },
    ],
  },
  {
    key: 'ahmedabad', name: 'Ahmedabad–Gandhinagar', local: 'અમદાવાદ', system: 'Ahmedabad Metro', languages: ['gu', 'hi', 'en'], bbox: [22.9, 72.45, 23.3, 72.75],
    lines: [
      { id: 'blue', name: 'Blue Line', color: '#1976bb', relation: 8312433, cars: 3, power: RAIL },
      { id: 'red', name: 'Red Line', color: '#df323b', relation: 8312443, cars: 3, power: RAIL },
      { id: 'yellow', name: 'Yellow Line (Gandhinagar)', color: '#e9c21c', relation: 18391195, cars: 3, power: RAIL },
      { id: 'violet', name: 'Violet Line (GIFT City)', color: '#894ba0', relation: 18084555, cars: 3, power: RAIL },
    ],
  },
  {
    key: 'surat', name: 'Surat', local: 'સુરત', system: 'Surat Metro', languages: ['gu', 'hi', 'en'], bbox: [21.05, 72.7, 21.3, 72.95],
    lines: [
      { id: 'red', name: 'Red Line (Corridor 1)', color: '#df3a3f', status: 'construction', cars: 3, power: RAIL, ways: { names: [/^Red Line$/], from: [21.1035, 72.798], to: [21.2362, 72.9088], gap: 1500 } },
      { id: 'green', name: 'Green Line (Corridor 2)', color: '#269b56', status: 'construction', cars: 3, power: RAIL, ways: { names: [/^Green Line: Bhesan/, /^Surat Metro Green Line$/], from: [21.2188, 72.7603], to: [21.187, 72.9009], gap: 1500 } },
    ],
  },
  {
    key: 'nagpur', name: 'Nagpur', local: 'नागपूर', system: 'Nagpur Metro', languages: ['mr', 'hi', 'en'], bbox: [21.0, 78.95, 21.25, 79.2],
    lines: [
      { id: 'orange', name: 'Orange Line', color: '#ef8c2c', relation: 9571556, status: 'partial', cars: 3, power: OHE },
      { id: 'aqua', name: 'Aqua Line', color: '#00a7ae', relation: 10659361, status: 'partial', cars: 3, power: OHE },
    ],
  },
  {
    key: 'lucknow', name: 'Lucknow', local: 'लखनऊ', system: 'Lucknow Metro', languages: ['hi', 'en'], bbox: [26.7, 80.8, 26.95, 81.05],
    lines: [{ id: 'red', name: 'Red Line', color: '#df3540', relation: 8299495, cars: 4, power: OHE, maxKmh: 90 }],
  },
  {
    key: 'kanpur', name: 'Kanpur', local: 'कानपुर', system: 'Kanpur Metro', languages: ['hi', 'en'], bbox: [26.35, 80.2, 26.55, 80.45],
    lines: [{ id: 'orange', name: 'Orange Line', color: '#f28b29', relation: 13615304, status: 'partial', cars: 3, power: RAIL }],
  },
  {
    key: 'agra', name: 'Agra', local: 'आगरा', system: 'Agra Metro', languages: ['hi', 'en'], bbox: [27.1, 77.9, 27.25, 78.1],
    lines: [{ id: 'yellow', name: 'Yellow Line', color: '#e2bd10', relation: 16087452, status: 'partial', cars: 3, power: RAIL }],
  },
  {
    key: 'meerut', name: 'Meerut', local: 'मेरठ', system: 'Meerut Metro', languages: ['hi', 'en'], bbox: [28.9, 77.6, 29.1, 77.8],
    lines: [{ id: 'line1', name: 'Meerut Metro', color: '#d8514d', relation: 16661918, cars: 3, power: OHE, maxKmh: 120 }],
  },
  {
    key: 'jaipur', name: 'Jaipur', local: 'जयपुर', system: 'Jaipur Metro', languages: ['hi', 'en'], bbox: [26.8, 75.7, 27.0, 75.9],
    lines: [{ id: 'pink', name: 'Pink Line', color: '#e57eaa', relation: 5250264, status: 'partial', cars: 4, power: OHE }],
  },
  {
    key: 'kochi', name: 'Kochi', local: 'കൊച്ചി', system: 'Kochi Metro', languages: ['ml', 'en', 'hi'], bbox: [9.9, 76.2, 10.2, 76.45],
    lines: [{ id: 'blue', name: 'Blue Line', color: '#1a7ec2', relation: 7752157, cars: 3, power: RAIL }],
  },
  {
    key: 'indore', name: 'Indore', local: 'इंदौर', system: 'Indore Metro', languages: ['hi', 'en'], bbox: [22.65, 75.75, 22.85, 75.95],
    lines: [{ id: 'yellow', name: 'Yellow Line', color: '#e2bd10', relation: 19218606, status: 'partial', cars: 3, power: RAIL }],
  },
  {
    key: 'bhopal', name: 'Bhopal', local: 'भोपाल', system: 'Bhopal Metro', languages: ['hi', 'en'], bbox: [23.15, 77.35, 23.3, 77.55],
    lines: [{ id: 'orange', name: 'Orange Line', color: '#ef8e2c', relation: 19986926, status: 'partial', cars: 3, power: RAIL }],
  },
  {
    key: 'patna', name: 'Patna', local: 'पटना', system: 'Patna Metro', languages: ['hi', 'en'], bbox: [25.55, 85.05, 25.65, 85.25],
    lines: [{ id: 'blue', name: 'Blue Line', color: '#227dc2', relation: 19717508, status: 'partial', cars: 3, power: OHE }],
  },
];

/** Lines not yet drivable (route maps only): [name, colour, OSM way name, status]. */
export const PLANNED = {
  bengaluru: [
    ['Orange Line (planned)', '#f08030', /Orange/i],
    ['Red Line (planned)', '#d93025', /Red Line|Sarjapur/i],
    ['Hosahalli–Kadabagere (planned)', '#8a8a8a', /Hosahalli|Kanaka/i],
  ],
  // Corridor 3 is being built but too few of its stations are mapped to drive it yet.
  chennai: [['Purple Line (Corridor 3)', '#7f3f98', /^Line 3:/, 'construction']],
};

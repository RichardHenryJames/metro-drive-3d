/** Per-city looks: paint palettes, shop languages, trees, traffic and building heights. */

export type Species = 'tree_broad' | 'tree_round' | 'tree_gulmohar' | 'tree_jacaranda' | 'tree_amaltas' | 'tree_palm' | 'tree_ashoka' | 'tree_banana' | 'bush';

export type Language = 'kn' | 'hi' | 'mr' | 'bn' | 'ta' | 'te' | 'gu' | 'ml';

export interface CityStyle {
  language: Language;
  /** Second script on some shop signs (Urdu in Hyderabad). */
  extra?: string[];
  homes: number[];
  commercial: number[];
  roofs: number[];
  /** Facade layers for homes; repeats weight the choice. */
  homeLayers: ('window' | 'balcony' | 'pair' | 'grill' | 'apartment' | 'arched' | 'jharokha' | 'tower')[];
  /** Storeys of the buildings invented where the map has none. */
  storeys: [number, number];
  /** Share of invented buildings that are glass or concrete towers. */
  towers: number;
  /** Sloping terracotta roofs instead of flat ones. */
  tiled: number;
  trees: [Species, number][];
  vehicles: [string, number][];
  buses: number[];
}

const COMMERCIAL = [0xffffff, 0xd6e6f5, 0xcfe8de, 0xe4ddf2, 0xd9dee4, 0xefe3d0];
const FLAT_ROOFS = [0x9c968c, 0xb4ab9e, 0x8a857c, 0xc9c2b4, 0xa89e90, 0x7f8a90];
const TRAFFIC: [string, number][] = [['auto', 0.2], ['car_hatch', 0.18], ['car_sedan', 0.14], ['car_suv', 0.08], ['scooter', 0.14], ['bike', 0.14], ['bus', 0.06], ['truck', 0.03], ['tempo', 0.03]];
const vehicles = (extra: [string, number][] = [], drop: string[] = []): [string, number][] => [...TRAFFIC.filter(([t]) => !drop.includes(t)), ...extra];

const NORTH: CityStyle = {
  language: 'hi',
  homes: [0xe8d3b0, 0xd9a07a, 0xc7785a, 0xf2ead8, 0xe6c79c, 0xcfc3b0, 0xf4e3c1, 0xd8b59a, 0xbdd1c9, 0xefcfc0],
  commercial: COMMERCIAL,
  roofs: FLAT_ROOFS,
  homeLayers: ['window', 'balcony', 'pair', 'grill', 'window', 'balcony'],
  storeys: [2, 4],
  towers: 0.03,
  tiled: 0,
  trees: [['tree_round', 0.4], ['tree_broad', 0.25], ['tree_amaltas', 0.15], ['tree_ashoka', 0.2]],
  vehicles: vehicles([['erickshaw', 0.1]]),
  buses: [0x2e8b57, 0xc0392b, 0x1f6fb2],
};

const STYLES: Record<string, Partial<CityStyle>> = {
  bengaluru: {
    language: 'kn',
    homes: [0xf3e3c3, 0xfaf6ec, 0xf1c9a5, 0xe9b7a6, 0xbfd7e8, 0xd9e8c2, 0xf6d776, 0xd7a57f, 0xcdbfe0, 0xf7f0d5, 0xe5e0d6, 0xbfa08a, 0xf0a25a, 0x9fd3c7],
    homeLayers: ['window', 'balcony', 'grill', 'pair', 'window', 'apartment'],
    storeys: [2, 4],
    towers: 0.04,
    tiled: 0.08,
    trees: [['tree_broad', 0.32], ['tree_gulmohar', 0.14], ['tree_jacaranda', 0.12], ['tree_round', 0.2], ['tree_palm', 0.12], ['tree_ashoka', 0.1]],
    vehicles: vehicles(),
    buses: [0x1f6fb2, 0x2e8b57, 0x6a9bd1],
  },
  delhi: { storeys: [2, 5] },
  gurugram: { storeys: [3, 6], towers: 0.14 },
  noida: { storeys: [3, 6], towers: 0.12 },
  faridabad: {},
  ghaziabad: {},
  meerut: { storeys: [2, 3], towers: 0.005 },
  mumbai: {
    language: 'mr',
    homes: [0xe9e5da, 0xcfd3d0, 0xd9c7b0, 0xbfd0d8, 0xf0d9c0, 0xa9b9b0, 0xe8e1c8, 0xc9b8a8, 0xf2efe6],
    homeLayers: ['window', 'grill', 'tower', 'apartment', 'grill', 'arched'],
    storeys: [3, 7],
    towers: 0.16,
    tiled: 0.05,
    trees: [['tree_palm', 0.34], ['tree_broad', 0.3], ['tree_gulmohar', 0.14], ['tree_round', 0.22]],
    vehicles: vehicles([['taxi_mumbai', 0.18]], ['car_sedan']),
    buses: [0xc0231b, 0xc0231b, 0xd8d8d4],
  },
  thane: {},
  navimumbai: {},
  pune: { language: 'mr', homes: [0xf0e0c0, 0xd8b79a, 0xf4eee0, 0xc9d9cf, 0xe7c0a0, 0xd2c4b2], storeys: [2, 5], trees: [['tree_broad', 0.35], ['tree_round', 0.3], ['tree_gulmohar', 0.2], ['tree_ashoka', 0.15]], vehicles: vehicles([['bike', 0.1], ['scooter', 0.1]]) },
  nagpur: { language: 'mr', homes: [0xf5dcb4, 0xeec39a, 0xf6efe0, 0xd9a57a, 0xcddbc4], towers: 0.015, trees: [['tree_broad', 0.35], ['tree_round', 0.3], ['tree_gulmohar', 0.2], ['tree_ashoka', 0.15]] },
  kolkata: {
    language: 'bn',
    homes: [0xe8c25a, 0xd9a93a, 0xefd9a0, 0xc46a4a, 0xf0e6c8, 0xe3b566, 0xd8ccb4, 0xbcd0c0],
    homeLayers: ['arched', 'arched', 'window', 'balcony', 'grill', 'pair'],
    storeys: [2, 5],
    towers: 0.05,
    trees: [['tree_palm', 0.25], ['tree_broad', 0.4], ['tree_round', 0.25], ['tree_gulmohar', 0.1]],
    vehicles: vehicles([['taxi_kolkata', 0.2], ['erickshaw', 0.06]], ['car_sedan', 'auto']),
    buses: [0x2456a6, 0xd9b21f, 0xc0392b],
  },
  chennai: {
    language: 'ta',
    homes: [0xf7f1e1, 0xf2c4c4, 0xc7e3f0, 0xf9e29c, 0xd4efc7, 0xf4d0ac, 0xe5d5f0],
    storeys: [2, 4],
    tiled: 0.1,
    trees: [['tree_palm', 0.3], ['tree_round', 0.35], ['tree_broad', 0.2], ['tree_gulmohar', 0.15]],
    vehicles: vehicles(),
    buses: [0x2e8b57, 0x1f6fb2, 0xc0392b],
  },
  hyderabad: {
    language: 'te',
    extra: ['دواخانہ', 'بیکری', 'کپڑا گھر', 'ہوٹل'],
    homes: [0xf2ead3, 0xe4d6b5, 0xcfe0c8, 0xf0cfa8, 0xf8f4ea, 0xd7c2e0, 0xf5d88a],
    storeys: [2, 4],
    towers: 0.08,
    trees: [['tree_round', 0.35], ['tree_gulmohar', 0.2], ['tree_broad', 0.25], ['tree_palm', 0.1], ['tree_ashoka', 0.1]],
    vehicles: vehicles(),
    buses: [0xc0392b, 0x2e8b57, 0x1f6fb2],
  },
  ahmedabad: {
    language: 'gu',
    homes: [0xf0e2c4, 0xd9c3a0, 0xc98b64, 0xf7f2e6, 0xe2b896, 0xcfd8cf],
    storeys: [2, 4],
    trees: [['tree_round', 0.45], ['tree_broad', 0.25], ['tree_ashoka', 0.15], ['tree_palm', 0.15]],
    vehicles: vehicles([['bike', 0.1], ['scooter', 0.06]]),
    buses: [0xc0392b, 0xe67e22],
  },
  surat: {},
  jaipur: {
    homes: [0xd9846a, 0xcf7560, 0xe39a7d, 0xc96b58, 0xe8a889, 0xd27862, 0xf0b89a],
    commercial: [0xd9846a, 0xe39a7d, 0xf2d7c4, 0xffffff],
    homeLayers: ['jharokha', 'jharokha', 'window', 'balcony', 'pair'],
    storeys: [2, 3],
    towers: 0.01,
    trees: [['tree_round', 0.6], ['tree_ashoka', 0.2], ['tree_amaltas', 0.2]],
    vehicles: vehicles([['erickshaw', 0.12]]),
  },
  lucknow: { homes: [0xeddcb5, 0xd8b26a, 0xf3e7cc, 0xc99a72, 0xe9c7a9, 0xdfe1d3], homeLayers: ['arched', 'window', 'balcony', 'pair', 'grill'], towers: 0.015, trees: [['tree_round', 0.35], ['tree_broad', 0.35], ['tree_amaltas', 0.15], ['tree_ashoka', 0.15]] },
  kanpur: { storeys: [2, 4], towers: 0.01 },
  agra: { homes: [0xd9a27b, 0xc98a6a, 0xeed9b8, 0xe3c2a0, 0xb9785a], storeys: [1, 3], towers: 0 },
  indore: { homes: [0xf2e3c6, 0xd6b18e, 0xf7efe0, 0xc9d7c6, 0xe8b7a2], towers: 0.015 },
  bhopal: { homes: [0xf4ead2, 0xd9c6a8, 0xc8d9e0, 0xe9c7b4, 0xfaf4e8], towers: 0.01 },
  patna: { homes: [0xe9d0a8, 0xd48f6c, 0xf2e8d4, 0xc9b69c, 0xd9dcc3], towers: 0.01 },
  kochi: {
    language: 'ml',
    homes: [0xfbf8f0, 0xf6e7b0, 0xbfe0d0, 0xf4c7b2, 0xc9ddf0, 0xf2d9e6],
    storeys: [1, 3],
    tiled: 0.55,
    trees: [['tree_palm', 0.55], ['tree_banana', 0.18], ['tree_broad', 0.27]],
    vehicles: vehicles(),
    buses: [0xc0392b, 0x1f6fb2],
  },
};

export function cityStyle(city = 'bengaluru'): CityStyle {
  const same: Record<string, string> = { thane: 'mumbai', navimumbai: 'mumbai', surat: 'ahmedabad' };
  return { ...NORTH, ...STYLES[same[city] ?? city] };
}

const ENGLISH = ['MOBILES', 'ELECTRONICS', 'SUPER MART', 'BAKERY', 'MEDICALS', 'SILKS', 'SWEETS', 'HARDWARE', 'TEXTILES', 'OPTICALS', 'JEWELLERS', 'STATIONERY', 'TIFFINS', 'JUICE BAR', 'TAILORS', 'CYBER CAFE'];

const SHOPS: Record<Language, string[]> = {
  kn: ['ಮೆಡಿಕಲ್ಸ್', 'ಹೋಟೆಲ್', 'ಬೇಕರಿ', 'ದರ್ಶಿನಿ', 'ಸೂಪರ್ ಮಾರ್ಕೆಟ್', 'ಜ್ಯೂಸ್ ಸೆಂಟರ್', 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್', 'ಬಟ್ಟೆ ಅಂಗಡಿ', 'ಹೂವಿನ ಅಂಗಡಿ', 'ಕಿರಾಣಿ ಅಂಗಡಿ'],
  hi: ['मेडिकल स्टोर', 'भोजनालय', 'मिठाई भंडार', 'किराना स्टोर', 'वस्त्रालय', 'जूस कॉर्नर', 'इलेक्ट्रॉनिक्स', 'बेकरी', 'आभूषण', 'डेयरी'],
  mr: ['मेडिकल', 'उपहार गृह', 'मिठाई', 'किराणा स्टोअर्स', 'कापड दुकान', 'स्वीट मार्ट', 'इलेक्ट्रिकल्स', 'बेकरी', 'सराफ', 'डेअरी'],
  bn: ['ওষুধের দোকান', 'মিষ্টান্ন ভাণ্ডার', 'বস্ত্রালয়', 'হোটেল', 'স্টেশনারি', 'ইলেকট্রনিক্স', 'চা ঘর', 'বেকারি', 'গহনা', 'মুদিখানা'],
  ta: ['மருந்தகம்', 'உணவகம்', 'பேக்கரி', 'மளிகைக் கடை', 'ஜவுளிக் கடை', 'இனிப்பகம்', 'மின்சாதனங்கள்', 'பழச்சாறு', 'நகைக் கடை', 'பூக்கடை'],
  te: ['మెడికల్స్', 'హోటల్', 'బేకరీ', 'కిరాణా స్టోర్', 'వస్త్రాలయం', 'స్వీట్ హౌస్', 'ఎలక్ట్రానిక్స్', 'జ్యూస్ సెంటర్', 'జ్యువెలర్స్', 'పూల దుకాణం'],
  gu: ['મેડિકલ સ્ટોર', 'ભોજનાલય', 'મીઠાઈ ઘર', 'કરિયાણા સ્ટોર', 'કાપડ ભંડાર', 'જ્યુસ સેન્ટર', 'ઇલેક્ટ્રોનિક્સ', 'બેકરી', 'ઝવેરી', 'ફરસાણ'],
  ml: ['മെഡിക്കൽസ്', 'ഹോട്ടൽ', 'ബേക്കറി', 'സൂപ്പർ മാർക്കറ്റ്', 'ടെക്സ്റ്റൈൽസ്', 'സ്റ്റോർസ്', 'ജ്യൂസ് കട', 'ഇലക്ട്രോണിക്സ്', 'ജ്വല്ലറി', 'പലചരക്ക്'],
};

/** Shop names as [local, English] pairs. */
export function shopNames(style: CityStyle, count: number): [string, string][] {
  const local = SHOPS[style.language];
  return Array.from({ length: count }, (_, i) => {
    const name = style.extra && i % 5 === 3 ? style.extra[(i / 5) % style.extra.length | 0] : local[(i * 3) % local.length];
    return [name, ENGLISH[(i * 7) % ENGLISH.length]];
  });
}

/** Local lines for the adverts, matching the English titles in textures.ts. */
export const AD_LINES: Record<Language, string[]> = {
  kn: ['ಬಿಸಿ ಬಿಸಿ ಕಾಫಿ', 'ಗರಿ ಗರಿ ದೋಸೆ', 'ಸಿಹಿ ತಿನಿಸುಗಳು', 'ರೇಷ್ಮೆ ಸೀರೆ', 'ಮರ ನೆಡಿ', 'ವಾರಾಂತ್ಯದ ಪ್ರವಾಸ', 'ಉದ್ಯೋಗ ಮೇಳ', 'ತಾಜಾ ಹೂವುಗಳು'],
  hi: ['गरमागरम चाय', 'कुरकुरा डोसा', 'ताज़ी मिठाइयाँ', 'रेशमी साड़ियाँ', 'पेड़ लगाओ', 'सप्ताहांत यात्रा', 'रोज़गार मेला', 'ताज़े फूल'],
  mr: ['गरम चहा', 'खमंग वडापाव', 'गोड मिठाई', 'पैठणी साडी', 'झाडे लावा', 'सहल चला', 'रोजगार मेळावा', 'ताजी फुले'],
  bn: ['গরম চা', 'মুচমুচে দোসা', 'রসগোল্লা', 'তাঁতের শাড়ি', 'গাছ লাগান', 'সপ্তাহান্তে ভ্রমণ', 'চাকরি মেলা', 'তাজা ফুল'],
  ta: ['சூடான காபி', 'மொறு மொறு தோசை', 'சுவையான இனிப்பு', 'பட்டுப் புடவை', 'மரம் நடுவோம்', 'வார இறுதி பயணம்', 'வேலைவாய்ப்பு முகாம்', 'புதிய பூக்கள்'],
  te: ['వేడి వేడి కాఫీ', 'కరకరలాడే దోశ', 'తియ్యని స్వీట్లు', 'పట్టు చీరలు', 'చెట్లు నాటండి', 'వారాంతపు విహారం', 'ఉద్యోగ మేళా', 'తాజా పూలు'],
  gu: ['ગરમ ચા', 'ખમણ ઢોકળાં', 'તાજી મીઠાઈ', 'પટોળા સાડી', 'વૃક્ષ વાવો', 'સપ્તાહાંત પ્રવાસ', 'રોજગાર મેળો', 'તાજાં ફૂલો'],
  ml: ['ചൂടുള്ള ചായ', 'മൊരിഞ്ഞ ദോശ', 'മധുര പലഹാരം', 'കസവ് സാരി', 'മരം നടൂ', 'വാരാന്ത്യ യാത്ര', 'തൊഴിൽ മേള', 'പുതിയ പൂക്കൾ'],
};

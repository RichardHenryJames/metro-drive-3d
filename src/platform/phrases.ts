/** What the station announcements say, in every language of the covered cities. */
import type { Announcement } from '../game/session';
import type { Lang } from '../line/types';

export const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
  mr: 'मराठी',
  bn: 'বাংলা',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  gu: 'ગુજરાતી',
  ml: 'മലയാളം',
};

export interface Words {
  station: string;
  terminus: string;
  side: 'L' | 'R';
  /** English-only interchange note, e.g. "the Green Line". */
  change?: string;
}

type Template = Record<Announcement, (w: Words) => string>;

const sides = (left: string, right: string, w: Words) => (w.side === 'L' ? left : right);

export const TEMPLATES: Record<Lang, Template> = {
  en: {
    welcome: (w) => `Welcome aboard. This train is for ${w.terminus}.`,
    next: (w) => `Next station, ${w.station}. Doors will open on the ${sides('left', 'right', w)}.`,
    arriving: (w) => `${w.station}.${w.change ? ` Change here for ${w.change}.` : ''} Please mind the gap.`,
    doorsClosing: () => 'Doors are closing.',
    terminus: (w) => `This is ${w.station}. This train terminates here. Please alight.`,
  },
  hi: {
    welcome: (w) => `मेट्रो में आपका स्वागत है। यह ट्रेन ${w.terminus} जाएगी।`,
    next: (w) => `अगला स्टेशन ${w.station} है।`,
    arriving: (w) => `${w.station}। दरवाज़े ${sides('बाईं', 'दाईं', w)} ओर खुलेंगे।`,
    doorsClosing: () => 'दरवाज़े बंद हो रहे हैं।',
    terminus: (w) => `${w.station}। यह ट्रेन यहीं समाप्त होती है।`,
  },
  kn: {
    welcome: (w) => `ಮೆಟ್ರೋಗೆ ಸ್ವಾಗತ. ಈ ರೈಲು ${w.terminus} ಕಡೆಗೆ ಹೋಗುತ್ತದೆ.`,
    next: (w) => `ಮುಂದಿನ ನಿಲ್ದಾಣ ${w.station}.`,
    arriving: (w) => `${w.station}. ಬಾಗಿಲುಗಳು ${sides('ಎಡಭಾಗದಲ್ಲಿ', 'ಬಲಭಾಗದಲ್ಲಿ', w)} ತೆರೆಯುತ್ತವೆ.`,
    doorsClosing: () => 'ಬಾಗಿಲುಗಳು ಮುಚ್ಚುತ್ತಿವೆ.',
    terminus: (w) => `${w.station}. ಈ ರೈಲು ಇಲ್ಲಿಗೆ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ.`,
  },
  mr: {
    welcome: (w) => `मेट्रोमध्ये आपले स्वागत आहे. ही गाडी ${w.terminus} येथे जाणार आहे.`,
    next: (w) => `पुढील स्थानक ${w.station}.`,
    arriving: (w) => `${w.station}. दरवाजे ${sides('डाव्या', 'उजव्या', w)} बाजूस उघडतील.`,
    doorsClosing: () => 'दरवाजे बंद होत आहेत.',
    terminus: (w) => `${w.station}. ही गाडी येथे संपते.`,
  },
  bn: {
    welcome: (w) => `মেট্রোতে আপনাকে স্বাগত। এই ট্রেনটি ${w.terminus} যাবে।`,
    next: (w) => `পরবর্তী স্টেশন ${w.station}।`,
    arriving: (w) => `${w.station}। দরজা ${sides('বাঁ', 'ডান', w)} দিকে খুলবে।`,
    doorsClosing: () => 'দরজা বন্ধ হচ্ছে।',
    terminus: (w) => `${w.station}। এই ট্রেনটি এখানেই শেষ হচ্ছে।`,
  },
  ta: {
    welcome: (w) => `மெட்ரோ ரயிலுக்கு உங்களை வரவேற்கிறோம். இந்த ரயில் ${w.terminus} செல்லும்.`,
    next: (w) => `அடுத்த நிலையம் ${w.station}.`,
    arriving: (w) => `${w.station}. கதவுகள் ${sides('இடது', 'வலது', w)} பக்கம் திறக்கும்.`,
    doorsClosing: () => 'கதவுகள் மூடப்படுகின்றன.',
    terminus: (w) => `${w.station}. இந்த ரயில் இத்துடன் முடிவடைகிறது.`,
  },
  te: {
    welcome: (w) => `మెట్రోకు స్వాగతం. ఈ రైలు ${w.terminus} వెళ్తుంది.`,
    next: (w) => `తదుపరి స్టేషన్ ${w.station}.`,
    arriving: (w) => `${w.station}. తలుపులు ${sides('ఎడమ', 'కుడి', w)} వైపు తెరుచుకుంటాయి.`,
    doorsClosing: () => 'తలుపులు మూసుకుంటున్నాయి.',
    terminus: (w) => `${w.station}. ఈ రైలు ఇక్కడితో ముగుస్తుంది.`,
  },
  gu: {
    welcome: (w) => `મેટ્રોમાં આપનું સ્વાગત છે. આ ટ્રેન ${w.terminus} જશે.`,
    next: (w) => `આગળનું સ્ટેશન ${w.station}.`,
    arriving: (w) => `${w.station}. દરવાજા ${sides('ડાબી', 'જમણી', w)} બાજુ ખુલશે.`,
    doorsClosing: () => 'દરવાજા બંધ થઈ રહ્યા છે.',
    terminus: (w) => `${w.station}. આ ટ્રેન અહીં સમાપ્ત થાય છે.`,
  },
  ml: {
    welcome: (w) => `മെട്രോയിലേക്ക് സ്വാഗതം. ഈ ട്രെയിൻ ${w.terminus} വരെ പോകും.`,
    next: (w) => `അടുത്ത സ്റ്റേഷൻ ${w.station}.`,
    arriving: (w) => `${w.station}. വാതിലുകൾ ${sides('ഇടതു', 'വലതു', w)} വശത്ത് തുറക്കും.`,
    doorsClosing: () => 'വാതിലുകൾ അടയുന്നു.',
    terminus: (w) => `${w.station}. ഈ ട്രെയിൻ ഇവിടെ അവസാനിക്കുന്നു.`,
  },
};

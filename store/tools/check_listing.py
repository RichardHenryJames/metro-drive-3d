"""Checks store/listing.md: Play length limits and banned ranking, price and call-to-action words."""
import os
import re
import sys

LIMITS = {"name": 30, "short": 80, "full": 4000}
LOCALES = ["en-US", "hi-IN", "kn-IN", "mr-IN", "bn-BD", "ta-IN", "te-IN", "gu", "ml-IN"]
BANNED = [
    r"\bbest\b", r"#\s*1\b", r"\bno\.?\s*1\b", r"\bfree\b", r"download",
    "सर्वश्रेष्ठ", "सर्वोत्तम", "सबसे अच्छ", "मुफ्त", "मुफ़्त", "निःशुल्क", "मोफत", "फ्री", "बेस्ट", "डाउनलोड",
    "ಉಚಿತ", "ಅತ್ಯುತ್ತಮ", "ಡೌನ್‌ಲೋಡ್", "ಬೆಸ್ಟ್", "ಫ್ರೀ",
    "বিনামূল্যে", "ফ্রি", "সেরা", "ডাউনলোড",
    "இலவச", "சிறந்த", "பதிவிறக்க", "டவுன்லோட்",
    "ఉచిత", "అత్యుత్తమ", "ఉత్తమ", "డౌన్‌లోడ్", "ఫ్రీ", "బెస్ట్",
    "મફત", "ફ્રી", "શ્રેષ્ઠ", "બેસ્ટ", "ડાઉનલોડ",
    "സൗജന്യ", "മികച്ച", "ഡൗൺലോഡ്", "ഫ്രീ", "ബെസ്റ്റ്",
]


def parse(text):
    listing = {}
    for section in re.split(r"^## ", text, flags=re.M)[1:]:
        locale = section.split(":", 1)[0].strip()
        listing[locale] = dict(re.findall(r"^### (\w+)\n```text\n(.*?)\n```", section, flags=re.M | re.S))
    return listing


def main():
    path = os.path.join(os.path.dirname(__file__), "..", "listing.md")
    with open(path, encoding="utf-8") as f:
        listing = parse(f.read())
    problems = [f"missing locale {x}" for x in LOCALES if x not in listing]
    for locale, fields in listing.items():
        counts = []
        for field, limit in LIMITS.items():
            value = fields.get(field, "")
            # Play counts UTF-16 code units; all of these scripts are in the BMP.
            length = len(value.encode("utf-16-le")) // 2
            counts.append(f"{field} {length}/{limit}")
            if not value:
                problems.append(f"{locale}: missing {field}")
            if length > limit:
                problems.append(f"{locale}: {field} is {length} characters (limit {limit})")
            problems += [f"{locale}: {field} contains banned '{p}'" for p in BANNED if re.search(p, value, re.I)]
        if not fields.get("full", "").rstrip().endswith(("।", ".")):
            problems.append(f"{locale}: full description is missing the closing disclaimer sentence")
        if "OpenStreetMap" not in fields.get("full", ""):
            problems.append(f"{locale}: missing OpenStreetMap credit")
        print(f"{locale:6} {', '.join(counts)}")
    print("\n".join(problems) if problems else "Listing OK.")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()

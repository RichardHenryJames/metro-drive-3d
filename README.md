# Metro Drive 3D

A 3D metro train driving simulator on real Indian metro routes. Plays in the browser and as an Android app.

- **Play:** https://richardhenryjames.github.io/metro-drive-3d/
- **Android APK:** https://richardhenryjames.github.io/metro-drive-3d/metro-drive-3d.apk

Fan-made and independent: not affiliated with any metro operator.

## Coverage

19 cities, 57 drivable lines, about 1,250 km. Status as of December 2026.

| City | Lines | km | Stations |
|---|---|---|---|
| Bengaluru | Yellow, Purple, Green, Pink (part open), Blue / Airport (being built) | 171 | 133 |
| Delhi NCR | Red, Yellow, Blue + Vaishali branch, Green, Violet, Pink, Magenta, Grey, Airport Express, Noida Aqua, Gurugram Rapid | 384 | 287 |
| Mumbai | 1, 2A, 2B (part open), 3 (underground), 4 (being built), 7, 9 (part open), Navi Mumbai 1 | 133 | 124 |
| Kolkata | Blue, Green (under the Hooghly), Purple, Yellow, Orange | 71 | 57 |
| Chennai | Blue, Green, Yellow (part open), Red (being built); Purple on the map only | 95 | 75 |
| Hyderabad | Red, Blue, Green | 65 | 60 |
| Pune | Purple, Aqua, Line 3 Hinjawadi (all part open) | 54 | 48 |
| Ahmedabad–Gandhinagar | Blue, Red, Yellow, Violet | 65 | 56 |
| Surat | Red, Green (being built) | 39 | 38 |
| Nagpur | Orange, Aqua | 37 | 38 |
| Lucknow, Kanpur, Agra, Meerut | one line each | 66 | 53 |
| Jaipur, Kochi, Indore, Bhopal, Patna | one line each | 68 | 65 |

Station lists follow OpenStreetMap; lines still under construction can be missing some stations there.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Power / brake | W / S (X = coast) | Drag the master controller |
| Emergency brake | Space | EB notch |
| Doors left / right / close | Q / E / C | Door buttons |
| Horn, camera, reverser, wipers | H, V, R, L | Buttons |
| Autopilot, route map, pause | T, M, Esc | Buttons |

The camera button cycles through the driver's cab, a passenger window seat, chase, trackside, platform and aerial views (drag to look around). Landmarks such as the Taj Mahal, Qutub Minar, Vidhana Soudha and ISKCON Temple appear where a line runs within sight of them.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # game rules and physics on real line data
npm run build      # type-check and production build
npm run deploy     # publish website + latest debug APK to GitHub Pages
```

Data and assets are rebuilt with:

```bash
node scripts/build-data.mjs [city[/line]…]           # OpenStreetMap, SRTM and Overture Maps -> public/data
node scripts/fetch-textures.mjs                      # CC0 textures from ambientCG
blender -b -P scripts/blender/build_train.py         # likewise build_cab / build_station / build_props / build_landmarks
blender -b -P scripts/blender/build_art.py && node scripts/compose-art.mjs   # icons and banners
node scripts/smoke.mjs                               # browser screenshots (dev server running)
```

Cities and lines (OpenStreetMap relations, train length, gauge, power, colours and languages) are
configured in [scripts/cities.mjs](scripts/cities.mjs). Downloads are cached in `data/raw/`; delete a
city's `osm-*.json` to pick up newer map edits. `node scripts/build-data.mjs none` only rebuilds the
city index and route maps.

### Android

Requires JDK 21 and the Android SDK (platform 37). Debug builds show Google's **test** ads only.

```bash
npm run build && npx cap sync android
cd android && ./gradlew assembleDebug
```

## Play Store release (AAB)

1. Create an upload keystore once and keep it and its password safe (it is never committed):
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. Put it in `android/` with `android/keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`).
3. Build with live ads: `VITE_ADS=live npm run build && npx cap sync android && cd android && ./gradlew bundleRelease`
4. Upload `android/app/build/outputs/bundle/release/app-release.aab` in Play Console. Listing assets are in `art/`; the privacy policy is at `/privacy.html`; `app-ads.txt` is already on richardhenryjames.github.io.
5. In AdMob, create the GDPR consent message (Privacy & messaging) before releasing in Europe, then link the Play listing to the AdMob app.

## Credits

Routes and stations © OpenStreetMap contributors (ODbL). Buildings, roads and water: Overture Maps Foundation (ODbL). Terrain: NASA SRTM via OpenTopoData. Textures: ambientCG (CC0). Models made for this project with Blender. Rendering: three.js.

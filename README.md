# Metro Drive 3D

A 3D metro train driving simulator on real Indian metro routes. Plays in the browser and as an Android app.

- **Play:** https://richardhenryjames.github.io/metro-drive-3d/
- **Android APK:** https://richardhenryjames.github.io/metro-drive-3d/metro-drive-3d.apk

Fan-made and independent: not affiliated with any metro operator.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Power / brake | W / S (X = coast) | Drag the master controller |
| Emergency brake | Space | EB notch |
| Doors left / right / close | Q / E / C | Door buttons |
| Horn, camera, reverser, wipers | H, V, R, L | Buttons |
| Autopilot, route map, pause | T, M, Esc | Buttons |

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
blender -b -P scripts/blender/build_train.py         # likewise build_cab / build_station / build_props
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

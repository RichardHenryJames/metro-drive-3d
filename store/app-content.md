# Metro Drive 3D: Play Console "App content" answers

Package `com.plaxlabs.metrodrive`, version 1.0.0 (1). Developer account: AiEdu Services.
The first release went out as `io.github.richardhenryjames.metrodrive`; it is to be unpublished
(not deleted) before this package goes out, because Play does not allow two copies of one game.
Sources: merged release manifest, `src/platform/ads.ts`, and Google's
[GMA Next-Gen SDK data disclosure](https://developers.google.com/admob/android/next-gen/privacy/play-data-disclosure)
(the app uses that SDK, ads-mobile-sdk 1.7.0, plus the UMP consent SDK). Checked 1 January 2027.

## Store settings
- App or game: **Game**. Category: **Simulation**. Free.
- Contact email: richardhenryjames64@gmail.com. Website: https://richardhenryjames.github.io
- Tags (optional, up to 5): Simulation, Vehicle simulator, Driving, Train (pick what Console offers).

## Privacy policy
https://richardhenryjames.github.io/metro-drive-3d/privacy.html

## App access
All functionality is available without special access (no login, no account).

## Ads
**Yes**, the app contains ads (AdMob banner on menus, interstitial after results, optional rewarded ad).

## Advertising ID
- Does the app use an advertising ID? **Yes** (manifest has `com.google.android.gms.permission.AD_ID`).
- Why: **Advertising or marketing; Analytics; Fraud prevention, security, and compliance**.

## Content rating (IARC)
Email: richardhenryjames64@gmail.com. Category: **Game**.
- Violence, blood, frightening content: **No** (no crashes or collisions with people).
- Sexuality or nudity: **No**. Profanity or crude humour: **No**.
- Drugs, alcohol, tobacco: **No**. Gambling, real or simulated: **No**.
- Users can interact or exchange content: **No**. Shares users' location with others: **No**.
- Digital purchases: **No**. Web browser or search engine: **No**. News or educational product: **No**.
- Expected result: rated for everyone (IARC 3+).

## Target audience and content
- Age groups: **13–15, 16–17, 18 and over** only (no group under 13).
- Could the listing unintentionally appeal to children? **No** (realistic trains and cities, no cartoon characters
  or child-directed design). If Google disagrees, it will ask for Families compliance instead.

## Other declarations
- News app: **No**. Government app: **No**. Financial features: **none**. Health features: **none**.
- Foreground service: nothing to declare (no typed foreground service permission).

## Data safety
Overview
- Does the app collect or share any of the required user data types? **Yes**.
- Is all of the collected data encrypted in transit? **Yes** (TLS).
- Account creation: **My app does not allow users to create an account**. Deletion request option: **No**
  (the developer holds no user data; the optional question).

Data types. Each is **Collected = Yes** and **Shared = Yes**, **not** processed ephemerally, and collection is
**required** (users cannot turn it off everywhere). Purposes for both collection and sharing:
**Advertising or marketing; Analytics; Fraud prevention, security, and compliance**.

| Play category | Data type | What the SDK sends |
|---|---|---|
| Location | Approximate location | IP address, which can indicate general location (no location permission) |
| App activity | App interactions | App launches, taps, video views |
| App info and performance | Crash logs | SDK and app crash logs |
| App info and performance | Diagnostics | Launch time, hang rate, energy use |
| Device or other IDs | Device or other IDs | Advertising ID, app set ID |

Nothing else is collected. Settings and scores stay on the device (Android backup is not "collection");
announcements use the on-device text-to-speech engine.

## Store listing graphics (what to upload)
Files are in `store/graphics/`. Mark the two AI files as AI-generated when Play asks; the screenshots are real
gameplay with code-drawn headlines.

| Slot | File(s) | Alt text |
|---|---|---|
| App icon | `ai/icon-512.png` (AI) | White and yellow metro train at sunset |
| Feature graphic | `ai/feature-graphic-1024x500.png` (AI) | Metro Drive 3D: a metro train on a viaduct above an Indian city at sunset |
| Phone 1 | `captioned/phone/01-cab-arriving-bengaluru.png` | Driver's cab approaching Indiranagar, announcement in Kannada, English and Hindi |
| Phone 2 | `captioned/phone/02-window-iskcon-temple.png` | ISKCON Temple seen from a window seat in Bengaluru |
| Phone 3 | `captioned/phone/03-night-hitec-city-hyderabad.png` | Night view over HITEC City, Hyderabad, with the metro viaduct |
| Phone 4 | `captioned/phone/04-monsoon-cab-mumbai.png` | Monsoon rain seen from the driver's cab on Mumbai Line 1 |
| Phone 5 | `captioned/phone/05-underground-kolkata.png` | Driver arriving at an underground station in Kolkata |
| Phone 6 | `captioned/phone/06-route-map-delhi.png` | Delhi NCR metro route map |
| Phone 7 | `captioned/phone/07-lotus-temple-delhi.png` | Lotus Temple seen from above Delhi's Violet Line |
| Phone 8 | `captioned/phone/08-platform-boarding-chennai.png` | Passengers boarding at a Chennai platform at sunset |
| 7" tablet | `tablet-7in/01…05` (no added text) | Use the screen shown: cab, trackside, night chase, stop marker, route map |
| 10" tablet | `tablet-10in/01…05` (no added text) | Use the screen shown: aerial, monsoon, window seat, cab, run setup |
| Preview video | YouTube URL of `store/video/metro-drive-3d-trailer.mp4` | See growth-plan.md for the upload settings |

Play advises against added text on tablet screenshots (it can be cut off on large screens), so tablets use the
plain captures; captioned versions are in `graphics/captioned/` if preferred.

## Release notes (en-US)
```text
First release: drive 57 metro lines across 19 Indian cities.
```

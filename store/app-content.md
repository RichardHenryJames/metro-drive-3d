# Metro Drive 3D: Play Console "App content" answers

Package `io.github.richardhenryjames.metrodrive`, version 1.0.0 (1). Developer account: AiEdu Services.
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

## Release notes (en-US)
```text
First release: drive 57 metro lines across 19 Indian cities.
```

/**
 * AdMob for the Android app (no ads on the website). Debug builds always use Google's
 * official test units; live units are only used when built with VITE_ADS=live.
 */
import { AdMob, AdmobConsentStatus, BannerAdPluginEvents, BannerAdPosition, BannerAdSize, MaxAdContentRating } from '@capacitor-community/admob';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';

const LIVE = import.meta.env.VITE_ADS === 'live';

const UNITS = LIVE
  ? {
      banner: 'ca-app-pub-2225161543339119/9679476945',
      interstitial: 'ca-app-pub-2225161543339119/4698613007',
      rewarded: 'ca-app-pub-2225161543339119/5820122987',
    }
  : {
      banner: 'ca-app-pub-3940256099942544/9214589741',
      interstitial: 'ca-app-pub-3940256099942544/1033173712',
      rewarded: 'ca-app-pub-3940256099942544/5224354917',
    };

const INTERSTITIAL_GAP_MS = 3 * 60_000;

export const adsAvailable = Capacitor.isNativePlatform();

let ready: Promise<boolean> | undefined;
let lastInterstitial = 0;
let interstitialLoaded = false;
let bannerShown = false;
let sizeListener: PluginListenerHandle | undefined;

async function initialise(): Promise<boolean> {
  if (!adsAvailable) return false;
  try {
    await AdMob.initialize({ initializeForTesting: !LIVE, maxAdContentRating: MaxAdContentRating.General });
  } catch (error) {
    console.warn('AdMob unavailable', error);
    return false;
  }
  try {
    let consent = await AdMob.requestConsentInfo();
    if (consent.status === AdmobConsentStatus.REQUIRED && consent.isConsentFormAvailable) consent = await AdMob.showConsentForm();
    return consent.canRequestAds;
  } catch (error) {
    // E.g. no consent message set up in AdMob yet. Where consent is required,
    // Google limits the ads itself when there is no consent record.
    console.warn('Consent check failed', error);
    return true;
  }
}

export function initAds(): Promise<boolean> {
  ready ??= initialise().then((ok) => {
    if (ok) void loadInterstitial();
    return ok;
  });
  return ready;
}

export async function showPrivacyOptions(): Promise<void> {
  if (await initAds()) await AdMob.showPrivacyOptionsForm().catch(() => {});
}

/** Banner for menus only, never over the driving controls. Menus keep clear of it. */
export async function setBanner(visible: boolean): Promise<void> {
  if (!(await initAds())) return;
  try {
    if (visible && !bannerShown) {
      bannerShown = true;
      sizeListener ??= await AdMob.addListener(BannerAdPluginEvents.SizeChanged, ({ height }) => reserve(bannerShown ? height : 0));
      await AdMob.showBanner({ adId: UNITS.banner, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, isTesting: !LIVE });
    } else if (!visible && bannerShown) {
      bannerShown = false;
      reserve(0);
      await AdMob.removeBanner();
    }
  } catch (error) {
    bannerShown = false;
    reserve(0);
    console.warn('banner', error);
  }
}

const reserve = (height: number) => document.documentElement.style.setProperty('--ad-bottom', `${height}px`);

async function loadInterstitial(): Promise<void> {
  try {
    await AdMob.prepareInterstitial({ adId: UNITS.interstitial, isTesting: !LIVE });
    interstitialLoaded = true;
  } catch {
    interstitialLoaded = false;
  }
}

/** Shown only at natural breaks (leaving the results screen), with a minimum gap. */
export async function showInterstitial(): Promise<void> {
  if (!(await initAds()) || Date.now() - lastInterstitial < INTERSTITIAL_GAP_MS) return;
  if (!interstitialLoaded) return void loadInterstitial();
  lastInterstitial = Date.now();
  interstitialLoaded = false;
  await AdMob.showInterstitial().catch((e) => console.warn('interstitial', e));
  void loadInterstitial();
}

/** Returns true when the player watched the whole rewarded ad. */
export async function showRewarded(): Promise<boolean> {
  if (!(await initAds())) return false;
  try {
    await AdMob.prepareRewardVideoAd({ adId: UNITS.rewarded, isTesting: !LIVE });
    const reward = await AdMob.showRewardVideoAd();
    return !!reward;
  } catch (error) {
    console.warn('rewarded', error);
    return false;
  }
}

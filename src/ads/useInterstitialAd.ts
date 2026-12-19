import { useEffect, useRef } from 'react';
import { AdEventType, InterstitialAd } from 'react-native-google-mobile-ads';
import { INTERSTITIAL_AD_UNIT_ID } from './admob';

export function useInterstitialAd(enabled = true): void {
  const shownRef = useRef(false);

  useEffect(() => {
    if (!enabled || shownRef.current) {
      return;
    }

    const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT_ID, {
      requestNonPersonalizedAdsOnly: true,
    });

    const unsubscribeLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      if (!shownRef.current) {
        shownRef.current = true;
        interstitial.show().catch(() => {});
      }
    });

    // No-op on error; ads should not block gameplay.
    const unsubscribeError = interstitial.addAdEventListener(AdEventType.ERROR, () => {});

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeError();
    };
  }, [enabled]);
}

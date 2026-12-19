import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { BANNER_AD_UNIT_ID } from './admob';

interface BannerAdSlotProps {
  /** Optional stable key-like suffix to avoid duplicate ad requests in fast remounts */
  slot?: string;
}

export function BannerAdSlot({ slot = 'default' }: BannerAdSlotProps) {
  // keep unit id stable per mount
  const unitId = useMemo(() => BANNER_AD_UNIT_ID, []);

  return (
    <View style={styles.container} accessibilityLabel={`ad-banner-${slot}`}>
      <BannerAd
        unitId={unitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
  },
});

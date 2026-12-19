import { getApp } from '@react-native-firebase/app';
import { fetchAndActivate, getRemoteConfig, getValue } from '@react-native-firebase/remote-config';
import { getVersion } from 'react-native-device-info';

export type UpdateCheckResult = {
  needsUpdate: boolean;
  forceUpdate: boolean;
  latestVersionName: string;
};

const DEFAULTS = {
  android_min_version_code: 1,
  android_latest_version_name: '1.0',
  force_update: false,
};

const STORE_URL = 'https://play.google.com/store/apps/details?id=com.cubiqo';

export function getStoreUrl(): string {
  return STORE_URL;
}

export async function initRemoteConfig(): Promise<void> {
  const rc = getRemoteConfig(getApp());
  // v27 modular API exposes these as instance methods
  await (rc as any).setDefaults(DEFAULTS);
  await (rc as any).setConfigSettings({
    minimumFetchIntervalMillis: __DEV__ ? 0 : 3600000, // 1 hour in prod
  });
  await fetchAndActivate(rc);
}

export function getUpdateCheck(currentVersionCode: number): UpdateCheckResult {
  const rc = getRemoteConfig(getApp());
  const minVersionCode = getValue(rc, 'android_min_version_code').asNumber();
  const latestVersionName = getValue(rc, 'android_latest_version_name').asString();
  const forceUpdate = getValue(rc, 'force_update').asBoolean();
  const current = Number.isFinite(currentVersionCode) ? currentVersionCode : 0;

  return {
    needsUpdate: current < minVersionCode || forceUpdate,
    forceUpdate: current < minVersionCode || forceUpdate,
    latestVersionName: latestVersionName || getVersion(),
  };
}

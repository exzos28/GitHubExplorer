// Detox has no built-in way to actually cut network connectivity — `device.setURLBlacklist`
// only tells Detox's own sync mechanism to stop waiting on matching URLs, it doesn't block the
// request. Toggling airplane mode via adb is the standard way to simulate real offline conditions
// on an Android emulator. This is Android-only: there's no equivalent scripted via Detox/simctl
// for iOS simulators without extra tooling.

import { execSync } from 'node:child_process';

import { beforeEach, describe, it } from '@jest/globals';
import { by, device, element } from 'detox';

import { waitForOrFailOnApiError } from './apiErrorGuard';

function setNetworkEnabled(enabled: boolean) {
  // `am broadcast AIRPLANE_MODE` requires a protected-broadcast permission the adb shell user
  // doesn't have on recent Android versions (SecurityException). Toggling the wifi/data radios
  // directly via `svc` doesn't need that permission and reliably cuts connectivity — verified
  // with `adb shell ping 8.8.8.8` going from a normal reply to "Network is unreachable".
  const state = enabled ? 'enable' : 'disable';
  execSync(`adb shell svc wifi ${state}`);
  execSync(`adb shell svc data ${state}`);
}

async function searchFor(query: string): Promise<void> {
  // `replaceText` sets the value in one call, avoiding per-keystroke debounce triggers — see
  // search.test.ts for why that matters against a real, rate-limited API.
  await element(by.id('search-input')).replaceText(query);
  await element(by.id('search-input')).tapReturnKey();
}

const isAndroid = device.getPlatform() === 'android';
const androidIt = isAndroid ? it : it.skip;

describe('Offline persistence', () => {
  beforeEach(async () => {
    await device.launchApp({ newInstance: true });
  });

  androidIt(
    'shows previously cached search results after an app restart while offline',
    async () => {
      // 1. Search online and let the results (and React Query's persisted cache) populate.
      await searchFor('react-native');
      await waitForOrFailOnApiError(
        'search-result-item',
        element(by.id('search-result-item')).atIndex(0),
        20000,
      );

      try {
        // 2. Go offline, then fully restart the app — this is the real test: does the persisted
        // MMKV-backed query cache survive a cold start with no network at all?
        setNetworkEnabled(false);
        await device.launchApp({ newInstance: true });

        await waitForOrFailOnApiError(
          'offline-indicator',
          element(by.id('offline-indicator')),
          10000,
        );

        // 3. Re-issuing the same query should serve the persisted cache synchronously; the
        // background refetch will fail offline, but React Query keeps showing the last-known-good
        // data instead of clearing it (status stays "success", not "error", per the app's
        // RepoResultsList branching order — see src/screens/Search/RepoResultsList.tsx).
        await searchFor('react-native');

        await waitForOrFailOnApiError(
          'search-result-item (from persisted cache)',
          element(by.id('search-result-item')).atIndex(0),
          10000,
        );
      } finally {
        setNetworkEnabled(true);
      }
    },
  );
});

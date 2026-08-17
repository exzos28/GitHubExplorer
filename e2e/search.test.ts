// Detox's `expect`/`waitFor` wait for the app to be "idle" before checking a matcher. A focused
// TextInput's blinking cursor is tracked by Espresso's AnimatorRunner idling resource on Android
// and never settles, so the app is reported "busy: Animations running on screen" forever — a
// well-known Espresso/Detox limitation (github.com/wix/Detox/issues/3965), not an app bug.
// Synchronization is disabled around the network-dependent portion of each test and always
// re-enabled via try/finally (so a failed assertion can't leave it off for the next test).
//
// `device`/`element`/`by`/`expect` are imported explicitly from 'detox' rather than relied on as
// globals: Detox's ambient `expect` type clashes with `@types/jest`'s, so this file (and
// e2e/tsconfig.json) deliberately avoids ambient Jest globals too, importing them from
// `@jest/globals` instead.

import { beforeEach, describe, it } from '@jest/globals';
import { by, device, element, expect } from 'detox';

import { waitForOrFailOnApiError } from './apiErrorGuard';

async function withSyncDisabled(fn: () => Promise<void>): Promise<void> {
  await device.disableSynchronization();
  try {
    await fn();
  } finally {
    await device.enableSynchronization();
  }
}

async function searchFor(query: string): Promise<void> {
  console.log(`[e2e] searching "${query}"`);
  // `replaceText` sets the whole value in one native call (one onChangeText), unlike `typeText`
  // which sends individual key events — if a keystroke gap exceeds the 300ms debounce, each
  // partial value ("r", "re", "rea", ...) fires its own real request against the GitHub API,
  // burning through the rate limit far faster than the test intends.
  await element(by.id('search-input')).replaceText(query);
  console.log('[e2e] submitting to blur the input (stops the cursor blink)');
  await element(by.id('search-input')).tapReturnKey();
}

describe('Search flow', () => {
  // A full app restart (not just a JS reload) between tests avoids leftover native-stack
  // screens/transition animations from a previous test's navigation confusing Detox's idle
  // detection or element matching on the next test.
  beforeEach(async () => {
    await device.launchApp({ newInstance: true });
  });

  it('shows a prompt before any query is entered', async () => {
    await expect(element(by.text('Type a keyword to search GitHub repositories'))).toBeVisible();
  });

  it('returns results for a known query and opens repo details', async () => {
    await withSyncDisabled(async () => {
      await searchFor('react-native');

      await waitForOrFailOnApiError(
        'search-result-item',
        element(by.id('search-result-item')).atIndex(0),
        20000,
      );

      console.log('[e2e] tapping first result');
      await element(by.id('search-result-item')).atIndex(0).tap();
      console.log('[e2e] tapped, waiting for details screen');

      await waitForOrFailOnApiError(
        'repo-details-name',
        element(by.id('repo-details-name')),
        20000,
      );
    });
  });

  it('navigates back to the results list after viewing details', async () => {
    await withSyncDisabled(async () => {
      await searchFor('react-native');

      await waitForOrFailOnApiError(
        'search-result-item',
        element(by.id('search-result-item')).atIndex(0),
        20000,
      );

      await element(by.id('search-result-item')).atIndex(0).tap();

      await waitForOrFailOnApiError(
        'repo-details-name',
        element(by.id('repo-details-name')),
        20000,
      );

      console.log('[e2e] navigating back');
      if (device.getPlatform() === 'ios') {
        await element(by.id('repo-details-name')).swipe('right', 'fast', 0.95, 0.02);
      } else {
        await device.pressBack();
      }

      await waitForOrFailOnApiError('search-input', element(by.id('search-input')), 10000);
    });
  });

  it('shows an empty state for a query with no matches', async () => {
    await withSyncDisabled(async () => {
      await searchFor('asdkjqhwoeiuraslkqwjeoiualskdjfqhweoiu');

      await waitForOrFailOnApiError(
        'no-repositories-found',
        element(by.text(/.*No repositories found.*/)),
        20000,
      );
    });
  });
});

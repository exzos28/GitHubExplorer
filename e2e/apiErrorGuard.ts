// These tests hit the real, unauthenticated GitHub API (10 req/min primary cap, plus a stricter
// secondary/abuse rate limit that can trigger from repeated rapid e2e runs). If the app surfaces
// its GithubApiError message, fail immediately instead of blindly waiting out the full timeout.
//
// Detox has no push-based "element appeared" listener (Espresso/XCUITest are query engines, not
// event emitters) — and it can't run two `waitFor(...)` calls concurrently either: Detox only
// allows one pending native interaction at a time and throws "multiple interactions taking place
// simultaneously" if you race two of them. So this polls both matchers sequentially instead.

import { by, element, expect } from 'detox';

const API_ERROR_MATCHER = element(by.text(/.*GitHub API responded.*/));

export async function waitForOrFailOnApiError(
  label: string,
  matcher: Detox.NativeElement,
  timeoutMs: number,
): Promise<void> {
  const pollIntervalMs = 300;
  const deadline = Date.now() + timeoutMs;
  let pollCount = 0;

  while (Date.now() < deadline) {
    pollCount += 1;
    if (pollCount % 10 === 0) {
      console.log(`[e2e] still waiting for "${label}" (poll #${pollCount})`);
    }

    try {
      await expect(matcher).toBeVisible();
      console.log(`[e2e] "${label}" became visible after ${pollCount} polls`);
      return;
    } catch {
      // not visible yet, keep polling
    }

    try {
      await expect(API_ERROR_MATCHER).toBeVisible();
      throw new Error(
        `GitHub API returned an error while waiting for "${label}" (see "GitHub API responded ..." error state) ` +
          '— likely hit the unauthenticated rate limit. Failing fast instead of waiting out the timeout.',
      );
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('GitHub API returned an error')) throw err;
      // error state not visible either, keep polling
    }

    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error(`Timed out after ${timeoutMs}ms waiting for "${label}" or an API error`);
}

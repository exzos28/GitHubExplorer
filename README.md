# GitHub Repos Explorer

Search GitHub repositories and view details, built with Expo (managed workflow) and TypeScript.

## Setup

Requires Node.js ≥ 22.13. Uses Yarn (Berry, `node-modules` linker — see `.yarnrc.yml`).

```bash
yarn install

# first run needs a dev-client build (native deps: react-native-nitro-modules)
yarn android   # or: yarn ios
```

On subsequent runs, `yarn start -c` is enough as long as the native project hasn't changed.

## Stack & key decisions

| Concern | Choice | Why |
|---|---|---|
| Data fetching / cache | `@tanstack/react-query` (`useInfiniteQuery`) | GitHub's unauthenticated search API is capped at 10 req/min; caching by query key avoids refetching on Search → Details → back, and infinite scroll is native to the library. |
| List rendering | `@shopify/flash-list` | Recycles views instead of mounting/unmounting cells like `FlatList`, which matters directly for the "smooth 60 FPS scrolling" requirement on large result sets. |
| Styling / theming | `react-native-unistyles` v3 | Styles compile at build time (Babel plugin) instead of being recalculated on every render; `adaptiveThemes` gives dark mode for free without extra state/context. |
| Runtime validation | `valibot` | GitHub's response shape isn't guaranteed to stay stable; parsing at the API boundary turns a silent bad-shape bug into a clear, typed failure instead of an `undefined` crash deep in a component. |
| Navigation | `@react-navigation/native-stack` | Native stack transitions, minimal setup for a 2-screen app. |
| Architecture | Lightweight feature-sliced layout: `app/` (navigation, entry), `entities/repo/` (types, API, DTO→domain mapping, query hooks), `screens/`, `shared/ui` + `shared/lib` | Keeps the GitHub API shape (`snake_case`) out of components — screens only ever see the mapped `Repo`/`Owner` domain types. |
| Cold-start / TTI measurement | `@shopify/react-native-performance` | Flipper is deprecated in favor of the built-in React Native DevTools (RN 0.76+), which is great for manual render profiling but doesn't give a numeric, loggable cold-start metric. This library hooks a native `onAppStarted()` timestamp (via a custom Expo config plugin, since native folders aren't committed in a managed-workflow app) through to a measured "time to interactive" on the Search screen — see `src/shared/lib/performance.ts`. |
| Offline persistence | `react-native-mmkv` + `@tanstack/react-query-persist-client` | MMKV is a synchronous, JSI-backed key/value store — much faster than `AsyncStorage` and without its historical ~6MB ceiling on Android, which matters once you're persisting a query cache that can include hundreds of repos across pages. `PersistQueryClientProvider` restores that cache on launch, so the last search/details you viewed are visible immediately even offline. |

### Pagination cap

GitHub's Search API never returns more than 1000 results total, regardless of `total_count`. `searchRepos` (`src/entities/repo/api.ts`) accounts for this explicitly in `getNextPageParam` so infinite scroll stops requesting once the cap is hit, instead of looping into 422 errors.

## Performance

- FlashList avoids the full re-mount cost `FlatList` pays per cell on scroll.
- Unistyles compiles style objects ahead of time rather than on every re-render.
- Search input is debounced (300ms) before it reaches the query layer, so typing doesn't spam the GitHub API or trigger a request per keystroke.
- React Query caches by `['repos', 'search', query]`, so navigating to a repo's details and back does not refetch the list.
- Cold start is measured via `@shopify/react-native-performance` (see table above); in dev builds the time-to-interactive for the Search screen is logged to the console on every app launch (`[perf] Search interactive in …ms`).

_Screenshots / React Native DevTools render profiling and an actual on-device TTI number: not captured in this environment (no device/simulator available) — see "What I'd improve" below._

## What I'd improve with more time

- i18n
- Storybook with snapshot tests
- Performance regression tests with [Reassure](https://github.com/callstack/reassure)
- Code viewer for the repository
- Raw error normalization (`GitHub API responded with 403` → `Request limit reached`)
- Mock server for Detox e2e tests
- Crash reporting / observability (Sentry)
- Feature flags / remote config for staged rollouts

## Testing

```bash
yarn test          # unit tests (Jest + Testing Library)
yarn typecheck     # tsc --noEmit (app code)
yarn typecheck:e2e # tsc --noEmit (e2e/, isolated tsconfig)
yarn lint          # eslint

# e2e (Detox) — requires a running Android emulator or iOS simulator
yarn e2e:build:android && yarn e2e:test:android
yarn e2e:build:ios && yarn e2e:test:ios
```

## CI/CD

- `.github/workflows/ci.yml` — typecheck, lint, and unit tests on every push/PR.
- `.github/workflows/e2e.yml` — runs the Detox suite against a real Android emulator (via `reactivecircus/android-emulator-runner`) on every PR targeting `main`. Hits the live GitHub API — see the rate-limit caveat above.
- `.github/workflows/build-android.yml` — builds a release APK via a local Gradle build (`expo prebuild` + `gradlew assembleRelease`, no EAS account required) and attaches it to a GitHub Release on `v*` tags, or on manual dispatch.

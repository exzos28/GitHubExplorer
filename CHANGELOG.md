# Changelog

All notable changes to this project are documented in this file.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.1.0] - 2026-08-17

### Added

- Search screen with debounced query input and infinite scroll (`useInfiniteQuery`)
- Repo details screen with owner info, stats, and full description
- Runtime validation of GitHub API responses via `valibot` before mapping to domain models
- Dark mode via `react-native-unistyles` adaptive themes
- `FlashList`-based results list with skeleton loading, error, and empty states
- Unit tests for DTO mapping, formatters, debounce hook, and list item rendering
- CI workflow (typecheck, lint, test) and Android release APK build workflow
- Cold-start / TTI instrumentation via `@shopify/react-native-performance`, wired to native `onAppStarted()` through a custom Expo config plugin (`plugins/withReactNativePerformance.js`)
- `RepoDetails` navigation now passes `{ owner, name }` instead of the full `Repo` object, fetching details via its own `useRepo` query — deep-link friendly and avoids serializing large objects through navigation params
- Detox e2e suite (`e2e/search.test.ts`) covering the empty prompt, live search → details navigation, back-navigation, and the empty-results state, wired into a PR-triggered CI job (`.github/workflows/e2e.yml`) via `reactivecircus/android-emulator-runner`
- Offline support: React Query's cache now persists across app restarts via `PersistQueryClientProvider` backed by `react-native-mmkv` (`src/shared/lib/mmkvStorage.ts`), with `onlineManager`/`focusManager` wired to `NetInfo`/`AppState` so refetch-on-reconnect and refetch-on-foreground work correctly (they rely on browser APIs by default, which don't exist in React Native)
- `OfflineIndicator` — a small "Offline" badge in the Search screen header (`headerRight`), shown whenever `onlineManager` reports no connectivity, via a `useIsOnline` hook (`useSyncExternalStore`)
- `e2e/offline.test.ts` — Detox test verifying persisted search results (and the offline indicator) render after a full app restart with real connectivity cut via `adb shell svc wifi/data disable`

### Changed

- `entities/repo` split into `mapper.ts` (pure DTO→domain functions), `schema.ts` (valibot validation + `v.transform` composition), and `api.ts` (HTTP only) — previously mixed together
- `SearchScreen` decomposed into `SearchInput` and `RepoResultsList`; `RepoDetailsScreen` decomposed into a data-fetching shell and a presentational `RepoDetailsContent`
- e2e suite rewritten from JS to TypeScript, typechecked as an isolated project (`e2e/tsconfig.json`, `yarn typecheck:e2e`) since Detox's ambient `expect` type conflicts with `@types/jest`'s if both load into the same program

### Fixed

- Patched an upstream Kotlin compile error in `@shopify/react-native-performance` (`patches/@shopify+react-native-performance+4.1.2.patch`) — its Android view manager returned an immutable `Map` where `MutableMap` was required, which fails to compile against the RN 0.86 / Kotlin 2.1.20 toolchain
- `SearchInput` now blurs on submit — otherwise a focused `TextInput`'s blinking cursor makes Espresso/Detox report the app "busy" indefinitely on Android

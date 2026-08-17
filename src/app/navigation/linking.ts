import { getStateFromPath, type LinkingOptions } from '@react-navigation/native';

import { resolvePayload } from './validatingRouter';
import type { RootStackParamList } from './types';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['githubexplorer://'],
  config: {
    screens: {
      Search: '',
      RepoDetails: 'repo/:owner/:name',
      InvalidRoute: 'invalid',
    },
  },
  // getStateFromPath resolves a URL straight into navigation state, bypassing the
  // NAVIGATE-action router override in validatingRouter.ts — so a deep link needs its
  // own params validation pass to keep RepoDetails from ever mounting with bad params.
  getStateFromPath(path, options) {
    const state = getStateFromPath(path, options);

    // A path segment count/shape mismatch (e.g. a missing `:owner`) makes the matcher give up
    // entirely instead of returning a route with invalid params, so it needs its own fallback —
    // otherwise the app just silently stays on the current screen.
    if (!state) {
      return {
        routes: [
          {
            name: 'InvalidRoute',
            params: { intendedRouteName: path, reason: 'No matching route for this link' },
          },
        ],
      };
    }

    return {
      ...state,
      routes: state.routes.map((route) => {
        const resolved = resolvePayload({ name: route.name, params: route.params });
        return { ...route, name: resolved.name, params: resolved.params };
      }),
    };
  },
};

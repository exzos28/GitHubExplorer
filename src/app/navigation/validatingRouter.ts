import type { NavigationAction, Router, StackNavigationState } from '@react-navigation/native';
import * as v from 'valibot';

import { getSchemaForRoute } from './paramsSchemas';
import type { RootStackParamList } from './types';

type NavigatePayload = {
  name: string;
  params?: object;
};

const PAYLOAD_ACTION_TYPES = new Set(['NAVIGATE', 'NAVIGATE_DEPRECATED', 'PUSH', 'REPLACE']);

// runtime-narrows the payload
function getNavigatePayload(action: NavigationAction): NavigatePayload | undefined {
  const { payload } = action;
  if (!PAYLOAD_ACTION_TYPES.has(action.type) || !payload || !('name' in payload)) {
    return undefined;
  }
  return typeof payload.name === 'string' ? (payload as NavigatePayload) : undefined;
}

export function resolvePayload({ name, params }: NavigatePayload): NavigatePayload {
  const schema = getSchemaForRoute(name);
  if (!schema) return { name, params };

  const result = v.safeParse(schema, params);
  if (result.success) return { name, params: result.output as object | undefined };

  return {
    name: 'InvalidRoute',
    params: {
      intendedRouteName: name,
      reason: result.issues.map((issue) => issue.message).join('; '),
    },
  };
}

type State = StackNavigationState<RootStackParamList>;

export function withParamsValidation<Action extends NavigationAction>(
  original: Router<State, Action>,
): Partial<Router<State, Action>> {
  return {
    getStateForAction(state, action, options) {
      const payload = getNavigatePayload(action);
      if (!payload) return original.getStateForAction(state, action, options);

      return original.getStateForAction(
        state,
        { ...action, payload: resolvePayload(payload) },
        options,
      );
    },
  };
}

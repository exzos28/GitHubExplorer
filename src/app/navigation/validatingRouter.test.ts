import type { NavigationAction, Router, StackNavigationState } from '@react-navigation/native';

import type { RootStackParamList } from './types';
import { withParamsValidation } from './validatingRouter';

type State = StackNavigationState<RootStackParamList>;

function createOriginalRouter() {
  return {
    getStateForAction: jest.fn((_state, action) => ({ action })),
  } as unknown as Router<State, NavigationAction>;
}

const state = {} as State;
const options = {} as Parameters<Router<State, NavigationAction>['getStateForAction']>[2];

describe('withParamsValidation', () => {
  it('forwards NAVIGATE to RepoDetails unchanged when params are valid', () => {
    const original = createOriginalRouter();
    const router = withParamsValidation(original);

    const action = {
      type: 'NAVIGATE',
      payload: { name: 'RepoDetails', params: { owner: 'facebook', name: 'react' } },
    } as unknown as NavigationAction;

    router.getStateForAction?.(state, action, options);

    expect(original.getStateForAction).toHaveBeenCalledWith(
      state,
      expect.objectContaining({
        payload: { name: 'RepoDetails', params: { owner: 'facebook', name: 'react' } },
      }),
      options,
    );
  });

  it('rewrites NAVIGATE to InvalidRoute when RepoDetails params fail validation', () => {
    const original = createOriginalRouter();
    const router = withParamsValidation(original);

    const action = {
      type: 'NAVIGATE',
      payload: { name: 'RepoDetails', params: { owner: '', name: 'react' } },
    } as unknown as NavigationAction;

    router.getStateForAction?.(state, action, options);

    const [, rewrittenAction] = (original.getStateForAction as jest.Mock).mock.calls[0];
    expect(rewrittenAction.payload.name).toBe('InvalidRoute');
    expect(rewrittenAction.payload.params.intendedRouteName).toBe('RepoDetails');
  });

  it('rewrites NAVIGATE to InvalidRoute when RepoDetails params are missing entirely', () => {
    const original = createOriginalRouter();
    const router = withParamsValidation(original);

    const action = {
      type: 'NAVIGATE',
      payload: { name: 'RepoDetails' },
    } as unknown as NavigationAction;

    router.getStateForAction?.(state, action, options);

    const [, rewrittenAction] = (original.getStateForAction as jest.Mock).mock.calls[0];
    expect(rewrittenAction.payload.name).toBe('InvalidRoute');
  });

  it('leaves routes without a registered schema untouched', () => {
    const original = createOriginalRouter();
    const router = withParamsValidation(original);

    const action = { type: 'NAVIGATE', payload: { name: 'Search' } } as unknown as NavigationAction;

    router.getStateForAction?.(state, action, options);

    expect(original.getStateForAction).toHaveBeenCalledWith(
      state,
      expect.objectContaining({ payload: { name: 'Search', params: undefined } }),
      options,
    );
  });

  it('rewrites REPLACE to InvalidRoute when RepoDetails params are missing', () => {
    const original = createOriginalRouter();
    const router = withParamsValidation(original);

    const action = {
      type: 'REPLACE',
      payload: { name: 'RepoDetails' },
    } as unknown as NavigationAction;

    router.getStateForAction?.(state, action, options);

    const [, rewrittenAction] = (original.getStateForAction as jest.Mock).mock.calls[0];
    expect(rewrittenAction.payload.name).toBe('InvalidRoute');
  });

  it('passes non-navigate actions through unchanged', () => {
    const original = createOriginalRouter();
    const router = withParamsValidation(original);

    const action = { type: 'GO_BACK' } as unknown as NavigationAction;

    router.getStateForAction?.(state, action, options);

    expect(original.getStateForAction).toHaveBeenCalledWith(state, action, options);
  });
});

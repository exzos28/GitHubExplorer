import { linking } from './linking';

describe('linking.getStateFromPath', () => {
  it('resolves a repo deep link to RepoDetails with parsed params', () => {
    const state = linking.getStateFromPath?.('repo/facebook/react', linking.config as never);

    expect(state?.routes[0]).toMatchObject({
      name: 'RepoDetails',
      params: { owner: 'facebook', name: 'react' },
    });
  });

  it.each(['repo', 'repo//react', 'repo//'])(
    'rewrites an unmatched path (%s) to InvalidRoute instead of doing nothing',
    (path) => {
      const state = linking.getStateFromPath?.(path, linking.config as never);

      expect(state?.routes[0]).toMatchObject({
        name: 'InvalidRoute',
        params: { intendedRouteName: path },
      });
    },
  );
});

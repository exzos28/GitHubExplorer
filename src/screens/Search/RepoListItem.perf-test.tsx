import { measureRenders } from 'reassure';

import type { Repo } from '../../entities/repo/types';
import { RepoListItem } from './RepoListItem';

const repo: Repo = {
  id: 1,
  name: 'react-native',
  fullName: 'facebook/react-native',
  description: 'A framework for building native apps.',
  stars: 120000,
  forks: 25000,
  watchers: 120000,
  openIssues: 500,
  language: 'C++',
  updatedAt: '2026-08-10T12:00:00Z',
  htmlUrl: 'https://github.com/facebook/react-native',
  owner: {
    id: 1,
    login: 'facebook',
    avatarUrl: 'https://example.com/avatar.png',
    htmlUrl: 'https://github.com/facebook',
  },
};

test('RepoListItem renders', async () => {
  await measureRenders(<RepoListItem repo={repo} onPress={jest.fn()} />);
});

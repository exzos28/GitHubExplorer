import { measureRenders } from 'reassure';

import type { Repo } from '../../entities/repo/types';
import { RepoResultsList } from './RepoResultsList';

function makeRepos(count: number): Repo[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `repo-${i}`,
    fullName: `owner/repo-${i}`,
    description: 'A framework for building native apps.',
    stars: 1000 * i,
    forks: 100 * i,
    watchers: 1000 * i,
    openIssues: i,
    language: 'TypeScript',
    updatedAt: '2026-08-10T12:00:00Z',
    htmlUrl: `https://github.com/owner/repo-${i}`,
    owner: {
      id: 1,
      login: 'owner',
      avatarUrl: 'https://example.com/avatar.png',
      htmlUrl: 'https://github.com/owner',
    },
  }));
}

// A full search results page (PER_PAGE in src/entities/repo/api.ts) rendered through FlashList.
const repos = makeRepos(20);

test('RepoResultsList renders a full page of results', async () => {
  await measureRenders(
    <RepoResultsList
      query="react"
      repos={repos}
      isLoading={false}
      isError={false}
      isFetchingNextPage={false}
      onRetry={jest.fn()}
      onRepoPress={jest.fn()}
      onEndReached={jest.fn()}
    />,
  );
});

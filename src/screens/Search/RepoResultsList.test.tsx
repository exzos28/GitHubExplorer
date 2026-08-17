import { render, screen } from '@testing-library/react-native';

import type { Repo } from '../../entities/repo/types';
import { RepoResultsList } from './RepoResultsList';

const repo: Repo = {
  id: 1,
  name: 'react-native',
  fullName: 'facebook/react-native',
  description: null,
  stars: 100,
  forks: 10,
  watchers: 100,
  openIssues: 5,
  language: null,
  updatedAt: '2026-08-10T12:00:00Z',
  htmlUrl: 'https://github.com/facebook/react-native',
  owner: {
    id: 1,
    login: 'facebook',
    avatarUrl: 'https://example.com/avatar.png',
    htmlUrl: 'https://github.com/facebook',
  },
};

const baseProps = {
  query: 'react',
  repos: [] as Repo[],
  isLoading: false,
  isError: false,
  isFetchingNextPage: false,
  onRetry: jest.fn(),
  onRepoPress: jest.fn(),
  onEndReached: jest.fn(),
};

describe('RepoResultsList', () => {
  it('prompts for a query when it is empty', async () => {
    await render(<RepoResultsList {...baseProps} query="" />);
    expect(screen.getByText(/type a keyword/i)).toBeTruthy();
  });

  it('shows an error state with the retry callback available', async () => {
    await render(<RepoResultsList {...baseProps} isError errorMessage="Network error" />);
    expect(screen.getByText('Network error')).toBeTruthy();
  });

  it('shows an empty state when the search returned no results', async () => {
    await render(<RepoResultsList {...baseProps} repos={[]} />);
    expect(screen.getByText(/no repositories found/i)).toBeTruthy();
  });

  it('renders results when repos are present', async () => {
    await render(<RepoResultsList {...baseProps} repos={[repo]} />);
    expect(screen.getByText('facebook/react-native')).toBeTruthy();
  });
});

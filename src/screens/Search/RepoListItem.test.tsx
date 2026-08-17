import { fireEvent, render, screen } from '@testing-library/react-native';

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

describe('RepoListItem', () => {
  it('renders repo name, description and language', async () => {
    await render(<RepoListItem repo={repo} onPress={jest.fn()} />);

    expect(screen.getByText('facebook/react-native')).toBeTruthy();
    expect(screen.getByText('A framework for building native apps.')).toBeTruthy();
    expect(screen.getByText('C++')).toBeTruthy();
  });

  it('calls onPress with the repo when pressed', async () => {
    const onPress = jest.fn();
    await render(<RepoListItem repo={repo} onPress={onPress} />);

    await fireEvent.press(screen.getByTestId('search-result-item'));

    expect(onPress).toHaveBeenCalledWith(repo);
  });
});

import { render, screen } from '@testing-library/react-native';

import { useRepo } from '../../entities/repo/hooks';
import { RepoDetailsScreen } from './RepoDetailsScreen';

jest.mock('../../entities/repo/hooks');

const mockUseRepo = useRepo as jest.Mock;

const route = { params: { owner: 'facebook', name: 'react' } } as never;
const navigation = {} as never;

describe('RepoDetailsScreen', () => {
  it('shows the skeleton while the repo is loading', async () => {
    mockUseRepo.mockReturnValue({ isLoading: true, isError: false, data: undefined, refetch: jest.fn() });

    await render(<RepoDetailsScreen route={route} navigation={navigation} />);

    expect(screen.getByTestId('repo-details-skeleton')).toBeTruthy();
  });

  it('does not show the skeleton once data has loaded', async () => {
    mockUseRepo.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        id: 1,
        name: 'react',
        fullName: 'facebook/react',
        description: null,
        stars: 1,
        forks: 1,
        watchers: 1,
        openIssues: 1,
        language: null,
        updatedAt: '2026-08-10T12:00:00Z',
        htmlUrl: 'https://github.com/facebook/react',
        owner: {
          id: 1,
          login: 'facebook',
          avatarUrl: 'https://example.com/avatar.png',
          htmlUrl: 'https://github.com/facebook',
        },
      },
      refetch: jest.fn(),
    });

    await render(<RepoDetailsScreen route={route} navigation={navigation} />);

    expect(screen.queryByTestId('repo-details-skeleton')).toBeNull();
  });
});

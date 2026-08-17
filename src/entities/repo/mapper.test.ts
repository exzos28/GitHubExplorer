import { mapOwnerDto, mapRepoDto } from './mapper';
import type { GithubOwnerDto, GithubRepoDto } from './types';

const ownerDto: GithubOwnerDto = {
  id: 1,
  login: 'facebook',
  avatar_url: 'https://example.com/avatar.png',
  html_url: 'https://github.com/facebook',
};

const repoDto: GithubRepoDto = {
  id: 10270250,
  name: 'react-native',
  full_name: 'facebook/react-native',
  description: 'A framework for building native apps.',
  stargazers_count: 120000,
  forks_count: 25000,
  watchers_count: 120000,
  open_issues_count: 500,
  language: 'C++',
  updated_at: '2026-08-10T12:00:00Z',
  html_url: 'https://github.com/facebook/react-native',
  owner: ownerDto,
};

describe('mapOwnerDto', () => {
  it('maps GitHub owner DTO to domain Owner', () => {
    expect(mapOwnerDto(ownerDto)).toEqual({
      id: 1,
      login: 'facebook',
      avatarUrl: 'https://example.com/avatar.png',
      htmlUrl: 'https://github.com/facebook',
    });
  });
});

describe('mapRepoDto', () => {
  it('maps GitHub repo DTO to domain Repo, converting snake_case to camelCase', () => {
    expect(mapRepoDto(repoDto)).toEqual({
      id: 10270250,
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
    });
  });

  it('preserves a null description and language', () => {
    const dto = { ...repoDto, description: null, language: null };
    const mapped = mapRepoDto(dto);
    expect(mapped.description).toBeNull();
    expect(mapped.language).toBeNull();
  });
});

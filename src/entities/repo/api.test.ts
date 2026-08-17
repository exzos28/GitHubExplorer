import { searchRepos } from './api';
import type { GithubRepoDto, GithubSearchResponseDto } from './types';

function makeItems(count: number): GithubRepoDto[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `repo-${i}`,
    full_name: `owner/repo-${i}`,
    description: null,
    stargazers_count: 0,
    forks_count: 0,
    watchers_count: 0,
    open_issues_count: 0,
    language: null,
    updated_at: '2026-01-01T00:00:00Z',
    html_url: 'https://github.com/owner/repo',
    owner: { id: 1, login: 'owner', avatar_url: '', html_url: '' },
  }));
}

function mockFetchOnce(body: GithubSearchResponseDto) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => body,
  }) as unknown as typeof fetch;
}

describe('searchRepos pagination', () => {
  it('returns a nextPage when a full page is returned and under the 1000 result cap', async () => {
    mockFetchOnce({ total_count: 5000, incomplete_results: false, items: makeItems(20) });

    const result = await searchRepos('react', 1);

    expect(result.nextPage).toBe(2);
  });

  it('returns no nextPage when the page is not full', async () => {
    mockFetchOnce({ total_count: 12, incomplete_results: false, items: makeItems(12) });

    const result = await searchRepos('react', 1);

    expect(result.nextPage).toBeNull();
  });

  it('returns no nextPage once the 1000-result GitHub search cap is reached', async () => {
    mockFetchOnce({ total_count: 5000, incomplete_results: false, items: makeItems(20) });

    // page 51 * 20 per_page = 1020 already fetched, past the 1000 cap
    const result = await searchRepos('react', 51);

    expect(result.nextPage).toBeNull();
  });

  it('rejects a response that does not match the expected GitHub schema', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ unexpected: 'shape' }),
    }) as unknown as typeof fetch;

    await expect(searchRepos('react', 1)).rejects.toThrow();
  });
});

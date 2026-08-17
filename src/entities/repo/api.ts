import * as v from 'valibot';

import { repoSchema, repoSearchPageSchema } from './schema';
import type { Repo, RepoSearchPage } from './types';

const GITHUB_API_BASE = 'https://api.github.com';
const PER_PAGE = 20;
// GitHub Search API never returns more than 1000 results, regardless of total_count.
const MAX_SEARCHABLE_RESULTS = 1000;

export class GithubApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'GithubApiError';
  }
}

export async function searchRepos(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<RepoSearchPage> {
  const url = `${GITHUB_API_BASE}/search/repositories?q=${encodeURIComponent(query)}&per_page=${PER_PAGE}&page=${page}`;
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (!response.ok) {
    throw new GithubApiError(`GitHub API responded with ${response.status}`, response.status);
  }

  const { items, totalCount } = v.parse(repoSearchPageSchema, await response.json());
  const fetchedSoFar = (page - 1) * PER_PAGE + items.length;
  const hasMore = items.length === PER_PAGE && fetchedSoFar < MAX_SEARCHABLE_RESULTS;

  return {
    items,
    totalCount,
    nextPage: hasMore ? page + 1 : null,
  };
}

export async function fetchRepo(owner: string, name: string, signal?: AbortSignal): Promise<Repo> {
  const url = `${GITHUB_API_BASE}/repos/${owner}/${name}`;
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (!response.ok) {
    throw new GithubApiError(`GitHub API responded with ${response.status}`, response.status);
  }

  return v.parse(repoSchema, await response.json());
}

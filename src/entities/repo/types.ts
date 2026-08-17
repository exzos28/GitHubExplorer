import type * as v from 'valibot';

import type {
  githubOwnerDtoSchema,
  githubRepoDtoSchema,
  githubSearchResponseDtoSchema,
} from './schema';

export type Owner = {
  id: number;
  login: string;
  avatarUrl: string;
  htmlUrl: string;
};

export type Repo = {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  language: string | null;
  updatedAt: string;
  htmlUrl: string;
  owner: Owner;
};

export type RepoSearchPage = {
  items: Repo[];
  totalCount: number;
  nextPage: number | null;
};

export type GithubOwnerDto = v.InferOutput<typeof githubOwnerDtoSchema>;
export type GithubRepoDto = v.InferOutput<typeof githubRepoDtoSchema>;
export type GithubSearchResponseDto = v.InferOutput<typeof githubSearchResponseDtoSchema>;

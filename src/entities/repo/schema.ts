import * as v from 'valibot';

import { mapRepoDto } from './mapper';

export const githubOwnerDtoSchema = v.object({
  id: v.number(),
  login: v.string(),
  avatar_url: v.string(),
  html_url: v.string(),
});

export const githubRepoDtoSchema = v.object({
  id: v.number(),
  name: v.string(),
  full_name: v.string(),
  description: v.nullable(v.string()),
  stargazers_count: v.number(),
  forks_count: v.number(),
  watchers_count: v.number(),
  open_issues_count: v.number(),
  language: v.nullable(v.string()),
  updated_at: v.string(),
  html_url: v.string(),
  owner: githubOwnerDtoSchema,
});

export const githubSearchResponseDtoSchema = v.object({
  total_count: v.number(),
  incomplete_results: v.boolean(),
  items: v.array(githubRepoDtoSchema),
});

export const repoSchema = v.pipe(githubRepoDtoSchema, v.transform(mapRepoDto));

export const repoSearchPageSchema = v.pipe(
  githubSearchResponseDtoSchema,
  v.transform((dto) => ({
    items: dto.items.map(mapRepoDto),
    totalCount: dto.total_count,
  })),
);

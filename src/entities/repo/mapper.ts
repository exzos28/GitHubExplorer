import type { GithubOwnerDto, GithubRepoDto, Owner, Repo } from './types';

export function mapOwnerDto(dto: GithubOwnerDto): Owner {
  return {
    id: dto.id,
    login: dto.login,
    avatarUrl: dto.avatar_url,
    htmlUrl: dto.html_url,
  };
}

export function mapRepoDto(dto: GithubRepoDto): Repo {
  return {
    id: dto.id,
    name: dto.name,
    fullName: dto.full_name,
    description: dto.description,
    stars: dto.stargazers_count,
    forks: dto.forks_count,
    watchers: dto.watchers_count,
    openIssues: dto.open_issues_count,
    language: dto.language,
    updatedAt: dto.updated_at,
    htmlUrl: dto.html_url,
    owner: mapOwnerDto(dto.owner),
  };
}

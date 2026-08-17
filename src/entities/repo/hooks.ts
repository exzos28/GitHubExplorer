import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { fetchRepo, searchRepos } from './api';

export function useSearchReposInfinite(query: string) {
  return useInfiniteQuery({
    queryKey: ['repos', 'search', query],
    queryFn: ({ pageParam, signal }) => searchRepos(query, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: query.trim().length > 0,
  });
}

export function useRepo(owner: string, name: string) {
  return useQuery({
    queryKey: ['repos', 'details', owner, name],
    queryFn: ({ signal }) => fetchRepo(owner, name, signal),
  });
}

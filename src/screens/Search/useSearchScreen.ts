import { useMemo, useState } from 'react';

import { useSearchReposInfinite } from '../../entities/repo/hooks';
import type { Repo } from '../../entities/repo/types';
import { useDebouncedValue } from '../../shared/lib/useDebouncedValue';

export function useSearchScreen(onRepoPress: (repo: Repo) => void) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query.trim(), 300);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useSearchReposInfinite(debouncedQuery);

  const repos = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return {
    query,
    setQuery,
    debouncedQuery,
    repos,
    isLoading,
    isError,
    errorMessage: error instanceof Error ? error.message : undefined,
    isFetchingNextPage,
    onRetry: () => refetch(),
    onRepoPress,
    onEndReached: handleEndReached,
  };
}

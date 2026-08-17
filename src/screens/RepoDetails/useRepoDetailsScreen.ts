import { useRepo } from '../../entities/repo/hooks';

export function useRepoDetailsScreen(owner: string, name: string) {
  const { data: repo, isLoading, isError, error, refetch } = useRepo(owner, name);

  return {
    repo,
    isLoading,
    isError,
    errorMessage: error instanceof Error ? error.message : undefined,
    onRetry: () => refetch(),
  };
}

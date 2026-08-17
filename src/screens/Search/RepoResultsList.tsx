import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Repo } from '../../entities/repo/types';
import { EmptyState } from '../../shared/ui/EmptyState';
import { ErrorState } from '../../shared/ui/ErrorState';
import { RepoListItem } from './RepoListItem';
import { RepoListItemSkeleton } from './RepoListItemSkeleton';

export type RepoResultsListProps = {
  query: string;
  repos: Repo[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  isFetchingNextPage: boolean;
  onRetry: () => void;
  onRepoPress: (repo: Repo) => void;
  onEndReached: () => void;
};

export function RepoResultsList({
  query,
  repos,
  isLoading,
  isError,
  errorMessage,
  isFetchingNextPage,
  onRetry,
  onRepoPress,
  onEndReached,
}: RepoResultsListProps) {
  if (query.length === 0) {
    return <EmptyState message="Type a keyword to search GitHub repositories" />;
  }

  if (isLoading) {
    return (
      <View style={styles.list}>
        {Array.from({ length: 6 }).map((_, index) => (
          <RepoListItemSkeleton key={index} />
        ))}
      </View>
    );
  }

  if (isError) {
    return <ErrorState message={errorMessage} onRetry={onRetry} />;
  }

  if (repos.length === 0) {
    return <EmptyState message={`No repositories found for "${query}"`} />;
  }

  return (
    <FlashList
      data={repos}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => <RepoListItem repo={item} onPress={onRepoPress} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      contentContainerStyle={styles.listContent}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.footer}>
            <ActivityIndicator />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create(() => ({
  list: {
    gap: 4,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  separator: {
    height: 8,
  },
  footer: {
    paddingVertical: 16,
  },
}));

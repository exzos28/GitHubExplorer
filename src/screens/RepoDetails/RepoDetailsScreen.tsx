import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { RootStackParamList } from '../../app/navigation/types';
import { ErrorState } from '../../shared/ui/ErrorState';
import { RepoDetailsContent } from './RepoDetailsContent';
import { RepoDetailsSkeleton } from './RepoDetailsSkeleton';
import { useRepoDetailsScreen } from './useRepoDetailsScreen';

export type RepoDetailsScreenProps = NativeStackScreenProps<RootStackParamList, 'RepoDetails'>;

export function RepoDetailsScreen({ route }: RepoDetailsScreenProps) {
  const { owner, name } = route.params;
  const vm = useRepoDetailsScreen(owner, name);

  if (vm.isLoading) {
    return (
      <View style={styles.container}>
        <RepoDetailsSkeleton />
      </View>
    );
  }

  if (vm.isError || !vm.repo) {
    return (
      <View style={styles.centered}>
        <ErrorState message={vm.errorMessage} onRetry={vm.onRetry} />
      </View>
    );
  }

  return <RepoDetailsContent repo={vm.repo} />;
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
}));

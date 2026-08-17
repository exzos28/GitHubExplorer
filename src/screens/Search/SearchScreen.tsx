import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PerformanceMeasureView } from '@shopify/react-native-performance';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { RootStackParamList } from '../../app/navigation/types';
import { RepoResultsList } from './RepoResultsList';
import { SearchInput } from './SearchInput';
import { useSearchScreen } from './useSearchScreen';

export type SearchScreenProps = NativeStackScreenProps<RootStackParamList, 'Search'>;

export function SearchScreen({ navigation }: SearchScreenProps) {
  const vm = useSearchScreen((repo) =>
    navigation.navigate('RepoDetails', { owner: repo.owner.login, name: repo.name }),
  );

  return (
    <PerformanceMeasureView screenName="Search" interactive>
      <View style={styles.container}>
        <SearchInput value={vm.query} onChangeText={vm.setQuery} />
        <RepoResultsList
          query={vm.debouncedQuery}
          repos={vm.repos}
          isLoading={vm.isLoading}
          isError={vm.isError}
          errorMessage={vm.errorMessage}
          isFetchingNextPage={vm.isFetchingNextPage}
          onRetry={vm.onRetry}
          onRepoPress={vm.onRepoPress}
          onEndReached={vm.onEndReached}
        />
      </View>
    </PerformanceMeasureView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}));

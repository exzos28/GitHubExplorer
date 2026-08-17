import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Skeleton } from '../../shared/ui/Skeleton';

export function RepoListItemSkeleton() {
  return (
    <View style={styles.row}>
      <Skeleton width={48} height={48} borderRadius={24} />
      <View style={styles.column}>
        <Skeleton width="60%" height={14} />
        <Skeleton width="90%" height={12} />
        <Skeleton width="40%" height={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create(() => ({
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  column: {
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
}));

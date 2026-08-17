import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Skeleton } from '../../shared/ui/Skeleton';

export function RepoDetailsSkeleton() {
  return (
    <View testID="repo-details-skeleton" style={styles.details}>
      <View style={styles.detailsHeader}>
        <Skeleton width={64} height={64} borderRadius={32} />
        <View style={styles.detailsHeaderText}>
          <Skeleton width="70%" height={20} />
          <Skeleton width="40%" height={14} />
        </View>
      </View>

      <Skeleton width="100%" height={14} />
      <Skeleton width="80%" height={14} />

      <View style={styles.detailsBadges}>
        <Skeleton width={90} height={24} borderRadius={6} />
        <Skeleton width={80} height={24} borderRadius={6} />
        <Skeleton width={100} height={24} borderRadius={6} />
        <Skeleton width={70} height={24} borderRadius={6} />
      </View>

      <Skeleton width="100%" height={44} borderRadius={10} />
    </View>
  );
}

const styles = StyleSheet.create(() => ({
  details: {
    padding: 16,
    gap: 16,
  },
  detailsHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  detailsHeaderText: {
    flex: 1,
    gap: 8,
  },
  detailsBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
}));

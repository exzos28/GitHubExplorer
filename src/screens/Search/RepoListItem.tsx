import { memo } from 'react';
import { Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Repo } from '../../entities/repo/types';
import { formatCompactNumber, formatRelativeDate } from '../../shared/lib/formatters';
import { Avatar } from '../../shared/ui/Avatar';
import { Badge } from '../../shared/ui/Badge';
import { Card } from '../../shared/ui/Card';

export type RepoListItemProps = {
  repo: Repo;
  onPress: (repo: Repo) => void;
};

function RepoListItemBase({ repo, onPress }: RepoListItemProps) {
  return (
    <Card testID="search-result-item" onPress={() => onPress(repo)}>
      <Avatar uri={repo.owner.avatarUrl} />
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {repo.fullName}
        </Text>
        {repo.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {repo.description}
          </Text>
        ) : null}
        <View style={styles.badges}>
          <Badge icon="★" label={formatCompactNumber(repo.stars)} tone="star" />
          {repo.language ? <Badge label={repo.language} /> : null}
          <Badge label={formatRelativeDate(repo.updatedAt)} />
        </View>
      </View>
    </Card>
  );
}

export const RepoListItem = memo(RepoListItemBase);

const styles = StyleSheet.create((theme) => ({
  content: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  description: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
    flexWrap: 'wrap',
  },
}));

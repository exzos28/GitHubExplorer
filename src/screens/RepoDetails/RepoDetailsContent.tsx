import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { Repo } from '../../entities/repo/types';
import { formatCompactNumber, formatRelativeDate } from '../../shared/lib/formatters';
import { Avatar } from '../../shared/ui/Avatar';
import { Badge } from '../../shared/ui/Badge';

export type RepoDetailsContentProps = {
  repo: Repo;
};

export function RepoDetailsContent({ repo }: RepoDetailsContentProps) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Avatar uri={repo.owner.avatarUrl} size={64} />
        <View style={styles.headerText}>
          <Text testID="repo-details-name" style={styles.name}>
            {repo.name}
          </Text>
          <Pressable onPress={() => Linking.openURL(repo.owner.htmlUrl)}>
            <Text style={styles.owner}>{repo.owner.login}</Text>
          </Pressable>
        </View>
      </View>

      {repo.description ? <Text style={styles.description}>{repo.description}</Text> : null}

      <View style={styles.stats}>
        <Badge icon="★" label={`${formatCompactNumber(repo.stars)} stars`} tone="star" />
        <Badge label={`${formatCompactNumber(repo.forks)} forks`} />
        <Badge label={`${formatCompactNumber(repo.watchers)} watchers`} />
        <Badge label={`${formatCompactNumber(repo.openIssues)} issues`} />
        {repo.language ? <Badge label={repo.language} /> : null}
        <Badge label={`Updated ${formatRelativeDate(repo.updatedAt)}`} />
      </View>

      <Pressable style={styles.link} onPress={() => Linking.openURL(repo.htmlUrl)}>
        <Text style={styles.linkText}>Open on GitHub</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  headerText: {
    gap: 2,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
  },
  owner: {
    fontSize: 14,
    color: theme.colors.primary,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.text,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  link: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
  },
  linkText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15,
  },
}));

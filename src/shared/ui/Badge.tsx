import { Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export type BadgeProps = {
  icon?: string;
  label: string;
  tone?: 'default' | 'star';
};

export function Badge({ icon, label, tone = 'default' }: BadgeProps) {
  return (
    <View style={styles.container}>
      <Text style={[styles.text, tone === 'star' && styles.starText]}>
        {icon ? `${icon} ` : ''}
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: theme.colors.surface,
  },
  text: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  starText: {
    color: theme.colors.star,
  },
}));

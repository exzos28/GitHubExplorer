import { Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useIsOnline } from '../lib/useIsOnline';

export function OfflineIndicator() {
  const isOnline = useIsOnline();

  if (isOnline) return null;

  return (
    <View testID="offline-indicator" style={styles.badge}>
      <Text style={styles.text}>Offline</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  badge: {
    marginRight: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: theme.colors.danger,
  },
  text: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
}));

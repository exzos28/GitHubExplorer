import { Pressable, Text, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export type ErrorStateProps = {
  message?: string;
  retryLabel?: string;
  onRetry: () => void;
};

export function ErrorState({
  message = 'Something went wrong',
  retryLabel = 'Retry',
  onRetry,
}: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      <Pressable style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>{retryLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  message: {
    color: theme.colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.primary,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
}));

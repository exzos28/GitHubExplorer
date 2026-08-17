import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import type { RootStackParamList } from '../../app/navigation/types';
import { ErrorState } from '../../shared/ui/ErrorState';

export type InvalidRouteScreenProps = NativeStackScreenProps<RootStackParamList, 'InvalidRoute'>;

export function InvalidRouteScreen({ route, navigation }: InvalidRouteScreenProps) {
  const { intendedRouteName, reason } = route.params;

  return (
    <View style={styles.centered}>
      <ErrorState
        message={`Can't open "${intendedRouteName}": ${reason}`}
        retryLabel="Go Back"
        onRetry={() => navigation.goBack()}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
}));

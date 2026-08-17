import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { InvalidRouteScreen } from '../../screens/InvalidRoute/InvalidRouteScreen';
import { RepoDetailsScreen } from '../../screens/RepoDetails/RepoDetailsScreen';
import { SearchScreen } from '../../screens/Search/SearchScreen';
import { OfflineIndicator } from '../../shared/ui/OfflineIndicator';
import type { RootStackParamList } from './types';
import { withParamsValidation } from './validatingRouter';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Search" UNSTABLE_router={withParamsValidation}>
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: 'GitHub Repos', headerRight: () => <OfflineIndicator /> }}
      />
      <Stack.Screen
        name="RepoDetails"
        component={RepoDetailsScreen}
        options={{ title: 'Repository' }}
      />
      <Stack.Screen
        name="InvalidRoute"
        component={InvalidRouteScreen}
        options={{ title: 'Invalid Link' }}
      />
    </Stack.Navigator>
  );
}

import './src/unistyles';

import { NavigationContainer } from '@react-navigation/native';
import { PerformanceProfiler } from '@shopify/react-native-performance';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

import { linking } from './src/app/navigation/linking';
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { getNavigationTheme } from './src/app/navigation/theme';
import { GithubApiError } from './src/entities/repo/api';
import { logRenderPassReport } from './src/shared/lib/performance';
import { mmkvStorage } from './src/shared/lib/mmkvStorage';
import { setupQueryOnlineManager } from './src/shared/lib/queryOnlineStatus';
import { useQueryFocusManager } from './src/shared/lib/useQueryFocusManager';

setupQueryOnlineManager();

// skip retry on 4xx
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof GithubApiError && error.status < 500) return false;
  return failureCount < 2;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      staleTime: 60_000,
      gcTime: 24 * 60 * 60 * 1000, // 24h
    },
  },
});

const persister = createAsyncStoragePersister({
  storage: mmkvStorage,
  key: 'GITHUB_EXPLORER_QUERY_CACHE',
});

export default function App() {
  useQueryFocusManager();
  const { rt } = useUnistyles();
  const isDark = rt.themeName === 'dark';

  return (
    <PerformanceProfiler onReportPrepared={logRenderPassReport}>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{ persister, maxAge: 24 * 60 * 60 * 1000 }}
      >
        <SafeAreaProvider>
          <NavigationContainer linking={linking} theme={getNavigationTheme(isDark ? 'dark' : 'light')}>
            <RootNavigator />
          </NavigationContainer>
          <StatusBar style={isDark ? 'light' : 'dark'} />
        </SafeAreaProvider>
      </PersistQueryClientProvider>
    </PerformanceProfiler>
  );
}

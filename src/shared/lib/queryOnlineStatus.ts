import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';

// bridges NetInfo to React Query
export function setupQueryOnlineManager() {
  onlineManager.setEventListener((setOnline) => {
    return NetInfo.addEventListener((state) => {
      setOnline(!!state.isConnected);
    });
  });
}

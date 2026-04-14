import Constants from 'expo-constants';
import { Platform } from 'react-native';

const expoExtra = Constants.expoConfig?.extra as
  | {
      API_BASE_URL?: string;
    }
  | undefined;

function getDefaultBaseUrl(): string {
  if (Platform.OS === 'android' && __DEV__) {
    return 'http://10.0.2.2:5000/api/v1';
  }

  return 'http://localhost:5000/api/v1';
}

export const config = {
  API_BASE_URL: expoExtra?.API_BASE_URL || getDefaultBaseUrl(),
  TOKEN_REFRESH_THRESHOLD_MS: 5 * 60 * 1000,
};

export default config;

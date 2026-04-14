import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ApiAuthResponse, ApiUser, User } from '../types';
import { mapUser } from '../utils/mappers';
import apiClient, { setOnAuthFailure } from '../services/api';
import tokenStorage from '../utils/tokenStorage';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setOnAuthFailure(() => {
      setUser(null);
      void tokenStorage.clearTokens();
    });
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const accessToken = await tokenStorage.getAccessToken();
        if (!accessToken) {
          setUser(null);
          return;
        }

        const response = await apiClient.get<{ user: ApiUser }>('/auth/me');
        setUser(mapUser(response.data.user));
      } catch (error) {
        await tokenStorage.clearTokens();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    void checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiClient.post<ApiAuthResponse>('/auth/login', {
      email,
      password,
    });
    const { access_token: accessToken, refresh_token: refreshToken, user: apiUser } =
      response.data;

    await tokenStorage.setTokens(accessToken, refreshToken);
    setUser(mapUser(apiUser));
  }, []);

  const signup = useCallback(
    async (email: string, password: string, fullName?: string) => {
      await apiClient.post('/auth/register', {
        email,
        password,
        full_name: fullName,
      });

      await login(email, password);
    },
    [login]
  );

  const logout = useCallback(async () => {
    await tokenStorage.clearTokens();
    setUser(null);
  }, []);

  const refreshToken = useCallback(async () => {
    const refresh = await tokenStorage.getRefreshToken();
    if (!refresh) {
      throw new Error('No refresh token');
    }

    const response = await apiClient.post<{ access_token: string }>(
      '/auth/refresh',
      {},
      {
        headers: {
          Authorization: `Bearer ${refresh}`,
        },
      }
    );

    await tokenStorage.setTokens(response.data.access_token, refresh);
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      signup,
      logout,
      refreshToken,
    }),
    [isLoading, login, logout, refreshToken, signup, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

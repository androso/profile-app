import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { UserResponse } from '../auth/models/auth.model';
import { AuthService } from '../auth/service/auth.service';
import { registerUnauthorizedHandler } from '../api/apiClient';

const TOKEN_KEY = '@auth_token';
const USER_KEY = '@auth_user';

interface AuthContextType {
  token: string | null;
  user: UserResponse | null;
  isLoadingSession: boolean;
  saveSession: (token: string, user: UserResponse) => Promise<void>;
  updateUserSession: (user: UserResponse) => Promise<void>;
  clearSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const savedToken = await AsyncStorage.getItem(TOKEN_KEY);
        const savedUser = await AsyncStorage.getItem(USER_KEY);

        if (savedToken && savedUser) {
          const restoredUser = JSON.parse(savedUser) as UserResponse;
          let isValid: boolean;

          try {
            isValid = await AuthService.validateToken(savedToken);
          } catch {
            setToken(savedToken);
            setUser(restoredUser);
            return;
          }

          if (isValid) {
            setToken(savedToken);
            setUser(restoredUser);
          } else {
            await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
          }
        }
      } catch (error) {
        console.error('[Auth] Failed to restore session:', error);
      } finally {
        setIsLoadingSession(false);
      }
    };

    void loadSession();
  }, []);

  const saveSession = useCallback(async (newToken: string, newUser: UserResponse) => {
    await AsyncStorage.setItem(TOKEN_KEY, newToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const clearSession = useCallback(async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  }, []);

  useEffect(() => registerUnauthorizedHandler(clearSession), [clearSession]);

  const updateUserSession = useCallback(async (updatedUser: UserResponse) => {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isLoadingSession,
      saveSession,
      updateUserSession,
      clearSession,
    }),
    [token, user, isLoadingSession, saveSession, updateUserSession, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '../api/httpClient';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from './tokenStorage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [sessionToken, setSessionToken] = useState(getAccessToken());
  const [isBootstrapping, setBootstrapping] = useState(true);
  const [hasBootstrapped, setHasBootstrapped] = useState(false); // Đảm bảo chỉ bootstrap 1 lần

  const userQuery = useQuery({
    queryKey: ['me', sessionToken],
    queryFn: async () => {
      const res = await httpClient.get('/me');
      return res.data;
    },
    enabled: Boolean(sessionToken),
    staleTime: 0,
    retry: false,
    refetchInterval: 65000, // Refetch mỗi 65 giây để test auto-refresh (token hết hạn sau 60s)
    refetchIntervalInBackground: true,
  });

  const loginMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await httpClient.post('/login', payload);
      return res.data;
    },
    onSuccess: ({ accessToken, refreshToken }) => {
      setAccessToken(accessToken);
      setRefreshToken(refreshToken);
      setSessionToken(accessToken);
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      clearTokens();
    },
    onSuccess: () => {
      clearTokens();
      setSessionToken(null);
      queryClient.removeQueries({ queryKey: ['me'] });
    },
  });

  useEffect(() => {
    // Chỉ bootstrap 1 lần duy nhất khi component mount
    if (hasBootstrapped) return;
    
    const bootstrap = async () => {
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        setBootstrapping(false);
        setHasBootstrapped(true);
        return;
      }

      try {
        console.log('🟣 [BOOTSTRAP] Attempting to restore session with refresh token');
        const res = await httpClient.post('/refresh', { refreshToken });
        const newAccess = res.data.accessToken;
        setAccessToken(newAccess);
        setSessionToken(newAccess);
        console.log('🟣 [BOOTSTRAP] Session restored successfully');
      } catch (err) {
        console.log('🟣 [BOOTSTRAP] Failed to restore session, clearing tokens');
        clearTokens();
        setSessionToken(null);
      } finally {
        setBootstrapping(false);
        setHasBootstrapped(true);
      }
    };

    bootstrap();
  }, [hasBootstrapped]);

  useEffect(() => {
    // Lắng nghe event logout từ interceptor
    const handleAuthLogout = () => {
      console.log('🔴 [AUTH PROVIDER] Received logout event');
      setSessionToken(null);
      queryClient.removeQueries({ queryKey: ['me'] });
    };

    window.addEventListener('auth:logout', handleAuthLogout);

    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  }, [queryClient]);

  const value = {
    user: userQuery.data,
    isAuthenticated: Boolean(userQuery.data),
    isBootstrapping,
    userQuery,
    loginMutation,
    logoutMutation,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

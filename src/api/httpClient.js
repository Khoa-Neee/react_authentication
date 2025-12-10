import axios, { AxiosError } from 'axios';
import { getAccessToken, getRefreshToken, setAccessToken, clearTokens } from '../auth/tokenStorage';
import { login, refresh, getProfile } from './mockAuth';

const httpClient = axios.create({ baseURL: '/api' });

const buildResponse = (config, data, status = 200) => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
  config,
});

httpClient.defaults.adapter = async (config) => {
  const path = (config.url || '').replace(config.baseURL || '', '');
  const logPrefix = `🔵 [MOCK ${config.method?.toUpperCase()}] ${path}`;
  
  console.log(`${logPrefix} - Request started`);
  
  try {
    switch ((config.method || 'get').toLowerCase()) {
      case 'post': {
        const payload = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data || {};
        if (path === '/login') {
          console.log(`${logPrefix} - Processing login`);
          const data = await login(payload);
          console.log(`${logPrefix} - ✅ Success`, data);
          return buildResponse(config, data);
        }
        if (path === '/refresh') {
          console.log(`${logPrefix} - Processing refresh token`);
          const data = await refresh(payload.refreshToken);
          console.log(`${logPrefix} - ✅ Success (new access token)`);
          return buildResponse(config, data);
        }
        break;
      }
      case 'get': {
        if (path === '/me') {
          const authHeader = config.headers?.Authorization || config.headers?.authorization;
          const token = authHeader?.toString().replace('Bearer ', '');
          console.log(`${logPrefix} - Fetching user profile`);
          const data = await getProfile(token);
          console.log(`${logPrefix} - ✅ Success`, data);
          return buildResponse(config, data);
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    const status = err?.status || 500;
    const message = err?.message || 'Mock service error';
    console.log(`${logPrefix} - ❌ Failed: ${message}`);
    throw new AxiosError(message, String(status), config, null, {
      data: { message },
      status,
      statusText: message,
      headers: {},
      config,
    });
  }

  console.log(`${logPrefix} - ❌ Route not mocked`);
  throw new AxiosError('Route not mocked', '404', config, null, {
    data: { message: 'Route not mocked' },
    status: 404,
    statusText: 'Not Found',
    headers: {},
    config,
  });
};

httpClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      console.log('🔴 [INTERCEPTOR] Received 401 - attempting auto refresh');
      original._retry = true;
      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        console.log('🔴 [INTERCEPTOR] No refresh token found - logging out');
        clearTokens();
        return Promise.reject(error);
      }

      try {
        console.log('🟡 [INTERCEPTOR] Calling /refresh with refresh token');
        const refreshResponse = await httpClient.post('/refresh', { refreshToken });
        const newAccess = refreshResponse.data.accessToken;
        setAccessToken(newAccess);
        console.log('🟢 [INTERCEPTOR] Got new access token - retrying original request');

        original.headers = {
          ...original.headers,
          Authorization: `Bearer ${newAccess}`,
        };

        return httpClient(original);
      } catch (refreshError) {
        console.log('🔴 [INTERCEPTOR] Refresh failed - logging out');
        clearTokens();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default httpClient;

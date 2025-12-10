import { clearMockSessions } from '../api/mockAuth';

const REFRESH_KEY = 'refresh_token';
let accessTokenMem = null;

export const setAccessToken = (token) => {
  accessTokenMem = token || null;
};

export const getAccessToken = () => accessTokenMem;

export const clearAccessToken = () => {
  accessTokenMem = null;
};

export const setRefreshToken = (token) => {
  if (typeof window !== 'undefined') {
    if (token) {
      window.localStorage.setItem(REFRESH_KEY, token);
    } else {
      window.localStorage.removeItem(REFRESH_KEY);
    }
  }
};

export const getRefreshToken = () => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(REFRESH_KEY);
};

export const clearTokens = () => {
  clearAccessToken();
  setRefreshToken(null);
  clearMockSessions(); // Xóa cả mock sessions
  // Dispatch event khi tokens bị xóa để React components có thể lắng nghe
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth:logout'));
  }
};

const fakeUser = {
  id: 1,
  name: 'Student Pro Max',
  email: 'student@example.com',
  role: 'student',
};

const ACCESS_TTL_MS = 60 * 1000; // 1 minute for demo refreshes
const SESSION_STORAGE_KEY = '__mock_auth_sessions__';

// Load sessions từ localStorage để persist qua page reload
const loadSessions = () => {
  if (typeof window === 'undefined') return new Map();
  try {
    const stored = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return new Map(Object.entries(parsed));
    }
  } catch (e) {
    console.warn('Failed to load mock sessions:', e);
  }
  return new Map();
};

const saveSessions = (sessions) => {
  if (typeof window === 'undefined') return;
  try {
    const obj = Object.fromEntries(sessions.entries());
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(obj));
  } catch (e) {
    console.warn('Failed to save mock sessions:', e);
  }
};

let sessions = loadSessions();

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const randomToken = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10)}-${Date.now()}`;

const issueTokens = () => {
  const accessToken = randomToken('access');
  const refreshToken = randomToken('refresh');
  const accessExpiresAt = Date.now() + ACCESS_TTL_MS;

  sessions.set(refreshToken, {
    accessToken,
    refreshToken,
    accessExpiresAt,
    user: fakeUser,
  });

  saveSessions(sessions); // Persist to localStorage

  return { accessToken, refreshToken, accessExpiresIn: ACCESS_TTL_MS };
};

const findByAccessToken = (accessToken) => {
  for (const session of sessions.values()) {
    if (session.accessToken === accessToken) {
      return session;
    }
  }
  return null;
};

export async function login({ email, password }) {
  await delay();

  if (!email || !password) {
    const error = new Error('Email và mật khẩu là bắt buộc');
    error.status = 400;
    throw error;
  }

  if (!/.+@.+/.test(email) || password.length < 6) {
    const error = new Error('Thông tin đăng nhập không hợp lệ');
    error.status = 401;
    throw error;
  }

  const tokens = issueTokens();
  return { ...tokens, user: fakeUser };
}

export async function refresh(refreshToken) {
  await delay();
  const session = sessions.get(refreshToken);

  if (!session) {
    const error = new Error('Refresh token không hợp lệ hoặc đã hết hạn');
    error.status = 401;
    throw error;
  }

  const newAccessToken = randomToken('access');
  const updatedSession = {
    ...session,
    accessToken: newAccessToken,
    accessExpiresAt: Date.now() + ACCESS_TTL_MS,
  };

  sessions.set(refreshToken, updatedSession);
  saveSessions(sessions); // Persist to localStorage

  return { accessToken: newAccessToken, refreshToken, accessExpiresIn: ACCESS_TTL_MS };
}

export async function getProfile(accessToken) {
  await delay();
  const session = findByAccessToken(accessToken);

  if (!session) {
    const error = new Error('Access token không hợp lệ');
    error.status = 401;
    throw error;
  }

  if (Date.now() > session.accessExpiresAt) {
    const error = new Error('Access token đã hết hạn');
    error.status = 401;
    throw error;
  }

  return session.user;
}

// Helper để xóa session (cho logout)
export function clearMockSessions() {
  sessions.clear();
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}

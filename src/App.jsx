import React from 'react';
import { useAuth } from './auth/authProvider';
import LoginForm from './components/LoginForm';
import UserInfo from './components/UserInfo';

export default function App() {
  const { isBootstrapping, user, logoutMutation, userQuery } = useAuth();

  if (isBootstrapping) {
    return <div className="page">Đang khởi động phiên...</div>;
  }

  return (
    <div className="page">
      <div className="card">
        <header className="card__header">
          <div>
            <p className="eyebrow">React Auth (Mocked)</p>
            <h1>Access + Refresh flow</h1>
          </div>
          {user ? (
            <button
              className="secondary"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isLoading}
            >
              {logoutMutation.isLoading ? 'Đang thoát...' : 'Logout'}
            </button>
          ) : null}
        </header>

        {!user ? <LoginForm /> : <UserInfo user={user} isFetching={userQuery.isFetching} />}
      </div>
    </div>
  );
}

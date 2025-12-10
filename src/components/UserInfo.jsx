import React from 'react';

export default function UserInfo({ user, isFetching }) {
  return (
    <div className="fade" style={{ display: 'grid', gap: '12px' }}>
      <div className="row">
        <div className="row" style={{ gap: '12px' }}>
          <div className="avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
          <div>
            <p style={{ margin: 0, color: '#0f172a', fontWeight: 700 }}>{user.name}</p>
            <p style={{ margin: 0, color: '#475569', fontSize: 14 }}>{user.email}</p>
          </div>
        </div>
        {isFetching ? <small>Đang làm mới token / dữ liệu...</small> : null}
      </div>

      <div className="notice">
        <strong>Demo flow:</strong> Access token sống 60s. Khi hết hạn, Axios interceptor tự refresh bằng refresh token trong localStorage rồi gọi lại request `/me`.
      </div>
    </div>
  );
}

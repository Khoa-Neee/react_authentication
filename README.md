# React Authentication với JWT (Access + Refresh Token)

## 📖 Mô tả

Dự án minh họa flow authentication hoàn chỉnh trong React sử dụng:
- **Access Token** (lưu trong memory)
- **Refresh Token** (lưu trong localStorage)
- Axios Interceptor tự động refresh khi token hết hạn
- Mock API để demo mà không cần backend

## 🛠️ Tech Stack

- **Vite** - Build tool
- **React 18** - UI framework
- **Axios** - HTTP client với interceptors
- **TanStack Query (React Query)** - Server state management
- **React Hook Form** - Form validation

## 📂 Cấu trúc thư mục

```
react_authentication/
├── src/
│   ├── api/
│   │   ├── httpClient.js       # Axios instance + interceptors + mock adapter
│   │   └── mockAuth.js         # Mock backend (login/refresh/getProfile)
│   ├── auth/
│   │   ├── authProvider.jsx    # Context + hooks (useAuth)
│   │   └── tokenStorage.js     # Token management (memory + localStorage)
│   ├── components/
│   │   ├── LoginForm.jsx       # Form với React Hook Form
│   │   └── UserInfo.jsx        # Hiển thị thông tin user
│   ├── App.jsx                 # Main component
│   ├── main.jsx                # Entry point
│   └── styles.css              # Styling
├── index.html
├── package.json
└── vite.config.js
```

## 🚀 Cách chạy

### 1. Cài đặt dependencies

```bash
cd react_authentication
npm install
```

### 2. Chạy dev server

```bash
npm run dev
```

Mở trình duyệt tại: **http://localhost:5173/**

### 3. Đăng nhập demo

- **Email**: `student@example.com`
- **Password**: `123456`

## ✨ Tính năng chính

### 1. Token Management
- **Access Token**: Lưu trong biến memory (an toàn hơn với XSS)
- **Refresh Token**: Lưu trong localStorage (trong production nên dùng httpOnly cookie)
- Access token hết hạn sau **60 giây** (để demo, thực tế là 15-30 phút)

### 2. Axios Interceptor
- **Request Interceptor**: Tự động đính kèm `Authorization: Bearer {token}`
- **Response Interceptor**: 
  - Bắt lỗi 401 (Unauthorized)
  - Tự động gọi `/refresh` để lấy access token mới
  - Retry request ban đầu với token mới
  - Logout nếu refresh thất bại

### 3. Authentication Flow

#### Bootstrap (Khởi động app)
```
1. Kiểm tra localStorage có refresh token không
2. Nếu có → gọi /refresh để lấy access token mới
3. Load user data
4. Nếu không → hiển thị LoginForm
```

#### Login
```
1. User submit form (email + password)
2. Validate bằng React Hook Form
3. Gọi POST /login (mock)
4. Nhận { accessToken, refreshToken, user }
5. Lưu tokens (access → memory, refresh → localStorage)
6. Fetch user data
```

#### Auto Refresh
```
1. Access token hết hạn sau 60s
2. Request bất kỳ → nhận 401
3. Interceptor tự động:
   - Gọi POST /refresh với refresh token
   - Lưu access token mới
   - Retry request ban đầu
4. User không bị logout
```

#### Logout
```
1. Xóa tokens (memory + localStorage)
2. Clear React Query cache
3. Quay về LoginForm
```

## 🧪 Test Cases

### Test 1: Login thành công
1. Nhập email: `student@example.com`, password: `123456`
2. Click Login
3. ✅ Thấy thông tin user "Student Pro Max"
4. ✅ DevTools → LocalStorage có key `refresh_token`

### Test 2: Form Validation
1. Xóa email → thấy "Email là bắt buộc"
2. Nhập "abc" → thấy "Email không hợp lệ"
3. Password < 6 ký tự → thấy "Tối thiểu 6 ký tự"

### Test 3: Auto Refresh Token
1. Login thành công
2. Mở DevTools → Network tab
3. Đợi 60 giây
4. ✅ Thấy request `/me` fail → `/refresh` → `/me` success
5. ✅ UI không logout, vẫn hiển thị user

### Test 4: Refresh Page
1. Login thành công
2. Refresh (F5) hoặc đóng/mở tab
3. ✅ App tự động load lại user mà không cần login

### Test 5: Logout
1. Click Logout
2. ✅ LocalStorage xóa `refresh_token`
3. ✅ UI quay về LoginForm

## 📝 Code Highlights

### Token Storage (`src/auth/tokenStorage.js`)

```javascript
// Access token trong memory (không localStorage)
let accessTokenMem = null;

export const setAccessToken = (token) => {
  accessTokenMem = token || null;
};

export const getAccessToken = () => accessTokenMem;

// Refresh token trong localStorage
const REFRESH_KEY = 'refresh_token';

export const setRefreshToken = (token) => {
  if (token) {
    window.localStorage.setItem(REFRESH_KEY, token);
  } else {
    window.localStorage.removeItem(REFRESH_KEY);
  }
};
```

### Axios Response Interceptor (`src/api/httpClient.js`)

```javascript
httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    
    // Nếu nhận 401 và chưa retry
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = getRefreshToken();
      
      if (!refreshToken) {
        clearTokens();
        return Promise.reject(error);
      }

      try {
        // Gọi refresh endpoint
        const refreshResponse = await httpClient.post('/refresh', { refreshToken });
        const newAccess = refreshResponse.data.accessToken;
        setAccessToken(newAccess);

        // Retry request ban đầu
        original.headers.Authorization = `Bearer ${newAccess}`;
        return httpClient(original);
      } catch (refreshError) {
        clearTokens();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
```

## 🔐 Security Notes

### ✅ Best Practices đã áp dụng
- Access token trong memory → XSS không đọc được
- Refresh token trong localStorage (tốt hơn không có gì)
- Auto clear tokens khi refresh fail
- Validation input phía client

### ⚠️ Production Recommendations
- Dùng **httpOnly cookie** cho refresh token (cần backend hỗ trợ)
- Thêm CSRF protection
- Rate limiting cho login/refresh endpoints
- Logging và monitoring

## 📚 Tài liệu tham khảo

- [Axios Interceptors](https://axios-http.com/docs/interceptors)
- [TanStack Query](https://tanstack.com/query/latest/docs/react/overview)
- [React Hook Form](https://react-hook-form.com/get-started)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)

## 🎓 Học tập và phát triển

### Các điểm quan trọng
1. **Token Rotation**: Mỗi lần refresh tạo access token mới, refresh token giữ nguyên
2. **Interceptor Pattern**: Transparent cho các component, không cần lo refresh logic
3. **React Query**: Tự động refetch khi token đổi
4. **Form Validation**: Client-side validation trước khi gọi API

### Mở rộng
- [ ] Thêm React Query DevTools
- [ ] Implement protected routes (React Router)
- [ ] Thêm role-based access control
- [ ] Convert sang TypeScript
- [ ] Unit tests với Vitest
- [ ] E2E tests với Playwright

## 👨‍💻 Author

Sinh viên năm 3 - Web Development Assignment

## 📄 License

MIT

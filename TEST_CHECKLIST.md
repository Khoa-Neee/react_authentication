# 🎯 CHECKLIST KIỂM TRA YÊU CẦU BÀI TẬP REACT AUTHENTICATION

## ✅ 1. TECH STACK (Bắt buộc)

### 1.1 Vite
- [ ] Dự án được khởi tạo bằng Vite
- [ ] Chạy `npm run dev` thành công
- **Kiểm tra**: Terminal hiển thị `VITE v5.x.x ready` và URL `http://localhost:5173/`

### 1.2 Axios
- [ ] Package `axios` có trong `package.json`
- [ ] File `src/api/httpClient.js` sử dụng Axios
- **Kiểm tra**: `grep -r "import.*axios" src/`

### 1.3 React Query (TanStack Query)
- [ ] Package `@tanstack/react-query` có trong `package.json`
- [ ] `QueryClientProvider` wrap toàn app trong `src/main.jsx`
- [ ] Sử dụng `useQuery` cho fetch user data
- [ ] Sử dụng `useMutation` cho login/logout
- **Kiểm tra**: Mở `src/main.jsx` và `src/auth/authProvider.jsx`

### 1.4 React Hook Form
- [ ] Package `react-hook-form` có trong `package.json`
- [ ] `useForm` được dùng trong LoginForm
- [ ] Có validation rules cho email và password
- **Kiểm tra**: Mở `src/components/LoginForm.jsx`

---

## ✅ 2. MOCK API (Bắt buộc)

### 2.1 Module Mock Service
- [ ] File `src/api/mockAuth.js` tồn tại
- [ ] Có function `login()` trả về `{ accessToken, refreshToken, user }`
- [ ] Có function `refresh()` nhận refreshToken, trả về token mới
- [ ] Có function `getProfile()` nhận accessToken, trả về user data
- **Kiểm tra**: Mở `src/api/mockAuth.js`

### 2.2 Adapter Mock trong Axios
- [ ] File `src/api/httpClient.js` có custom adapter
- [ ] Adapter chặn request `/login`, `/refresh`, `/me`
- [ ] Adapter gọi mock functions tương ứng
- **Kiểm tra**: Mở `src/api/httpClient.js`, tìm `httpClient.defaults.adapter`

---

## ✅ 3. LOGIC AUTHENTICATION (QUAN TRỌNG)

### 3.1 Token Storage Strategy
- [ ] Access Token lưu trong **biến memory** (không localStorage)
- [ ] Refresh Token lưu trong **localStorage**
- [ ] File `src/auth/tokenStorage.js` có các hàm:
  - `setAccessToken()` / `getAccessToken()` → memory
  - `setRefreshToken()` / `getRefreshToken()` → localStorage
  - `clearTokens()`
- **Test thực tế**:
  1. Mở DevTools → Application → Local Storage
  2. Đăng nhập → phải thấy key `refresh_token`
  3. Không thấy `access_token` trong localStorage ✅

### 3.2 Axios Interceptor - Request
- [ ] Tự động đính kèm `Authorization: Bearer {accessToken}` vào mọi request
- [ ] Interceptor lấy token từ memory (`getAccessToken()`)
- **Kiểm tra**: Mở `src/api/httpClient.js`, tìm `httpClient.interceptors.request.use`

### 3.3 Axios Interceptor - Response (Xử lý 401)
- [ ] Khi nhận lỗi 401 (Unauthorized)
- [ ] Interceptor tự động:
  1. Lấy refresh token từ localStorage
  2. Gọi API `/refresh` để lấy access token mới
  3. Cập nhật access token mới vào memory
  4. **Retry** request ban đầu với token mới
- [ ] Nếu refresh thất bại → xóa tokens và logout
- [ ] Có cơ chế `_retry` để tránh infinite loop
- **Kiểm tra**: Mở `src/api/httpClient.js`, tìm `httpClient.interceptors.response.use`
- **Test thực tế**:
  1. Đăng nhập thành công
  2. Đợi 60 giây (access token hết hạn)
  3. App tự động refresh token và load lại user data
  4. Không bị logout ✅

### 3.4 React Query Integration
- [ ] `useQuery` cho endpoint `/me` (get user info)
- [ ] `useMutation` cho login
- [ ] `useMutation` cho logout
- [ ] Query key phụ thuộc vào `sessionToken` để auto refetch
- **Kiểm tra**: Mở `src/auth/authProvider.jsx`

---

## ✅ 4. UI/UX (React Hook Form Validation)

### 4.1 Form Validation
- [ ] Email field có validation:
  - Required: "Email là bắt buộc"
  - Pattern regex: `/.+@.+/`
- [ ] Password field có validation:
  - Required: "Mật khẩu là bắt buộc"
  - MinLength: 6 ký tự
- [ ] Hiển thị lỗi validation bên dưới input
- **Test thực tế**:
  1. Xóa email → blur → thấy "Email là bắt buộc"
  2. Nhập email sai format → thấy "Email không hợp lệ"
  3. Password < 6 ký tự → thấy "Tối thiểu 6 ký tự"

### 4.2 Error Handling từ Server
- [ ] Hiển thị lỗi từ API (mock) khi login fail
- [ ] Có loading state khi submit form
- [ ] Button disabled khi đang loading
- **Test thực tế**:
  1. Nhập email/password sai → thấy message lỗi từ mock API
  2. Click Login → button hiển thị "Đang đăng nhập..."

---

## ✅ 5. FLOW HOÀN CHỈNH

### 5.1 Bootstrap Flow (Khởi động app)
- [ ] Khi app load lần đầu:
  1. Kiểm tra có refresh token trong localStorage không
  2. Nếu có → gọi `/refresh` để lấy access token mới
  3. Load user data
  4. Nếu không có hoặc refresh fail → hiển thị LoginForm
- [ ] Có state `isBootstrapping` để show loading
- **Kiểm tra**: Mở `src/auth/authProvider.jsx`, tìm `useEffect` với `bootstrap()`

### 5.2 Login Flow
- [ ] User nhập email/password → submit form
- [ ] Call API `/login` (mock)
- [ ] Nhận `accessToken` + `refreshToken` + `user`
- [ ] Lưu tokens (access → memory, refresh → localStorage)
- [ ] Invalidate query `['me']` để refetch user
- [ ] UI chuyển sang UserInfo component

### 5.3 Auto Refresh Flow
- [ ] Access token hết hạn sau 60 giây (demo)
- [ ] Khi gọi API bất kỳ nhận 401
- [ ] Interceptor tự động refresh
- [ ] Request được retry với token mới
- [ ] User không bị kick ra
- **Test thực tế**: Đợi 60s sau khi login → quan sát Network tab

### 5.4 Logout Flow
- [ ] Click Logout button
- [ ] Xóa cả access token (memory) và refresh token (localStorage)
- [ ] Clear query cache
- [ ] UI quay lại LoginForm

---

## 🧪 CÁC TEST CASE THỰC TẾ

### Test 1: Login thành công
```
1. Mở http://localhost:5173/
2. Nhập email: student@example.com
3. Nhập password: 123456
4. Click Login
✅ Kỳ vọng: Thấy thông tin user (Student Pro Max)
✅ DevTools → LocalStorage có key "refresh_token"
```

### Test 2: Login thất bại
```
1. Nhập email: wrong@example.com
2. Nhập password: 123
✅ Kỳ vọng: Thấy error "Thông tin đăng nhập không hợp lệ"
```

### Test 3: Form Validation
```
1. Xóa email → blur
✅ Kỳ vọng: "Email là bắt buộc"
2. Nhập "abc" vào email
✅ Kỳ vọng: "Email không hợp lệ"
3. Password < 6 ký tự
✅ Kỳ vọng: "Tối thiểu 6 ký tự"
```

### Test 4: Auto Refresh Token
```
1. Login thành công
2. Mở DevTools → Network tab
3. Đợi 60 giây (access token hết hạn)
4. Quan sát Network
✅ Kỳ vọng:
   - Thấy request /me fail với 401
   - Ngay sau đó thấy request /refresh
   - Request /me được gọi lại và thành công
   - UI không logout, vẫn hiển thị user info
```

### Test 5: Refresh Token khi reload page
```
1. Login thành công
2. Refresh (F5) hoặc đóng/mở lại tab
✅ Kỳ vọng:
   - App tự động gọi /refresh với token trong localStorage
   - Load lại user data
   - Không cần login lại
```

### Test 6: Logout
```
1. Login thành công
2. Click Logout
✅ Kỳ vọng:
   - LocalStorage không còn refresh_token
   - UI quay về LoginForm
```

### Test 7: Expired Refresh Token
```
1. Login thành công
2. Mở DevTools → Application → Local Storage
3. Xóa hoặc sửa giá trị refresh_token thành token fake
4. Đợi 60s hoặc refresh page
✅ Kỳ vọng: App tự logout, quay về LoginForm
```

---

## 📋 CHECKLIST SUBMISSION (Trước khi nộp)

- [ ] Code format đẹp (có thể dùng Prettier)
- [ ] Không có console.error trong production
- [ ] Tất cả dependencies đúng version trong package.json
- [ ] File README.md giải thích cách chạy project
- [ ] Comment code ở các phần quan trọng (interceptor, mock API)
- [ ] Test tất cả flow trên ít nhất 2 trình duyệt khác nhau

---

## 🎓 ĐIỂM CỘNG (Nếu muốn điểm tuyệt đối)

- [ ] Thêm React Query DevTools để debug queries
- [ ] Thêm loading spinner khi bootstrap
- [ ] Thêm toast notification cho success/error
- [ ] Responsive design (mobile-friendly)
- [ ] Dark mode toggle
- [ ] Unit tests cho các utility functions
- [ ] TypeScript conversion

---

## 📝 GHI CHÚ QUAN TRỌNG

### Access Token TTL
Mock API đặt access token hết hạn sau **60 giây** để dễ test auto-refresh flow. Trong production thực tế, thường là 15-30 phút.

### Security Best Practices
✅ **ĐÃ ÁP DỤNG**:
- Access token trong memory (XSS không đọc được)
- Refresh token trong localStorage (httpOnly cookie sẽ tốt hơn nhưng cần backend thật)
- Auto clear tokens khi refresh fail

### Mock vs Real API
File `httpClient.js` sử dụng custom adapter để mock. Khi có backend thật:
1. Xóa dòng `httpClient.defaults.adapter = ...`
2. Đổi `baseURL` thành URL backend thật
3. Interceptors vẫn hoạt động như cũ ✅

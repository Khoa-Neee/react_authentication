# 🚀 HƯỚNG DẪN DEPLOY LÊN GITHUB PAGES

## Bước 1: Cài đặt gh-pages

Mở terminal và chạy:

```bash
cd d:\HOC_KI_5\WEB\btvn\IA07\react_authentication
npm install --save-dev gh-pages
```

## Bước 2: Tạo Repository trên GitHub

1. Truy cập: https://github.com/new
2. Điền thông tin:
   - **Repository name**: `react_authentication` (hoặc tên khác)
   - **Description**: React Authentication with JWT (Access + Refresh Token)
   - **Public** (chọn Public để dùng GitHub Pages miễn phí)
   - ❌ KHÔNG tick "Add a README file"
3. Click **Create repository**

## Bước 3: Khởi tạo Git và push lên GitHub

Chạy từng lệnh sau trong terminal:

```bash
# Di chuyển vào thư mục project
cd d:\HOC_KI_5\WEB\btvn\IA07\react_authentication

# Khởi tạo Git repository
git init

# Add tất cả files
git add .

# Commit
git commit -m "Initial commit: React Authentication with JWT"

# Thêm remote repository (THAY <username> bằng username GitHub của bạn)
git remote add origin https://github.com/<username>/react_authentication.git

# Push lên GitHub
git branch -M main
git push -u origin main
```

**Ví dụ:** Nếu username GitHub của bạn là `nguyenvana`:
```bash
git remote add origin https://github.com/nguyenvana/react_authentication.git
```

## Bước 4: Cập nhật `base` trong vite.config.js

Mở file `vite.config.js` và sửa dòng:

```javascript
base: '/react_authentication/', // Thay bằng tên repo của bạn
```

**Lưu ý:** Tên phải khớp với tên repository trên GitHub!

## Bước 5: Deploy lên GitHub Pages

Chạy lệnh sau:

```bash
npm run deploy
```

Lệnh này sẽ:
1. Build project (`npm run build`)
2. Deploy thư mục `dist` lên branch `gh-pages`

## Bước 6: Bật GitHub Pages

1. Truy cập repository trên GitHub: `https://github.com/<username>/react_authentication`
2. Click tab **Settings**
3. Scroll xuống phần **Pages** (bên trái)
4. Trong **Source**, chọn:
   - Branch: `gh-pages`
   - Folder: `/ (root)`
5. Click **Save**

## Bước 7: Truy cập website

Sau 1-2 phút, website sẽ live tại:

```
https://<username>.github.io/react_authentication/
```

**Ví dụ:** `https://nguyenvana.github.io/react_authentication/`

---

## 🔧 Nếu gặp lỗi

### Lỗi 1: "Repository not found"
- Kiểm tra username và tên repo đúng chưa
- Đảm bảo đã tạo repo trên GitHub

### Lỗi 2: "Permission denied"
- Đăng nhập GitHub: `git config --global user.name "Your Name"`
- Thêm email: `git config --global user.email "your@email.com"`
- Hoặc dùng Personal Access Token thay password

### Lỗi 3: Blank page sau deploy
- Kiểm tra `base` trong `vite.config.js` phải khớp tên repo
- Chạy lại: `npm run deploy`

---

## 🔄 Update sau khi sửa code

Mỗi khi sửa code và muốn update website:

```bash
git add .
git commit -m "Update: mô tả thay đổi"
git push
npm run deploy
```

---

## 📱 Test trên điện thoại

Sau khi deploy, bạn có thể:
1. Mở link trên điện thoại
2. Test login/logout
3. Test auto-refresh flow
4. Share link cho giảng viên

---

## 🎓 Demo cho giảng viên

Khi nộp bài, cung cấp:
1. **GitHub repo**: `https://github.com/<username>/react_authentication`
2. **Live demo**: `https://<username>.github.io/react_authentication/`
3. **Test account**: email: `student@example.com`, password: `123456`

---

## 💡 Tips

- Mỗi lần `npm run deploy` sẽ tự động build và push lên GitHub Pages
- Website update sau 1-2 phút
- Console logs vẫn hoạt động để demo auto-refresh flow
- Mock API hoạt động 100% như local

---

**Chúc bạn deploy thành công! 🎉**

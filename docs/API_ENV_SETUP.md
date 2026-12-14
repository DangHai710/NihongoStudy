# 🛠️ Hướng dẫn chuẩn bị Môi trường & API cho NihongoStudy

Tài liệu này hướng dẫn từng bước cách lấy khóa (API Keys / Credentials) cho 5 dịch vụ tích hợp trong dự án.

> [!CAUTION]
> Tuyệt đối **KHÔNG** commit file `.env` hoặc `.env.local` chứa key thật lên GitHub. Luôn chỉ commit file `.env.example`.

---

## 1. Google Cloud Console (Google Auth + Gmail API)

Cả **Google Auth** (đăng nhập bằng Gmail) và **Gmail API** (gửi OTP, gửi nhắc nhở, đọc mail) đều cấu hình chung trong **Google Cloud Console**:

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/) và tạo Project mới tên `NihongoStudy`.
2. Vào **APIs & Services → Library**:
   - Tìm và bấm **Enable** cho **Gmail API**.
3. Vào **APIs & Services → OAuth consent screen**:
   - Chọn **External** → điền tên app `NihongoStudy`, email hỗ trợ.
   - Thêm Scopes:
     - `userinfo.email`, `userinfo.profile` (cho đăng nhập)
     - `https://www.googleapis.com/auth/gmail.send` (gửi OTP / nhắc nhở)
     - `https://www.googleapis.com/auth/gmail.readonly` (check & nhận mail theo yêu cầu đề bài)
   - Ở mục **Test users**, thêm email Gmail của bạn (và giảng viên/nhóm nếu cần test khi app chưa publish).
4. Vào **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback`
     - `https://developers.google.com/oauthplayground` (tiện để lấy `GMAIL_REFRESH_TOKEN` cho tài khoản gửi OTP hệ thống)
5. Lưu lại `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET`.

---

## 2. Gemini API (Chatbot Hana-sensei)

1. Truy cập [Google AI Studio](https://aistudio.google.com/apikey).
2. Đăng nhập bằng tài khoản Google → bấm **Create API key**.
3. Copy key và dán vào `GEMINI_API_KEY` trong `backend/.env`.
4. Model khuyến nghị dùng cho chatbot nhanh & tiết kiệm quota: `gemini-2.5-flash`.

---

## 3. VNPay (Sandbox)

1. Đăng ký tài khoản tích hợp tại [VNPay Sandbox](https://sandbox.vnpayment.vn/devreg/).
2. Lấy `TMN_CODE` và `Hash Secret` từ thông tin tích hợp, rồi cấu hình trong `backend/.env`:
   - `VNPAY_TMN_CODE`
   - `VNPAY_HASH_SECRET`
3. Có thể giữ URL mặc định trong `.env.example` để dùng Sandbox; `VNPAY_RETURN_URL` mặc định trỏ về `http://localhost:3000/payment/result`.
4. Chưa có credentials thì ứng dụng chạy chế độ Demo; giao dịch không được gửi sang cổng thanh toán thật.

---

## 4. Web Push Notification (Nhắc nhở Desktop & Mobile)

Dùng thư viện `web-push` (miễn phí, không cần dịch vụ ngoài):

1. Sau khi cài dependencies backend, chạy lệnh:
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Copy cặp `Public Key` và `Private Key` dán vào `VAPID_PUBLIC_KEY` và `VAPID_PRIVATE_KEY`.
3. Dán `Public Key` vào `NEXT_PUBLIC_VAPID_PUBLIC_KEY` ở `frontend/.env.local`.

---

## 5. Database (PostgreSQL)

Bạn có thể chọn 1 trong 2 cách:
- **Local:** Cài PostgreSQL trực tiếp trên Windows hoặc chạy qua Docker (`docker run --name nihongo-db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres`).
- **Cloud miễn phí (khuyên dùng nếu deploy):** Tạo database free trên [Neon.tech](https://neon.tech/) hoặc [Supabase](https://supabase.com/) rồi copy chuỗi `DATABASE_URL` vào `backend/.env`.

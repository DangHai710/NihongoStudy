# 🧪 Bộ Testcases — Đăng ký & Đăng nhập (NihongoStudy)

Tài liệu mô tả các trường hợp kiểm thử cho module Auth (`/api/auth/*` và `/auth`).

---

## 1. Đăng ký tài khoản (`POST /api/auth/register`)

| ID | Tên Testcase | Dữ liệu đầu vào | Kết quả mong đợi |
|---|---|---|---|
| **REG-01** | Đăng ký hợp lệ | Gmail hợp lệ, Username `3–20` ký tự (`a-z0-9_`), Password ≥ 6, Confirm Password khớp | `201 Created`, sinh mã OTP 6 số, gửi OTP qua Gmail (hoặc Dev Mode), `isVerified = false` |
| **REG-02** | Thiếu trường bắt buộc | Thiếu `username` hoặc `confirmPassword` | `400 Bad Request`, thông báo thiếu trường |
| **REG-03** | Gmail sai định dạng | `email = "khong_hop_le"` | `400 Bad Request`, `"Định dạng email không hợp lệ."` |
| **REG-04** | Username sai định dạng | `username = "ab"` (< 3 ký tự) hoặc `"user name!"` (có dấu cách/ký tự đặc biệt) | `400 Bad Request`, `"Username phải dài 3–20 ký tự..."` |
| **REG-05** | Mật khẩu quá ngắn | `password = "12345"` (< 6 ký tự) | `400 Bad Request`, `"Mật khẩu phải có ít nhất 6 ký tự."` |
| **REG-06** | Xác nhận mật khẩu không khớp | `password = "123456"`, `confirmPassword = "654321"` | `400 Bad Request`, `"Mật khẩu xác nhận không khớp."` |
| **REG-07** | Trùng Gmail đã xác thực | Đăng ký lại email đã verify OTP | `409 Conflict`, `"Email này đã được đăng ký và xác thực."` |
| **REG-08** | Trùng Username của người khác | Email mới nhưng `username` đã tồn tại | `409 Conflict`, `"Username này đã có người sử dụng..."` |
| **REG-09** | Đăng ký lại Gmail chưa verify OTP | Email đã tạo trước đó nhưng chưa nhập OTP | `201 Created`, cập nhật thông tin & gửi lại OTP mới |

---

## 2. Xác thực OTP (`POST /api/auth/verify-otp` & `resend-otp`)

| ID | Tên Testcase | Dữ liệu đầu vào | Kết quả mong đợi |
|---|---|---|---|
| **OTP-01** | Nhập đúng mã OTP | Email + mã 6 số hợp lệ còn hạn | `200 OK`, `isVerified = true`, trả về JWT `token` & `user` |
| **OTP-02** | Nhập sai mã OTP | Email + `"000000"` | `400 Bad Request`, `"Mã OTP không chính xác hoặc đã hết hạn."` |
| **OTP-03** | Dùng lại mã OTP đã sử dụng | Nhập lại mã OTP vừa verify xong | `400 Bad Request` |
| **OTP-04** | Gửi lại mã OTP (`resend-otp`) | Email chưa verify | `200 OK`, sinh mã OTP mới |

---

## 3. Đăng nhập (`POST /api/auth/login` & Google OAuth)

| ID | Tên Testcase | Dữ liệu đầu vào | Kết quả mong đợi |
|---|---|---|---|
| **LOG-01** | Đăng nhập bằng **Gmail** | `identifier = email`, đúng password, đã verify | `200 OK`, trả JWT `token` & thông tin `user` |
| **LOG-02** | Đăng nhập bằng **Username** | `identifier = username`, đúng password, đã verify | `200 OK`, trả JWT `token` & thông tin `user` |
| **LOG-03** | Sai mật khẩu | Đúng Gmail/Username, sai password | `401 Unauthorized`, `"Gmail/Username hoặc mật khẩu không đúng."` |
| **LOG-04** | Tài khoản không tồn tại | `identifier = "khongtontai"` | `401 Unauthorized` |
| **LOG-05** | Tài khoản chưa verify OTP | Đúng tài khoản & mật khẩu nhưng `isVerified = false` | `403 Forbidden`, `requireOtp: true`, tự động gửi lại OTP |
| **LOG-06** | Lấy thông tin user (`GET /api/auth/me`) | Header `Authorization: Bearer <token>` hợp lệ | `200 OK`, trả về `user` (không lộ `passwordHash`) |
| **LOG-07** | Truy cập `/api/auth/me` không có token | Không gửi Header `Authorization` | `401 Unauthorized` |
| **LOG-08** | Đăng nhập Google OAuth (`GET /api/auth/google`) | Bấm nút Google Login | Redirect `302` tới `accounts.google.com` (khi đã cấu hình Client ID) |

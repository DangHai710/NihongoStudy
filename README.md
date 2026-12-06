# 🐼 NihongoStudy (にほんごスタディ)

Ứng dụng web học tiếng Nhật theo phong cách **gamification** (bản đồ cây zigzag 1000 level tương tự Candy Crush), tích hợp đầy đủ các Web Services API:

- **Google Auth (OAuth2)**: Đăng nhập nhanh bằng tài khoản Google.
- **Gmail API**: Gửi & nhận mã OTP xác thực đăng ký, gửi email nhắc nhở học tập theo khung giờ.
- **Gemini API**: Chatbot AI **Hana-sensei** giải thích từ vựng, ngữ pháp, Kanji 24/7 (có kiểm soát không tiết lộ đáp án khi đang thi/chơi).
- **Ngân Lượng API (Sandbox)**: Thanh toán nâng cấp gói học / mở khóa bài nâng cao (N4–N1).
- **Web Push API**: Nhắc nhở học tập trên desktop & mobile PWA.

---

## 📁 Cấu trúc thư mục dự án

```text
ihongo-study/
├── frontend/                 # Next.js 14 (App Router) + Tailwind CSS + Phaser.js
│   ├── public/assets/        # Hình ảnh Mascot (Mochi, Hana-sensei), âm thanh, icon
│   └── src/
│       ├── app/              # Pages & Routing (Auth, Onboarding, Tree, Tests, Shop)
│       ├── components/       # UI Components (TreeMap, Chatbot, LevelPopup, ...)
│       ├── games/            # 4 Mini Games hồi sinh (Minesweeper, Match, WordSearch, Claw)
│       ├── hooks/            # Custom React Hooks
│       └── services/         # API client gọi về Backend
│
├── backend/                  # Node.js + Express + Prisma ORM
│   ├── prisma/               # Database schema & seed data (1000 levels, 500 free tests)
│   └── src/                  # Config, controllers, middlewares, routes và services
│
├── docs/                     # Tài liệu thiết kế và hướng dẫn cấu hình API
│   └── API_ENV_SETUP.md      # Hướng dẫn chi tiết lấy API key & cấu hình .env
│
├── .gitignore
└── README.md
```

---

## 🚀 Các bước bắt đầu

1. Xem hướng dẫn chuẩn bị API & biến môi trường tại [`docs/API_ENV_SETUP.md`](./docs/API_ENV_SETUP.md).
2. Copy `.env.example` thành `.env` (ở `backend/`) và `.env.local` (ở `frontend/`).
3. Khởi tạo mã nguồn từng phần theo lộ trình.

Frontend và backend hiện dùng JavaScript; các trang frontend dùng JSX trong file `.js` theo cấu hình mặc định của Next.js.

### Bài học và cây 1.000 level

Backend có 1.000 level từ N5 đến N1 và kho 15.622 câu hỏi để tạo lượt chơi thay đổi theo từng level. Với database hiện có, chạy trong thư mục `backend/`:

```bash
npm run prisma:generate
npm run prisma:learning-migrate
npm run prisma:seed
```

Migration học tập chỉ thêm bảng mới, giữ lại dữ liệu người dùng và các bảng cũ. Đăng nhập rồi mở `/dashboard` để chọn level, học từ vựng, làm câu hỏi trắc nghiệm, chơi lại với câu khác và xem lịch sử câu trả lời đúng/sai.

#### Nguồn và giấy phép dữ liệu

Kho từ vựng N5–N1 được lấy từ [OpenJLPT](https://github.com/evanclan/OpenJLPT), gồm dữ liệu JMdict/EDRDG, danh sách JLPT cộng đồng của Jonathan Waller và ví dụ Tatoeba. Tệp nguồn cùng `NOTICE.md` và `LICENSE` được giữ tại `backend/prisma/data/openjlpt/`; dữ liệu OpenJLPT dùng giấy phép CC BY-SA 4.0. Level JLPT là phân loại cộng đồng tham khảo, không phải danh sách chính thức: đơn vị tổ chức JLPT không công bố danh sách từ vựng/kanji/ngữ pháp chính thức hiện hành. Nghĩa và ví dụ trong bộ nguồn là tiếng Anh.

Mỗi câu trả lời được lưu theo tài khoản trong bảng `LearningAttempt`, gồm câu hỏi, lựa chọn người chơi, đáp án chuẩn và kết quả đúng/sai. Lịch sử hiển thị tại dashboard và có thể lọc riêng câu sai.

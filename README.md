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
nihongo-study/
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
│   └── src/
│       ├── config/           # Cấu hình Google OAuth, Gmail, Gemini, Ngân Lượng, Push
│       ├── controllers/      # Xử lý logic request/response
│       ├── middlewares/      # Auth JWT, Rate limit, Error handler
│       ├── routes/           # API endpoints
│       └── services/         # Business logic & tích hợp API bên thứ 3
│
├── shared/                   # Dùng chung giữa Frontend & Backend
│   └── types/                # TypeScript interfaces / constants (JLPT levels, Cooldowns)
│
├── docs/                     # Tài liệu thiết kế, hướng dẫn cài đặt API & môi trường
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

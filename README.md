# 🐼 NihongoStudy (にほんごスタディ)

Ứng dụng web học tiếng Nhật theo phong cách **gamification** (bản đồ cây zigzag 1.000 level tương tự Candy Crush), tích hợp đầy đủ các Web Services API:

- **Google Auth (OAuth2)**: Đăng nhập nhanh bằng tài khoản Google.
- **Gmail API**: Gửi & nhận mã OTP xác thực đăng ký, gửi email nhắc nhở học tập theo khung giờ, hộp thư Admin & Góp ý.
- **Gemini API**: Chatbot AI **Hana-sensei** giải thích từ vựng, ngữ pháp, Kanji 24/7 (có kiểm soát không tiết lộ đáp án khi đang thi/chơi) và chấm điểm phát âm.
- **Ngân Lượng API (Sandbox)**: Thanh toán nâng cấp gói tháng/năm mở khóa Flashcard Pro (hình ảnh, nghe, chấm phát âm), đề thi đầy đủ và model Gemini nâng cao.
- **Web Push API**: Nhắc nhở học tập trên desktop & mobile.

---

## 📁 Cấu trúc thư mục dự án

```text
nihongo-study/
├── frontend/                 # Next.js 14 (App Router) + Tailwind CSS + JavaScript
│   ├── public/assets/        # Hình ảnh Mascot, âm thanh, icon
│   └── src/
│       ├── app/              # Pages & Routing (/, /auth, /dashboard, /gmail, /placement-test, /practice/[mode])
│       ├── components/       # UI Components (HanaChatbot, ReviveMiniGames, LevelPlayModal, StudyScheduleModal...)
│       ├── hooks/            # Custom React Hooks
│       └── services/         # API client gọi về Backend
│
├── backend/                  # Node.js + Express + Prisma ORM
│   ├── prisma/               # Database schema & seed data (1.000 levels OpenJLPT)
│   └── src/                  # Config, controllers, middlewares, routes và services
│
├── tests/                    # Bộ test tự động (Jest + Supertest) & tài liệu testcases
│
├── docs/                     # Tài liệu thiết kế, đặc tả nhân vật và hướng dẫn cấu hình API
│   ├── API_ENV_SETUP.md      # Hướng dẫn chi tiết lấy API key & cấu hình .env
│   └── CHARACTER_DESIGN_SPEC.md
│
├── .gitignore
└── README.md
```

---

## 🚀 Các bước bắt đầu

1. Xem hướng dẫn chuẩn bị API & biến môi trường tại [`docs/API_ENV_SETUP.md`](./docs/API_ENV_SETUP.md).
2. Copy `.env.example` thành `.env` (ở `backend/`) và `.env.local` (ở `frontend/`).
3. Chạy Backend (`npm run dev` ở `backend/`) và Frontend (`npm run dev` ở `frontend/`).

Frontend và Backend đều dùng JavaScript; các trang Frontend dùng JSX trong file `.js` / `.jsx` theo cấu hình mặc định của Next.js.

### Bài học và cây 1.000 level

Backend có 1.000 level từ N5 đến N1 và kho câu hỏi OpenJLPT để tạo lượt chơi 5–10 câu thay đổi theo từng level (kèm 4 Mini Games hồi sinh khi thua). Với database hiện có, chạy trong thư mục `backend/`:

```bash
npm run prisma:generate
npm run prisma:db:push
npm run prisma:seed
```

#### Nguồn và giấy phép dữ liệu

Kho từ vựng N5–N1 được lấy từ [OpenJLPT](https://github.com/evanclan/OpenJLPT), gồm dữ liệu JMdict/EDRDG, danh sách JLPT cộng đồng của Jonathan Waller và ví dụ Tatoeba. Tệp nguồn cùng `NOTICE.md` và `LICENSE` được giữ tại `backend/prisma/data/openjlpt/`; dữ liệu OpenJLPT dùng giấy phép CC BY-SA 4.0. Level JLPT là phân loại cộng đồng tham khảo.

Mỗi câu trả lời được lưu theo tài khoản trong bảng `LearningAttempt`, gồm câu hỏi, lựa chọn người chơi, đáp án chuẩn và kết quả đúng/sai.

---

## Sơ đồ cấu trúc và luồng màn hình

Xem [docs/PROJECT_STRUCTURE_AND_FLOWS.md](./docs/PROJECT_STRUCTURE_AND_FLOWS.md) để rà cây thư mục, luồng trang chủ → thử sức → auth → dashboard, quan hệ frontend/API/database và kế hoạch các phần mở rộng.

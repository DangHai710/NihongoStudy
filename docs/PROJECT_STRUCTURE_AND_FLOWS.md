# Cấu trúc và luồng NihongoStudy

Tài liệu này mô tả trạng thái hiện tại của mã nguồn để rà soát trước khi tiếp tục phát triển. Các sơ đồ tách luồng đang chạy khỏi phần chưa nối để tránh nhầm kế hoạch với chức năng đã hoàn tất.

## Cây cấu trúc dự án

```text
nihongo-study/
├── frontend/                         # Next.js App Router, giao diện người học
│   └── src/
│       ├── app/
│       │   ├── page.js                # Cổng vào: kiểm tra phiên và điều hướng
│       │   ├── auth/
│       │   │   ├── page.js            # Đăng nhập, đăng ký, OTP
│       │   │   └── callback/page.js   # Nhận token sau Google OAuth
│       │   ├── onboarding/page.jsx    # Mục tiêu, trình độ, lịch học
│       │   ├── placement-test/page.tsx# Bài kiểm tra xếp lớp tùy chọn
│       │   ├── tree/page.tsx          # Cây 1.000 level và tiến độ
│       │   ├── gmail/page.js          # Công cụ Gmail riêng
│       │   └── dashboard/page.js      # URL tương thích cũ, redirect sang /tree
│       ├── components/                # Hana/Mochi, chatbot và nền giao diện
│       └── services/api.js            # Client gọi backend và gắn JWT
│
├── backend/
│   ├── src/
│   │   ├── app.js                     # CORS, middleware và mount API routes
│   │   ├── routes/                    # auth, user, placement, learning, gmail, chat
│   │   ├── controllers/               # Xử lý HTTP và phản hồi
│   │   ├── services/                  # Auth, Gmail và Gemini
│   │   ├── middlewares/               # Xác thực JWT
│   │   └── config/prisma.js            # Kết nối SQLite/Prisma
│   └── prisma/
│       ├── schema.prisma              # User, tiến độ, bài học, câu hỏi, lịch sử
│       ├── seed.js                    # Nạp từ vựng/câu hỏi vào 1.000 level
│       └── data/openjlpt/             # JSON nguồn và attribution/license
│
├── tests/                             # Kiểm thử backend và tài liệu test auth
├── docs/                              # Cấu hình API, thiết kế nhân vật, sơ đồ này
└── README.md                          # Hướng dẫn chạy và dữ liệu học tập
```

## Đường đi màn hình

```mermaid
flowchart TD
    Start["Mở /"] --> HasToken{"Có JWT trong localStorage?"}
    HasToken -- "Chưa" --> Auth["/auth"]
    HasToken -- "Có" --> GetMe["GET /api/auth/me"]
    GetMe -- "401: phiên hết hạn" --> ClearToken["Xóa token"] --> Auth
    GetMe -- "Lỗi backend khác" --> AuthBackend["/auth?error=backend_unavailable"]
    GetMe -- "onboardingCompleted = false" --> Onboarding["/onboarding"]
    GetMe -- "onboardingCompleted = true" --> Tree["/tree"]

    Auth -- "Đăng nhập / OTP" --> LoginAPI["POST /api/auth/login hoặc /verify-otp"]
    LoginAPI -- "Sai thông tin / lỗi" --> Auth
    LoginAPI -- "Thành công, chưa onboard" --> Onboarding
    LoginAPI -- "Thành công, đã onboard" --> Tree
    Auth -- "Google OAuth" --> GoogleBackend["/api/auth/google"] --> Callback["/auth/callback?token=..."]
    Callback --> GetMe

    Onboarding -- "Lưu cài đặt thành công" --> SaveOnboarding["PATCH /api/user/onboarding"]
    SaveOnboarding --> PlacementChoice{"Chọn kiểm tra đầu vào?"}
    PlacementChoice -- "Có" --> Placement["/placement-test?level=N..."] --> Tree
    PlacementChoice -- "Bỏ qua" --> Tree
    SaveOnboarding -- "Lỗi lưu" --> OnboardingError["Hiện lỗi, giữ người dùng ở onboarding"]

    Tree --> TreeAPI["GET /api/user/tree"]
    TreeAPI -- "200" --> ShowTree["Hiện cây, progress và placement history"]
    TreeAPI -- "401" --> ClearToken
    TreeAPI -- "Lỗi khác" --> TreeError["Hiện lỗi và nút thử lại; không xóa JWT"]
    Tree -- "Mở Gmail" --> Gmail["/gmail"]
    Legacy["/dashboard"] --> Tree
```

## Quan hệ frontend, API và dữ liệu

```mermaid
flowchart LR
    subgraph Web["Frontend"]
      AuthUI["/auth"]
      OnboardUI["/onboarding"]
      PlacementUI["/placement-test"]
      TreeUI["/tree"]
      GmailUI["/gmail"]
      ApiClient["services/api.js"]
    end

    subgraph Server["Backend API"]
      AuthRoutes["/api/auth"]
      UserRoutes["/api/user"]
      PlacementRoutes["/api/placement"]
      LearningRoutes["/api/learning"]
      GmailRoutes["/api/gmail"]
      ChatRoutes["/api/chat"]
    end

    subgraph Data["Prisma / SQLite"]
      User[(User)]
      OTP[(OtpCode)]
      LevelProgress[(LevelProgress)]
      PlacementAttempt[(PlacementAttempt)]
      LearningLevel[(LearningLevel)]
      LearningQuestion[(LearningQuestion)]
      UserLevelProgress[(UserLevelProgress)]
      LearningAttempt[(LearningAttempt)]
      ChatMessage[(ChatMessage)]
    end

    AuthUI --> ApiClient --> AuthRoutes
    OnboardUI --> ApiClient --> UserRoutes
    PlacementUI --> ApiClient --> PlacementRoutes
    TreeUI --> ApiClient --> UserRoutes
    GmailUI --> ApiClient --> GmailRoutes
    AuthRoutes --> User
    AuthRoutes --> OTP
    UserRoutes --> User
    UserRoutes --> LevelProgress
    UserRoutes --> PlacementAttempt
    PlacementRoutes --> User
    PlacementRoutes --> PlacementAttempt
    LearningRoutes --> LearningLevel
    LearningRoutes --> LearningQuestion
    LearningRoutes --> UserLevelProgress
    LearningRoutes --> LearningAttempt
    ChatRoutes --> ChatMessage
    User --> OTP
    User --> LevelProgress
    User --> PlacementAttempt
    User --> UserLevelProgress
    User --> LearningAttempt
    LearningLevel --> LearningQuestion
    LearningLevel --> UserLevelProgress
    LearningLevel --> LearningAttempt
    LearningQuestion --> LearningAttempt
```

## Rà soát kế hoạch và phần còn lại

| Phần | Trạng thái hiện tại | Ghi chú |
|---|---|---|
| Đăng nhập, đăng ký, OTP, Google callback | Đã có | Backend trả `user.onboardingCompleted`; frontend chọn onboarding hoặc tree. |
| Onboarding | Đã có | Trang dùng JSX thuần; lưu qua `PATCH /api/user/onboarding`; kiểm tra đầu vào là tùy chọn. Lỗi lưu hiện được giữ lại trên màn hình để người dùng thử lại. |
| Cây 1.000 level | Đã có giao diện/API tiến độ | `/tree` lấy `LevelProgress` và `PlacementAttempt` qua `/api/user/tree`. |
| Bài học, ngân hàng câu hỏi, lịch sử sai | Backend đã có, chưa nối vào cây hiện tại | `/api/learning` dùng `LearningLevel`, `LearningQuestion`, `UserLevelProgress`, `LearningAttempt`; nút bắt đầu trong popup cây hiện vẫn là placeholder. |
| Gmail và chatbot | Có route riêng/API | Gmail ở `/gmail`; chatbot dùng API chat. |
| Dashboard | Đã bỏ giao diện | `/dashboard` chỉ redirect `/tree` để giữ bookmark cũ. |

### Thứ tự công việc đề xuất

1. Hoàn tất luồng route và lỗi phiên (đã chỉnh xử lý; cần xác nhận lại runtime sau khi giải quyết xung đột tiến trình Next.js).
2. Nối popup level trên cây với API `/api/learning/levels/:id` và `/submit` để dùng đúng ngân hàng câu hỏi.
3. Chọn một mô hình tiến độ thống nhất: hiện `LevelProgress` phục vụ cây cũ, còn `UserLevelProgress` phục vụ API học mới.
4. Sau khi luồng học hoạt động, rà tiếp nội dung các mini game, chatbot và thông báo theo kế hoạch sản phẩm.

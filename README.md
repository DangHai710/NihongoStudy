# ðŸ¼ NihongoStudy (ã«ã»ã‚“ã”ã‚¹ã‚¿ãƒ‡ã‚£)

á»¨ng dá»¥ng web há»c tiáº¿ng Nháº­t theo phong cÃ¡ch **gamification** (báº£n Ä‘á»“ cÃ¢y zigzag 1000 level tÆ°Æ¡ng tá»± Candy Crush), tÃ­ch há»£p Ä‘áº§y Ä‘á»§ cÃ¡c Web Services API:

- **Google Auth (OAuth2)**: ÄÄƒng nháº­p nhanh báº±ng tÃ i khoáº£n Google.
- **Gmail API**: Gá»­i & nháº­n mÃ£ OTP xÃ¡c thá»±c Ä‘Äƒng kÃ½, gá»­i email nháº¯c nhá»Ÿ há»c táº­p theo khung giá».
- **Gemini API**: Chatbot AI **Hana-sensei** giáº£i thÃ­ch tá»« vá»±ng, ngá»¯ phÃ¡p, Kanji 24/7 (cÃ³ kiá»ƒm soÃ¡t khÃ´ng tiáº¿t lá»™ Ä‘Ã¡p Ã¡n khi Ä‘ang thi/chÆ¡i).
- **NgÃ¢n LÆ°á»£ng API (Sandbox)**: Thanh toÃ¡n nÃ¢ng cáº¥p gÃ³i há»c / má»Ÿ khÃ³a bÃ i nÃ¢ng cao (N4â€“N1).
- **Web Push API**: Nháº¯c nhá»Ÿ há»c táº­p trÃªn desktop & mobile PWA.

---

## ðŸ“ Cáº¥u trÃºc thÆ° má»¥c dá»± Ã¡n

```text
ihongo-study/
â”œâ”€â”€ frontend/                 # Next.js 14 (App Router) + Tailwind CSS + Phaser.js
â”‚   â”œâ”€â”€ public/assets/        # HÃ¬nh áº£nh Mascot (Mochi, Hana-sensei), Ã¢m thanh, icon
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ app/              # Pages & Routing (Auth, Onboarding, Tree, Tests, Shop)
â”‚       â”œâ”€â”€ components/       # UI Components (TreeMap, Chatbot, LevelPopup, ...)
â”‚       â”œâ”€â”€ games/            # 4 Mini Games há»“i sinh (Minesweeper, Match, WordSearch, Claw)
â”‚       â”œâ”€â”€ hooks/            # Custom React Hooks
â”‚       â””â”€â”€ services/         # API client gá»i vá» Backend
â”‚
â”œâ”€â”€ backend/                  # Node.js + Express + Prisma ORM
â”‚   â”œâ”€â”€ prisma/               # Database schema & seed data (1000 levels, 500 free tests)
â”‚   â””â”€â”€ src/                  # Config, controllers, middlewares, routes vÃ  services
â”‚
â”œâ”€â”€ docs/                     # TÃ i liá»‡u thiáº¿t káº¿ vÃ  hÆ°á»›ng dáº«n cáº¥u hÃ¬nh API
â”‚   â””â”€â”€ API_ENV_SETUP.md      # HÆ°á»›ng dáº«n chi tiáº¿t láº¥y API key & cáº¥u hÃ¬nh .env
â”‚
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

---

## ðŸš€ CÃ¡c bÆ°á»›c báº¯t Ä‘áº§u

1. Xem hÆ°á»›ng dáº«n chuáº©n bá»‹ API & biáº¿n mÃ´i trÆ°á»ng táº¡i [`docs/API_ENV_SETUP.md`](./docs/API_ENV_SETUP.md).
2. Copy `.env.example` thÃ nh `.env` (á»Ÿ `backend/`) vÃ  `.env.local` (á»Ÿ `frontend/`).
3. Khá»Ÿi táº¡o mÃ£ nguá»“n tá»«ng pháº§n theo lá»™ trÃ¬nh.

Frontend vÃ  backend hiá»‡n dÃ¹ng JavaScript; cÃ¡c trang frontend dÃ¹ng JSX trong file `.js` theo cáº¥u hÃ¬nh máº·c Ä‘á»‹nh cá»§a Next.js.

### BÃ i há»c vÃ  cÃ¢y 1.000 level

Backend cÃ³ 1.000 level tá»« N5 Ä‘áº¿n N1 vÃ  kho 15.622 cÃ¢u há»i Ä‘á»ƒ táº¡o lÆ°á»£t chÆ¡i thay Ä‘á»•i theo tá»«ng level. Vá»›i database hiá»‡n cÃ³, cháº¡y trong thÆ° má»¥c `backend/`:

```bash
npm run prisma:generate
npm run prisma:learning-migrate
npm run prisma:seed
```

Migration há»c táº­p chá»‰ thÃªm báº£ng má»›i, giá»¯ láº¡i dá»¯ liá»‡u ngÆ°á»i dÃ¹ng vÃ  cÃ¡c báº£ng cÅ©. ÄÄƒng nháº­p rá»“i má»Ÿ `/tree` Ä‘á»ƒ chá»n level, há»c tá»« vá»±ng, lÃ m cÃ¢u há»i tráº¯c nghiá»‡m, chÆ¡i láº¡i vá»›i cÃ¢u khÃ¡c vÃ  xem lá»‹ch sá»­ cÃ¢u tráº£ lá»i Ä‘Ãºng/sai.

#### Nguá»“n vÃ  giáº¥y phÃ©p dá»¯ liá»‡u

Kho tá»« vá»±ng N5â€“N1 Ä‘Æ°á»£c láº¥y tá»« [OpenJLPT](https://github.com/evanclan/OpenJLPT), gá»“m dá»¯ liá»‡u JMdict/EDRDG, danh sÃ¡ch JLPT cá»™ng Ä‘á»“ng cá»§a Jonathan Waller vÃ  vÃ­ dá»¥ Tatoeba. Tá»‡p nguá»“n cÃ¹ng `NOTICE.md` vÃ  `LICENSE` Ä‘Æ°á»£c giá»¯ táº¡i `backend/prisma/data/openjlpt/`; dá»¯ liá»‡u OpenJLPT dÃ¹ng giáº¥y phÃ©p CC BY-SA 4.0. Level JLPT lÃ  phÃ¢n loáº¡i cá»™ng Ä‘á»“ng tham kháº£o, khÃ´ng pháº£i danh sÃ¡ch chÃ­nh thá»©c: Ä‘Æ¡n vá»‹ tá»• chá»©c JLPT khÃ´ng cÃ´ng bá»‘ danh sÃ¡ch tá»« vá»±ng/kanji/ngá»¯ phÃ¡p chÃ­nh thá»©c hiá»‡n hÃ nh. NghÄ©a vÃ  vÃ­ dá»¥ trong bá»™ nguá»“n lÃ  tiáº¿ng Anh.

Má»—i cÃ¢u tráº£ lá»i Ä‘Æ°á»£c lÆ°u theo tÃ i khoáº£n trong báº£ng `LearningAttempt`, gá»“m cÃ¢u há»i, lá»±a chá»n ngÆ°á»i chÆ¡i, Ä‘Ã¡p Ã¡n chuáº©n vÃ  káº¿t quáº£ Ä‘Ãºng/sai. Lá»‹ch sá»­ hiá»ƒn thá»‹ táº¡i cây học tập vÃ  cÃ³ thá»ƒ lá»c riÃªng cÃ¢u sai.



## Sơ đồ cấu trúc và luồng màn hình

Xem [docs/PROJECT_STRUCTURE_AND_FLOWS.md](./docs/PROJECT_STRUCTURE_AND_FLOWS.md) để rà cây thư mục, luồng auth → onboarding → tree, quan hệ frontend/API/database và kế hoạch các phần đang chờ nối.

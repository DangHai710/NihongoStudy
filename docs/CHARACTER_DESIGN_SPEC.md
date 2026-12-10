# 🎨 Đặc tả Nhân vật đại diện — NihongoStudy

Tài liệu mô tả chi tiết tạo hình 2 nhân vật đại diện dùng cho **Figma Design** và **Frontend UI** của NihongoStudy.

---

## 1. 👩‍🏫 Hana-sensei (Nhân vật hướng dẫn & Trợ lý AI)

- **Vai trò:** Người đồng hành giới thiệu trang web (Landing 1–3), trợ lý giải thích tiếng Nhật (Chatbot Gemini).
- **Ngoại hình & Tóc (theo ảnh mẫu):**
  - Cô gái Việt Nam dịu dàng, thanh lịch.
  - **Tóc đen dày, rẽ ngôi giữa**, có 2 lọn tóc mái buông nhẹ hai bên má, **búi gọn phía sau kèm cụm hoa trắng cài bên búi tóc**.
- **Trang phục:**
  - **Áo dài truyền thống dáng suông màu trắng kem / trắng ngà (`#FFFDF5`)**, cổ tròn viền nhẹ, **tay áo lỡ hơi loe**, xẻ tà dài lộ **quần lụa đỏ sẫm (`#881337`)** bên dưới.
- **Phụ kiện & Dáng đứng:**
  - Một tay đưa nhẹ trước ngực **cầm chiếc quạt tròn nan tre màu kem có tua rua** (lắc nhẹ dịu dàng).
  - Tay còn lại buông tự nhiên, đeo vòng tay nhỏ.

---

## 2. 🐼 Mochi (Gấu trúc Chibi Full-body — Đứng bên phải Hana)

- **Vai trò:** Logo đại diện website, bạn đồng hành trên Cây học Zigzag và trong các mini game.
- **Vị trí & Tỉ lệ:**
  - Hiển thị **đầy đủ thân mình (Full-body Chibi)**: đầu tròn to, thân mập mạp, 2 tay và 2 chân đứng vững trên mặt đất **ở bên phải cạnh Hana**.
  - Đội chiếc mũ học sinh Nhật (Gakuran cap) màu xanh navy (`#1A237E`), tay phải ôm quyển sách chữ `あ`, tay trái vẫy chào.
- **Chuỗi hoạt ảnh (Animation Sequence):**
  1. **`mochiWalkIn` (0s → 1.6s):** Chú gấu trúc đi bộ lạch bạch từ **phải sang trái** (`translateX(95px)` → `0px`) với nhịp nhún người sang hai bên rồi đứng lại ngay cạnh Hana ở bên phải.
  2. **`mochiIdleBounce` (sau 1.6s, lặp vô hạn):** Nhún nhẹ thân người tại chỗ.
  3. **`mochiWaveArm` (sau 1.7s, lặp vô hạn):** Vẫy tay trái chào người dùng liên tục.
  4. **`mochiBubblePop` (1.55s):** Bong bóng thoại *"よろしく！ 🐼"* hiện ra ngay phía trên Mochi.

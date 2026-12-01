# 🎨 Đặc tả Nhân vật đại diện — NihongoStudy

Tài liệu mô tả chi tiết tạo hình 2 nhân vật đại diện dùng cho **Figma Design** và **Frontend UI** của NihongoStudy.

---

## 1. 👩‍🏫 Hana-sensei (Nhân vật hướng dẫn & Trợ lý AI)

- **Vai trò:** Người đồng hành giới thiệu trang web (Landing 1–3), trợ lý giải thích tiếng Nhật (Chatbot Gemini).
- **Trang phục:** **Áo dài truyền thống Việt Nam màu trắng tinh khôi (`#FFFFFF`)**, cổ cao thanh lịch, có đường viền xanh ngọc nhẹ (`#A8F0C6`) và họa tiết hoa sen nhỏ ở ngực áo.
- **Ngoại hình:**
  - Cô gái trẻ Việt Nam thân thiện, nụ cười ấm áp.
  - Tóc đen dài buông tự nhiên, cài kẹp tóc hình hoa sen trắng viền xanh lá (`#2ECC71`).
  - Một tay ôm quyển sách giáo trình tiếng Nhật (bìa xanh dương `#3498DB`, chữ `日`), tay còn lại vẫy chào người học.
- **Các trạng thái (Poses) cần thiết kế trong Figma:**
  1. `Hana_Welcome` (Landing 1): Đứng chào toàn thân, có Mochi ngồi trên đầu.
  2. `Hana_Explain` (Chatbot): Bán thân, giơ tay giải thích từ vựng/Kanji.
  3. `Hana_Encourage` (Pass level): Giơ ngón cái cổ vũ.
  4. `Hana_Comfort` (Fail level/Placement): An ủi nhẹ nhàng, khuyên ôn tập.

---

## 2. 🐼 Mochi (Gấu trúc Chibi — Logo & Bạn đồng hành trong Game)

- **Vai trò:** Logo đại diện website, nhân vật đứng cạnh chặng đang học trên Cây học Zigzag, nhân vật phụ trong 4 mini game hồi sinh.
- **Kích thước & Tỉ lệ khi ngồi trên đầu Hana (Landing 1):**
  - **Nhỏ hơn** đáng kể so với kích thước đầu của Hana (~45–50% chiều rộng đầu Hana) để tạo cảm giác nhẹ nhàng, đáng yêu, cân đối.
  - **Hiển thị đầy đủ thân mình (Full-body Chibi):** Không chỉ là cái đầu tròn, mà gồm đủ **đầu tròn to + thân mình mập mạp + dải đen ngang vai + 2 tay ngắn (1 tay vẫy, 1 tay ôm bụng) + 2 chân ngắn ngồi vắt vẻo lên đỉnh đầu Hana**.
- **Chi tiết đặc trưng:**
  - Lông trắng đen cổ điển, má ửng hồng nhẹ.
  - Đội chiếc mũ học sinh Nhật (Gakuran cap) nhỏ màu xanh navy (`#1A237E`) trên đỉnh đầu.
  - Speech bubble nhỏ cạnh bên: *"よろしく！"* (Rất vui được làm quen!).

---

## 3. 📐 Quy chuẩn bố cục trên Landing 1

- **Thứ tự layer (Z-index từ dưới lên):**
  1. Nền vòng tròn pastel xanh lá (`#E8FBF0`) & xanh dương (`#EBF5FB`).
  2. Tóc dài phía sau của Hana.
  3. Thân áo dài trắng + tay + sách của Hana.
  4. Đầu & tóc mái của Hana.
  5. **Mochi chibi full-body** ngồi thăng bằng trên đỉnh đầu Hana.
  6. Bong bóng thoại của Mochi (*"よろしく！"*) và Hana (*"Chào mừng bạn đến với NihongoStudy! 🌸"*).

'use client';

import React from 'react';

interface HanaMochiIllustrationProps {
  size?: 'sm' | 'md' | 'lg';
  showBubbles?: boolean;
}

/**
 * Minh họa SVG theo ảnh mẫu:
 * - Hana-sensei: Tóc đen búi cài hoa trắng (rẽ ngôi giữa có lọn mái dịu dàng),
 *   mặc áo dài trắng ngà tay lỡ xẻ tà lộ quần lụa đỏ sẫm, tay cầm quạt tròn có tua rua.
 * - Mochi: Chú gấu trúc chibi full-body có hoạt ảnh đi từ phải sang trái
 *   rồi đứng lại ở BÊN PHẢI cạnh Hana và vẫy tay chào.
 */
export function HanaMochiIllustration({
  size = 'lg',
  showBubbles = true,
}: HanaMochiIllustrationProps) {
  const scaleClass =
    size === 'sm' ? 'w-48 h-44' : size === 'md' ? 'w-60 h-56' : 'w-72 h-64';

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {showBubbles && (
        <div className="w-full flex justify-end pr-3 mb-1">
          <div className="animate-mochi-bubble bg-white text-[#1A6FA8] border border-[#AED6F1] text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
            よろしく！ 🐼
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 320 270"
        className={`${scaleClass} drop-shadow-md overflow-visible`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Nền sáng dịu phía sau */}
        <ellipse cx="145" cy="145" rx="115" ry="105" fill="#E8FBF0" opacity="0.75" />
        <ellipse cx="175" cy="155" rx="95" ry="85" fill="#EBF5FB" opacity="0.65" />

        {/* Bóng đổ dưới chân */}
        <ellipse cx="115" cy="252" rx="46" ry="7" fill="#CBD5E1" opacity="0.55" />
        <ellipse cx="222" cy="252" rx="34" ry="6" fill="#CBD5E1" opacity="0.55" />

        {/* ================= HANA-SENSEI (THEO ẢNH MẪU) ================= */}
        <g id="hana-character">
          {/* Búi tóc sau đầu + cụm hoa trắng cài bên phải đầu (như ảnh) */}
          <circle cx="139" cy="64" r="14" fill="#18181B" />
          {/* Cụm hoa trắng cài tóc */}
          <g transform="translate(133, 44)">
            <circle cx="6" cy="8" r="5.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="13" cy="12" r="5" fill="#FFFDF5" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="10" cy="18" r="4.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="6" cy="8" r="1.5" fill="#FBBF24" />
            <circle cx="13" cy="12" r="1.5" fill="#FBBF24" />
          </g>

          {/* Quần lụa đỏ sẫm lộ ở khe tà áo dài bên dưới */}
          <path
            d="M90 198 L140 198 L143 248 L87 248 Z"
            fill="#881337"
          />
          {/* Đường tách ống quần nhẹ */}
          <line x1="115" y1="205" x2="115" y2="248" stroke="#4C0519" strokeWidth="1.5" />

          {/* Tà áo dài trắng kem dài thướt tha */}
          <path
            d="M84 114 C88 103, 102 100, 115 100 C128 100, 142 103, 146 114 L156 242 C142 246, 128 245, 118 242 L116 196 L114 242 C102 245, 88 246, 74 242 Z"
            fill="#FFFDF5"
            stroke="#E5E0D0"
            strokeWidth="2"
          />
          {/* Tà trước chính giữa áo dài */}
          <path
            d="M92 110 C103 106, 127 106, 138 110 L144 244 C126 248, 104 248, 86 244 Z"
            fill="#FFFDF5"
            stroke="#E5E0D0"
            strokeWidth="1.8"
          />

          {/* Cổ tròn thanh lịch của áo dài */}
          <path
            d="M102 101 Q115 110 128 101"
            stroke="#D6CEB8"
            strokeWidth="2.5"
            fill="none"
          />

          {/* Cổ */}
          <rect x="108" y="88" width="14" height="16" rx="6" fill="#FDE2C8" />

          {/* Tay phải (bên phải ảnh) buông tự nhiên dịu dàng + vòng tay */}
          <path
            d="M138 112 C152 130, 158 152, 160 170 L143 172 C140 156, 136 138, 130 124 Z"
            fill="#FFFDF5"
            stroke="#E5E0D0"
            strokeWidth="1.8"
          />
          {/* Cẳng tay & bàn tay buông */}
          <path
            d="M148 171 L153 196"
            stroke="#FDE2C8"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Vòng tay nhỏ */}
          <ellipse cx="151" cy="186" rx="5" ry="2.2" stroke="#F472B6" strokeWidth="1.8" fill="none" />

          {/* Tay trái (bên trái ảnh) tay áo lỡ hơi loe đưa lên cầm quạt */}
          <path
            d="M90 112 C75 128, 70 148, 74 166 L94 164 C93 150, 96 134, 100 122 Z"
            fill="#FFFDF5"
            stroke="#E5E0D0"
            strokeWidth="1.8"
          />
          {/* Bàn tay cầm quạt */}
          <circle cx="96" cy="160" r="6" fill="#FDE2C8" />

          {/* Chiếc quạt tròn nan tre màu kem có tua rua (giống ảnh mẫu) */}
          <g className="animate-hana-fan">
            {/* Tua rua treo dưới cán quạt */}
            <line x1="94" y1="168" x2="90" y2="188" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="90" cy="190" r="2.2" fill="#D97706" />
            {/* Cán quạt */}
            <line x1="95" y1="164" x2="112" y2="144" stroke="#A16207" strokeWidth="3" strokeLinecap="round" />
            {/* Mặt quạt hình cánh hoa/tròn màu kem viền nâu */}
            <path
              d="M92 142 C82 128, 92 112, 110 112 C116 106, 130 108, 134 118 C144 122, 144 138, 132 144 C122 150, 102 150, 92 142 Z"
              fill="#FEF3C7"
              stroke="#78350F"
              strokeWidth="1.8"
            />
            {/* Nan quạt mảnh */}
            <line x1="108" y1="145" x2="104" y2="115" stroke="#D97706" strokeWidth="0.9" opacity="0.5" />
            <line x1="112" y1="145" x2="118" y2="113" stroke="#D97706" strokeWidth="0.9" opacity="0.5" />
            <line x1="116" y1="144" x2="132" y2="122" stroke="#D97706" strokeWidth="0.9" opacity="0.5" />
          </g>

          {/* ĐẦU & TÓC HANA (Đầy đặn tự nhiên, không bị hói) */}
          {/* Khối tóc đen tròn đầy trên đỉnh đầu */}
          <ellipse cx="115" cy="64" rx="28" ry="27" fill="#18181B" />

          {/* Khuôn mặt thanh tú */}
          <ellipse cx="115" cy="70" rx="22" ry="24" fill="#FDE2C8" />

          {/* Tóc mái rẽ ngôi giữa ôm nhẹ hai bên mặt + 2 lọn tóc mai dịu dàng */}
          <path
            d="M92 64 C92 44, 138 44, 138 64 C132 52, 120 48, 115 54 C110 48, 98 52, 92 64 Z"
            fill="#18181B"
          />
          {/* Hai lọn tóc mai rủ nhẹ hai bên má */}
          <path d="M94 58 C91 72, 93 84, 97 92" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M136 58 C139 72, 137 84, 133 92" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" fill="none" />

          {/* Má hồng dịu dàng */}
          <ellipse cx="102" cy="75" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="128" cy="75" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7" />

          {/* Đôi mắt dịu hiền nhìn hơi nghiêng */}
          <ellipse cx="106" cy="69" rx="2.6" ry="3.2" fill="#1E293B" />
          <ellipse cx="124" cy="69" rx="2.6" ry="3.2" fill="#1E293B" />
          <circle cx="107" cy="68" r="1" fill="#FFFFFF" />
          <circle cx="125" cy="68" r="1" fill="#FFFFFF" />

          {/* Nụ cười nhẹ nhàng */}
          <path
            d="M110 80 Q115 84 120 80"
            stroke="#E11D48"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* ================= MOCHI GẤU TRÚC CHIBI (ĐI TỪ PHẢI SANG TRÁI ĐỨNG BÊN PHẢI HANA) ================= */}
        {/* Đặt transform="translate(185, 148)" ở thẻ <g> ngoài cùng để CSS animation không ghi đè */}
        <g transform="translate(185, 148)">
          <g className="animate-mochi-walk">
            <g className="animate-mochi-idle">
              {/* Tai gấu trúc */}
            <circle cx="20" cy="18" r="8.5" fill="#1E293B" />
            <circle cx="56" cy="18" r="8.5" fill="#1E293B" />

            {/* Hai chân đứng vững trên mặt đất */}
            <ellipse cx="26" cy="96" rx="9" ry="7" fill="#1E293B" />
            <ellipse cx="50" cy="96" rx="9" ry="7" fill="#1E293B" />

            {/* Thân mình tròn mũm mĩm (Full body) */}
            <ellipse
              cx="38"
              cy="73"
              rx="22"
              ry="20"
              fill="#FFFFFF"
              stroke="#1E293B"
              strokeWidth="2.4"
            />
            {/* Dải đen ngang vai gấu trúc */}
            <path
              d="M19 64 C28 70, 48 70, 57 64"
              stroke="#1E293B"
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* Tay trái vẫy chào Hana & người dùng (có animation vẫy) */}
            <g className="animate-mochi-wave">
              <ellipse
                cx="12"
                cy="62"
                rx="6.5"
                ry="10"
                transform="rotate(-35 12 62)"
                fill="#1E293B"
              />
            </g>

            {/* Tay phải ôm quyển sách nhỏ */}
            <ellipse
              cx="63"
              cy="70"
              rx="6.5"
              ry="9.5"
              transform="rotate(20 63 70)"
              fill="#1E293B"
            />
            <rect x="52" y="68" width="14" height="17" rx="3" fill="#2ECC71" stroke="#1A9950" strokeWidth="1.4" />
            <text x="55.5" y="80" fill="#FFFFFF" fontSize="8" fontWeight="bold">あ</text>

            {/* Đầu chibi to tròn */}
            <ellipse
              cx="38"
              cy="34"
              rx="25"
              ry="22"
              fill="#FFFFFF"
              stroke="#1E293B"
              strokeWidth="2.4"
            />

            {/* Mũ học sinh Nhật nhỏ trên đầu Mochi */}
            <path d="M24 14 L52 14 L49 7 L27 7 Z" fill="#1A237E" />
            <rect x="21" y="13" width="34" height="4" rx="2" fill="#0F172A" />

            {/* Quầng mắt gấu trúc */}
            <ellipse
              cx="28"
              cy="34"
              rx="6.5"
              ry="8"
              transform="rotate(-12 28 34)"
              fill="#1E293B"
            />
            <ellipse
              cx="48"
              cy="34"
              rx="6.5"
              ry="8"
              transform="rotate(12 48 34)"
              fill="#1E293B"
            />
            {/* Mắt long lanh */}
            <circle cx="29" cy="32.5" r="2.3" fill="#FFFFFF" />
            <circle cx="47" cy="32.5" r="2.3" fill="#FFFFFF" />

            {/* Mũi & miệng chibi */}
            <ellipse cx="38" cy="40" rx="3" ry="2" fill="#1E293B" />
            <path
              d="M34 44 Q38 47.5 42 44"
              stroke="#1E293B"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />

            {/* Má hồng chibi */}
            <ellipse cx="19" cy="40" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.85" />
            <ellipse cx="57" cy="40" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.85" />
            </g>
          </g>
        </g>
      </svg>

      {showBubbles && (
        <div className="mt-2 gradient-brand text-white text-xs font-semibold px-4 py-1.5 rounded-2xl shadow-md">
          &ldquo;Chào mừng bạn đến với NihongoStudy! 🌸&rdquo;
        </div>
      )}
    </div>
  );
}

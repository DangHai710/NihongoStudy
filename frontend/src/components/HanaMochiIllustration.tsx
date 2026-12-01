'use client';

import React from 'react';

interface HanaMochiIllustrationProps {
  size?: 'sm' | 'md' | 'lg';
  showBubbles?: boolean;
}

/**
 * Minh họa SVG: Hana-sensei mặc áo dài trắng + Gấu trúc chibi Mochi đầy đủ thân mình ngồi trên đầu.
 */
export function HanaMochiIllustration({
  size = 'lg',
  showBubbles = true,
}: HanaMochiIllustrationProps) {
  const scaleClass =
    size === 'sm' ? 'w-32 h-40' : size === 'md' ? 'w-44 h-56' : 'w-56 h-72';

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {showBubbles && (
        <div className="mb-1 bg-white text-[#1A6FA8] border border-[#AED6F1] text-[11px] font-bold px-3 py-1 rounded-full shadow-sm animate-bounce">
          よろしく！ 🐼
        </div>
      )}

      <svg
        viewBox="0 0 220 280"
        className={`${scaleClass} drop-shadow-md overflow-visible`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Soft aura behind Hana */}
        <circle cx="110" cy="175" r="82" fill="#E8FBF0" opacity="0.85" />
        <circle cx="110" cy="175" r="68" fill="#EBF5FB" opacity="0.7" />

        {/* ================= HANA-SENSEI (ÁO DÀI TRẮNG) ================= */}
        {/* Tóc dài phía sau */}
        <path
          d="M72 108 C65 140, 62 185, 68 220 L152 220 C158 185, 155 140, 148 108 Z"
          fill="#1F2937"
        />

        {/* Cổ */}
        <rect x="102" y="138" width="16" height="16" rx="6" fill="#FDE2C8" />

        {/* Tà áo dài trắng (thân trên & tà dưới) */}
        <path
          d="M78 156 C82 148, 96 146, 110 146 C124 146, 138 148, 142 156 L154 252 C136 258, 84 258, 66 252 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        {/* Cổ áo dài cao thanh lịch */}
        <path
          d="M99 144 L121 144 L123 153 C114 156, 106 156, 97 153 Z"
          fill="#FFFFFF"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
        {/* Đường viền xanh ngọc nhẹ trên áo dài trắng */}
        <path
          d="M110 155 L110 250"
          stroke="#A8F0C6"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        {/* Họa tiết hoa sen nhỏ tinh tế trên ngực áo */}
        <circle cx="126" cy="172" r="3" fill="#A8F0C6" />
        <circle cx="122" cy="175" r="2.2" fill="#AED6F1" />
        <circle cx="130" cy="175" r="2.2" fill="#AED6F1" />

        {/* Tay trái cầm sách Nhật ngữ */}
        <path
          d="M80 158 C65 170, 64 190, 76 198"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M80 158 C65 170, 64 190, 76 198"
          stroke="#CBD5E1"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Quyển sách nhỏ */}
        <rect
          x="60"
          y="186"
          width="24"
          height="30"
          rx="4"
          transform="rotate(-10 60 186)"
          fill="#3498DB"
          stroke="#1A6FA8"
          strokeWidth="1.5"
        />
        <text
          x="66"
          y="206"
          fill="#FFFFFF"
          fontSize="10"
          fontWeight="bold"
          transform="rotate(-10 60 186)"
        >
          日
        </text>

        {/* Tay phải vẫy chào */}
        <path
          d="M140 158 C156 150, 168 136, 166 122"
          stroke="#FFFFFF"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M140 158 C156 150, 168 136, 166 122"
          stroke="#CBD5E1"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="166" cy="120" r="6" fill="#FDE2C8" />

        {/* Khuôn mặt Hana */}
        <ellipse cx="110" cy="114" rx="28" ry="30" fill="#FDE2C8" />
        {/* Má hồng */}
        <ellipse cx="92" cy="120" rx="5" ry="2.8" fill="#FDA4AF" opacity="0.7" />
        <ellipse cx="128" cy="120" rx="5" ry="2.8" fill="#FDA4AF" opacity="0.7" />
        {/* Mắt */}
        <ellipse cx="98" cy="112" rx="3.2" ry="4" fill="#1E293B" />
        <ellipse cx="122" cy="112" rx="3.2" ry="4" fill="#1E293B" />
        <circle cx="99.2" cy="110.5" r="1.2" fill="#FFFFFF" />
        <circle cx="123.2" cy="110.5" r="1.2" fill="#FFFFFF" />
        {/* Miệng cười thân thiện */}
        <path
          d="M103 124 Q110 130 117 124"
          stroke="#E11D48"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {/* Tóc mái Hana */}
        <path
          d="M80 108 C82 82, 138 82, 140 108 C132 95, 118 92, 110 98 C102 92, 88 95, 80 108 Z"
          fill="#1F2937"
        />
        {/* Kẹp tóc hoa sen trắng */}
        <circle cx="134" cy="96" r="4.5" fill="#FFFFFF" stroke="#2ECC71" strokeWidth="1.5" />

        {/* ================= MOCHI CHIBI FULL-BODY (NHỎ NGỒI TRÊN ĐẦU HANA) ================= */}
        <g transform="translate(82, 18)">
          {/* Tai gấu trúc */}
          <circle cx="14" cy="14" r="6.5" fill="#1E293B" />
          <circle cx="42" cy="14" r="6.5" fill="#1E293B" />

          {/* Thân mình tròn mũm mĩm (Full body nhỏ gọn) */}
          <ellipse
            cx="28"
            cy="46"
            rx="15"
            ry="13"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2"
          />
          {/* Dải đen ngang vai gấu trúc */}
          <path
            d="M15 41 C20 45, 36 45, 41 41"
            stroke="#1E293B"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Hai chân ngắn ngồi vắt vẻo trên đầu Hana */}
          <ellipse cx="18" cy="57" rx="5.5" ry="4.5" fill="#1E293B" />
          <ellipse cx="38" cy="57" rx="5.5" ry="4.5" fill="#1E293B" />
          <circle cx="18" cy="57.5" r="2" fill="#FDA4AF" opacity="0.6" />
          <circle cx="38" cy="57.5" r="2" fill="#FDA4AF" opacity="0.6" />

          {/* Tay trái vẫy & tay phải ôm bụng */}
          <ellipse
            cx="10"
            cy="42"
            rx="4.5"
            ry="6.5"
            transform="rotate(-28 10 42)"
            fill="#1E293B"
          />
          <ellipse
            cx="45"
            cy="45"
            rx="4.5"
            ry="6"
            transform="rotate(20 45 45)"
            fill="#1E293B"
          />

          {/* Đầu chibi to tròn */}
          <ellipse
            cx="28"
            cy="25"
            rx="18"
            ry="15.5"
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="2"
          />
          {/* Mũ học sinh Nhật nhỏ trên đầu Mochi */}
          <path d="M18 11 L38 11 L36 6 L20 6 Z" fill="#1A237E" />
          <rect x="16" y="10" width="24" height="3" rx="1.5" fill="#0F172A" />

          {/* Quầng mắt gấu trúc */}
          <ellipse
            cx="21"
            cy="25"
            rx="4.5"
            ry="5.5"
            transform="rotate(-12 21 25)"
            fill="#1E293B"
          />
          <ellipse
            cx="35"
            cy="25"
            rx="4.5"
            ry="5.5"
            transform="rotate(12 35 25)"
            fill="#1E293B"
          />
          {/* Mắt long lanh */}
          <circle cx="21.5" cy="24" r="1.7" fill="#FFFFFF" />
          <circle cx="34.5" cy="24" r="1.7" fill="#FFFFFF" />
          {/* Mũi & miệng chibi */}
          <ellipse cx="28" cy="29" rx="2.2" ry="1.5" fill="#1E293B" />
          <path
            d="M25.5 31.5 Q28 33.5 30.5 31.5"
            stroke="#1E293B"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Má hồng chibi */}
          <ellipse cx="15" cy="29" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="41" cy="29" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.85" />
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

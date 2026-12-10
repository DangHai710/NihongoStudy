'use client';

import React from 'react';

/**
 * Background Rừng Tre Trong Xanh (Arashiyama style) đung đưa nhẹ nhàng trước gió
 * dùng chung cho toàn bộ các trang của NihongoStudy.
 */
export function BambooForestBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-gradient-to-b from-[#DFF7EC] via-[#EEFBF6] to-[#E3F3FD] dark:from-slate-950 dark:via-[#0b251c] dark:to-slate-900 transition-colors duration-300"
    >
      {/* Ánh nắng dịu xuyên qua rừng tre */}
      <div className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-white/55 blur-3xl" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-[#A8F0C6]/35 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#AED6F1]/35 blur-3xl" />

      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full opacity-90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Lớp tre xa (mờ nhẹ tạo chiều sâu) */}
        <g opacity="0.28" className="animate-bamboo-slow">
          {[110, 260, 420, 980, 1140, 1310].map((x, idx) => (
            <g key={`far-${x}`} transform={`translate(${x}, 0)`}>
              <rect x="0" y="0" width="14" height="900" fill="#2ECC71" />
              {[120, 270, 430, 590, 750].map((y) => (
                <rect key={y} x="-2" y={y} width="18" height="4" rx="2" fill="#1A9950" />
              ))}
              <ellipse
                cx={idx % 2 === 0 ? -24 : 36}
                cy={160 + idx * 35}
                rx="32"
                ry="8"
                transform={idx % 2 === 0 ? 'rotate(-20 -24 160)' : 'rotate(20 36 160)'}
                fill="#2ECC71"
              />
              <ellipse
                cx={idx % 2 === 0 ? 34 : -22}
                cy={320 + idx * 25}
                rx="28"
                ry="7"
                transform={idx % 2 === 0 ? 'rotate(18 34 320)' : 'rotate(-18 -22 320)'}
                fill="#1ABC9C"
              />
            </g>
          ))}
        </g>

        {/* Lớp tre gần bên trái (đung đưa nhẹ) */}
        <g opacity="0.55" className="animate-bamboo-gentle">
          {/* Thân tre 1 */}
          <g transform="translate(48, 0)">
            <rect x="0" y="0" width="22" height="900" fill="#27AE60" />
            <rect x="4" y="0" width="6" height="900" fill="#58D68D" opacity="0.55" />
            {[110, 260, 410, 560, 710, 840].map((y) => (
              <rect key={y} x="-3" y={y} width="28" height="5" rx="2.5" fill="#145A32" opacity="0.55" />
            ))}
            {/* Nhánh lá tre */}
            <path d="M22 140 Q70 120 115 145 Q70 148 22 145 Z" fill="#2ECC71" />
            <path d="M22 145 Q65 155 102 180 Q60 172 22 150 Z" fill="#1ABC9C" />
            <path d="M22 380 Q75 355 122 382 Q75 390 22 385 Z" fill="#2ECC71" />
          </g>

          {/* Thân tre 2 */}
          <g transform="translate(135, 0)">
            <rect x="0" y="0" width="16" height="900" fill="#2ECC71" />
            <rect x="3" y="0" width="4" height="900" fill="#A8F0C6" opacity="0.6" />
            {[160, 320, 480, 640, 800].map((y) => (
              <rect key={y} x="-2" y={y} width="20" height="4" rx="2" fill="#1A9950" opacity="0.6" />
            ))}
            <path d="M0 240 Q-48 220 -88 248 Q-45 252 0 244 Z" fill="#27AE60" />
            <path d="M16 510 Q60 485 100 515 Q55 520 16 514 Z" fill="#2ECC71" />
          </g>
        </g>

        {/* Lớp tre gần bên phải (đung đưa nhẹ ngược pha) */}
        <g opacity="0.55" className="animate-bamboo-slow">
          {/* Thân tre 3 */}
          <g transform="translate(1280, 0)">
            <rect x="0" y="0" width="18" height="900" fill="#2ECC71" />
            <rect x="4" y="0" width="5" height="900" fill="#A8F0C6" opacity="0.6" />
            {[140, 300, 460, 620, 780].map((y) => (
              <rect key={y} x="-2" y={y} width="22" height="4" rx="2" fill="#1A9950" opacity="0.6" />
            ))}
            <path d="M0 200 Q-55 178 -102 206 Q-52 212 0 205 Z" fill="#27AE60" />
            <path d="M0 205 Q-45 220 -84 245 Q-40 232 0 210 Z" fill="#1ABC9C" />
            <path d="M0 490 Q-52 470 -96 498 Q-48 502 0 494 Z" fill="#2ECC71" />
          </g>

          {/* Thân tre 4 */}
          <g transform="translate(1365, 0)">
            <rect x="0" y="0" width="24" height="900" fill="#27AE60" />
            <rect x="5" y="0" width="6" height="900" fill="#58D68D" opacity="0.55" />
            {[95, 250, 405, 565, 725].map((y) => (
              <rect key={y} x="-3" y={y} width="30" height="5" rx="2.5" fill="#145A32" opacity="0.55" />
            ))}
            <path d="M0 310 Q-58 290 -108 318 Q-55 322 0 315 Z" fill="#2ECC71" />
          </g>
        </g>

        {/* Vài lá tre bay nhẹ trong gió */}
        <g className="animate-leaf-drift">
          <ellipse cx="420" cy="180" rx="14" ry="4" transform="rotate(-25 420 180)" fill="#2ECC71" opacity="0.65" />
          <ellipse cx="960" cy="260" rx="12" ry="3.5" transform="rotate(20 960 260)" fill="#1ABC9C" opacity="0.6" />
          <ellipse cx="680" cy="110" rx="11" ry="3.5" transform="rotate(-15 680 110)" fill="#27AE60" opacity="0.55" />
        </g>
      </svg>
    </div>
  );
}

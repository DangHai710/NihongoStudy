import { Be_Vietnam_Pro, Noto_Sans_JP } from 'next/font/google';
import './globals.css';
import { BambooForestBackground } from '@/components/BambooForestBackground';

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const notoSansJp = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-noto-jp',
  display: 'swap',
});

export const metadata = {
  title: 'NihongoStudy — Học tiếng Nhật cùng Mochi & Hana',
  description: 'Nền tảng học tiếng Nhật gamification từ N5 đến N1 với AI Hana-sensei',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} ${notoSansJp.variable}`}>
      <body className="min-h-screen bg-transparent font-sans text-slate-800 antialiased relative">
        <BambooForestBackground />
        {children}
      </body>
    </html>
  );
}

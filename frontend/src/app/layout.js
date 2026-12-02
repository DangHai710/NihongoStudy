import './globals.css';

export const metadata = {
  title: 'NihongoStudy — Học tiếng Nhật cùng Mochi & Hana',
  description: 'Nền tảng học tiếng Nhật gamification từ N5 đến N1 với AI Hana-sensei',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-[#F8FFFE] text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}


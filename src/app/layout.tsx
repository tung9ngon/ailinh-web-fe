import type { Metadata } from 'next';
import { Be_Vietnam_Pro, Lora, Manrope } from 'next/font/google';
import { SITE_URL } from '@/lib/pages';
import '@/styles/globals.css';
import '@/styles/master.css';

// 3 font của prototype (đủ kiểu các trang prototype tải: Lora nghiêng, Be Vietnam Pro 600)
const serif = Lora({ subsets: ['latin', 'vietnamese'], weight: ['400', '500'], style: ['normal', 'italic'], variable: '--f-serif', display: 'swap' });
const sans = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['300', '400', '500', '600'], variable: '--f-sans', display: 'swap' });
const manrope = Manrope({ subsets: ['latin', 'vietnamese'], weight: ['700'], variable: '--f-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), // ảnh Open Graph dạng /img/… thành link tuyệt đối
  title: { default: 'Ái Linh – Trang chủ', template: 'Ái Linh – %s' },
  description: 'Tổng đại lý An Cường tại miền Bắc',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${serif.variable} ${sans.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}

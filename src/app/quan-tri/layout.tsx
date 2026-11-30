import type { Metadata } from 'next';
import Shell from './Shell';

export const metadata: Metadata = {
  title: { default: 'Quản trị', template: 'Quản trị – %s' },
  robots: { index: false, follow: false },
};

// Trang quản trị: khung riêng, không dùng menu / chân trang của website công khai.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}

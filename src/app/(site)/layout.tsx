import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { getSite } from '@/lib/content';

// Khung website công khai: menu + chân trang (trang quản trị /quan-tri dùng khung riêng).
// Đọc `site` một lần: cài đặt cho chân trang, trạng thái trang cho menu. Lỗi kết nối → dùng hằng số của prototype.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  const soon = site?.pages.filter((p) => p.status === 'coming_soon').map((p) => p._id) ?? [];
  return (
    <>
      <Header soon={soon} />
      {children}
      <Footer settings={site?.settings} />
    </>
  );
}

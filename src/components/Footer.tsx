import { FOOT } from '@/lib/pages';
import type { SiteSettings } from '@/lib/content';

/** Chân trang. Dữ liệu từ `site_settings` (quản trị → Cài đặt site); chưa đọc được thì dùng FOOT của prototype. */
export default function Footer({ settings }: { settings?: SiteSettings | null }) {
  const co = settings?.company_name ?? FOOT.co;
  const showroom = settings?.showroom_line ?? FOOT.showroom;
  const hot = settings?.hotline.display ?? FOOT.hot;
  const tel = settings?.hotline.tel ?? FOOT.tel;
  return (
    <footer className="alm-foot">
      <div className="alm-foot-in">
        <div className="alm-co">{co}</div>
        <div className="alm-info">
          <span>{showroom}</span>
          <span>
            Hotline: <a href={`tel:${tel}`}>{hot}</a>
          </span>
        </div>
      </div>
    </footer>
  );
}

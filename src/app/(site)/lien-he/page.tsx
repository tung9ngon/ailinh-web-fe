import { getSite, pageMetadata, type Site } from '@/lib/content';
import { SITE_URL } from '@/lib/pages';
import LienHeView from './LienHeView';

export const generateMetadata = () => pageMetadata('lien-he', 'Liên hệ');

/** Dữ liệu cấu trúc LocalBusiness (plan FE mục 8, GĐ F6) cho showroom và tổng kho đang mở, có địa chỉ. */
function localBusiness(site: Site) {
  const s = site.settings;
  return site.locations
    .filter((l) => (l.type === 'showroom' || l.type === 'warehouse') && l.status === 'open' && l.address)
    .map((l) => ({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: s ? `${s.company_name} – ${l.name}` : l.name,
      address: l.address,
      telephone: l.phone ?? s?.hotline.tel,
      ...(l.email ? { email: l.email } : {}), // không lấy email chung: email trong cài đặt là của showroom
      ...(l.map_url ? { hasMap: l.map_url } : {}),
      url: `${SITE_URL}/lien-he`,
    }));
}

// Trang Liên hệ – chuyển từ prototype lien-he.html: hero + hotline, 4 kênh, "Quý khách là ai?", điểm đến, form gọi lại.
// Hotline, Zalo, email, điểm đến: DB (quản trị → Cài đặt site, Điểm đến).
export default async function LienHe() {
  const site = await getSite();
  const ld = site ? localBusiness(site) : [];
  return (
    <>
      {ld.length > 0 && (
        // JSON-LD: thay "<" để nội dung DB không đóng được thẻ script
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      )}
      <LienHeView settings={site?.settings ?? null} locations={site?.locations ?? null} />
    </>
  );
}

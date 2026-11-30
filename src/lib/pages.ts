/** Tên miền thật – dùng cho sitemap, robots, link tuyệt đối trong metadata. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ailinh.com.vn';

/** Sổ trang – theo PAGES trong prototype assets/master.js. `menu`: l = menu trái, r = menu phải. */
export const PAGES = [
  { id: 'trang-chu', name: 'Trang chủ' },
  { id: 've-ai-linh', name: 'Về Ái Linh', menu: 'l' },
  { id: 'san-pham', name: 'Sản phẩm', menu: 'l' },
  { id: 'khach-hang-uu-tien', name: 'Khách hàng ưu tiên', menu: 'l' },
  { id: 'tin-tuc', name: 'Tin tức', menu: 'r' },
  { id: 'tuyen-dung', name: 'Tuyển dụng', menu: 'r' },
  { id: 'lien-he', name: 'Liên hệ', menu: 'r' },
  { id: 'cong-doi-tac', name: 'Cổng Đối tác' },
  { id: 'dang-ky-mau-vat', name: 'Đăng ký mẫu vật' },
  { id: 'hang-thanh-ly', name: 'Hàng thanh lý' },
  { id: 'khuyen-mai', name: 'Chương trình khuyến mại' },
] as const;

export type PageId = (typeof PAGES)[number]['id'];

/** Trang đã dựng trên bản Next.js. Trang chưa có thì link về /dang-xay-dung/<id> (thay dang-xay-dung.html). */
export const BUILT: ReadonlySet<PageId> = new Set<PageId>(['trang-chu', 've-ai-linh', 'san-pham', 'khach-hang-uu-tien', 'tin-tuc', 'tuyen-dung', 'lien-he', 'cong-doi-tac', 'dang-ky-mau-vat', 'khuyen-mai']);

export const getPage = (id: string) => PAGES.find((p) => p.id === id);

export function href(id: PageId, hash?: string): string {
  if (!BUILT.has(id)) return `/dang-xay-dung/${id}`;
  return (id === 'trang-chu' ? '/' : `/${id}`) + (hash ? `#${hash}` : '');
}

/** Trang hiện tại từ đường dẫn (trang tạm thì lấy id trang đang chờ dựng, như prototype). */
export function currentId(pathname: string): string {
  if (pathname === '/') return 'trang-chu';
  const [first, second] = pathname.split('/').filter(Boolean);
  return first === 'dang-xay-dung' ? (second ?? '') : first;
}

/** Chân trang – FOOT trong master.js. Plan FE mục 4: sau này đọc từ `site_settings`. */
export const FOOT = {
  co: 'CÔNG TY CỔ PHẦN THƯƠNG MẠI VÀ XNK ÁI LINH',
  showroom: 'Showroom: Lạc Long Quân, TP. Bắc Ninh',
  hot: '0943.8888.63',
  tel: '0943888863',
};

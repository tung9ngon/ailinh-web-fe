// Nội dung trang Về Ái Linh – chép nguyên từ prototype ve-ai-linh.html (bản 1794827433-e31a).
import type { Location } from '@/lib/content';
// Điểm đến, thương hiệu, lãnh đạo đọc từ DB (quản trị đợt 2, 24/11/2026).

/** Bốn con số. `to` = số đếm lên khi cuộn tới; không có `to` thì hiện nguyên `fig`. */
export const NUMS = [
  { lb: 'Con người', to: 300, suf: '+', b: 'Người Ái Linh', p: 'Mỗi người một việc, cùng chung một cách làm: tận tâm và đến nơi đến chốn.' },
  { lb: 'Niềm tin trao gửi', to: 21000, suf: '+', b: 'Khách hàng và đối tác', p: 'Gia chủ, kiến trúc sư, xưởng sản xuất, đại lý đã chọn đi cùng Ái Linh.' },
  { lb: 'Sản phẩm trao tay', fig: 'Hàng triệu', b: 'Sản phẩm mỗi năm', p: 'Đến tay khách hàng hài lòng, từ tấm ván, cánh tủ đến từng chiếc bản lề.' },
] as const;

export const PROMISES = [
  { v: 'Khách hàng là trung tâm', t: 'Mọi quyết định bắt đầu từ Quý khách', d: 'Từ cách bày một kệ mẫu ở showroom đến từng điều khoản bảo hành, Ái Linh luôn tự hỏi: điều này mang lại gì cho Quý khách?', s: 'Quý khách là trung tâm' },
  { v: 'Chính trực', t: 'Minh bạch đến từng con số', d: 'Nói thật, làm rõ, giao dịch công tâm. Không khoản phí ngoài chính sách, không che giấu sai sót.', s: 'Minh bạch' },
  { v: 'Kỷ luật', t: 'Đã hứa là làm', d: 'Một chuẩn vận hành chung cho trụ sở, showroom và các kho. Cam kết về mã hàng, số lượng, thời gian giao đều được giữ.', s: 'Đã hứa là làm' },
  { v: 'Trách nhiệm', t: 'Một đơn hàng, một người lo đến cùng', d: 'Mỗi đơn hàng có một đầu mối phụ trách từ báo giá đến bàn giao. Không đùn đẩy, không để Quý khách phải hỏi nhiều nơi.', s: 'Lo đến cùng' },
  { v: 'Đổi mới số', t: 'Nhanh hơn nhờ công nghệ', d: 'Đặt hàng, lấy báo giá trực tuyến, xem tồn kho, theo dõi đơn hàng trực tuyến. Ái Linh chuyển đổi số toàn diện để Quý khách được phục vụ tốt hơn.', s: 'Nhanh hơn nhờ số' },
];

/*
 * Mạng lưới, thương hiệu, lãnh đạo: dữ liệu lấy từ DB (quản trị → Điểm đến, Thương hiệu, Người).
 * Dưới đây chỉ còn phần trình bày theo prototype, khoá theo slug.
 */

/** Thứ tự điểm trên bản đồ như prototype; slug lạ (có map_pos) xếp sau. Điểm tâm nối các đường. */
export const PLACE_ORDER = ['kho-phu-tho', 'tru-so-ha-noi', 'tong-kho-thuong-tin', 'showroom-bac-ninh', 'showroom-hung-yen'];
export const PLACE_HUB = 'tru-so-ha-noi';

/** Ô thương hiệu nhỏ: thứ tự, chiều cao logo (`h`), độ trễ hiện (`d`), nhịp nổi (`dl`), nền sáng (`lt`) – theo prototype. */
export const BRAND_LOOK: Record<string, { h?: string; d: string; dl?: string; lt?: boolean }> = {
  malloca: { h: '62px', d: '.2s', dl: '.4s' },
  hettich: { h: '74px', d: '.26s', dl: '1.2s', lt: true },
  aconcept: { d: '.32s' },
  imundex: { h: '40px', d: '.38s', dl: '2.8s' },
  schneider: { h: '62px', d: '.44s', dl: '3.6s' },
};
/** Thương hiệu chính – ô lớn bên trái */
export const HERO_BRAND = 'ancuong';
/** Thương hiệu mới thêm trong quản trị, chưa có trong BRAND_LOOK */
export const BRAND_LOOK_DEFAULT = { h: '56px' };

export const ROLES = [
  { b: 'Tư vấn và bán hàng', s: 'Lắng nghe nhu cầu, chọn đúng vật liệu, báo giá rõ ràng ngay từ đầu.' },
  { b: 'Chăm sóc khách hàng', s: 'Theo sát Quý khách từ đơn hàng đầu tiên đến bảo hành, hậu mãi.' },
  { b: 'Mua hàng', s: 'Làm việc với nhà máy và các hãng để nguồn hàng luôn chính hãng, đủ và kịp.' },
  { b: 'Sản xuất', s: 'Gia công, hoàn thiện theo yêu cầu với tiêu chuẩn chất lượng đồng nhất.' },
  { b: 'Kho và vận chuyển', s: 'Đúng mã, đủ số lượng, đúng hẹn, đưa hàng đến tận chân công trình.' },
  { b: 'Quản trị văn phòng', s: 'Giữ cho cả hệ thống vận hành trơn tru, minh bạch, đúng quy trình.' },
];

export type Place = { n: string; x: number; y: number; lx: number; ly: number; d: string; t?: string; soon?: boolean; slug: string };

/** Đổi điểm đến DB → điểm trên bản đồ như prototype (d = mô tả, t = điện thoại · email). */
export function toPlaces(locations: Location[]): Place[] {
  const rank = (slug: string) => {
    const i = PLACE_ORDER.indexOf(slug);
    return i < 0 ? PLACE_ORDER.length : i;
  };
  return locations
    .filter((l) => l.map_pos)
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.order - b.order)
    .map((l) => ({
      slug: l.slug,
      n: l.name,
      ...l.map_pos!,
      d: l.summary ?? l.address ?? '',
      t: [l.phone, l.email].filter(Boolean).join(' · ') || undefined,
      soon: l.status === 'coming_soon' || undefined,
    }));
}

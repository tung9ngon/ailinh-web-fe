// Nội dung tĩnh của trang Tuyển dụng – chép nguyên từ prototype tuyen-dung.html.
// Vị trí đang mở (JOBS) và "Người Ái Linh" (ST) KHÔNG nằm ở đây: đọc từ BE (/api/viec-lam, /api/nguoi?kind=story).
import type { Location } from '@/lib/content';

/** 6 khối việc. `job`: khối có vị trí đang mở trong prototype (bản này tính lại theo danh sách việc làm từ BE). */
export const ROLES = [
  { k: 'ban', n: 'Tư vấn bán hàng', d: 'Lắng nghe gia chủ, kiến trúc sư; chọn đúng vật liệu, báo giá rõ ràng ngay từ đầu.', job: 'ban' },
  { k: 'mua', n: 'Mua hàng', d: 'Làm việc với nhà máy và các hãng để nguồn hàng luôn chính hãng, đủ và kịp.' },
  { k: 'vp', n: 'Văn phòng', d: 'Kế toán, nhân sự, chăm sóc khách hàng: giữ cho cả hệ thống vận hành trơn tru, minh bạch.' },
  { k: 'xe', n: 'Lái xe giao hàng', d: 'Đưa hàng đến tận chân công trình, đúng hẹn, an toàn trên mọi cung đường.' },
  { k: 'kho', n: 'Kho vận', d: 'Đúng mã, đủ số lượng, nâng hạ và xếp dỡ cẩn thận từng tấm ván.', job: 'kho' },
  { k: 'sx', n: 'Sản xuất', d: 'Gia công, hoàn thiện theo yêu cầu với tiêu chuẩn chất lượng đồng nhất.', job: 'sx' },
] as const;

export const roleName = (k: string) => ROLES.find((r) => r.k === k)?.n ?? k;

/** "Nơi muốn làm việc" – option trong prototype. */
/** "Nơi muốn làm việc": 'Bất kỳ đâu' + điểm đến DB có use_for 'recruit' (quản trị → Điểm đến).
 *  Thứ tự như prototype (khoá theo slug); điểm mới xếp sau theo `order`. */
export const ANYWHERE = 'Bất kỳ đâu';
const LOC_ORDER = ['tru-so-ha-noi', 'tong-kho-thuong-tin', 'showroom-bac-ninh', 'kho-phu-tho', 'showroom-hung-yen'];
export function locationOptions(locations: Location[] | null): string[] {
  const rank = (slug: string) => (LOC_ORDER.includes(slug) ? LOC_ORDER.indexOf(slug) : LOC_ORDER.length);
  const list = (locations ?? [])
    .filter((l) => l.use_for.includes('recruit'))
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.order - b.order)
    .map((l) => (l.status === 'coming_soon' ? `${l.name} (sắp ra mắt)` : l.name));
  return [ANYWHERE, ...list];
}

/** 3 thẻ lời mời ở đầu trang. */
export const THREE = [
  { h: 'Cho mình', p: 'Mỗi ngày là một ngày tích luỹ: tay nghề vững hơn, hiểu biết rộng hơn, và một tài sản riêng lớn dần theo năm tháng.' },
  { h: 'Cho nhà', p: 'Thu nhập xứng đáng với công sức, để bạn chăm lo trọn vẹn cho những người mình thương yêu nhất.' },
  { h: 'Cho đời', p: 'Một nghề có ích: mỗi tổ ấm, mỗi công trình bạn góp tay dựng nên là một phần làm đất nước thêm đẹp, thêm vững.' },
];

/** 4 bước gửi hồ sơ. */
export const STEPS = [
  { b: 'Gửi hồ sơ', s: 'Qua biểu mẫu này, hoặc gọi điện, nhắn Zalo nếu bạn không có CV.' },
  { b: 'Trao đổi ngắn qua điện thoại', s: 'Ái Linh gọi lại để hiểu bạn hơn.' },
  { b: 'Gặp mặt tại nơi làm việc', s: 'Bạn xem tận mắt chỗ mình sẽ làm và gặp người dẫn dắt.' },
  { b: 'Ngày đầu tiên', s: 'Chào mừng người Ái Linh mới.' },
];

/** CV: định dạng theo `accept` của prototype; dung lượng TẠM 5 MB (khớp CV_MAX_MB của BE, chờ chốt). */
export const CV_ACCEPT = '.pdf,.doc,.docx,.jpg,.png';
export const CV_MAX_MB = 5;

// Nội dung trang Liên hệ – câu chữ chép nguyên từ prototype lien-he.html (CH, WHO).
// Số điện thoại, Zalo, email đọc từ DB `site_settings`; điểm đến từ `locations` (quản trị đợt 2, 24/11/2026).
import type { Location, SiteSettings } from '@/lib/content';
import { FOOT, href } from '@/lib/pages';

/** Kênh liên hệ dùng trong trang */
export type Contact = { hot: string; tel: string; zalo: string; email: string; kho: { display: string; tel: string } | null };

const digits = (p: string) => p.replace(/\D/g, '');

/** Lấy từ cài đặt site + điểm đến; chưa đọc được cài đặt thì dùng hotline của chân trang (như khung trang). */
export function contactOf(settings: SiteSettings | null | undefined, locations: Location[] | null | undefined): Contact {
  const kho = locations?.find((l) => l.slug === 'tong-kho-thuong-tin')?.phone ?? null;
  return {
    hot: settings?.hotline.display ?? FOOT.hot,
    tel: settings?.hotline.tel ?? FOOT.tel,
    zalo: settings?.zalo_url ?? `https://zalo.me/${FOOT.tel}`,
    email: settings?.email ?? 'info.srbn@ailinh.com.vn',
    kho: kho ? { display: kho, tel: digits(kho) } : null,
  };
}

export type Icon = 'tel' | 'zalo' | 'mail' | 'pin';
/** Hành động: [nhãn, đích]. Đích `copy:<giá trị>` = nút chép; `zalo` = mở Zalo. */
export type Act = [string, string];
/** Nút trong thẻ "Quý khách là ai?": [nhãn, đích, nhu cầu chọn sẵn ở form gọi lại]. */
export type Go = [string, string, string?];

export const channels = (c: Contact): { k: Icon; lb: string; val: string; use: string; acts: Act[] }[] => [
  { k: 'tel', lb: 'Hotline', val: c.hot, use: 'Cần báo giá nhanh, hỏi tồn kho, đặt hàng.', acts: [['Gọi ngay', `tel:${c.tel}`], ['Chép số', `copy:${c.tel}`]] },
  { k: 'zalo', lb: 'Zalo OA', val: c.hot, use: 'Gửi ảnh mặt bằng, danh sách mã màu, nhận báo giá bằng tin nhắn.', acts: [['Mở Zalo', 'zalo']] },
  { k: 'mail', lb: 'Email', val: c.email, use: 'Hồ sơ dự án, yêu cầu báo giá có đính kèm, hợp tác.', acts: [['Gửi email', `mailto:${c.email}`], ['Chép', `copy:${c.email}`]] },
  { k: 'pin', lb: 'Showroom', val: 'Lạc Long Quân, Bắc Ninh', use: 'Xem mẫu thật trên 5.000 m², chạm tận tay vân gỗ.', acts: [['Xem điểm đến', '#places']] },
];

export const whoOf = (c: Contact): { t: string; s: string; h: string; say: string; prep: string[]; go: Go[] }[] => [
  {
    t: 'Gia chủ đang làm nhà', s: 'Chọn vật liệu, tủ bếp, nội thất', h: 'Ghé showroom trước khi chốt',
    say: 'Màu gỗ trên màn hình khác ngoài đời. Gọi hẹn trước để có người tư vấn riêng và mẫu được chuẩn bị sẵn khi Quý khách đến.',
    prep: ['Ảnh hoặc bản vẽ mặt bằng', 'Kích thước các mảng tủ', 'Ngân sách dự kiến', 'Phong cách mong muốn'],
    go: [['Hẹn giờ ghé thăm', '#callback', 'Hẹn xem showroom'], [`Gọi ${c.hot}`, `tel:${c.tel}`]],
  },
  {
    t: 'Kiến trúc sư, xưởng sản xuất', s: 'Mã màu, mẫu vật, khối lượng', h: 'Gửi danh sách mã, nhận báo giá theo khối lượng',
    say: 'Nhắn Zalo danh sách mã màu và khối lượng; Ái Linh báo giá, xác nhận tồn kho và lịch giao từ tổng kho.',
    prep: ['Danh sách mã màu', 'Khối lượng từng mã', 'Ngày cần hàng', 'Địa chỉ giao'],
    go: [['Nhắn Zalo', 'zalo'], ['Đăng ký mẫu vật', href('dang-ky-mau-vat')]],
  },
  {
    t: 'Đại lý, đối tác', s: 'Giá theo cấp, đơn hàng, bảo hành', h: 'Mọi việc của đối tác nằm trong Cổng Đối tác',
    say: 'Xem giá theo cấp đại lý, đặt hàng, tra cứu đơn và bảo hành trực tuyến. Chưa có tài khoản, gửi email để được cấp.',
    prep: ['Tên doanh nghiệp', 'Mã số thuế', 'Khu vực kinh doanh'],
    go: [['Vào Cổng Đối tác', href('cong-doi-tac')], ['Gửi email đăng ký', `mailto:${c.email}?subject=%C4%90%C4%83ng%20k%C3%BD%20%C4%91%E1%BA%A1i%20l%C3%BD`]],
  },
  {
    t: 'Nhận hàng tại kho', s: 'Lấy hàng, đổi lịch giao', h: 'Liên hệ thẳng Tổng kho Thường Tín',
    say: 'Gọi kho trước khi đến để hàng được soạn sẵn, giảm thời gian chờ xe.',
    prep: ['Mã đơn hàng', 'Biển số xe', 'Tên người nhận'],
    go: c.kho ? [[`Gọi ${c.kho.display}`, `tel:${c.kho.tel}`], ['Chỉ đường', '#places']] : [['Chỉ đường', '#places']],
  },
];


// Nhãn và tiện ích dùng chung cho trang quản trị.

export type Role = 'admin' | 'editor' | 'sales' | 'hr';
export type Me = { id: string; email: string; name: string; roles: Role[] };

export const ROLE_LABEL: Record<Role, string> = { admin: 'Quản trị', editor: 'Biên tập', sales: 'Kinh doanh', hr: 'Nhân sự' };
export const STATUS_LABEL: Record<string, string> = {
  moi: 'Mới', dang_xu_ly: 'Đang xử lý', da_lien_he: 'Đã liên hệ', hoan_tat: 'Hoàn tất', huy: 'Huỷ', spam: 'Spam',
};
export const TYPE_LABEL: Record<string, string> = {
  callback: 'Gọi lại', sample_request: 'Mẫu vật', clearance_hold: 'Đặt giữ thanh lý', event_registration: 'Đăng ký sự kiện', job_application: 'Ứng tuyển',
};
export const ERP_LABEL: Record<string, string> = { pending: 'Chờ đẩy', synced: 'Đã vào ERP', failed: 'Lỗi', skipped: 'Bỏ qua' };
export const RECV_LABEL: Record<string, string> = { showroom_bn: 'Showroom Bắc Ninh', kho_thuong_tin: 'Tổng kho Thường Tín', cong_trinh: 'Gửi đến công trình' };
export const KIND_LABEL: Record<string, string> = { chip: 'Mẫu nhỏ', tam: 'Mẫu tấm', cat: 'Catalogue' };
export const CAT_LABEL: Record<string, string> = {
  'tin-ai-linh': 'Tin Ái Linh', 'su-kien': 'Sự kiện', 'cam-nang': 'Cẩm nang khách hàng', 'khuyen-mai': 'Khuyến mại', 'noi-bo': 'Tin nội bộ',
};
export const ARTICLE_STATUS: Record<string, string> = { draft: 'Bản nháp', published: 'Đã đăng', archived: 'Lưu trữ' };
export const JOB_STATUS: Record<string, string> = { open: 'Đang tuyển', closed: 'Đã đóng', draft: 'Bản nháp' };
export const SWATCHES = ['wood', 'gloss', 'stone', 'metal', 'slat', 'wave', 'solid'] as const;

export const hasRole = (me: Me | null, ...r: Role[]) => !!me && (me.roles.includes('admin') || r.some((x) => me.roles.includes(x)));

const TZ = 'Asia/Ho_Chi_Minh';

function parts(iso: string) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return { y: g('year'), m: g('month'), d: g('day'), hh: g('hour'), mm: g('minute') };
}

/** dd/mm/yyyy HH:mm theo giờ Việt Nam */
export const fmtTime = (iso?: string | null) => {
  if (!iso) return '–';
  const x = parts(iso);
  return `${x.d}/${x.m}/${x.y} ${x.hh}:${x.mm}`;
};
export const fmtDay = (iso?: string | null) => {
  if (!iso) return '–';
  const x = parts(iso);
  return `${x.d}/${x.m}/${x.y}`;
};

/** ISO → giá trị ô datetime-local (giờ Việt Nam) */
export const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const x = parts(iso);
  return `${x.y}-${x.m}-${x.d}T${x.hh}:${x.mm}`;
};
/** Ô datetime-local (giờ Việt Nam) → ISO có múi giờ +07:00 */
export const fromLocalInput = (v: string) => (v ? `${v}:00+07:00` : null);

/** Tiêu đề → đường dẫn: chữ thường không dấu, số, gạch ngang */
export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);

export const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

export const savedMessage = (revalidated: boolean) =>
  revalidated ? 'Đã lưu – trang web đã cập nhật.' : 'Đã lưu – trang web tự cập nhật trong 5 phút.';

// ---- đợt 2 ----
export const LOC_TYPE: Record<string, string> = { showroom: 'Showroom', warehouse: 'Kho', office: 'Văn phòng' };
export const LOC_STATUS: Record<string, string> = { open: 'Đang hoạt động', coming_soon: 'Sắp ra mắt', closed: 'Đã đóng' };
export const USE_FOR: Record<string, string> = { visit: 'Khách ghé xem', pickup: 'Nhận hàng', sample_pickup: 'Nhận mẫu vật', recruit: 'Nơi làm việc (tuyển dụng)' };
export const PROMO_STATUS: Record<string, string> = { draft: 'Bản nháp', active: 'Đang chạy', ended: 'Đã kết thúc' };
export const PROMO_TYPE: Record<string, string> = { accessory_tiers: 'Chiết khấu theo bậc giá trị đơn', noline_first_order: 'Ưu đãi đơn Noline', volume_price: 'Giá theo số lượng' };
export const PAGE_STATUS: Record<string, string> = { built: 'Đang hiện', coming_soon: 'Sắp ra mắt' };
export const M = 1_000_000;
/** VND → triệu (chuỗi cho ô nhập) */
export const toTrieu = (vnd: number | null | undefined) => (vnd == null ? '' : String(vnd / M));
/** triệu (chuỗi) → VND nguyên */
export const fromTrieu = (v: string) => (v.trim() === '' ? NaN : Math.round(Number(v) * M));
/** tỉ lệ 0..1 → % (chuỗi) */
export const toPct = (r: number | null | undefined) => (r == null ? '' : String(Number((r * 100).toFixed(4))));
/** % (chuỗi) → tỉ lệ 0..1 */
export const fromPct = (v: string) => (v.trim() === '' ? NaN : Number((Number(v) / 100).toFixed(6)));
/** ISO → yyyy-mm-dd (giờ Việt Nam) cho ô ngày */
export const toDateInput = (iso?: string | null) => toLocalInput(iso).slice(0, 10);

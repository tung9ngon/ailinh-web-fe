// Trang Khách hàng ưu tiên. Đơn vị: doanh số = đồng (VND); chiết khấu = %.

export const M = 1_000_000; // 1 triệu đồng

export type { Tier, TierCode } from '@/lib/content';
import type { Tier, TierCode } from '@/lib/content';

// Số liệu hạng (ngưỡng, % chiết khấu) đọc từ DB `membership_tiers` – quản trị → Hạng thành viên (24/11/2026).
// Dưới đây chỉ còn phần trình bày theo prototype.

/** Màu hào quang / vật liệu từng hạng – chỉ dùng cho giao diện (prototype: T[].glow, MAT, SW). */
export const GLOW: Record<TierCode, string> = {
  silver: 'rgba(205,210,214,.45)', gold: 'rgba(214,180,110,.45)', ruby: 'rgba(227,27,35,.55)',
  platinum: 'rgba(190,205,225,.45)', diamond: 'rgba(185,139,255,.55)',
};
export const MAT: Record<TierCode, string> = {
  silver: 'linear-gradient(90deg,#99a0a6,#f0f2f3,#99a0a6)', gold: 'linear-gradient(90deg,#a98546,#f4e3bb,#a98546)',
  ruby: 'linear-gradient(90deg,#A50F17,#FF5A5F,#A50F17)', platinum: 'linear-gradient(90deg,#8f9bab,#fafcfd,#8f9bab)',
  diamond: 'linear-gradient(90deg,#ff5a5f,#ffd36e,#7dffb2,#6ec8ff,#b98bff)',
};
export const SW: Record<TierCode, string> = {
  silver: 'linear-gradient(135deg,#f5f6f7,#99a0a6,#dadee1)', gold: 'linear-gradient(135deg,#f7ead0,#a98546,#e5cd98)',
  ruby: 'radial-gradient(130% 150% at 100% 0%,#ff6a6f,#A50F17 50%,#1b0f0f)', platinum: 'linear-gradient(135deg,#f1f4f8,#8f9bab,#e1e7ee)',
  diamond: 'linear-gradient(135deg,#ff5a5f,#b98bff 40%,#6ec8ff 70%,#17171c)',
};

/** Ngưỡng theo triệu đồng (đơn vị của thanh kéo). */
export const hhOf = (t: Tier) => t.threshold_goods_vnd / M;
export const pkOf = (t: Tier) => t.threshold_accessory_vnd / M;

/**
 * Hạng đạt được: chỉ số hạng cao nhất mà doanh số hàng hoá VÀ doanh số phụ kiện đều ≥ ngưỡng; -1 nếu chưa đạt hạng nào.
 * Đầu vào theo triệu đồng (như thanh kéo). Giống tierOf() của prototype.
 */
export function tierOf(hhTrieu: number, pkTrieu: number, tiers: Tier[]): number {
  let k = -1;
  tiers.forEach((t, i) => {
    if (hhTrieu >= hhOf(t) && pkTrieu >= pkOf(t)) k = i;
  });
  return k;
}

// ---- định dạng số, giữ nguyên cách hiển thị của prototype ----
export const pct1 = (v: number) => v.toFixed(1).replace('.', ',') + '%';
/** % chiết khấu noline/phụ kiện: số nguyên như prototype; số lẻ (sửa trong quản trị) dùng dấu phẩy, vd 3,5%. */
export const pctN = (v: number) => v.toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%';
/** Số thập phân của một giá trị (0 nếu nguyên) – để hiệu ứng đếm dừng đúng số */
export const decOf = (v: number) => (Number.isInteger(v) ? 0 : Math.min(2, String(v).split('.')[1]?.length ?? 0));

/** Tiền theo triệu: ≥ 1.000 triệu hiện "x tỷ", còn lại "x triệu". */
export function money(m: number): string {
  if (m >= 1000) {
    const t = m / 1000;
    return (Number.isInteger(t) ? String(t) : t.toFixed(2).replace(/0$/, '')).replace('.', ',') + ' tỷ';
  }
  return Math.round(m).toLocaleString('vi-VN') + ' triệu';
}

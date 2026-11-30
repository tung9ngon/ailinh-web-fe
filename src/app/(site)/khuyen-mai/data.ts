// Chương trình khuyến mại – số liệu đọc từ DB `promotions` (quản trị → Khuyến mại, 24/11/2026),
// cấu trúc như biến PROMO của prototype khuyen-mai.html. Giá null = hiện null_price_display ("Liên hệ"). Không tự điền số.
import type { Promotion } from '@/lib/content';

const M = 1_000_000;

export type AccessoryTier = { min_vnd: number; rate: number; label: string; free_shipping?: boolean };
export type MdfTier = {
  group: string;
  label: string;
  qty_label: string; // cột "Số lượng" trong bảng của prototype
  from?: number;
  to?: number;
  containers?: number;
  price_vnd: number | null;
};

export type Acc = { basis: string; retail: AccessoryTier[]; dealer: AccessoryTier[] };
export type Nol = { rate: number; condition: string };
export type Mdf = {
  item_code: string | null;
  list_price_vnd: number;
  sheets_per_container: number;
  tiers: MdfTier[];
  null_price_display: string;
};

/** Số liệu 3 chương trình – dựng từ DB `promotions` (quản trị → Khuyến mại).
 *  Chương trình không đang chạy (hoặc thiếu số liệu) = null: trang ẩn riêng khối đó, các khối khác vẫn hiện. */
export type Promo = {
  valid_text: string | null; // hieuLuc – "Từ dd/mm/yyyy đến dd/mm/yyyy"; null = ẩn như prototype
  accessory: Acc | null;
  noline: Nol | null;
  mdf: Mdf | null;
};

const ddmmyyyy = (iso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(iso));

/** Thời gian hiệu lực chung = khoảng của các chương trình (ngày bắt đầu sớm nhất → kết thúc muộn nhất có ghi). */
function validText(items: Promotion[]): string | null {
  const from = items.map((p) => p.valid_from).filter((v): v is string => !!v).sort()[0];
  const to = items.map((p) => p.valid_to).filter((v): v is string => !!v).sort().at(-1);
  if (from && to) return `Từ ${ddmmyyyy(from)} đến ${ddmmyyyy(to)}`;
  if (from) return `Từ ${ddmmyyyy(from)}`;
  if (to) return `Đến ${ddmmyyyy(to)}`;
  return null;
}

/** Dựng Promo từ API (chỉ chương trình đang chạy). Không đọc được API, hoặc không còn chương trình nào → null.
 *  Chương trình thiếu số liệu → phần đó null: máy tính của nó không hiện, không tính với dữ liệu thiếu. */
export function buildPromo(items: Promotion[] | null): Promo | null {
  if (!items) return null;
  const by = (t: Promotion['type']) => items.find((p) => p.type === t);
  const acc = by('accessory_tiers'), nol = by('noline_first_order'), mdf = by('volume_price');
  const a = acc?.rules as Acc | undefined;
  const n = nol?.rules as Nol | undefined;
  const m = mdf?.rules as Omit<Mdf, 'item_code'> | undefined;
  const P: Promo = {
    valid_text: validText([acc, nol, mdf].filter((x): x is Promotion => !!x)),
    accessory: a?.retail?.length && a.dealer?.length ? { basis: a.basis, retail: a.retail, dealer: a.dealer } : null,
    noline: n && typeof n.rate === 'number' ? { rate: n.rate, condition: n.condition } : null,
    mdf: m?.tiers?.length ? { ...m, item_code: typeof mdf!.erp_refs?.item_code === 'string' ? mdf!.erp_refs.item_code : null } : null,
  };
  return P.accessory || P.noline || P.mdf ? P : null;
}

/** Các mốc dùng trong câu chữ của trang, lấy từ số liệu (thay số viết cứng của prototype). */
export function accFacts(A: Acc) {
  const L = A.retail;
  return {
    free: L.find((t) => t.free_shipping) ?? null,
    first: L.find((t) => t.rate > 0) ?? null,
    dealer: A.dealer[0],
    maxRate: Math.max(...L.map((t) => t.rate), ...A.dealer.map((t) => t.rate)),
  };
}
export function mdfFacts(M: Mdf) {
  const steps = M.tiers.filter((t) => t.from && t.from > 1);
  return {
    maxC: Math.max(0, ...M.tiers.map((t) => t.containers ?? 0)),
    /** "100 – 299, từ 300" */
    sheetSteps: steps.map((t, i) => (i === steps.length - 1 ? `từ ${t.from}` : `${t.from} – ${t.to}`)).join(', '),
  };
}

export type Who = 'le' | 'dl';

// ---------- định dạng (như prototype) ----------
export const vnd = (n: number) => Math.round(n).toLocaleString('vi-VN') + 'đ';
export const tr = (n: number) => (n / M).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu';
export const num = (s: string) => +String(s).replace(/\D/g, '') || 0;
export const pct = (r: number) => (Math.round(r * 10000) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + '%'; // 0,4 → 40%; 0,375 → 37,5%

/** Giá trị sau chiết khấu có đạt ngưỡng không – tính bằng số nguyên (tỉ lệ theo phần vạn) để đúng tuyệt đối ở ngưỡng,
 *  vd 15.625.000 × 0,64 trong số thực ra 9.999.999,999… sẽ trượt bậc 36%. */
const reaches = (gross: number, t: AccessoryTier) => {
  const bp = Math.round(t.rate * 10000); // phần vạn: đúng cả với % lẻ nhập trong quản trị, vd 37,5% = 3750
  return gross * (10000 - bp) >= t.min_vnd * 10000;
};

export type AccessoryResult = { tier: AccessoryTier | null; rate: number; index: number; gap?: boolean };

/** Bậc chiết khấu phụ kiện theo giá niêm yết `gross` – pkTier() của prototype. */
export function accessoryTier(A: Acc, who: Who, gross: number): AccessoryResult {
  if (who === 'dl') {
    const t = A.dealer[0];
    return reaches(gross, t) ? { tier: t, rate: t.rate, index: 0 } : { tier: null, rate: 0, index: -1 };
  }
  const L = A.retail;
  const { free, first } = accFacts(A);
  // bậc có chiết khấu: xét từ cao xuống, giá trị sau chiết khấu phải đạt ngưỡng
  for (let i = L.length - 1; i >= 0; i--) {
    const t = L[i];
    if (t.rate > 0 && reaches(gross, t)) return { tier: t, rate: t.rate, index: i };
  }
  // bậc miễn phí vận chuyển (prototype: 5 – 10tr); gap = niêm yết đã qua ngưỡng bậc chiết khấu đầu nhưng sau chiết khấu chưa đủ
  if (free && gross >= free.min_vnd) {
    return { tier: free, rate: 0, index: L.indexOf(free), gap: !!first && gross >= first.min_vnd };
  }
  return { tier: L[0], rate: 0, index: 0 };
}

/** Giá niêm yết tối thiểu để đạt bậc. */
export const grossOf = (t: AccessoryTier) => t.min_vnd / (1 - t.rate);

export type Candidate = { k: 'pk' | 'cs'; label: string; rate: number };

/** Máy tính thử – calc() của prototype, không đụng DOM. */
export function calcAccessory(A: Acc, who: Who, gross: number, cskhPct: number, moneyVoucher: number) {
  const pk = accessoryTier(A, who, gross);
  const { free, dealer } = accFacts(A);
  const c: Candidate[] = [{
    k: 'pk',
    rate: pk.rate,
    label: pk.rate
      ? `Chiết khấu phụ kiện ${pct(pk.rate)}`
      : who === 'dl' ? `Phụ kiện: chưa đạt ${tr(dealer.min_vnd)} sau chiết khấu`
      : free && gross >= free.min_vnd ? 'Phụ kiện: chưa đạt bậc chiết khấu' : `Phụ kiện: đơn dưới ${tr(free?.min_vnd ?? A.retail[1]?.min_vnd ?? 0)}`,
  }];
  const vp = Math.min(cskhPct, 100) / 100;
  if (vp > 0) c.push({ k: 'cs', label: `Voucher CSKH ${pct(vp)}`, rate: vp });
  const best = c.reduce<{ k: string; rate: number }>((a, b) => (b.rate > a.rate ? b : a), { rate: 0, k: '' });
  const disc = gross * best.rate, net = gross - disc, money = Math.min(moneyVoucher, net), fin = net - money;
  const shipFree = who === 'le' && !!pk.tier?.free_shipping;
  return { pk, candidates: c, best, disc, money, fin, shipFree };
}

/** Bậc giá ván MDF theo số tấm – mdfTier() của prototype. */
export function mdfTier(M: Mdf, q: number): MdfTier {
  const T = M.tiers, c = Math.floor(q / M.sheets_per_container), { maxC } = mdfFacts(M);
  if (c >= 1 && maxC) return T.find((t) => t.containers === Math.min(c, maxC))!;
  return T.find((t) => t.from && q >= t.from && q <= (t.to ?? Infinity)) ?? T[0];
}

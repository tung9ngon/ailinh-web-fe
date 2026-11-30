// KẾT NỐI ERPNext – chuyển từ khối "KẾT NỐI ERPNext" của prototype cong-doi-tac.html.
// Mật khẩu đi thẳng từ trình duyệt tới ERP qua HTTPS; website không nhận, không ghi log, không lưu.
// Đăng nhập: POST /api/method/login {usr: số điện thoại, pwd}. Phiên (cookie sid) do ERP cấp.
// Cần trên ERP: site_config "allow_cors" cho tên miền website (tài liệu 04 mục 1.6). Chưa bật CORS thì
// trình duyệt không gọi được → chuyển sang trang đăng nhập của ERP như prototype.
// Dev có thể trỏ sang ERP giả lập bằng NEXT_PUBLIC_ERP_URL.

export const ERP = {
  base: process.env.NEXT_PUBLIC_ERP_URL ?? 'https://erp.ailinh.com.vn',
  // [thiếu: đường dẫn ERP – plan FE mục 9 câu 4, tài liệu 04 mục 5.3] – prototype đang để '/'
  home: '/', // vào sau khi đăng nhập
  quote: '/', // ô "Đặt hàng & báo giá": đại lý đặt hàng trong ERPNext (chốt 21/11/2026), website chỉ dẫn link
  order: '/', // ô "Tra cứu đơn"; {code} sẽ thay bằng mã đơn, vd '/app/sales-order/{code}'
  forgot: '/login#forgot',
  timeout: 12000,
};

export const erpUrl = (path: string) => ERP.base + path;

/** Trang đang chạy trên tên miền thật ailinh.com.vn (prototype: `live`). Chỉ gọi ở trình duyệt. */
export const isLive = () => /(^|\.)ailinh\.com\.vn$/.test(location.hostname);

export type ErpResponse = { ok: boolean; status: number; data: Record<string, unknown> };

/** Gọi ERP kèm cookie phiên; quá ERP.timeout thì huỷ. Lỗi mạng/CORS → ném lỗi (người gọi xử lý). */
export async function call(path: string, opt: RequestInit = {}): Promise<ErpResponse> {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ERP.timeout);
  try {
    const r = await fetch(erpUrl(path), {
      credentials: 'include',
      mode: 'cors',
      signal: ac.signal,
      ...opt,
      headers: { Accept: 'application/json', ...(opt.headers as Record<string, string> | undefined) },
    });
    let data: Record<string, unknown> = {};
    try {
      data = await r.json();
    } catch {
      /* ERP trả không phải JSON */
    }
    return { ok: r.ok, status: r.status, data };
  } finally {
    clearTimeout(t);
  }
}

/** localStorage có thể bị chặn – bọc try như prototype. Chỉ lưu số điện thoại và tên, không bao giờ lưu mật khẩu. */
export const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string | null) => {
    try {
      if (v == null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch {
      /* bỏ qua */
    }
  },
};

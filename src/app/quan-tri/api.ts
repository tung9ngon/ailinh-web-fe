// Gọi API trang quản trị (/api/quan-tri/*, Next chuyển tiếp sang BE). Cookie phiên do BE đặt (httpOnly).
// Lỗi BE dạng {error: {code, message, fields?}}. 401 ngoài trang đăng nhập → chuyển về đăng nhập.

export type Res<T = any> = { ok: boolean; status: number; data: T; fields?: Record<string, string>; message?: string };

export const LOGIN = '/quan-tri/dang-nhap';

export function toLogin() {
  if (location.pathname.startsWith(LOGIN)) return;
  location.href = `${LOGIN}?next=${encodeURIComponent(location.pathname + location.search)}`;
}

export async function api<T = any>(path: string, opt: { method?: string; body?: unknown } = {}): Promise<Res<T>> {
  const isForm = opt.body instanceof FormData;
  try {
    const r = await fetch(`/api/quan-tri${path}`, {
      method: opt.method ?? (opt.body === undefined ? 'GET' : 'POST'),
      headers: !isForm && opt.body !== undefined ? { 'content-type': 'application/json' } : undefined,
      body: opt.body === undefined ? undefined : isForm ? (opt.body as FormData) : JSON.stringify(opt.body),
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const data = await r.json().catch(() => null);
    if (r.status === 401) toLogin();
    return { ok: r.ok, status: r.status, data, fields: data?.error?.fields, message: data?.error?.message };
  } catch {
    return { ok: false, status: 0, data: null as T, message: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.' };
  }
}

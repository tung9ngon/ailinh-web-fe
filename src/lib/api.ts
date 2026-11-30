// Gọi BE từ trình duyệt theo hợp đồng API (plan FE mục 6, plan BE mục 3). /api/* được Next chuyển tiếp sang backend/.

export type FormResult =
  | { ok: true; id: string }
  | { ok: false; fields?: Record<string, string>; message?: string };

/** Gửi form: JSON hoặc FormData (có file). 201 → ok; lỗi BE dạng {error: {code, message, fields?}}; lỗi mạng → ok:false không fields. */
async function send(path: string, body: unknown): Promise<FormResult> {
  try {
    const isForm = body instanceof FormData;
    const r = await fetch(path, {
      method: 'POST',
      headers: isForm ? undefined : { 'content-type': 'application/json' },
      body: isForm ? body : JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (r.status === 201) return { ok: true, id: data.id ?? '' };
    return { ok: false, fields: data.error?.fields, message: data.error?.message };
  } catch {
    return { ok: false };
  }
}

export const postCallback = (body: { name: string; tel: string; need: string }) => send('/api/lien-he/goi-lai', body);

/** Đăng ký mẫu vật – recv 'sr'|'kho'|'ct', date 'yyyy-mm-dd' hoặc '', trả mã MV-… */
export const postSampleRequest = (body: {
  tel: string; name: string; org: string; role: string; recv: string; addr: string; date: string; note: string;
  items: { code: string; kind: string; qty: number }[];
}) => send('/api/mau-vat/dang-ky', body);

/** Đăng ký sự kiện – trả mã SK-… */
export const postEventRegistration = (body: { slug: string; name: string; tel: string; n: number }) => send('/api/tin-tuc/dang-ky', body);

/** Nhận bản tin – trả ok (id rỗng) */
export const postNewsletter = (body: { name: string; contact: string; topics: string[] }) => send('/api/tin-tuc/ban-tin', body);

/** Ứng tuyển – FormData {name, tel, pos, loc, msg, cv?}, trả mã UV-… */
export const postJobApplication = (fd: FormData) => send('/api/tuyen-dung/ung-tuyen', fd);

'use client';
// Thành phần dùng chung cho các màn quản trị đợt 2: ô nhập có báo lỗi, trạng thái không có quyền, tải danh sách.
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';
import s from './admin.module.css';

/** Ô nhập có nhãn, gợi ý và lỗi từ BE ngay dưới ô */
export function Field({ label, error, hint, children, full }: { label: string; error?: string; hint?: ReactNode; children: ReactNode; full?: boolean }) {
  return (
    <label className={`${s.field} ${full ? s.full : ''}`}>
      <span>{label}</span>
      {children}
      {hint && !error && <span className={s.hint}>{hint}</span>}
      {error && <span className={s.err}>{error}</span>}
    </label>
  );
}

/** Đếm ký tự, đỏ khi vượt */
export function Counter({ v, max }: { v: string; max: number }) {
  return <span className={`${s.count} ${v.length > max ? s.over : ''}`}>{v.length}/{max}</span>;
}

export const inv = (e?: string) => (e ? s.invalid : '');

/** Đầu trang khi tài khoản không có quyền (BE trả 403 ở lần tải đầu) */
export function Forbidden() {
  return (
    <div className={s.card} role="alert">
      <h2>Tài khoản không có quyền với mục này</h2>
      <p className={s.muted} style={{ margin: 0 }}>Liên hệ quản trị viên nếu bạn cần được cấp quyền.</p>
    </div>
  );
}

/** Thông báo đã lưu / lỗi phía trên form */
export function Notes({ msg, err }: { msg?: string; err?: string }) {
  return (
    <>
      {msg && <div className={`${s.note} ${s.okNote}`} role="status">{msg}</div>}
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}
    </>
  );
}

/** Tải một endpoint quản trị; phân biệt chưa tải / không có quyền / lỗi */
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [err, setErr] = useState('');
  const reload = useCallback(async () => {
    const r = await api<T>(path);
    if (r.ok) { setData(r.data); setErr(''); }
    else if (r.status === 403) setForbidden(true);
    else setErr(r.message ?? 'Không tải được dữ liệu.');
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, forbidden, err, reload };
}

/** Kết quả lưu: lỗi theo ô + thông báo chung */
export function failMessage(r: { fields?: Record<string, string>; message?: string }) {
  return r.fields ? 'Kiểm tra lại các ô báo đỏ.' : r.message ?? 'Chưa lưu được. Thử lại.';
}

/** Chuỗi rỗng → null */
export const nn = (v: string) => (v.trim() ? v.trim() : null);
/** Ô số: rỗng → null, ngược lại Number */
export const numOrNull = (v: string) => (v.trim() === '' ? null : Number(v));

/** Đọc kích thước gốc của ảnh (px) để điền w/h logo, ảnh tách nền */
export function readSize(src: string): Promise<{ w: number; h: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth && img.naturalHeight ? { w: img.naturalWidth, h: img.naturalHeight } : null);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export type Asset = { src: string; w: string; h: string };

/**
 * Ảnh có kích thước gốc (logo thương hiệu, ảnh tách nền lãnh đạo): đường dẫn + tải lên + rộng/cao gốc.
 * Tải lên chỉ nhận jpg/png/webp (BE chặn SVG vì lý do an toàn); logo SVG phải có sẵn trong /img/….
 * Sau khi tải lên hoặc bấm "Lấy kích thước", rộng/cao tự điền từ ảnh.
 */
export function AssetField({ label, value, onChange, error, hint }: { label: string; value: Asset; onChange: (v: Asset) => void; error?: string; hint?: string }) {
  const [busy, setBusy] = useState(false);
  const [upErr, setUpErr] = useState('');

  async function fill(src: string) {
    const sz = await readSize(src);
    if (sz) onChange({ src, w: String(sz.w), h: String(sz.h) });
    else { onChange({ ...value, src }); setUpErr('Không đọc được ảnh – kiểm tra đường dẫn.'); }
  }
  async function upload(file?: File) {
    if (!file) return;
    setUpErr('');
    if (file.size > 5 * 1024 * 1024) return setUpErr('Ảnh tối đa 5 MB.');
    const fd = new FormData();
    fd.append('file', file);
    setBusy(true);
    const r = await api<{ src: string }>('/anh', { body: fd });
    setBusy(false);
    if (!r.ok) return setUpErr(r.fields?.file ?? r.message ?? 'Chưa tải được ảnh.');
    await fill(r.data.src);
  }

  return (
    <fieldset className={s.field} style={{ border: 0, padding: 0, margin: 0 }}>
      <span>{label}</span>
      <div className={s.grid3}>
        <Field label="Đường dẫn ảnh" error={error}>
          <input className={`${s.input} ${inv(error)}`} value={value.src} placeholder="/img/… hoặc /uploads/…" onChange={(e) => onChange({ ...value, src: e.target.value })} />
        </Field>
        <Field label="Rộng gốc (px)"><input type="number" min={1} className={s.input} value={value.w} onChange={(e) => onChange({ ...value, w: e.target.value })} /></Field>
        <Field label="Cao gốc (px)"><input type="number" min={1} className={s.input} value={value.h} onChange={(e) => onChange({ ...value, h: e.target.value })} /></Field>
      </div>
      <div className={s.row}>
        <label className={`${s.btn} ${s.small}`}>
          {busy ? 'Đang tải…' : 'Tải ảnh lên'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <button type="button" className={`${s.btn} ${s.small}`} disabled={!value.src} onClick={() => fill(value.src)}>Lấy kích thước từ ảnh</button>
        {value.src && <button type="button" className={`${s.btn} ${s.small}`} onClick={() => onChange({ src: '', w: '', h: '' })}>Bỏ ảnh</button>}
      </div>
      <span className={s.hint}>{hint ?? 'Kích thước gốc của file giúp trang hiển thị đúng tỉ lệ, không bị giật khi tải.'}</span>
      {upErr && <span className={s.err}>{upErr}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value.src && <img className={s.preview} style={{ objectFit: 'contain', background: '#EDE9E3' }} src={value.src} alt="Xem trước" />}
    </fieldset>
  );
}

/** Asset → body gửi BE ({src,w,h} | null); null + lỗi nếu thiếu kích thước */
export function assetBody(a: Asset): { ok: true; v: { src: string; w: number; h: number } | null } | { ok: false } {
  if (!a.src.trim()) return { ok: true, v: null };
  const w = Number(a.w), h = Number(a.h);
  return w > 0 && h > 0 ? { ok: true, v: { src: a.src.trim(), w, h } } : { ok: false };
}

'use client';
import { useState, type FormEvent } from 'react';
import { getPage } from '@/lib/pages';
import { api } from '../api';
import s from '../admin.module.css';
import { Counter, failMessage, Field, Forbidden, inv, Notes, useLoad } from '../kit';
import { PAGE_STATUS, savedMessage } from '../ui';

type Page = { _id: string; name: string; menu: string | null; order: number; status: 'built' | 'coming_soon'; seo?: { title?: string; description?: string; og_image?: string } };
type Form = { status: string; title: string; description: string; og_image: string };

export default function Trang() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ items: Page[] }>('/trang');
  const [edit, setEdit] = useState<{ id: string; name: string; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const set = (k: keyof Form, v: string) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));
  const open = (p: Page) => {
    setErrs({}); setErr(''); setMsg('');
    setEdit({ id: p._id, name: p.name, f: { status: p.status, title: p.seo?.title ?? '', description: p.seo?.description ?? '', og_image: p.seo?.og_image ?? '' } });
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    setErrs({}); setErr(''); setMsg('');
    const f = edit.f;
    const seo = { title: f.title.trim() || null, description: f.description.trim() || null, og_image: f.og_image.trim() || null };
    const body = { status: f.status, seo: seo.title || seo.description || seo.og_image ? seo : null };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(`/trang/${encodeURIComponent(edit.id)}`, { method: 'PUT', body });
    setBusy(false);
    if (!r.ok) { setErrs(r.fields ?? {}); setErr(failMessage(r)); return; }
    setMsg(savedMessage(r.data.revalidated));
    setEdit(null);
    reload();
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Trang (SEO)</h1>
          <p className={s.sub}>Tiêu đề và mô tả hiện trên Google, trạng thái từng trang. Tên, menu và thứ tự trang gắn với cấu trúc website nên không sửa ở đây.</p>
        </div>
      </div>
      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Trang</th><th>Đường dẫn</th><th>Trạng thái</th><th>Tiêu đề Google</th><th>Mô tả Google</th></tr></thead>
          <tbody>
            {/* DB còn bản ghi của trang đã bỏ (vd khach-hang-uu-tien) – chỉ hiện trang đang có */}
            {data?.items.filter((p) => getPage(p._id)).map((p) => (
              <tr key={p._id}>
                <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(p); }}>{p.name}</a></td>
                <td className={`${s.mono} ${s.muted}`}>/{p._id === 'trang-chu' ? '' : p._id}</td>
                <td><span className={`${s.chip} ${p.status === 'built' ? s.c_active : s.c_draft}`}>{PAGE_STATUS[p.status] ?? p.status}</span></td>
                <td>{p.seo?.title ?? <span className={s.muted}>Mặc định</span>}</td>
                <td>{p.seo?.description ? p.seo.description.slice(0, 60) + (p.seo.description.length > 60 ? '…' : '') : <span className={s.muted}>Mặc định</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>Sửa: {edit.name}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <div className={`${s.note} ${s.infoNote}`}>Lưu xong, mọi trang được làm mới (menu và tiêu đề dùng chung cho cả site).</div>
          <div className={s.grid2}>
            <Field label="Trạng thái" error={errs.status} hint="Sắp ra mắt: menu dẫn tới trang tạm thay vì trang thật">
              <select className={s.select} value={edit.f.status} onChange={(e) => set('status', e.target.value)}>
                {Object.entries(PAGE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Ảnh chia sẻ mạng xã hội (tuỳ chọn)" error={errs.seo} hint="Đường dẫn /img/… hoặc /uploads/…">
              <input className={`${s.input} ${inv(errs.seo)}`} value={edit.f.og_image} placeholder="/img/…" onChange={(e) => set('og_image', e.target.value)} />
            </Field>
            <Field label="Tiêu đề trên Google (đầy đủ, bỏ trống = mặc định)" error={errs.seo} full hint={<Counter v={edit.f.title} max={70} />}>
              <input className={`${s.input} ${inv(errs.seo)}`} value={edit.f.title} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Field label="Mô tả trên Google (bỏ trống = mặc định)" error={errs.seo} full hint={<Counter v={edit.f.description} max={170} />}>
              <textarea className={`${s.textarea} ${inv(errs.seo)}`} value={edit.f.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
          </div>
        </form>
      )}
    </>
  );
}

'use client';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import ImageField, { type Img } from '../ImageField';
import { failMessage, Field, Forbidden, inv, nn, Notes, useLoad } from '../kit';
import { fmtTime, fromLocalInput, savedMessage, toLocalInput } from '../ui';

type Banner = {
  _id: string; image: Img; variant: 'sky' | null; title: string | null; order: number; active: boolean;
  start_at: string | null; end_at: string | null;
};
type Form = { image: Img | null; variant: string; title: string; order: string; active: boolean; start_at: string; end_at: string };

const toForm = (b: Banner | null): Form => ({
  image: b?.image ?? null, variant: b?.variant ?? '', title: b?.title ?? '', order: String(b?.order ?? 0), active: b?.active ?? true,
  start_at: toLocalInput(b?.start_at), end_at: toLocalInput(b?.end_at),
});

/** Trạng thái hiển thị theo bật/tắt và thời gian */
function showing(b: Banner): [string, string] {
  const now = Date.now();
  if (!b.active) return ['Đã tắt', ''];
  if (b.start_at && Date.parse(b.start_at) > now) return ['Chưa đến lịch', 'c_draft'];
  if (b.end_at && Date.parse(b.end_at) <= now) return ['Hết lịch', 'c_disabled'];
  return ['Đang hiện', 'c_active'];
}

export default function BannerPage() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ items: Banner[] }>('/banner');
  const [edit, setEdit] = useState<{ id: string | null; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));
  const open = (b: Banner | null) => { setErrs({}); setErr(''); setMsg(''); setEdit({ id: b?._id ?? null, f: toForm(b) }); };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const f = edit.f;
    setErrs({}); setErr(''); setMsg('');
    if (!f.image?.src) { setErrs({ image: 'Chọn hoặc tải ảnh' }); return; }
    const body = {
      placement: 'home_hero',
      image: { src: f.image.src, alt: f.image.alt, ...(f.image.focal ? { focal: f.image.focal } : {}) },
      variant: f.variant || null, title: nn(f.title), link_page: null, order: Number(f.order) || 0, active: f.active,
      start_at: fromLocalInput(f.start_at), end_at: fromLocalInput(f.end_at),
    };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(edit.id ? `/banner/${edit.id}` : '/banner', { method: edit.id ? 'PUT' : 'POST', body });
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
          <h1>Banner trang chủ</h1>
          <p className={s.sub}>Ảnh nền chuyển cảnh ở đầu Trang chủ, theo thứ tự. Tắt hoặc đặt lịch để ẩn, không xoá.</p>
        </div>
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => open(null)}>+ Thêm ảnh</button>
      </div>
      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Ảnh</th><th>Mô tả ảnh</th><th>Thứ tự</th><th>Lịch hiển thị</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {data?.items.map((b) => {
              const [label, cls] = showing(b);
              return (
                <tr key={b._id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td><img className={s.thumb} src={b.image.src} alt="" style={b.image.focal ? { objectPosition: b.image.focal } : undefined} /></td>
                  <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(b); }}>{b.image.alt || '(chưa có mô tả)'}</a>{b.variant === 'sky' && <><br /><span className={s.muted}>Lớp trời xanh</span></>}</td>
                  <td>{b.order}</td>
                  <td className={s.muted}>{b.start_at || b.end_at ? `${b.start_at ? fmtTime(b.start_at) : '…'} → ${b.end_at ? fmtTime(b.end_at) : '…'}` : 'Luôn hiện'}</td>
                  <td><span className={`${s.chip} ${cls ? s[cls] : ''}`}>{label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className={s.empty}>Chưa có ảnh nào. Trang chủ sẽ dùng ảnh mặc định.</p>}
        {!data && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>{edit.id ? 'Sửa ảnh' : 'Thêm ảnh'}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <ImageField label="Ảnh nền (ngang, rộng tối thiểu ~2000px)" value={edit.f.image} onChange={(v) => set('image', v)} error={errs.image} withFocal />
          <div className={s.grid2}>
            <Field label="Kiểu" error={errs.variant} hint="Lớp phủ xanh nhẹ, hợp với ảnh toà nhà dưới bầu trời">
              <select className={s.select} value={edit.f.variant} onChange={(e) => set('variant', e.target.value)}>
                <option value="">Bình thường</option>
                <option value="sky">sky – lớp trời xanh</option>
              </select>
            </Field>
            <Field label="Tiêu đề (tuỳ chọn)" error={errs.title}>
              <input className={`${s.input} ${inv(errs.title)}`} value={edit.f.title} maxLength={200} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Field label="Thứ tự (số nhỏ hiện trước)" error={errs.order}>
              <input type="number" min={0} max={999} className={`${s.input} ${inv(errs.order)}`} value={edit.f.order} onChange={(e) => set('order', e.target.value)} />
            </Field>
            <label className={s.check}><input type="checkbox" checked={edit.f.active} onChange={(e) => set('active', e.target.checked)} /> Bật</label>
            <Field label="Bắt đầu hiện (giờ Việt Nam) – bỏ trống = ngay" error={errs.start_at}>
              <input type="datetime-local" className={`${s.input} ${inv(errs.start_at)}`} value={edit.f.start_at} onChange={(e) => set('start_at', e.target.value)} />
            </Field>
            <Field label="Thôi hiện (giờ Việt Nam) – bỏ trống = không hết hạn" error={errs.end_at}>
              <input type="datetime-local" className={`${s.input} ${inv(errs.end_at)}`} value={edit.f.end_at} onChange={(e) => set('end_at', e.target.value)} />
            </Field>
          </div>
        </form>
      )}
    </>
  );
}

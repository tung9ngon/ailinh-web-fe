'use client';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { AssetField, assetBody, failMessage, Field, Forbidden, inv, nn, Notes, useLoad, type Asset } from '../kit';
import { savedMessage, slugify } from '../ui';

type Brand = {
  _id: string; slug: string; name: string; logo: { src: string; w: number; h: number } | null;
  caption: string | null; description: string | null; website: string | null; order: number; active: boolean;
};
type Form = { slug: string; name: string; logo: Asset; caption: string; description: string; website: string; order: string; active: boolean };

const toForm = (b: Brand | null): Form => ({
  slug: b?.slug ?? '', name: b?.name ?? '',
  logo: { src: b?.logo?.src ?? '', w: b?.logo ? String(b.logo.w) : '', h: b?.logo ? String(b.logo.h) : '' },
  caption: b?.caption ?? '', description: b?.description ?? '', website: b?.website ?? '',
  order: String(b?.order ?? 0), active: b?.active ?? true,
});

export default function ThuongHieu() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ items: Brand[] }>('/thuong-hieu');
  const [edit, setEdit] = useState<{ id: string | null; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));
  const open = (b: Brand | null) => { setErrs({}); setErr(''); setMsg(''); setEdit({ id: b?._id ?? null, f: toForm(b) }); };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const f = edit.f;
    setErrs({}); setErr(''); setMsg('');
    const logo = assetBody(f.logo);
    if (!logo.ok) { setErrs({ logo: 'Nhập đủ chiều rộng và chiều cao gốc của logo' }); return; }
    const body = {
      slug: f.slug, name: f.name, logo: logo.v, caption: nn(f.caption), description: nn(f.description),
      website: nn(f.website), order: Number(f.order) || 0, active: f.active,
    };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(edit.id ? `/thuong-hieu/${edit.id}` : '/thuong-hieu', { method: edit.id ? 'PUT' : 'POST', body });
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
          <h1>Thương hiệu</h1>
          <p className={s.sub}>Thương hiệu Ái Linh phân phối – hiện ở trang Về Ái Linh (chú thích ngắn) và Sản phẩm (mô tả, website).</p>
        </div>
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => open(null)}>+ Thêm thương hiệu</button>
      </div>
      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Logo</th><th>Tên</th><th>Chú thích (Về Ái Linh)</th><th>Website</th><th>Thứ tự</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {data?.items.map((b) => (
              <tr key={b._id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <td>{b.logo ? <img className={s.logoThumb} src={b.logo.src} alt="" /> : <span className={s.muted}>Chữ</span>}</td>
                <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(b); }}>{b.name}</a><br /><span className={`${s.mono} ${s.muted}`}>{b.slug}</span></td>
                <td>{b.caption ?? <span className={s.muted}>–</span>}</td>
                <td className={s.muted}>{b.website ?? '–'}</td>
                <td>{b.order}</td>
                <td><span className={`${s.chip} ${b.active ? s.c_active : ''}`}>{b.active ? 'Đang hiện' : 'Đã ẩn'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>{edit.id ? `Sửa: ${edit.f.name}` : 'Thêm thương hiệu'}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <div className={s.grid2}>
            <Field label="Tên thương hiệu" error={errs.name}>
              <input className={`${s.input} ${inv(errs.name)}`} value={edit.f.name} maxLength={100}
                onChange={(e) => { set('name', e.target.value); if (!edit.id) set('slug', slugify(e.target.value)); }} />
            </Field>
            <Field label="Mã" error={errs.slug} hint={edit.id ? 'Không đổi được sau khi tạo' : 'Tự tạo từ tên; chữ thường không dấu'}>
              <input className={`${s.input} ${s.mono} ${inv(errs.slug)}`} value={edit.f.slug} readOnly={!!edit.id} onChange={(e) => set('slug', e.target.value)} />
            </Field>
            <Field label="Chú thích ngắn – trang Về Ái Linh" error={errs.caption} hint="vd Thiết bị bếp">
              <input className={`${s.input} ${inv(errs.caption)}`} value={edit.f.caption} maxLength={80} onChange={(e) => set('caption', e.target.value)} />
            </Field>
            <Field label="Website hãng" error={errs.website} hint="Bắt đầu bằng https://">
              <input className={`${s.input} ${inv(errs.website)}`} value={edit.f.website} placeholder="https://" onChange={(e) => set('website', e.target.value)} />
            </Field>
            <Field label="Mô tả – trang Sản phẩm" error={errs.description} full>
              <textarea className={`${s.textarea} ${inv(errs.description)}`} value={edit.f.description} maxLength={300} onChange={(e) => set('description', e.target.value)} />
            </Field>
            <Field label="Thứ tự (số nhỏ lên trước)" error={errs.order}>
              <input type="number" min={0} max={999} className={`${s.input} ${inv(errs.order)}`} value={edit.f.order} onChange={(e) => set('order', e.target.value)} />
            </Field>
            <label className={s.check}><input type="checkbox" checked={edit.f.active} onChange={(e) => set('active', e.target.checked)} /> Đang hiện trên web</label>
          </div>
          <AssetField label="Logo (bỏ trống nếu chỉ hiện chữ)" value={edit.f.logo} onChange={(v) => set('logo', v)} error={errs.logo}
            hint="Rộng/cao là kích thước gốc của file logo (với SVG: theo viewBox), không phải kích thước hiển thị. Tải lên chỉ nhận jpg, png, webp; logo SVG cần đặt sẵn trong /img/brands/." />
        </form>
      )}
    </>
  );
}

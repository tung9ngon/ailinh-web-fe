'use client';
import { useState, type FormEvent } from 'react';
import { ROLES } from '@/app/(site)/tuyen-dung/data';
import { api } from '../api';
import s from '../admin.module.css';
import ImageField, { type Img } from '../ImageField';
import { AssetField, assetBody, failMessage, Field, Forbidden, inv, nn, Notes, useLoad, type Asset } from '../kit';
import { savedMessage } from '../ui';

type Kind = 'leader' | 'story';
type Person = {
  _id: string; kind: Kind; name: string; title: string | null; quote: string | null; story: string | null;
  photo: Img | null; cutout: { src: string; w: number; h: number } | null; job_group: string | null;
  cta_label: string | null; order: number; active: boolean;
};
type Form = {
  kind: Kind; name: string; title: string; quote: string; story: string; photo: Img | null;
  cutout: Asset; job_group: string; cta_label: string; order: string; active: boolean;
};

const KIND: Record<Kind, { label: string; page: string }> = {
  leader: { label: 'Lãnh đạo', page: 'trang Về Ái Linh' },
  story: { label: 'Người Ái Linh', page: 'trang Tuyển dụng' },
};

const toForm = (p: Person | null, kind: Kind): Form => ({
  kind: p?.kind ?? kind, name: p?.name ?? '', title: p?.title ?? '', quote: p?.quote ?? '', story: p?.story ?? '',
  photo: p?.photo ?? null, cutout: { src: p?.cutout?.src ?? '', w: p?.cutout ? String(p.cutout.w) : '', h: p?.cutout ? String(p.cutout.h) : '' },
  job_group: p?.job_group ?? '', cta_label: p?.cta_label ?? '', order: String(p?.order ?? 0), active: p?.active ?? true,
});

export default function Nguoi() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ items: Person[] }>('/nguoi');
  const [tab, setTab] = useState<Kind>('leader');
  const [edit, setEdit] = useState<{ id: string | null; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const items = data?.items.filter((p) => p.kind === tab) ?? null;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));

  function open(p: Person | null) {
    setErrs({}); setErr(''); setMsg('');
    setEdit({ id: p?._id ?? null, f: toForm(p, tab) });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const f = edit.f;
    setErrs({}); setErr(''); setMsg('');
    const cut = assetBody(f.cutout);
    if (f.kind === 'leader' && !cut.ok) {
      setErrs({ cutout: 'Nhập đủ chiều rộng và chiều cao gốc của ảnh tách nền' });
      return;
    }
    const body = {
      kind: f.kind, name: f.name, title: nn(f.title), quote: nn(f.quote), story: nn(f.story),
      photo: f.photo?.src ? { src: f.photo.src, alt: f.photo.alt } : null,
      cutout: f.kind === 'leader' && cut.ok ? cut.v : null,
      job_group: f.kind === 'story' && f.job_group ? f.job_group : null,
      cta_label: f.kind === 'story' ? nn(f.cta_label) : null,
      order: Number(f.order) || 0, active: f.active,
    };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(edit.id ? `/nguoi/${edit.id}` : '/nguoi', { method: edit.id ? 'PUT' : 'POST', body });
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
          <h1>Người</h1>
          <p className={s.sub}>Lãnh đạo hiện ở trang Về Ái Linh; &quot;Người Ái Linh&quot; hiện ở trang Tuyển dụng. Tắt &quot;Đang hiện&quot; để ẩn, không xoá.</p>
        </div>
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => open(null)}>+ Thêm {KIND[tab].label.toLowerCase()}</button>
      </div>

      <div className={s.tabs} role="tablist">
        {(Object.keys(KIND) as Kind[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setEdit(null); }}>{KIND[k].label}</button>
        ))}
      </div>

      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Ảnh</th><th>Họ tên</th><th>Chức danh</th><th>Thứ tự</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {items?.map((p) => (
              <tr key={p._id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <td>{p.photo?.src ? <img className={s.thumb} style={{ width: 54 }} src={p.photo.src} alt="" /> : <span className={s.muted}>–</span>}</td>
                <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(p); }}>{p.name}</a></td>
                <td>{p.title ?? <span className={s.muted}>–</span>}</td>
                <td>{p.order}</td>
                <td><span className={`${s.chip} ${p.active ? s.c_active : ''}`}>{p.active ? 'Đang hiện' : 'Đã ẩn'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {items && items.length === 0 && <p className={s.empty}>Chưa có ai trong mục này.</p>}
        {!items && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>{edit.id ? `Sửa: ${edit.f.name}` : `Thêm ${KIND[edit.f.kind].label.toLowerCase()}`}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <div className={s.grid2}>
            <Field label="Loại" error={errs.kind} hint={`Hiện ở ${KIND[edit.f.kind].page}`}>
              <select className={s.select} value={edit.f.kind} onChange={(e) => set('kind', e.target.value as Kind)}>
                {(Object.keys(KIND) as Kind[]).map((k) => <option key={k} value={k}>{KIND[k].label}</option>)}
              </select>
            </Field>
            <Field label="Họ tên" error={errs.name}>
              <input className={`${s.input} ${inv(errs.name)}`} value={edit.f.name} maxLength={100} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="Chức danh / vai trò" error={errs.title}>
              <input className={`${s.input} ${inv(errs.title)}`} value={edit.f.title} maxLength={150} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Field label="Thứ tự (số nhỏ lên trước)" error={errs.order}>
              <input type="number" min={0} max={999} className={`${s.input} ${inv(errs.order)}`} value={edit.f.order} onChange={(e) => set('order', e.target.value)} />
            </Field>
            <Field label="Câu nói / thông điệp" error={errs.quote} full>
              <textarea className={`${s.textarea} ${inv(errs.quote)}`} value={edit.f.quote} maxLength={1000} onChange={(e) => set('quote', e.target.value)} />
            </Field>
            {edit.f.kind === 'story' && (
              <>
                <Field label="Câu chuyện (tuỳ chọn)" error={errs.story} full>
                  <textarea className={`${s.textarea} ${inv(errs.story)}`} value={edit.f.story} maxLength={3000} onChange={(e) => set('story', e.target.value)} />
                </Field>
                <Field label="Khối việc gắn với người này" error={errs.job_group} hint="Nút trên thẻ dẫn tới vị trí của khối này">
                  <select className={s.select} value={edit.f.job_group} onChange={(e) => set('job_group', e.target.value)}>
                    <option value="">Không gắn</option>
                    {ROLES.map((r) => <option key={r.k} value={r.k}>{r.n}</option>)}
                  </select>
                </Field>
                <Field label="Chữ trên nút" error={errs.cta_label}>
                  <input className={`${s.input} ${inv(errs.cta_label)}`} value={edit.f.cta_label} maxLength={80} placeholder="vd Xem các vị trí đang mở" onChange={(e) => set('cta_label', e.target.value)} />
                </Field>
              </>
            )}
            <label className={`${s.check} ${s.full}`}>
              <input type="checkbox" checked={edit.f.active} onChange={(e) => set('active', e.target.checked)} /> Đang hiện trên web
            </label>
          </div>

          <ImageField label={edit.f.kind === 'leader' ? 'Ảnh nút chọn (ảnh nhỏ)' : 'Ảnh chân dung'} value={edit.f.photo} onChange={(v) => set('photo', v)} error={errs.photo} />

          {edit.f.kind === 'leader' && (
            <AssetField label="Ảnh người tách nền (PNG nền trong) – hiện lớn bên cạnh thông điệp" value={edit.f.cutout}
              onChange={(v) => set('cutout', v)} error={errs.cutout} />
          )}
        </form>
      )}
    </>
  );
}

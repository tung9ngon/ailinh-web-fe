'use client';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { failMessage, Field, Forbidden, inv, nn, Notes, useLoad } from '../kit';
import { LOC_STATUS, LOC_TYPE, savedMessage, slugify, USE_FOR } from '../ui';

type Pos = { x: number; y: number; lx: number; ly: number };
type Loc = {
  _id: string; slug: string; name: string; type: string; status: string; address: string | null; phone: string | null;
  email: string | null; scale_note: string | null; summary: string | null; map_url: string | null; map_pos: Pos | null;
  erp_warehouse: string | null; use_for: string[]; order: number;
};
type Form = {
  slug: string; name: string; type: string; status: string; address: string; phone: string; email: string; scale_note: string;
  summary: string; map_url: string; x: string; y: string; lx: string; ly: string; erp_warehouse: string; use_for: string[]; order: string;
};
const P = ['x', 'y', 'lx', 'ly'] as const;

const toForm = (l: Loc | null): Form => ({
  slug: l?.slug ?? '', name: l?.name ?? '', type: l?.type ?? 'showroom', status: l?.status ?? 'open',
  address: l?.address ?? '', phone: l?.phone ?? '', email: l?.email ?? '', scale_note: l?.scale_note ?? '', summary: l?.summary ?? '',
  map_url: l?.map_url ?? '', x: l?.map_pos ? String(l.map_pos.x) : '', y: l?.map_pos ? String(l.map_pos.y) : '',
  lx: l?.map_pos ? String(l.map_pos.lx) : '', ly: l?.map_pos ? String(l.map_pos.ly) : '',
  erp_warehouse: l?.erp_warehouse ?? '', use_for: l?.use_for ?? [], order: String(l?.order ?? 0),
});

export default function DiemDen() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ items: Loc[] }>('/diem-den');
  const [edit, setEdit] = useState<{ id: string | null; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));
  const open = (l: Loc | null) => { setErrs({}); setErr(''); setMsg(''); setEdit({ id: l?._id ?? null, f: toForm(l) }); };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    const f = edit.f;
    setErrs({}); setErr(''); setMsg('');
    const filled = P.filter((k) => f[k].trim() !== '');
    if (filled.length && filled.length < 4) { setErrs({ map_pos: 'Nhập đủ 4 số, hoặc để trống cả 4' }); return; }
    const body = {
      slug: f.slug, name: f.name, type: f.type, status: f.status, address: nn(f.address), phone: nn(f.phone), email: nn(f.email),
      scale_note: nn(f.scale_note), summary: nn(f.summary), map_url: nn(f.map_url),
      map_pos: filled.length === 4 ? { x: Number(f.x), y: Number(f.y), lx: Number(f.lx), ly: Number(f.ly) } : null,
      erp_warehouse: nn(f.erp_warehouse), use_for: f.use_for, order: Number(f.order) || 0,
    };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(edit.id ? `/diem-den/${edit.id}` : '/diem-den', { method: edit.id ? 'PUT' : 'POST', body });
    setBusy(false);
    if (!r.ok) { setErrs(r.fields ?? {}); setErr(failMessage(r)); return; }
    setMsg(savedMessage(r.data.revalidated));
    setEdit(null);
    reload();
  }

  const text = (k: keyof Form, label: string, max: number, hint?: string, full?: boolean) => (
    <Field label={label} error={errs[k]} hint={hint} full={full}>
      <input className={`${s.input} ${inv(errs[k])}`} value={edit!.f[k] as string} maxLength={max} onChange={(e) => set(k, e.target.value as never)} />
    </Field>
  );

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Điểm đến</h1>
          <p className={s.sub}>Showroom, kho, văn phòng – hiện ở Về Ái Linh (bản đồ mạng lưới), Liên hệ (điểm đến) và Tuyển dụng (nơi làm việc). Chuyển &quot;Đã đóng&quot; để ẩn.</p>
        </div>
        <button type="button" className={`${s.btn} ${s.primary}`} onClick={() => open(null)}>+ Thêm điểm đến</button>
      </div>
      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Tên</th><th>Loại</th><th>Trạng thái</th><th>Địa chỉ</th><th>Điện thoại</th><th>Thứ tự</th></tr></thead>
          <tbody>
            {data?.items.map((l) => (
              <tr key={l._id}>
                <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(l); }}>{l.name}</a></td>
                <td>{LOC_TYPE[l.type] ?? l.type}</td>
                <td><span className={`${s.chip} ${l.status === 'open' ? s.c_open : l.status === 'closed' ? s.c_disabled : s.c_draft}`}>{LOC_STATUS[l.status] ?? l.status}</span></td>
                <td>{l.address ?? <span className={s.muted}>[thiếu]</span>}</td>
                <td className={s.mono}>{l.phone ?? '–'}</td>
                <td>{l.order}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>{edit.id ? `Sửa: ${edit.f.name}` : 'Thêm điểm đến'}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <div className={s.grid2}>
            <Field label="Tên" error={errs.name}>
              <input className={`${s.input} ${inv(errs.name)}`} value={edit.f.name} maxLength={100}
                onChange={(e) => { set('name', e.target.value); if (!edit.id) set('slug', slugify(e.target.value)); }} />
            </Field>
            <Field label="Mã" error={errs.slug} hint={edit.id ? 'Không đổi được sau khi tạo' : 'Tự tạo từ tên'}>
              <input className={`${s.input} ${s.mono} ${inv(errs.slug)}`} value={edit.f.slug} readOnly={!!edit.id} onChange={(e) => set('slug', e.target.value)} />
            </Field>
            <Field label="Loại" error={errs.type}>
              <select className={s.select} value={edit.f.type} onChange={(e) => set('type', e.target.value)}>
                {Object.entries(LOC_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Trạng thái" error={errs.status}>
              <select className={s.select} value={edit.f.status} onChange={(e) => set('status', e.target.value)}>
                {Object.entries(LOC_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            {text('address', 'Địa chỉ', 300, undefined, true)}
            {text('phone', 'Điện thoại', 60)}
            {text('email', 'Email', 200)}
            {text('scale_note', 'Quy mô', 200, 'vd Toà nhà 6 tầng, hơn 5.000 m² trưng bày')}
            {text('map_url', 'Link chỉ đường (Google Maps)', 500, 'Bắt đầu bằng https://')}
            {text('summary', 'Mô tả trên bản đồ mạng lưới (Về Ái Linh)', 300, undefined, true)}
            {text('erp_warehouse', 'Tên kho trong ERPNext', 140, 'Dùng cho tích hợp ERP; không hiện trên web')}
            <Field label="Thứ tự (số nhỏ lên trước)" error={errs.order}>
              <input type="number" min={0} max={999} className={`${s.input} ${inv(errs.order)}`} value={edit.f.order} onChange={(e) => set('order', e.target.value)} />
            </Field>
            <fieldset className={`${s.field} ${s.full}`} style={{ border: 0, padding: 0, margin: 0 }}>
              <span>Dùng cho</span>
              <div className={s.checks}>
                {Object.entries(USE_FOR).map(([k, v]) => (
                  <label key={k} className={s.check}>
                    <input type="checkbox" checked={edit.f.use_for.includes(k)}
                      onChange={(e) => set('use_for', e.target.checked ? [...edit.f.use_for, k] : edit.f.use_for.filter((x) => x !== k))} />
                    {v}
                  </label>
                ))}
              </div>
              {errs.use_for && <span className={s.err}>{errs.use_for}</span>}
            </fieldset>
          </div>
          <fieldset className={s.field} style={{ border: 0, padding: 0, margin: 0 }}>
            <span>Vị trí chấm trên bản đồ mạng lưới (trang Về Ái Linh) – tuỳ chọn</span>
            <div className={s.grid3} style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>
              {P.map((k) => (
                <Field key={k} label={{ x: 'X chấm', y: 'Y chấm', lx: 'Lệch nhãn X', ly: 'Lệch nhãn Y' }[k]}>
                  <input type="number" className={`${s.input} ${inv(errs.map_pos)}`} value={edit.f[k]} onChange={(e) => set(k, e.target.value)} />
                </Field>
              ))}
            </div>
            <span className={s.hint}>Toạ độ theo khung bản đồ của trang (vd Showroom Bắc Ninh: 525, 165, −60, −20). Để trống cả 4 thì điểm không hiện trên bản đồ.</span>
            {errs.map_pos && <span className={s.err}>{errs.map_pos}</span>}
          </fieldset>
        </form>
      )}
    </>
  );
}

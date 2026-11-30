'use client';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { failMessage, Field, Forbidden, inv, Notes, useLoad } from '../kit';
import { fromTrieu, savedMessage, toTrieu } from '../ui';

type Tier = {
  code: string; name: string; order: number; threshold_goods_vnd: number; threshold_accessory_vnd: number;
  discount_material_pct: number; discount_noline_pct: number; discount_accessory_pct: number; source?: string;
};
type Form = { name: string; goods: string; acc: string; material: string; noline: string; accessory: string; source: string };

const nf = (n: number) => n.toLocaleString('vi-VN');
const pct = (n: number) => `${String(n).replace('.', ',')}%`;

export default function HangThanhVien() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ policy_year: number | null; items: Tier[] }>('/hang-thanh-vien');
  const [edit, setEdit] = useState<{ code: string; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const year = data?.policy_year;
  const set = (k: keyof Form, v: string) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));
  const open = (t: Tier) => {
    setErrs({}); setErr(''); setMsg('');
    setEdit({
      code: t.code,
      f: {
        name: t.name, goods: toTrieu(t.threshold_goods_vnd), acc: toTrieu(t.threshold_accessory_vnd),
        material: String(t.discount_material_pct), noline: String(t.discount_noline_pct), accessory: String(t.discount_accessory_pct),
        source: t.source ?? '',
      },
    });
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit || !year) return;
    setErrs({}); setErr(''); setMsg('');
    const f = edit.f;
    const num = (v: string) => (v.trim() === '' ? NaN : Number(v.replace(',', '.')));
    const body = {
      name: f.name.trim(),
      threshold_goods_vnd: fromTrieu(f.goods.replace(',', '.')), threshold_accessory_vnd: fromTrieu(f.acc.replace(',', '.')),
      discount_material_pct: num(f.material), discount_noline_pct: num(f.noline), discount_accessory_pct: num(f.accessory),
      source: f.source.trim(),
    };
    const missing = Object.entries(body).filter(([, v]) => typeof v === 'number' && Number.isNaN(v)).map(([k]) => k);
    if (missing.length) { setErrs(Object.fromEntries(missing.map((k) => [k, 'Nhập số']))); setErr('Kiểm tra lại các ô báo đỏ.'); return; }
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(`/hang-thanh-vien/${year}/${edit.code}`, { method: 'PUT', body });
    setBusy(false);
    if (!r.ok) { setErrs(r.fields ?? {}); setErr(r.fields ? r.message ?? failMessage(r) : failMessage(r)); return; }
    setMsg(savedMessage(r.data.revalidated));
    setEdit(null);
    reload();
  }

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Hạng thành viên {year ?? ''}</h1>
          <p className={s.sub}>Ngưỡng doanh số năm và mức chiết khấu của 5 hạng – trang Khách hàng ưu tiên.</p>
        </div>
      </div>
      <div className={`${s.note} ${s.warnNote}`}>
        <b>Số liệu chính sách.</b> Công cụ tính hạng trên website dùng ngay số liệu này sau khi lưu. Chỉ sửa theo văn bản chính sách đã duyệt và ghi rõ nguồn.
      </div>
      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Hạng</th><th>Doanh số hàng hoá/năm</th><th>Doanh số phụ kiện/năm</th><th>CK nguyên vật liệu</th><th>CK noline</th><th>CK phụ kiện</th><th>Nguồn</th></tr></thead>
          <tbody>
            {data?.items.map((t) => (
              <tr key={t.code}>
                <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(t); }}>{t.name}</a></td>
                <td>{nf(t.threshold_goods_vnd / 1e6)} triệu</td>
                <td>{nf(t.threshold_accessory_vnd / 1e6)} triệu</td>
                <td>{pct(t.discount_material_pct)}</td>
                <td>{pct(t.discount_noline_pct)}</td>
                <td>{pct(t.discount_accessory_pct)}</td>
                <td className={s.muted}>{t.source ?? '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className={s.empty}>Chưa có hạng nào cho năm chính sách.</p>}
        {!data && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>Sửa hạng {edit.f.name}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <div className={s.grid3}>
            <Field label="Tên hạng" error={errs.name}>
              <input className={`${s.input} ${inv(errs.name)}`} value={edit.f.name} maxLength={40} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field label="Ngưỡng doanh số hàng hoá (triệu đồng/năm)" error={errs.threshold_goods_vnd} hint={edit.f.goods ? `= ${nf(fromTrieu(edit.f.goods.replace(',', '.')) || 0)} đ` : undefined}>
              <input inputMode="decimal" className={`${s.input} ${inv(errs.threshold_goods_vnd)}`} value={edit.f.goods} onChange={(e) => set('goods', e.target.value)} />
            </Field>
            <Field label="Ngưỡng doanh số phụ kiện (triệu đồng/năm)" error={errs.threshold_accessory_vnd} hint={edit.f.acc ? `= ${nf(fromTrieu(edit.f.acc.replace(',', '.')) || 0)} đ` : undefined}>
              <input inputMode="decimal" className={`${s.input} ${inv(errs.threshold_accessory_vnd)}`} value={edit.f.acc} onChange={(e) => set('acc', e.target.value)} />
            </Field>
            <Field label="Chiết khấu nguyên vật liệu (%)" error={errs.discount_material_pct}>
              <input inputMode="decimal" className={`${s.input} ${inv(errs.discount_material_pct)}`} value={edit.f.material} onChange={(e) => set('material', e.target.value)} />
            </Field>
            <Field label="Chiết khấu noline (%)" error={errs.discount_noline_pct}>
              <input inputMode="decimal" className={`${s.input} ${inv(errs.discount_noline_pct)}`} value={edit.f.noline} onChange={(e) => set('noline', e.target.value)} />
            </Field>
            <Field label="Chiết khấu phụ kiện (%)" error={errs.discount_accessory_pct}>
              <input inputMode="decimal" className={`${s.input} ${inv(errs.discount_accessory_pct)}`} value={edit.f.accessory} onChange={(e) => set('accessory', e.target.value)} />
            </Field>
            <Field label="Nguồn văn bản chính sách (bắt buộc)" error={errs.source} full hint="vd Bảng D.3 Hạng khách hàng 2026 (VIP Benefit), gửi 15/11/2026">
              <input className={`${s.input} ${inv(errs.source)}`} value={edit.f.source} maxLength={300} onChange={(e) => set('source', e.target.value)} />
            </Field>
          </div>
          <p className={s.hint} style={{ margin: 0 }}>Ngưỡng của hạng sau phải lớn hơn hạng trước (Silver &lt; Gold &lt; Ruby &lt; Platinum &lt; Diamond).</p>
        </form>
      )}
    </>
  );
}

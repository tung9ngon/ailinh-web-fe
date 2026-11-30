'use client';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { failMessage, Field, Forbidden, inv, nn, Notes, numOrNull, useLoad } from '../kit';
import { fmtDay, fromPct, fromTrieu, PROMO_STATUS, PROMO_TYPE, savedMessage, toDateInput, toPct, toTrieu } from '../ui';

type Type = 'accessory_tiers' | 'noline_first_order' | 'volume_price';
type Promo = {
  slug: string; title: string; type: Type; status: string; valid_from: string | null; valid_to: string | null;
  note: string | null; order: number; rules: any; erp_refs?: Record<string, unknown>;
};

// Dòng bảng trong form: mọi ô là chuỗi để giữ nguyên thứ người dùng gõ; chuyển kiểu khi lưu.
type AccRow = { trieu: string; pct: string; label: string; free_shipping: boolean };
type VolRow = { group: string; label: string; qty_label: string; from: string; to: string; containers: string; price: string };
type Rules =
  | { type: 'accessory_tiers'; basis: string; retail: AccRow[]; dealer: AccRow[] }
  | { type: 'noline_first_order'; pct: string; condition: string }
  | { type: 'volume_price'; list_price: string; per_cont: string; tiers: VolRow[]; null_display: string };
type Form = { title: string; status: string; from: string; to: string; note: string; order: string; rules: Rules };

const EMPTY_ACC: AccRow = { trieu: '', pct: '', label: '', free_shipping: false };
const EMPTY_VOL: VolRow = { group: '', label: '', qty_label: '', from: '', to: '', containers: '', price: '' };
const str = (n: unknown) => (n == null ? '' : String(n));

function toRules(p: Promo): Rules {
  const r = p.rules ?? {};
  if (p.type === 'accessory_tiers') {
    const rows = (a: any[]) => (a ?? []).map((t) => ({ trieu: toTrieu(t.min_vnd), pct: toPct(t.rate), label: t.label ?? '', free_shipping: !!t.free_shipping }));
    return { type: p.type, basis: r.basis ?? '', retail: rows(r.retail), dealer: rows(r.dealer) };
  }
  if (p.type === 'noline_first_order') return { type: p.type, pct: toPct(r.rate), condition: r.condition ?? '' };
  return {
    type: 'volume_price', list_price: str(r.list_price_vnd), per_cont: str(r.sheets_per_container), null_display: r.null_price_display ?? '',
    tiers: (r.tiers ?? []).map((t: any) => ({ group: t.group ?? '', label: t.label ?? '', qty_label: t.qty_label ?? '', from: str(t.from), to: str(t.to), containers: str(t.containers), price: str(t.price_vnd) })),
  };
}

/** Form → rules gửi BE. Ô số trống gửi NaN/null để BE báo lỗi đúng chỗ – không tự điền số. */
function fromRules(r: Rules): unknown {
  const n = (v: string) => (v.trim() === '' ? NaN : Number(v.replace(',', '.')));
  if (r.type === 'accessory_tiers') {
    const rows = (a: AccRow[]) => a.map((t) => ({
      min_vnd: fromTrieu(t.trieu.replace(',', '.')), rate: fromPct(t.pct.replace(',', '.')), label: t.label.trim(),
      ...(t.free_shipping ? { free_shipping: true } : {}),
    }));
    return { basis: r.basis.trim(), retail: rows(r.retail), dealer: rows(r.dealer) };
  }
  if (r.type === 'noline_first_order') return { rate: fromPct(r.pct.replace(',', '.')), condition: r.condition.trim() };
  return {
    list_price_vnd: n(r.list_price), sheets_per_container: n(r.per_cont), null_price_display: r.null_display.trim(),
    tiers: r.tiers.map((t) => {
      const o: Record<string, unknown> = { group: t.group.trim(), label: t.label.trim(), qty_label: t.qty_label.trim(), price_vnd: numOrNull(t.price) };
      for (const k of ['from', 'to', 'containers'] as const) if (t[k].trim() !== '') o[k] = Number(t[k]);
      return o;
    }),
  };
}

export default function KhuyenMai() {
  const { data, forbidden, err: loadErr, reload } = useLoad<{ items: Promo[] }>('/khuyen-mai');
  const [edit, setEdit] = useState<{ slug: string; type: Type; erp?: Record<string, unknown>; f: Form } | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (forbidden) return <Forbidden />;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setEdit((e) => (e ? { ...e, f: { ...e.f, [k]: v } } : e));
  const setR = (patch: Partial<Rules>) => setEdit((e) => (e ? { ...e, f: { ...e.f, rules: { ...e.f.rules, ...patch } as Rules } } : e));

  const open = (p: Promo) => {
    setErrs({}); setErr(''); setMsg('');
    setEdit({
      slug: p.slug, type: p.type, erp: p.erp_refs,
      f: { title: p.title, status: p.status, from: toDateInput(p.valid_from), to: toDateInput(p.valid_to), note: p.note ?? '', order: String(p.order ?? 0), rules: toRules(p) },
    });
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit) return;
    setErrs({}); setErr(''); setMsg('');
    const f = edit.f;
    const body = {
      title: f.title.trim(), status: f.status, note: nn(f.note), order: Number(f.order) || 0,
      valid_from: f.from ? `${f.from}T00:00:00+07:00` : null, valid_to: f.to ? `${f.to}T23:59:59+07:00` : null,
      rules: fromRules(f.rules),
    };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>(`/khuyen-mai/${edit.slug}`, { method: 'PUT', body });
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
          <h1>Khuyến mại</h1>
          <p className={s.sub}>3 chương trình trên trang Khuyến mại. Mỗi chương trình gắn với máy tính thử trên trang nên chỉ sửa nội dung, không thêm/xoá chương trình.</p>
        </div>
      </div>
      <div className={`${s.note} ${s.warnNote}`}>
        <b>Số liệu chính sách.</b> Máy tính chiết khấu và bảng giá trên website dùng ngay số liệu này sau khi lưu. Chưa có giá thì để trống – trang hiện chữ thay giá (vd &quot;Liên hệ&quot;).
      </div>
      <Notes msg={msg} err={loadErr} />

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Chương trình</th><th>Loại</th><th>Trạng thái</th><th>Hiệu lực</th></tr></thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p.slug}>
                <td><a href="#sua" onClick={(e) => { e.preventDefault(); open(p); }}>{p.title}</a></td>
                <td>{PROMO_TYPE[p.type] ?? p.type}</td>
                <td><span className={`${s.chip} ${p.status === 'active' ? s.c_active : p.status === 'draft' ? s.c_draft : ''}`}>{PROMO_STATUS[p.status] ?? p.status}</span></td>
                <td className={s.muted}>{p.valid_from || p.valid_to ? `${fmtDay(p.valid_from)} → ${fmtDay(p.valid_to)}` : 'Chưa ghi thời hạn'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data && !loadErr && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && (
        <form id="sua" className={s.card} onSubmit={save} noValidate>
          <div className={s.head}>
            <h2>Sửa: {edit.f.title}</h2>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={() => setEdit(null)}>Huỷ</button>
              <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
            </div>
          </div>
          <Notes err={err} />
          <div className={s.grid3}>
            <Field label="Tên chương trình" error={errs.title} full>
              <input className={`${s.input} ${inv(errs.title)}`} value={edit.f.title} maxLength={200} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Field label="Trạng thái" error={errs.status} hint="Chỉ chương trình &quot;Đang chạy&quot; hiện trên web">
              <select className={s.select} value={edit.f.status} onChange={(e) => set('status', e.target.value)}>
                {Object.entries(PROMO_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Áp dụng từ ngày" error={errs.valid_from}>
              <input type="date" className={`${s.input} ${inv(errs.valid_from)}`} value={edit.f.from} onChange={(e) => set('from', e.target.value)} />
            </Field>
            <Field label="Đến hết ngày" error={errs.valid_to}>
              <input type="date" className={`${s.input} ${inv(errs.valid_to)}`} value={edit.f.to} onChange={(e) => set('to', e.target.value)} />
            </Field>
            <Field label="Ghi chú nội bộ" error={errs.note} full>
              <input className={`${s.input} ${inv(errs.note)}`} value={edit.f.note} maxLength={500} onChange={(e) => set('note', e.target.value)} />
            </Field>
          </div>
          {edit.erp && Object.keys(edit.erp).length > 0 && (
            <p className={s.hint} style={{ margin: 0 }}>Liên kết ERP (không sửa ở đây): {Object.entries(edit.erp).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`).join(' · ')}</p>
          )}

          <h2>Quy tắc – {PROMO_TYPE[edit.type]}</h2>
          {edit.f.rules.type === 'accessory_tiers' && (() => {
            const r = edit.f.rules;
            const table = (key: 'retail' | 'dealer', title: string) => (
              <div className={s.field}>
                <span>{title}</span>
                <div className={s.tableWrap}>
                  <table className={`${s.table} ${s.rowsTable}`}>
                    <thead><tr><th>Ngưỡng (triệu đồng)</th><th>Chiết khấu (%)</th><th>Nhãn bậc</th><th>Miễn phí giao</th><th></th></tr></thead>
                    <tbody>
                      {r[key].map((t, i) => {
                        const upd = (p: Partial<AccRow>) => setR({ [key]: r[key].map((x, j) => (j === i ? { ...x, ...p } : x)) } as Partial<Rules>);
                        return (
                          <tr key={i}>
                            <td><input inputMode="decimal" className={s.input} value={t.trieu} onChange={(e) => upd({ trieu: e.target.value })} aria-label="Ngưỡng (triệu)" /></td>
                            <td><input inputMode="decimal" className={s.input} value={t.pct} onChange={(e) => upd({ pct: e.target.value })} aria-label="Chiết khấu %" /></td>
                            <td><input className={s.input} value={t.label} maxLength={40} onChange={(e) => upd({ label: e.target.value })} aria-label="Nhãn" /></td>
                            <td><input type="checkbox" checked={t.free_shipping} onChange={(e) => upd({ free_shipping: e.target.checked })} aria-label="Miễn phí giao" /></td>
                            <td><button type="button" className={`${s.btn} ${s.small} ${s.danger}`} onClick={() => setR({ [key]: r[key].filter((_, j) => j !== i) } as Partial<Rules>)}>Xoá dòng</button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className={s.row}>
                  <button type="button" className={`${s.btn} ${s.small}`} onClick={() => setR({ [key]: [...r[key], { ...EMPTY_ACC }] } as Partial<Rules>)}>+ Thêm bậc</button>
                  <span className={s.hint}>Ngưỡng tăng dần từ trên xuống; tính trên giá trị đơn sau chiết khấu, trước VAT.</span>
                </div>
                {errs[key] && <span className={s.err}>{errs[key]}</span>}
              </div>
            );
            return (
              <>
                <Field label="Cách tính ngưỡng" error={errs.basis}>
                  <textarea className={`${s.textarea} ${inv(errs.basis)}`} value={r.basis} maxLength={300} onChange={(e) => setR({ basis: e.target.value })} />
                </Field>
                {table('retail', 'Khách lẻ')}
                {table('dealer', 'Đại lý (SRNQ · Dealer)')}
              </>
            );
          })()}

          {edit.f.rules.type === 'noline_first_order' && (
            <div className={s.grid2}>
              <Field label="Chiết khấu (%)" error={errs.rate}>
                <input inputMode="decimal" className={`${s.input} ${inv(errs.rate)}`} value={edit.f.rules.pct} onChange={(e) => setR({ pct: e.target.value })} />
              </Field>
              <Field label="Điều kiện áp dụng" error={errs.condition} full>
                <textarea className={`${s.textarea} ${inv(errs.condition)}`} value={edit.f.rules.condition} maxLength={300} onChange={(e) => setR({ condition: e.target.value })} />
              </Field>
            </div>
          )}

          {edit.f.rules.type === 'volume_price' && (() => {
            const r = edit.f.rules;
            const upd = (i: number, p: Partial<VolRow>) => setR({ tiers: r.tiers.map((x, j) => (j === i ? { ...x, ...p } : x)) });
            return (
              <>
                <div className={s.grid3}>
                  <Field label="Giá niêm yết (đồng/tấm)" error={errs.list_price_vnd}>
                    <input inputMode="numeric" className={`${s.input} ${inv(errs.list_price_vnd)}`} value={r.list_price} onChange={(e) => setR({ list_price: e.target.value })} />
                  </Field>
                  <Field label="Số tấm mỗi cont" error={errs.sheets_per_container}>
                    <input inputMode="numeric" className={`${s.input} ${inv(errs.sheets_per_container)}`} value={r.per_cont} onChange={(e) => setR({ per_cont: e.target.value })} />
                  </Field>
                  <Field label="Chữ hiện khi chưa có giá" error={errs.null_price_display} hint="vd Liên hệ">
                    <input className={`${s.input} ${inv(errs.null_price_display)}`} value={r.null_display} maxLength={40} onChange={(e) => setR({ null_display: e.target.value })} />
                  </Field>
                </div>
                <div className={s.field}>
                  <span>Bảng bậc giá</span>
                  <div className={s.tableWrap}>
                    <table className={`${s.table} ${s.rowsTable}`}>
                      <thead><tr><th>Nhóm</th><th>Bậc</th><th>Cột số lượng</th><th>Từ tấm</th><th>Đến tấm</th><th>Số cont</th><th>Giá (đồng/tấm)</th><th></th></tr></thead>
                      <tbody>
                        {r.tiers.map((t, i) => (
                          <tr key={i}>
                            <td><input className={s.input} value={t.group} maxLength={60} onChange={(e) => upd(i, { group: e.target.value })} aria-label="Nhóm" /></td>
                            <td><input className={s.input} value={t.label} maxLength={40} onChange={(e) => upd(i, { label: e.target.value })} aria-label="Bậc" /></td>
                            <td><input className={s.input} value={t.qty_label} maxLength={40} onChange={(e) => upd(i, { qty_label: e.target.value })} aria-label="Cột số lượng" /></td>
                            <td><input inputMode="numeric" className={s.input} value={t.from} onChange={(e) => upd(i, { from: e.target.value })} aria-label="Từ tấm" /></td>
                            <td><input inputMode="numeric" className={s.input} value={t.to} onChange={(e) => upd(i, { to: e.target.value })} aria-label="Đến tấm" /></td>
                            <td><input inputMode="numeric" className={s.input} value={t.containers} onChange={(e) => upd(i, { containers: e.target.value })} aria-label="Số cont" /></td>
                            <td><input inputMode="numeric" className={s.input} value={t.price} placeholder={r.null_display || 'trống'} onChange={(e) => upd(i, { price: e.target.value })} aria-label="Giá" /></td>
                            <td><button type="button" className={`${s.btn} ${s.small} ${s.danger}`} onClick={() => setR({ tiers: r.tiers.filter((_, j) => j !== i) })}>Xoá dòng</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className={s.row}>
                    <button type="button" className={`${s.btn} ${s.small}`} onClick={() => setR({ tiers: [...r.tiers, { ...EMPTY_VOL }] })}>+ Thêm bậc</button>
                    <span className={s.hint}>Bậc theo số tấm: điền Từ/Đến tấm. Bậc theo cont: điền Số cont. Giá để trống = chưa có giá.</span>
                  </div>
                  {errs.tiers && <span className={s.err}>{errs.tiers}</span>}
                </div>
              </>
            );
          })()}
          {errs.rules && <span className={s.err}>{errs.rules}</span>}
        </form>
      )}
    </>
  );
}

'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { failMessage, Field, Forbidden, inv, Notes, useLoad } from '../kit';
import { lines, savedMessage } from '../ui';

type Settings = {
  company_name: string; tagline: string; hotline: { display: string; tel: string }; zalo_url: string; email: string;
  showroom_line: string; distributor_brands: string[]; erp_base_url: string;
};
type Form = {
  company_name: string; tagline: string; hot_display: string; hot_tel: string; zalo_url: string; email: string;
  showroom_line: string; distributor_brands: string; erp_base_url: string;
};

export default function CaiDat() {
  const { data, forbidden, err: loadErr } = useLoad<Settings>('/cai-dat');
  const [f, setF] = useState<Form | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!data) return;
    setF({
      company_name: data.company_name ?? '', tagline: data.tagline ?? '', hot_display: data.hotline?.display ?? '', hot_tel: data.hotline?.tel ?? '',
      zalo_url: data.zalo_url ?? '', email: data.email ?? '', showroom_line: data.showroom_line ?? '',
      distributor_brands: (data.distributor_brands ?? []).join('\n'), erp_base_url: data.erp_base_url ?? '',
    });
  }, [data]);

  if (forbidden) return <Forbidden />;
  if (!f) return loadErr ? <Notes err={loadErr} /> : <p className={s.empty}>Đang tải…</p>;
  const set = (k: keyof Form, v: string) => setF((x) => ({ ...x!, [k]: v }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setErrs({}); setErr(''); setMsg('');
    const body = {
      company_name: f!.company_name, tagline: f!.tagline, hotline: { display: f!.hot_display, tel: f!.hot_tel.replace(/[\s.]/g, '') },
      zalo_url: f!.zalo_url, email: f!.email, showroom_line: f!.showroom_line, distributor_brands: lines(f!.distributor_brands),
      erp_base_url: f!.erp_base_url,
    };
    setBusy(true);
    const r = await api<{ revalidated: boolean }>('/cai-dat', { method: 'PUT', body });
    setBusy(false);
    if (!r.ok) { setErrs(r.fields ?? {}); setErr(failMessage(r)); return; }
    setMsg(savedMessage(r.data.revalidated));
  }

  const text = (k: keyof Form, label: string, hint?: string, full?: boolean) => (
    <Field label={label} error={errs[k]} hint={hint} full={full}>
      <input className={`${s.input} ${inv(errs[k])}`} value={f![k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );

  return (
    <form onSubmit={save} noValidate style={{ display: 'grid', gap: 20 }}>
      <div className={s.head}>
        <div>
          <h1>Cài đặt site</h1>
          <p className={s.sub}>Thông tin chung dùng ở chân trang và trang Liên hệ.</p>
        </div>
        <button type="submit" className={`${s.btn} ${s.primary}`} disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
      </div>
      <div className={`${s.note} ${s.warnNote}`}>Lưu xong, mọi trang của website được làm mới để hiện thông tin mới. Kiểm tra kỹ số hotline trước khi lưu.</div>
      <Notes msg={msg} err={err} />
      <section className={s.card}>
        <div className={s.grid2}>
          {text('company_name', 'Tên công ty', undefined, true)}
          {text('tagline', 'Khẩu hiệu', 'vd Tổng đại lý An Cường tại miền Bắc', true)}
          <Field label="Hotline – cách hiển thị" error={errs.hotline}>
            <input className={`${s.input} ${inv(errs.hotline)}`} value={f.hot_display} placeholder="0943.8888.63" onChange={(e) => set('hot_display', e.target.value)} />
          </Field>
          <Field label="Hotline – số để gọi (chỉ chữ số)" error={errs.hotline} hint="Dùng cho nút gọi: tel:…">
            <input className={`${s.input} ${s.mono} ${inv(errs.hotline)}`} value={f.hot_tel} inputMode="tel" placeholder="0943888863" onChange={(e) => set('hot_tel', e.target.value)} />
          </Field>
          {text('zalo_url', 'Link Zalo', 'Bắt đầu bằng https://')}
          {text('email', 'Email')}
          {text('showroom_line', 'Dòng showroom ở chân trang', 'vd Showroom: Lạc Long Quân, TP. Bắc Ninh', true)}
          <Field label="Thương hiệu phân phối (mỗi dòng một tên)" error={errs.distributor_brands}>
            <textarea className={`${s.textarea} ${inv(errs.distributor_brands)}`} value={f.distributor_brands} onChange={(e) => set('distributor_brands', e.target.value)} />
          </Field>
          {text('erp_base_url', 'Địa chỉ ERPNext', 'Cổng Đối tác đăng nhập vào đây. Bắt đầu bằng https://')}
        </div>
      </section>
    </form>
  );
}

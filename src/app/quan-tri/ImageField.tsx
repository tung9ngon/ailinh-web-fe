'use client';
import { useState } from 'react';
import { api } from './api';
import s from './admin.module.css';

export type Img = { src: string; alt: string; focal?: string };

/** Ảnh: tải lên (jpg/png/webp, TẠM ≤ 5 MB, lưu /uploads/…) hoặc nhập đường dẫn ảnh có sẵn /img/…; có xem trước. */
export default function ImageField({ label, value, onChange, error, withFocal }: {
  label: string; value: Img | null; onChange: (v: Img | null) => void; error?: string; withFocal?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [upErr, setUpErr] = useState('');
  const v = value ?? { src: '', alt: '' };

  async function upload(file: File | undefined) {
    if (!file) return;
    setUpErr('');
    if (file.size > 5 * 1024 * 1024) return setUpErr('Ảnh tối đa 5 MB.');
    const fd = new FormData();
    fd.append('file', file);
    setBusy(true);
    const r = await api<{ src: string }>('/anh', { body: fd });
    setBusy(false);
    if (!r.ok) return setUpErr(r.fields?.file ?? r.message ?? 'Chưa tải được ảnh.');
    onChange({ ...v, src: r.data.src });
  }

  return (
    <fieldset className={s.field} style={{ border: 0, padding: 0, margin: 0 }}>
      <span>{label}</span>
      <div className={s.grid2}>
        <label className={s.field}><span>Đường dẫn ảnh</span>
          <input className={`${s.input} ${error ? s.invalid : ''}`} value={v.src} placeholder="/img/… hoặc tải ảnh lên"
            onChange={(e) => onChange(e.target.value ? { ...v, src: e.target.value } : null)} />
        </label>
        <label className={s.field}><span>Mô tả ảnh (alt)</span>
          <input className={s.input} value={v.alt} disabled={!v.src} onChange={(e) => onChange({ ...v, alt: e.target.value })} />
        </label>
        {withFocal && (
          <label className={s.field}><span>Điểm lấy nét (vd 50% 35%)</span>
            <input className={s.input} value={v.focal ?? ''} disabled={!v.src} onChange={(e) => onChange({ ...v, focal: e.target.value || undefined })} />
          </label>
        )}
      </div>
      <div className={s.row}>
        <label className={`${s.btn} ${s.small}`}>
          {busy ? 'Đang tải…' : 'Tải ảnh lên'}
          <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {v.src && <button type="button" className={`${s.btn} ${s.small}`} onClick={() => onChange(null)}>Bỏ ảnh</button>}
        <span className={s.hint}>jpg, png, webp; tối đa 5 MB</span>
      </div>
      {(error || upErr) && <span className={s.err}>{upErr || error}</span>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.src && <img className={s.preview} src={v.src} alt={v.alt || 'Xem trước'} style={v.focal ? { objectPosition: v.focal } : undefined} />}
    </fieldset>
  );
}

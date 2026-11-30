'use client';
// Hộp đăng ký sự kiện (#rg trong prototype), gửi POST /api/tin-tuc/dang-ky.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { postEventRegistration } from '@/lib/api';
import type { Article } from '@/lib/content';
import { FOOT } from '@/lib/pages';
import { c } from './parts';
import { fmtDate } from './util';

type Errors = Partial<Record<'name' | 'tel' | 'n' | 'slug', string>>;

export default function RegisterDialog({ a, onClose }: { a: Article | null; onClose: () => void }) {
  const [name, setName] = useState('');
  const [tel, setTel] = useState('');
  const [n, setN] = useState('1');
  const [errors, setErrors] = useState<Errors>({});
  const [ok, setOk] = useState('');
  const [fail, setFail] = useState('');
  const [sending, setSending] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const telRef = useRef<HTMLInputElement>(null);
  const nRef = useRef<HTMLInputElement>(null);

  // mở hộp: xoá dữ liệu cũ, đưa con trỏ vào ô họ tên (như prototype); đóng hộp: trả tiêu điểm về nút đã mở hộp
  const opener = useRef<Element | null>(null);
  useEffect(() => {
    if (!a) return;
    opener.current = document.activeElement;
    setName(''); setTel(''); setN('1'); setErrors({}); setOk(''); setFail('');
    const t = setTimeout(() => nameRef.current?.focus(), 50);
    return () => { clearTimeout(t); (opener.current as HTMLElement | null)?.focus?.(); };
  }, [a]);

  const focusFirst = (e: Errors) => (e.name ? nameRef : e.tel ? telRef : e.n ? nRef : null)?.current?.focus();

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!a || sending) return;
    setOk(''); setFail('');
    const e: Errors = {};
    if (!name.trim()) e.name = 'Vui lòng nhập họ và tên';
    if (!/^[0-9 .+]{9,13}$/.test(tel.trim())) e.tel = 'Số điện thoại chưa đúng';
    setErrors(e);
    if (e.name || e.tel) return focusFirst(e);
    const count = Number(n) || 1;
    setSending(true);
    const r = await postEventRegistration({ slug: a.slug, name: name.trim(), tel: tel.trim(), n: count });
    setSending(false);
    if (r.ok) {
      setOk(`Cảm ơn ${name.trim()}. Ái Linh sẽ gọi xác nhận chỗ cho ${count} người. Mã: ${r.id}`);
    } else if (r.fields) {
      setErrors(r.fields);
      focusFirst(r.fields);
      if (r.fields.slug) setFail(r.fields.slug);
    } else {
      // 404 / 409 (sự kiện đã kết thúc, đóng đăng ký) có message; lỗi mạng thì không
      setFail(r.message ? `${r.message}. Quý khách gọi hotline ${FOOT.hot} để được hỗ trợ.` : `Chưa gửi được đăng ký. Quý khách thử lại, hoặc gọi hotline ${FOOT.hot}.`);
    }
  }

  const err = (k: keyof Errors) => (errors[k] ? <span className={c('err')} id={`rg-e-${k}`}>{errors[k]}</span> : null);
  const inv = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `rg-e-${k}` : undefined });

  return (
    <div className={c(`rg${a ? ' on' : ''}`)} role="dialog" aria-modal="true" aria-labelledby="rgt" aria-hidden={!a} inert={!a} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form onSubmit={submit} noValidate>
        <button className={c('x')} type="button" aria-label="Đóng" onClick={onClose}>×</button>
        <span className={c('dt')}>{a?.event ? `${fmtDate(a.event.start)} · ${a.event.where ?? ''}` : ''}</span>
        <h3 id="rgt">{a?.title}</h3>
        <label className={c('fl')}>Họ và tên<input ref={nameRef} autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} {...inv('name')} />{err('name')}</label>
        <label className={c('fl')}>Số điện thoại<input ref={telRef} type="tel" inputMode="tel" autoComplete="tel" required value={tel} onChange={(e) => setTel(e.target.value)} {...inv('tel')} />{err('tel')}</label>
        <label className={c('fl')}>Số người tham dự<input ref={nRef} type="number" min={1} max={20} value={n} onChange={(e) => setN(e.target.value)} {...inv('n')} />{err('n')}</label>
        <button className={c('btn')} type="submit" disabled={sending}>{sending ? 'Đang gửi…' : 'Giữ chỗ'} <span aria-hidden="true">→</span></button>
        <div role="status">
          {ok && <div className={c('ok on')}>{ok}</div>}
          {fail && <div className={c('fail')}>{fail}</div>}
        </div>
      </form>
    </div>
  );
}

'use client';
import { useRef, useState, type FormEvent } from 'react';
import { postCallback } from '@/lib/api';
import { FOOT } from '@/lib/pages';
import s from './lien-he.module.css';

// "Quý khách cần" – NEEDS trong prototype lien-he.html (BE kiểm cùng danh sách)
export const NEEDS = ['Tư vấn vật liệu', 'Báo giá', 'Hẹn xem showroom', 'Hợp tác đại lý', 'Báo tin khai trương Hưng Yên'];

type Errors = Partial<Record<'name' | 'tel' | 'need', string>>;

/** `need`/`onNeedChange`: trang truyền vào để các nút `data-need` chọn sẵn nhu cầu (như prototype). Không truyền thì form tự giữ. */
export default function CallbackForm(props: { need?: string; onNeedChange?: (n: string) => void }) {
  const [name, setName] = useState('');
  const [tel, setTel] = useState('');
  const [ownNeed, setOwnNeed] = useState(NEEDS[0]);
  const need = props.need ?? ownNeed;
  const setNeed = props.onNeedChange ?? setOwnNeed;
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [ok, setOk] = useState('');
  const [fail, setFail] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const telRef = useRef<HTMLInputElement>(null);

  const focusFirst = (e: Errors) => (e.name ? nameRef : e.tel ? telRef : null)?.current?.focus();

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setOk('');
    setFail(false);
    // kiểm tra phía trình duyệt như prototype; BE kiểm lại chặt hơn
    const e: Errors = {};
    if (!name.trim()) e.name = 'Vui lòng nhập họ và tên';
    if (!/^[0-9 .+]{9,13}$/.test(tel.trim())) e.tel = 'Số điện thoại chưa đúng';
    setErrors(e);
    if (e.name || e.tel) return focusFirst(e);

    setSending(true);
    const r = await postCallback({ name: name.trim(), tel: tel.trim(), need });
    setSending(false);
    if (r.ok) {
      setOk(`Cảm ơn ${name.trim()}. Ái Linh đã ghi nhận yêu cầu "${need}" và sẽ gọi lại số ${tel.trim()}. Mã yêu cầu: ${r.id}.`);
      setName('');
      setTel('');
      setNeed(NEEDS[0]);
    } else if (r.fields) {
      setErrors(r.fields);
      focusFirst(r.fields);
    } else {
      setFail(true); // giữ nguyên dữ liệu đã nhập
    }
  }

  return (
    <form className={s.form} onSubmit={submit} noValidate>
      <div className={s.fg}>
        <label>
          Họ và tên
          <input ref={nameRef} name="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
          {errors.name && <span className={s.err} id="e-name">{errors.name}</span>}
        </label>
        <label>
          Số điện thoại
          <input ref={telRef} name="tel" type="tel" required autoComplete="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)}
            aria-invalid={!!errors.tel} aria-describedby={errors.tel ? 'e-tel' : undefined} />
          {errors.tel && <span className={s.err} id="e-tel">{errors.tel}</span>}
        </label>
        <fieldset>
          <legend>Quý khách cần</legend>
          <div className={s.chips}>
            {NEEDS.map((n) => (
              <label key={n}>
                <input type="radio" name="need" value={n} checked={need === n} onChange={() => setNeed(n)} />
                <span>{n}</span>
              </label>
            ))}
          </div>
          {errors.need && <span className={s.err}>{errors.need}</span>}
        </fieldset>
      </div>
      <button className={s.btn} type="submit" disabled={sending}>
        {sending ? 'Đang gửi…' : 'Gửi yêu cầu gọi lại'} <span aria-hidden="true">→</span>
      </button>
      <div role="status">
        {ok && <div className={s.ok}>{ok}</div>}
        {fail && <div className={s.fail}>Chưa gửi được yêu cầu. Quý khách thử lại, hoặc gọi hotline {FOOT.hot}.</div>}
      </div>
      <p className={s.mini}>Thông tin chỉ dùng để Ái Linh liên hệ lại với Quý khách.</p>
    </form>
  );
}

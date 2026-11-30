'use client';
// Chuyển từ <script> của prototype dang-ky-mau-vat.html: 2 bước (Mẫu cần nhận → Thông tin nhận) + màn đã ghi nhận.
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react';
import { href } from '@/lib/pages';
import { HOTLINE, KEY, KINDS, MAX, QUICK, RECV, ROLES, kName, tint, type Kind, type Recv } from './data';
import { postSampleRequest } from '@/lib/api';
import s from './dang-ky-mau-vat.module.css';

type Item = { code: string; kind: Kind; qty: number };
type Field = 'tel' | 'name' | 'org' | 'addr' | 'date' | 'note' | 'role' | 'recv';
type Recap = { id: string; tel: string; show: string; total: number; place: string; date: string; who: string };

const d = (v: string) => ({ '--d': v }) as CSSProperties;
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/** Ngày mai theo giờ Việt Nam, dạng yyyy-mm-dd (min của ô ngày). */
const tomorrowVN = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(Date.now() + 86_400_000));

/** Tên trường trong câu "Vui lòng nhập …" (3 tên đầu theo prototype). */
const LABEL: Record<Field, string> = {
  tel: 'số điện thoại 10 số',
  name: 'họ và tên',
  addr: 'địa chỉ công trình',
  date: 'ngày cần mẫu (từ ngày mai)',
  org: 'đơn vị',
  note: 'ghi chú',
  role: 'vai trò',
  recv: 'nơi nhận mẫu',
};

export default function MauVatView() {
  // ---- toast
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = (m: string) => {
    setToast(m);
    setToastOn(true);
    clearTimeout(tt.current);
    tt.current = setTimeout(() => setToastOn(false), 2800);
  };
  useEffect(() => () => clearTimeout(tt.current), []);

  const reg = useRef<HTMLFormElement>(null);
  const shake = () => {
    const el = reg.current;
    if (!el) return;
    el.classList.remove(s.shake);
    void el.offsetWidth;
    el.classList.add(s.shake);
  };

  // ---- danh sách mẫu (bản nháp trong localStorage, như prototype)
  const [items, setItems] = useState<Item[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [flash, setFlash] = useState<{ i: number; t: number } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const total = (a: Item[] = items) => a.reduce((n, x) => n + x.qty, 0);

  /** Thêm 1 mã vào mảng `a` (sửa tại chỗ). Trả chỉ số dòng, -1 nếu mã rỗng, -2 nếu vượt MAX. */
  const addOne = (a: Item[], raw: string, kind: Kind, qty = 1): number => {
    let code = raw.replace(/\s+/g, ' ').trim().slice(0, 30);
    if (kind !== 'cat') code = code.toUpperCase();
    if (!code) return -1;
    const k = a.findIndex((x) => x.code === code && x.kind === kind);
    if (total(a) + qty > MAX) {
      say('Mỗi phiếu tối đa ' + MAX + ' mẫu. Gửi phiếu này rồi đăng ký thêm.');
      return -2;
    }
    if (k > -1) {
      a[k] = { ...a[k], qty: a[k].qty + qty };
      return k;
    }
    a.push({ code, kind, qty });
    return a.length - 1;
  };
  const commit = (a: Item[], fl: number | null) => {
    setItems(a);
    if (fl != null && fl > -1) setFlash({ i: fl, t: Date.now() });
  };

  // nạp bản nháp; #ma=101PL,503T từ trang khác thì thêm sẵn các mã
  useEffect(() => {
    let a: Item[] = [];
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(v)) a = v.filter((x) => x && x.code && KINDS.some((k) => k[0] === x.kind)).slice(0, MAX);
    } catch {
      /* bỏ qua: không có localStorage */
    }
    const m = /(?:^|&)ma=([^&]+)/.exec(location.hash.slice(1));
    let fl: number | null = null;
    if (m) decodeURIComponent(m[1]).split(',').forEach((c) => {
      const r = addOne(a, c, 'chip');
      if (r > -1) fl = r;
    });
    commit(a, fl);
    setLoaded(true);
    setMinDate(tomorrowVN());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* bỏ qua */
    }
  }, [items, loaded]);
  useEffect(() => {
    if (!flash) return;
    const r = listRef.current?.children[flash.i] as HTMLElement | undefined;
    r?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [flash]);

  const [code, setCode] = useState('');
  const [kind, setKind] = useState<Kind>('chip');
  const codeRef = useRef<HTMLInputElement>(null);
  const addFromInput = () => {
    const parts = code.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) {
      say('Nhập mã vật liệu, ví dụ 101PL hoặc nhiều mã cách nhau dấu phẩy');
      codeRef.current?.focus();
      return;
    }
    const a = [...items];
    let last = -1;
    for (const p of parts) {
      const r = addOne(a, p, kind);
      if (r === -2) break;
      if (r > -1) last = r;
    }
    setCode('');
    commit(a, last);
    codeRef.current?.focus();
  };
  const toggleQuick = (q: string) => {
    const c = 'Catalogue ' + q;
    const a = [...items];
    const k = a.findIndex((x) => x.kind === 'cat' && x.code === c);
    if (k > -1) {
      a.splice(k, 1);
      commit(a, null);
    } else commit(a, addOne(a, c, 'cat'));
  };
  const step = (i: number, dlt: number) => {
    if (dlt > 0 && total() >= MAX) {
      say('Mỗi phiếu tối đa ' + MAX + ' mẫu');
      return;
    }
    setItems(items.map((x, k) => (k === i ? { ...x, qty: Math.min(10, Math.max(1, x.qty + dlt)) } : x)));
  };
  const del = (i: number) => setItems(items.filter((_, k) => k !== i));

  // ---- chuyển bước
  const [pane, setPane] = useState(0);
  const panes = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const telRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const go = (n: number) => {
    setPane(n);
    if (n === 1) setTimeout(() => (tel ? nameRef : telRef).current?.focus({ preventScroll: true }), 350);
    if (n === 2) setTimeout(() => panes[2].current?.focus({ preventScroll: true }), 350);
  };
  const next = () => {
    if (!items.length) {
      shake();
      say('Thêm ít nhất một mã vật liệu');
      codeRef.current?.focus();
      return;
    }
    go(1);
  };

  // ---- thông tin nhận
  const [tel, setTel] = useState('');
  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [role, setRole] = useState(ROLES[0]);
  const [recv, setRecv] = useState<Recv>('sr');
  const [addr, setAddr] = useState('');
  const [date, setDate] = useState('');
  const [minDate, setMinDate] = useState('');
  const [note, setNote] = useState('');
  const [bad, setBad] = useState<Partial<Record<Field, boolean>>>({});
  const addrRef = useRef<HTMLInputElement>(null);
  const fieldRefs: Partial<Record<Field, React.RefObject<HTMLInputElement | null>>> = { tel: telRef, name: nameRef, addr: addrRef };
  const telDigits = tel.replace(/\D/g, '');
  const unbad = (f: Field) => bad[f] && setBad({ ...bad, [f]: false });
  const onTel = (v: string) => {
    const x = v.replace(/\D/g, '').slice(0, 10);
    setTel([x.slice(0, 4), x.slice(4, 7), x.slice(7)].filter(Boolean).join(' '));
    unbad('tel');
  };
  const onRecv = (v: Recv) => {
    setRecv(v);
    if (v === 'ct') setTimeout(() => addrRef.current?.focus(), 0);
  };
  const markBad = (fs: Field[]) => {
    setBad(Object.fromEntries(fs.map((f) => [f, true])));
    shake();
    say('Vui lòng nhập ' + fs.map((f) => LABEL[f]).join(', '));
    const first = fs.find((f) => fieldRefs[f]);
    if (first) fieldRefs[first]!.current?.focus();
  };

  // ---- gửi
  const [sending, setSending] = useState(false);
  const [recap, setRecap] = useState<Recap | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pane === 0) return next();
    if (sending || pane !== 1) return;
    const fs: Field[] = [];
    if (!/^0\d{9}$/.test(telDigits)) fs.push('tel');
    if (name.trim().length < 2) fs.push('name');
    if (recv === 'ct' && addr.trim().length < 6) fs.push('addr');
    if (fs.length) return markBad(fs);

    const body = { tel: telDigits, name: name.trim(), org: org.trim(), role, recv, addr: addr.trim(), date, note: note.trim(), items };
    setSending(true);
    const r = await postSampleRequest(body);
    setSending(false);
    if (!r.ok) {
      const f = r.fields ?? {};
      if (f.items) {
        go(0);
        shake();
        say(f.items);
        return;
      }
      const keys = (Object.keys(f) as Field[]).filter((k) => k in LABEL);
      if (keys.length) return markBad(keys);
      say(`Chưa gửi được. Vui lòng thử lại hoặc gọi ${HOTLINE}`); // giữ nguyên dữ liệu và bản nháp
      return;
    }
    const rv = RECV.find((x) => x[0] === recv)!;
    setRecap({
      id: r.id,
      tel,
      show: items.slice(0, 4).map((x) => x.code + (x.qty > 1 ? ' ×' + x.qty : '')).join(', ') + (items.length > 4 ? ` và ${items.length - 4} mã khác` : ''),
      total: total(),
      place: recv === 'ct' ? body.addr : rv[1] + ', ' + rv[2],
      date: date ? date.split('-').reverse().join('/') : '',
      who: body.name + (body.org ? ' · ' + body.org : ''),
    });
    setItems([]); // xoá bản nháp như prototype
    go(2);
  }

  // ---- ảnh nền lệch nhẹ theo chuột
  const bg = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return;
    const mv = (e: PointerEvent) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      if (bg.current) bg.current.style.translate = `${-x * 18}px ${-y * 12}px`;
    };
    addEventListener('pointermove', mv, { passive: true });
    return () => removeEventListener('pointermove', mv);
  }, []);

  const n = total();
  const paneProps = (k: number) => ({ 'aria-hidden': pane !== k, inert: pane !== k });
  const fld = (f: Field, extra?: string) => cx(s.f, extra, bad[f] && s.bad);

  return (
    <div className={s.page}>
      <section className={s.hero}>
        <div className={s.bg} ref={bg}>
          <Image src="/img/ailinh-showroom-an-cuong.jpg" alt="Phòng làm việc tại showroom Ái Linh, tường logo An Cường và Ái Linh, tủ mẫu màu bên phải" fill sizes="100vw" priority />
        </div>
        <div className={s.veil} />

        <div className={s.wrap}>
          <form className={cx(s.reg, s.glass, s.rise)} style={d('.1s')} ref={reg} noValidate onSubmit={submit}>
            <p className={s.eyebrow}>Dành cho đối tác</p>
            <h1>Đăng ký mẫu vật</h1>
            <p className={s.lead}>Chọn mã vật liệu cần mẫu, Ái Linh chuẩn bị và gọi xác nhận lịch nhận.</p>
            <div className={s.acct} style={pane === 2 ? { display: 'none' } : undefined}>
              <span>Đã có tài khoản đối tác?</span>
              <Link href={href('cong-doi-tac')}>Đăng nhập để tự điền thông tin →</Link>
            </div>

            <ol className={s.steps}>
              {['Mẫu cần nhận', 'Thông tin nhận mẫu'].map((t, k) => (
                <li key={t} className={cx(k === pane || (pane === 2 && k === 1) ? s.on : '', k < pane && s.done)}>
                  <b>{String(k + 1).padStart(2, '0')}</b>
                  {t}
                </li>
              ))}
            </ol>

            <div className={s.stage}>
              {/* BƯỚC 1 */}
              <div className={cx(s.pane, s.l)} ref={panes[0]} {...paneProps(0)}>
                <div className={s.add}>
                  <div className={s.f}>
                    <input id="code" ref={codeRef} type="text" placeholder=" " autoComplete="off" maxLength={80} enterKeyHint="done" value={code}
                      onChange={(e) => setCode(e.target.value)}
                      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { e.preventDefault(); addFromInput(); } }} />
                    <label htmlFor="code">Mã vật liệu, VD 101PL</label>
                  </div>
                  <div className={s.f}>
                    <select id="kind" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
                      {KINDS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                    </select>
                    <label htmlFor="kind">Loại mẫu</label>
                  </div>
                  <button className={s.plus} type="button" onClick={addFromInput}><span aria-hidden="true">+</span> Thêm</button>
                </div>
                <p className={s.hint}>
                  <span>Nhiều mã: cách nhau dấu phẩy · Tra mã trên <a href="https://ancuong.com/" target="_blank" rel="noopener">ancuong.com ↗</a></span>
                  <span>{n} mẫu · {items.length} mã</span>
                </p>
                <div className={s.quick}>
                  <span>Catalogue:</span>
                  {QUICK.map((q) => (
                    <button key={q} type="button" className={items.some((x) => x.kind === 'cat' && x.code === 'Catalogue ' + q) ? s.in : undefined} onClick={() => toggleQuick(q)}>{q}</button>
                  ))}
                </div>
                <div className={s.list} ref={listRef} role="list" aria-label="Mẫu đã chọn" aria-live="polite">
                  {items.map((it, i) => (
                    <div key={`${it.kind}:${it.code}${flash?.i === i ? ':' + flash.t : ''}`} className={cx(s.it, flash?.i === i && s.flash)} role="listitem">
                      <i style={{ '--c': it.kind === 'cat' ? '#1A1713' : tint(it.code) } as CSSProperties} aria-hidden="true">{it.kind === 'cat' ? 'CT' : it.code.slice(0, 2)}</i>
                      <span><b>{it.code}</b><small>{kName(it.kind)}</small></span>
                      <span className={s.qty}>
                        <button type="button" aria-label="Bớt 1" onClick={() => step(i, -1)}>−</button>
                        <output>{it.qty}</output>
                        <button type="button" aria-label="Thêm 1" onClick={() => step(i, 1)}>+</button>
                      </span>
                      <button type="button" className={s.del} aria-label={`Xoá ${it.code}`} onClick={() => del(i)}>×</button>
                    </div>
                  ))}
                </div>
                <div className={s.bar}>
                  <span className={s.sum}>Tối đa <b>{MAX}</b> mẫu mỗi phiếu</span>
                  <button className={s.go} type="button" aria-disabled={!items.length} onClick={next}>
                    {items.length ? `Tiếp tục (${n}) ` : 'Tiếp tục '}<i>→</i>
                  </button>
                </div>
              </div>

              {/* BƯỚC 2 */}
              <div className={cx(s.pane, s.r)} ref={panes[1]} {...paneProps(1)}>
                <div className={s.two}>
                  <div className={fld('tel', /^0\d{9}$/.test(telDigits) ? s.valid : undefined)}>
                    <input id="tel" ref={telRef} type="tel" inputMode="numeric" placeholder=" " autoComplete="tel" maxLength={12} value={tel} onChange={(e) => onTel(e.target.value)} />
                    <label htmlFor="tel">Số điện thoại *</label>
                    <span className={s.ok} aria-hidden="true">✓</span>
                  </div>
                  <div className={fld('name')}>
                    <input id="name" ref={nameRef} type="text" placeholder=" " autoComplete="name" maxLength={60} value={name} onChange={(e) => { setName(e.target.value); unbad('name'); }} />
                    <label htmlFor="name">Họ và tên *</label>
                  </div>
                </div>
                <div className={fld('org')}>
                  <input id="org" type="text" placeholder=" " autoComplete="organization" maxLength={80} value={org} onChange={(e) => { setOrg(e.target.value); unbad('org'); }} />
                  <label htmlFor="org">Đơn vị / xưởng / công ty</label>
                </div>
                <fieldset className={s.grp}>
                  <legend>Bạn là</legend>
                  <div className={cx(s.seg, s.c4)}>
                    {ROLES.map((r) => (
                      <label key={r}><input type="radio" name="role" value={r} checked={role === r} onChange={() => { setRole(r); unbad('role'); }} /><span>{r}</span></label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className={s.grp}>
                  <legend>Nhận mẫu tại</legend>
                  <div className={cx(s.seg, s.c3)}>
                    {RECV.map(([v, t, sub]) => (
                      <label key={v}><input type="radio" name="recv" value={v} checked={recv === v} onChange={() => onRecv(v)} /><span>{t}<small>{sub}</small></span></label>
                    ))}
                  </div>
                </fieldset>
                <div className={fld('addr', cx(s.addr, recv === 'ct' && s.on))}>
                  <input id="addr" ref={addrRef} type="text" placeholder=" " autoComplete="street-address" maxLength={160} value={addr} onChange={(e) => { setAddr(e.target.value); unbad('addr'); }} />
                  <label htmlFor="addr">Địa chỉ công trình nhận mẫu *</label>
                </div>
                <div className={s.two}>
                  <div className={fld('date')}>
                    <input id="date" type="date" placeholder=" " min={minDate || undefined} value={date} onChange={(e) => { setDate(e.target.value); unbad('date'); }} />
                    <label htmlFor="date">Ngày cần mẫu</label>
                  </div>
                  <div className={fld('note')}>
                    <input id="note" type="text" placeholder=" " maxLength={120} value={note} onChange={(e) => { setNote(e.target.value); unbad('note'); }} />
                    <label htmlFor="note">Công trình / ghi chú</label>
                  </div>
                </div>
                <div className={s.bar}>
                  <button className={s.back} type="button" onClick={() => go(0)}>← Mẫu</button>
                  <span className={s.sum}><b>{n}</b> mẫu · {items.length} mã</span>
                  <button className={s.go} type="submit" aria-disabled={sending}>
                    {sending ? 'Đang gửi…' : <>Gửi đăng ký <i>→</i></>}
                  </button>
                </div>
              </div>

              {/* ĐÃ GỬI */}
              <div className={cx(s.pane, s.r, s['done-v'])} ref={panes[2]} tabIndex={-1} {...paneProps(2)}>
                <span className={s.tick}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1F9D55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                <h2>Đã ghi nhận đăng ký</h2>
                <p>Phiếu <b className={s.code}>{recap?.id ?? 'MV-…'}</b>. Ái Linh sẽ gọi số <b>{recap?.tel ?? '…'}</b> để xác nhận mẫu và lịch nhận.</p>
                {recap && (
                  <dl className={s.recap}>
                    <dt>Mẫu</dt><dd>{recap.show} <span style={{ color: 'var(--ink3)' }}>({recap.total} mẫu)</span></dd>
                    <dt>Nhận tại</dt><dd>{recap.place}</dd>
                    {recap.date && <><dt>Cần trước</dt><dd>{recap.date}</dd></>}
                    <dt>Người nhận</dt><dd>{recap.who}</dd>
                  </dl>
                )}
                <div className={s.bar}>
                  <button className={s.ghost} type="button" onClick={() => go(0)}>+ Đăng ký thêm</button>
                  <Link className={s.ghost} href={href('cong-doi-tac')}>Cổng Đối tác →</Link>
                </div>
              </div>
            </div>
          </form>

          <aside className={cx(s.cap, s.rise)} style={d('.5s')}>
            <p>Tủ mẫu tại showroom Bắc Ninh<small>Muốn xem tận nơi trước khi chọn mã?</small></p>
            <Link href={href('lien-he', 'callback')}>Hẹn giờ ghé <span aria-hidden="true">→</span></Link>
          </aside>
        </div>
      </section>

      <div className={cx(s.toast, toastOn && s.on)} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}

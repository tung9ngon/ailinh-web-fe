'use client';
// Chuyển từ <script> của prototype cong-doi-tac.html: đăng nhập thẳng ERPNext, thẻ "Bạn đang đăng nhập",
// các ô "Bạn cần gì?" (cần đăng nhập thì nhắc đăng nhập), hiệu ứng nghiêng 3D theo chuột.
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { href } from '@/lib/pages';
import { HERO_IMG, LOGIN, ME, NEED, VIP } from './data';
import { ERP, call, erpUrl, isLive, store } from './erp';
import s from './cong-doi-tac.module.css';

const d = (v: string) => ({ '--d': v }) as CSSProperties;
const digitsOf = (v: string) => v.replace(/\D/g, '');
/** Tự tách 0943 888 863 như prototype */
const fmtTel = (v: string) => {
  const x = digitsOf(v).slice(0, 10);
  return [x.slice(0, 4), x.slice(4, 7), x.slice(7)].filter(Boolean).join(' ');
};
const TelLink = () => <a href={`tel:${NEED.tel}`}>{NEED.hotline}</a>;

type Note = { id: number; info: boolean; node: ReactNode } | null;
type Session = { user: string; name: string } | null;

export default function PortalView() {
  const [tel, setTel] = useState('');
  const [pwd, setPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [note, setNoteState] = useState<Note>(null);
  const [busy, setBusy] = useState(false);
  const [busyText, setBusyText] = useState(LOGIN.submit);
  const [done, setDone] = useState(false);
  const [session, setSession] = useState<Session>(null);
  const [live, setLive] = useState(true);
  const [toast, setToast] = useState({ text: '', on: false });
  const next = useRef(ERP.home);
  const fine = useRef(false);
  const loginRef = useRef<HTMLFormElement>(null);
  const telRef = useRef<HTMLInputElement>(null);
  const pwdRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const noteId = useRef(0);

  const valid = /^0\d{9}$/.test(digitsOf(tel));
  const setNote = (node: ReactNode, info = false) => setNoteState(node ? { id: ++noteId.current, info, node } : null);
  const say = (m: string) => {
    setToast({ text: m, on: true });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, on: false })), 2800);
  };
  /** chạy lại hiệu ứng (rung / nhấp nháy) trên khung đăng nhập */
  const replay = (c: 'shake' | 'pulse') => {
    const el = loginRef.current;
    if (!el) return;
    el.classList.remove(s.shake, s.pulse, s.rise);
    void el.offsetWidth;
    el.classList.add(s[c]);
  };
  const toLogin = (m: string) => {
    say(m);
    loginRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    replay('pulse');
    setTimeout(() => telRef.current?.focus({ preventScroll: true }), 450);
  };
  const nav = (path: string, label?: string) => {
    const url = erpUrl(path);
    if (isLive()) {
      location.assign(url);
      return;
    }
    setNote(<>Bản xem trước không mở được ERP trong khung này. <a href={url} target="_blank" rel="noopener">{label || 'Mở Cổng Đối tác'} →</a></>, true);
  };
  const showMe = (user: string, name?: string) => {
    const nm = name || store.get('alm-name') || 'Đối tác Ái Linh';
    setSession({ user, name: nm });
  };
  const showForm = () => {
    setSession(null);
    setBusy(false);
    setBusyText(LOGIN.submit);
  };

  useEffect(() => {
    setLive(isLive());
    const saved = store.get('alm-tel');
    if (saved) setTel(fmtTel(saved));
    fine.current = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches;
    /* đã có phiên ERP thì hiện thẻ "Bạn đang đăng nhập" */
    call('/api/method/frappe.auth.get_logged_user')
      .then((r) => {
        const m = r.data.message;
        if (r.ok && typeof m === 'string' && m !== 'Guest') showMe(m);
      })
      .catch(() => {});
    /* nền chuyển động nhẹ theo chuột */
    const onMove = (e: PointerEvent) => {
      if (!fine.current || !bgRef.current) return;
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      bgRef.current.style.translate = `${-x * 18}px ${-y * 12}px`;
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      removeEventListener('pointermove', onMove);
      clearTimeout(toastTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (session) return;
    const dd = digitsOf(tel);
    if (!/^0\d{9}$/.test(dd)) {
      replay('shake');
      setNote('Vui lòng nhập số điện thoại 10 số.');
      telRef.current?.focus();
      return;
    }
    if (!pwd) {
      replay('shake');
      setNote('Vui lòng nhập mật khẩu.');
      pwdRef.current?.focus();
      return;
    }
    setNote(null);
    setBusy(true);
    setBusyText('Đang đăng nhập…');
    store.set('alm-tel', remember ? tel : null);
    const body = new URLSearchParams({ usr: dd, pwd });
    setPwd(''); // mật khẩu chỉ nằm trong yêu cầu gửi ERP, xoá khỏi ô ngay sau khi gửi
    let r;
    try {
      r = await call('/api/method/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    } catch {
      /* ERP chưa mở CORS cho website hoặc mạng lỗi: chuyển sang trang đăng nhập của ERP */
      setBusy(false);
      setBusyText(LOGIN.submit);
      setNote(isLive() ? 'Đang chuyển sang hệ thống ERP Ái Linh…' : null, true);
      nav('/login?redirect-to=' + encodeURIComponent(next.current), 'Đăng nhập trên ERP Ái Linh');
      return;
    }
    if (r.ok && r.data.verification) {
      setBusy(false);
      setBusyText(LOGIN.submit);
      setNote('Tài khoản bật xác thực hai bước. Đang chuyển sang ERP để nhập mã…', true);
      nav('/login?redirect-to=' + encodeURIComponent(next.current), 'Hoàn tất trên ERP');
      return;
    }
    if (r.ok) {
      const full = typeof r.data.full_name === 'string' ? r.data.full_name : undefined;
      if (full) store.set('alm-name', full);
      setDone(true);
      setBusyText('Đăng nhập thành công');
      setTimeout(() => {
        if (isLive()) nav(next.current);
        else {
          setDone(false);
          setBusy(false);
          showMe(dd, full);
        }
      }, 650);
      return;
    }
    setBusy(false);
    setBusyText(LOGIN.submit);
    replay('shake');
    if (r.status === 401) setNote('Số điện thoại hoặc mật khẩu chưa đúng.');
    else if (r.status === 417 || r.status === 429 || r.status === 403)
      setNote(<>Tài khoản tạm khoá do đăng nhập sai nhiều lần. Thử lại sau ít phút hoặc gọi <TelLink />.</>);
    else setNote(<>Hệ thống ERP chưa phản hồi (mã {r.status}). Vui lòng thử lại hoặc gọi <TelLink />.</>);
  }

  async function logout() {
    try {
      await call('/api/method/logout');
    } catch {
      /* bỏ qua */
    }
    showForm();
    setNote('Bạn đã đăng xuất.', true);
  }

  const need = (path: string, m: string) => {
    if (session) {
      nav(path);
      return;
    }
    next.current = path;
    toLogin(m);
  };

  const [code, setCode] = useState('');
  const track = (e: FormEvent) => {
    e.preventDefault();
    const c = code.trim();
    const path = c ? ERP.order.replace('{code}', encodeURIComponent(c)) : ERP.order.replace('{code}', '');
    need(path, c ? 'Đăng nhập để xem trạng thái đơn ' + c : 'Đăng nhập để tra cứu đơn hàng');
  };

  /* thẻ "Bạn cần gì": màu đỏ loang ra từ điểm chuột đi vào, nghiêng 3D, đèn rọi theo chuột */
  const tilePos = (t: HTMLElement, e: RPointerEvent) => {
    const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    t.style.setProperty('--x', x + 'px');
    t.style.setProperty('--y', y + 'px');
    return [x / r.width - 0.5, y / r.height - 0.5];
  };
  const tileFx = {
    onPointerEnter: (e: RPointerEvent<HTMLElement>) => {
      if (!fine.current) return;
      tilePos(e.currentTarget, e);
      e.currentTarget.classList.add(s.live);
    },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => {
      if (!fine.current) return;
      const [x, y] = tilePos(e.currentTarget, e);
      e.currentTarget.style.transform = `translateY(-6px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg)`;
    },
    onPointerLeave: (e: RPointerEvent<HTMLElement>) => {
      if (!fine.current) return;
      tilePos(e.currentTarget, e);
      e.currentTarget.classList.remove(s.live);
      e.currentTarget.style.transform = '';
    },
  };
  /* thẻ thành viên: nghiêng 3D + ánh kim theo chuột */
  const cardFx = {
    onPointerEnter: () => fine.current && cardRef.current?.classList.add(s.live),
    onPointerMove: (e: RPointerEvent<HTMLDivElement>) => {
      const card = cardRef.current;
      if (!fine.current || !card) return;
      const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%');
      card.style.setProperty('--my', y * 100 + '%');
      card.style.transform = `rotateY(${(x - 0.5) * 18}deg) rotateX(${-(y - 0.5) * 14}deg) scale(1.02)`;
    },
    onPointerLeave: () => {
      const card = cardRef.current;
      if (!fine.current || !card) return;
      card.classList.remove(s.live);
      card.style.transform = '';
    },
  };
  /* nút đăng nhập: vệt đỏ loang từ điểm chuột */
  const goMove = (e: RPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', e.clientX - r.left + 'px');
    e.currentTarget.style.setProperty('--y', e.clientY - r.top + 'px');
  };

  const meName = session?.name ?? '';
  const meUser = session && session.user.indexOf('@') < 0 ? '' : session?.user ?? '';
  const initial = (meName || 'Á').trim().split(/\s+/).pop()!.charAt(0).toUpperCase();

  return (
    <div className={s.page}>
      <section className={s.hero} id="top">
        <div className={s.bg} ref={bgRef}>
          <Image src={HERO_IMG.src} alt={HERO_IMG.alt} fill sizes="100vw" priority />
        </div>
        <div className={s.veil} />

        <div className={s.wrap}>
          <div className={s.top}>
            <form className={`${s.login} ${s.glass} ${s.rise}`} style={d('.1s')} ref={loginRef} onSubmit={submit} noValidate>
              <div hidden={!!session}>
                <p className={s.hi}>{LOGIN.hi}</p>
                <h1>{LOGIN.title}</h1>
                <div className={`${s.f}${valid ? ' ' + s.valid : ''}`}>
                  <input
                    id="u" ref={telRef} name="usr" type="tel" inputMode="numeric" placeholder=" " autoComplete="username" maxLength={12}
                    value={tel} onChange={(e) => { setTel(fmtTel(e.target.value)); setNote(null); }}
                  />
                  <label htmlFor="u">{LOGIN.tel}</label>
                  <span className={s.ok} aria-hidden="true">✓</span>
                </div>
                <div className={s.f}>
                  <input
                    id="p" ref={pwdRef} name="pwd" type={showPwd ? 'text' : 'password'} placeholder=" " autoComplete="current-password"
                    value={pwd} onChange={(e) => { setPwd(e.target.value); setNote(null); }}
                  />
                  <label htmlFor="p">{LOGIN.pwd}</label>
                  <button className={s.eye} type="button" aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShowPwd(!showPwd)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
                  </button>
                </div>
                <div className={s.row}>
                  <label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> {LOGIN.remember}</label>
                  <a href={erpUrl(ERP.forgot)}>{LOGIN.forgot}</a>
                </div>
                <p className={`${s.msg}${note?.info ? ' ' + s.info : ''}`} role="alert" key={note?.id ?? 0}>{note?.node}</p>
                <button
                  className={`${s.go}${busy && !done ? ' ' + s.busy : ''}${done ? ' ' + s.done : ''}`}
                  type="submit" disabled={busy || done} onPointerMove={goMove}
                >
                  <span className={s.spin} aria-hidden="true" />
                  <span>{busyText}</span> <i>→</i>
                </button>
                <div className={s.new}>
                  <span>{LOGIN.newQ}</span>
                  <Link href={href('lien-he', 'callback')}>{LOGIN.newA}</Link>
                </div>
              </div>
              <div className={s.me} hidden={!session}>
                <p className={s.hi}>{ME.hi}</p>
                <h1>{ME.title}</h1>
                <div className={s.who}>
                  <span className={s.av}>{initial}</span>
                  <span><b>{meName}</b><span>{meUser}</span></span>
                </div>
                <a className={s.go} href={erpUrl(ERP.home)} {...(live ? {} : { target: '_blank', rel: 'noopener' })} onPointerMove={goMove}>
                  <span>{ME.enter}</span> <i>→</i>
                </a>
                <div className={s.new}>
                  <span>{ME.notYou}</span>
                  <button className={s.out} type="button" onClick={logout}>{ME.out}</button>
                </div>
              </div>
            </form>

            <div className={s.gap} />

            <aside className={`${s.vip} ${s.rise}`} style={d('.22s')} aria-label={VIP.head}>
              <div className={s.vipH}><p>{VIP.head}</p><span>{VIP.sub}</span></div>
              <div className={s.card3d} {...cardFx}>
                <div className={s.mcard} ref={cardRef}>
                  <span className={s.sheen} /><span className={s.glare} />
                  <div className={s.mcTop}>
                    <Image src="/img/logo_white.png" alt="" width={389} height={200} />
                    <b>{VIP.cardTier}</b>
                  </div>
                  <div className={s.chip} aria-hidden="true" />
                  <div className={s.mcBot}>
                    <div>{VIP.cardLabel}<strong>{VIP.cardName}</strong></div>
                    <span>{VIP.cardNo}</span>
                  </div>
                </div>
              </div>
              <ul className={s.perks}>
                {VIP.perks.map((p, k) => <li key={p} style={{ '--k': k } as CSSProperties}>{p}</li>)}
              </ul>
              <Link className={s.vipCta} href={href('khach-hang-uu-tien')}>{VIP.cta} <i>→</i></Link>
            </aside>
          </div>

          <section aria-labelledby="n">
            <div className={`${s.needH} ${s.rise}`} style={d('.4s')}>
              <h2 id="n">{NEED.title}</h2>
              <span className={s.line} />
              <a href={`tel:${NEED.tel}`}>{NEED.hotlineLabel} <b>{NEED.hotline}</b></a>
            </div>
            <div className={s.tiles}>
              <Link className={`${s.tile} ${s.glass} ${s.rise}`} style={d('.55s')} href={href('dang-ky-mau-vat')} {...tileFx}>
                <span className={s.fill} /><span className={s.spot} />
                <span className={s.ico}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect pathLength={1} x="4" y="4" width="7" height="7" rx="1" /><rect pathLength={1} x="13" y="4" width="7" height="7" rx="1" /><rect pathLength={1} x="4" y="13" width="7" height="7" rx="1" /><path pathLength={1} d="M16.5 13v7M13 16.5h7" /></svg></span>
                <span className={s.tx}><h3>{NEED.sample.h}</h3><p>{NEED.sample.p}</p></span>
                <span className={s.arr}>→</span>
              </Link>
              {/* Đặt hàng trong giao diện ERPNext (chốt 21/11/2026): chưa đăng nhập thì nhắc đăng nhập, có phiên thì mở trang ERP */}
              <a
                className={`${s.tile} ${s.glass} ${s.rise}`} style={d('.63s')} href={erpUrl(ERP.quote)}
                onClick={(e) => { e.preventDefault(); need(ERP.quote, NEED.quote.msg); }} {...tileFx}
              >
                <span className={s.fill} /><span className={s.spot} />
                <span className={s.ico}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M6 3.5h9l3 3v14H6z" /><path pathLength={1} d="M15 3.5v3h3" /><path pathLength={1} d="M9 11h6M9 14.5h6M9 18h3.5" /></svg></span>
                <span className={s.tx}><h3>{NEED.quote.h}</h3><p>{NEED.quote.p}</p></span>
                <span className={s.arr}>→</span>
              </a>
              <div className={`${s.tile} ${s.glass} ${s.t3} ${s.rise}`} style={d('.71s')} tabIndex={-1} {...tileFx}>
                <span className={s.fill} /><span className={s.spot} />
                <span className={s.ico}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path pathLength={1} d="M3 7.5 12 12l9-4.5M12 12v9" /></svg></span>
                <span className={s.tx}><h3>{NEED.track.h}</h3><p>{NEED.track.p}</p></span>
                <span className={s.arr}>→</span>
                <form className={s.track} onSubmit={track}>
                  <label htmlFor="code" className={s.sr}>{NEED.track.label}</label>
                  <input id="code" type="text" placeholder={NEED.track.placeholder} value={code} onChange={(e) => setCode(e.target.value)} />
                  <button type="submit" aria-label="Tra cứu">→</button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </section>

      <div className={`${s.toast}${toast.on ? ' ' + s.on : ''}`} role="status" aria-live="polite">{toast.text}</div>
    </div>
  );
}

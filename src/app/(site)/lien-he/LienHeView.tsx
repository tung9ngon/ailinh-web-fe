'use client';
import Image from 'next/image';
import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useReveal } from '@/lib/useReveal';
import CallbackForm, { NEEDS } from './CallbackForm';
import type { Location, SiteSettings } from '@/lib/content';
import { channels, contactOf, whoOf, type Icon } from './data';
import s from './lien-he.module.css';

const d = (v: string) => ({ '--d': v }) as CSSProperties;

const ICON: Record<Icon, React.ReactNode> = {
  tel: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />,
  zalo: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8.5 9h4l-4 4h4M15 9v4" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
};
const Svg = ({ k }: { k: Icon }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICON[k]}</svg>
);

// Tiêu đề hero tách từng chữ để hiện lần lượt (như prototype)
const H1: React.ReactNode[] = ['Đến', 'tận', 'nơi.', 'Chạm', <em key="em">tận tay.</em>];

const telOf = (p: string) => `tel:${p.replace(/\D/g, '')}`;

/** settings/locations: DB (quản trị → Cài đặt site, Điểm đến). locations null = điểm đến đang cập nhật. */
export default function LienHeView({ settings, locations }: { settings: SiteSettings | null; locations: Location[] | null }) {
  const C = contactOf(settings, locations);
  const CH = channels(C);
  const WHO = whoOf(C);
  const ZALO_URL = C.zalo;
  const loc = (slug: string) => locations?.find((l) => l.slug === slug);
  const sr = loc('showroom-bac-ninh'), kho = loc('tong-kho-thuong-tin'), hy = loc('showroom-hung-yen');
  const root = useRef<HTMLElement>(null);
  useReveal(root, s.on, undefined, 0.12); // ngưỡng prototype

  const [need, setNeed] = useState(NEEDS[0]);

  // toast "Đã chép"
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = (m: string) => {
    setToast(m);
    setToastOn(true);
    clearTimeout(tt.current);
    tt.current = setTimeout(() => setToastOn(false), 2200);
  };
  useEffect(() => () => clearTimeout(tt.current), []);
  const copy = (v: string) => {
    const done = () => say('Đã chép: ' + v);
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, () => say(v));
    else say(v);
  };

  // "Quý khách là ai?": sel = tab đang chọn, shown = nội dung đang hiện (đổi sau hiệu ứng mờ 300 ms)
  const [sel, setSel] = useState(0);
  const [shown, setShown] = useState(0);
  const [fade, setFade] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const ft = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (n: number) => {
    setSel(n);
    clearTimeout(ft.current);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(n); return; }
    setFade(true);
    ft.current = setTimeout(() => { setShown(n); setFade(false); }, 300);
  };
  useEffect(() => () => clearTimeout(ft.current), []);
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const bs = [...(tabsRef.current?.children ?? [])] as HTMLButtonElement[];
    const i = bs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    let n = -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % bs.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i + bs.length - 1) % bs.length;
    if (n < 0) return;
    e.preventDefault();
    bs[n].focus();
    show(n);
  };
  const w = WHO[shown];

  return (
    <main className={s.page} ref={root}>
      <section className={s.hero} id="top">
        <Image src="/img/ailinh-toa-nha.jpg" alt="Toà nhà Ái Linh One-Stop Shopping Center tại Bắc Ninh về đêm" fill sizes="100vw" priority />
        <div className={s.in}>
          <div>
            <p className={s.kick}>Liên hệ</p>
            <h1>
              {H1.map((x, i) => (
                <Fragment key={i}>
                  <span className={s.wd} style={{ '--i': i } as CSSProperties}>{x}</span>
                  {i < H1.length - 1 ? ' ' : null}
                </Fragment>
              ))}
            </h1>
            <p className={s.sub}>Vân gỗ, màu sắc, độ bóng cần được nhìn tận mắt. Ghé showroom, hoặc gọi trước để Ái Linh chuẩn bị sẵn mẫu cho Quý khách.</p>
          </div>
          <aside className={s.call} aria-label="Hotline Ái Linh">
            <small>Hotline tư vấn và đặt hàng</small>
            <a className={s.num} href={`tel:${C.tel}`}>
              <span className={s.ring}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICON.tel}</svg>
              </span>
              {C.hot}
            </a>
            {sr?.phone && (
              <div className={s.row}>
                <span>{sr.name}</span>
                <a href={telOf(sr.phone)} style={{ color: '#FF5A5F', fontWeight: 500 }}>{sr.phone}</a>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* 4 KÊNH */}
      <section className={s.band} style={{ paddingTop: 'clamp(40px,6vw,80px)' }} aria-labelledby="t-ch">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Bốn cách gặp Ái Linh</p>
          <h2 id="t-ch" className={s.rv} data-rv style={d('.1s')}>Chọn kênh nhanh nhất cho việc của Quý khách</h2>
          <div className={s.ch}>
            {CH.map((c, i) => (
              <div key={c.lb} className={`${s.cc} ${s.rv}`} data-rv style={d(`${0.08 * i}s`)}>
                <span className={s.ic}><Svg k={c.k} /></span>
                <span className={s.lb}>{c.lb}</span>
                <span className={s.val}>{c.val}</span>
                <p className={s.use}>{c.use}</p>
                <div className={s.acts}>
                  {c.acts.map(([t, h]) =>
                    h.startsWith('copy:') ? (
                      <button key={t} type="button" onClick={() => copy(h.slice(5))}>{t}</button>
                    ) : (
                      <a key={t} href={h === 'zalo' ? ZALO_URL : h}>{t}</a>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUÝ KHÁCH LÀ AI */}
      <section className={`${s.band} ${s.light}`} aria-labelledby="t-who">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Đúng người, đúng việc</p>
          <h2 id="t-who" className={s.rv} data-rv style={d('.1s')}>Quý khách đang cần gì?</h2>
          <p className={`${s.lead} ${s.rv}`} data-rv style={d('.2s')}>Chọn đúng nhóm để được nối thẳng tới bộ phận phụ trách, không phải hỏi qua nhiều nơi.</p>
          <div className={s.who}>
            <div className={`${s.tabs} ${s.rv}`} data-rv ref={tabsRef} role="tablist" aria-label="Nhóm khách hàng" onKeyDown={onTabKey}>
              {WHO.map((x, i) => (
                <button key={x.t} type="button" role="tab" aria-selected={i === sel} id={`tb${i}`} onClick={() => show(i)}>
                  <i>0{i + 1}</i>
                  <span><b>{x.t}</b><small>{x.s}</small></span>
                  <span className={s.ar} aria-hidden="true">→</span>
                </button>
              ))}
            </div>
            <div className={`${s.ans} ${s.rv}`} data-rv style={d('.15s')} role="tabpanel" aria-live="polite" aria-labelledby={`tb${sel}`}>
              <div className={fade ? s.fade : undefined}>
                <h3>{w.h}</h3>
                <p className={s.say}>{w.say}</p>
                <h4>Chuẩn bị sẵn để nhanh hơn</h4>
                <ul className={s.prep}>{w.prep.map((p) => <li key={p}>{p}</li>)}</ul>
                <div className={s.go}>
                  {w.go.map(([t, h, n], i) => (
                    <a key={t} className={`${s.btn}${i ? ' ' + s.gh : ''}`} href={h === 'zalo' ? ZALO_URL : h} onClick={n ? () => setNeed(n) : undefined}>{t}</a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ĐIỂM ĐẾN */}
      <section className={s.band} id="places" aria-labelledby="t-pl">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Điểm đến</p>
          <h2 id="t-pl" className={s.rv} data-rv style={d('.1s')}>Showroom để chọn, tổng kho để nhận</h2>
          {locations ? (
          <div className={s.places}>
            {sr && (
            <article className={`${s.pc} ${s.main} ${s.rv}`} data-rv>
              <div className={s.img}>
                <Image src="/img/ailinh-toa-nha.jpg" alt={`${sr.name} Ái Linh`} fill sizes="(max-width:980px) 100vw, 60vw" style={{ objectPosition: '55% 45%' }} />
                <span className={s.badge}>Showroom chính</span>
              </div>
              <div className={s.bd}>
                <span className={s.k}>Ái Linh One-Stop Shopping Center</span>
                <h3>{sr.name}</h3>
                <ul className={s.dl}>
                  {sr.address && <li><span>Địa chỉ</span>{sr.address}</li>}
                  {sr.scale_note && <li><span>Quy mô</span>{sr.scale_note}</li>}
                  {sr.phone && <li><span>Điện thoại</span><a href={telOf(sr.phone)}>{sr.phone}</a></li>}
                  {sr.email && <li><span>Email</span><a href={`mailto:${sr.email}`}>{sr.email}</a></li>}
                </ul>
                <div className={s.go}>
                  {sr.map_url && <a className={s.btn} target="_blank" rel="noopener" href={sr.map_url}>Chỉ đường <span aria-hidden="true">↗</span></a>}
                  <a className={`${s.btn} ${s.gh}`} href="#callback" onClick={() => setNeed('Hẹn xem showroom')}>Hẹn giờ ghé thăm</a>
                </div>
              </div>
            </article>
            )}
            {kho && (
            <article className={`${s.pc} ${s.rv}`} data-rv style={d('.1s')}>
              <div className={s.bd}>
                <span className={s.k}>Nhận hàng · Xuất kho</span>
                <h3>{kho.name}</h3>
                <ul className={s.dl}>
                  {kho.address && <li><span>Địa chỉ</span>{kho.address}</li>}
                  {kho.phone && <li><span>Điện thoại</span><a href={telOf(kho.phone)}>{kho.phone}</a></li>}
                  {kho.email && <li><span>Email</span><a href={`mailto:${kho.email}`}>{kho.email}</a></li>}
                </ul>
                {kho.map_url && (
                  <div className={s.go}>
                    <a className={`${s.btn} ${s.gh}`} target="_blank" rel="noopener" href={kho.map_url}>Chỉ đường <span aria-hidden="true">↗</span></a>
                  </div>
                )}
              </div>
            </article>
            )}
            {hy && (
            <article className={`${s.pc}${hy.status === 'coming_soon' ? ' ' + s.soon : ''} ${s.rv}`} data-rv style={d('.2s')}>
              <div className={s.bd}>
                <span className={s.k}>{hy.status === 'coming_soon' ? 'Sắp ra mắt' : 'Showroom'}</span>
                <h3>{hy.name}</h3>
                <ul className={s.dl}>
                  {hy.address && <li><span>Vị trí</span>{hy.address}</li>}
                  {hy.phone && <li><span>Điện thoại</span><a href={telOf(hy.phone)}>{hy.phone}</a></li>}
                </ul>
                {hy.status === 'coming_soon' ? (
                  <div className={s.go}>
                    <a className={`${s.btn} ${s.gh}`} href="#callback" onClick={() => setNeed('Báo tin khai trương Hưng Yên')}>Báo tôi khi khai trương</a>
                  </div>
                ) : hy.map_url && (
                  <div className={s.go}>
                    <a className={`${s.btn} ${s.gh}`} target="_blank" rel="noopener" href={hy.map_url}>Chỉ đường <span aria-hidden="true">↗</span></a>
                  </div>
                )}
              </div>
            </article>
            )}
          </div>
          ) : <p className={s.lead}>Thông tin điểm đến đang cập nhật.</p>}
          <div className={`${s.bh} ${s.rv}`} data-rv>
            <span><b>Công ty CP Thương mại và XNK Ái Linh</b> · Tổng đại lý An Cường tại miền Bắc</span>
            {settings?.distributor_brands.length ? <span>Phân phối: {settings.distributor_brands.join(' · ')}</span> : null}
          </div>
        </div>
      </section>

      {/* GỌI LẠI */}
      <section className={`${s.band} ${s.light}`} id="callback" aria-labelledby="t-cb">
        <div className={`${s.in} ${s.cb}`}>
          <div className={s.rv} data-rv>
            <p className={s.kick}>Để Ái Linh gọi lại</p>
            <h2 id="t-cb">Để lại số điện thoại, phần còn lại để Ái Linh lo</h2>
            <p className={s.big}>Một yêu cầu, <b>một người</b> phụ trách đến cùng.</p>
          </div>
          <div className={s.rv} data-rv style={d('.15s')}>
            <CallbackForm need={need} onNeedChange={setNeed} />
          </div>
        </div>
      </section>

      <nav className={s.dock} aria-label="Liên hệ nhanh">
        <a href={`tel:${C.tel}`}>Gọi ngay</a>
        <a href={ZALO_URL}>Nhắn Zalo</a>
      </nav>
      <div className={`${s.toast}${toastOn ? ' ' + s.on : ''}`} role="status">{toast}</div>
    </main>
  );
}

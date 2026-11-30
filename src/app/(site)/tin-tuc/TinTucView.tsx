'use client';
// Trang Tin tức – chuyển từ prototype tin-tuc.html. Dữ liệu là danh sách bài thật lấy từ BE (prop `items`);
// lọc, tìm không dấu, sắp xếp, "xem thêm" làm phía trình duyệt như prototype.
import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { postNewsletter } from '@/lib/api';
import type { Article, ArticleCategory } from '@/lib/content';
import { FOOT, href } from '@/lib/pages';
import { useReveal } from '@/lib/useReveal';
import ArticleView from './ArticleView';
import { CATS, NL_TOPICS, PAGE, QUOTE, TOPICS } from './data';
import HeroScene from './HeroScene';
import { Arrow, c, Card, CatTag, Cover, v } from './parts';
import RegisterDialog from './RegisterDialog';
import { byNew, byOld, dayParts, evState, fmtDate, fmtTime, fold, relatedOf } from './util';
import s from './tin-tuc.module.css';

type Props = { items: Article[]; renderedAt: number };

export default function TinTucView({ items, renderedAt }: Props) {
  const root = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  // "bây giờ": lúc máy chủ dựng trang (để HTML server và client khớp), cập nhật sau khi gắn vào trình duyệt
  const [now, setNow] = useState(renderedAt);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(t); }, []);
  useReveal(root, s.on, undefined, 0.12); // ngưỡng prototype

  const bySlug = useCallback((slug: string) => items.find((a) => a.slug === slug), [items]);
  const sorted = useMemo(() => [...items].sort(byNew), [items]);

  // ---- toast
  const [toastMsg, setToastMsg] = useState('');
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((t: string) => { setToastMsg(t); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToastMsg(''), 2200); }, []);

  // ---- hộp đọc bài + đăng ký sự kiện
  const [reading, setReading] = useState<string | null>(null);
  const [reg, setReg] = useState<string | null>(null);
  const lastFocus = useRef<Element | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const openR = useCallback((slug: string, push = true) => {
    if (!bySlug(slug)) return;
    if (!reading) lastFocus.current = document.activeElement;
    setReading(slug);
    if (push) try { history.replaceState(null, '', '#bai-' + slug); } catch { /* bỏ qua */ }
  }, [bySlug, reading]);
  const closeR = useCallback(() => {
    setReading(null);
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* bỏ qua */ }
    (lastFocus.current as HTMLElement | null)?.focus?.();
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = reading ? 'hidden' : '';
    if (reading && boxRef.current) { boxRef.current.scrollTop = 0; if (barRef.current) barRef.current.style.scale = '0 1'; boxRef.current.querySelector<HTMLElement>('button')?.focus(); }
    return () => { document.documentElement.style.overflow = ''; };
  }, [reading]);
  useEffect(() => { const m = location.hash.match(/^#bai-(.+)$/); if (m && bySlug(decodeURIComponent(m[1]))) openR(decodeURIComponent(m[1]), false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; if (reg) setReg(null); else if (reading) closeR(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [reg, reading, closeR]);

  // ---- hero
  const f = items.find((a) => a.featured) ?? sorted[0];
  const latest = sorted.filter((a) => a !== f && !a.event).slice(0, 4);

  // ---- sự kiện
  const evs = items.filter((a) => a.event).sort((a, b) => a.event!.start.localeCompare(b.event!.start));
  const up = evs.filter((a) => +new Date(a.event!.end ?? a.event!.start) >= now);
  const nx = up[0];
  const past = items.filter((a) => a.category === 'su-kien' && !a.event).sort(byNew).slice(0, 1);
  const evList = [...up.slice(1), ...past];

  // ---- góc khách hàng, nội bộ
  const customer = items.filter((a) => a.category === 'cam-nang' || a.category === 'khuyen-mai').sort(byNew).slice(0, 4);
  const internal = items.filter((a) => a.category === 'noi-bo').sort(byNew);

  // ---- kho tin
  const archive = useMemo(() => items.filter((a) => !a.event), [items]);
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'new' | 'old' | 'read'>('new');
  const [cat, setCat] = useState<'all' | ArticleCategory>('all');
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { const t = setTimeout(() => { setQ(qInput.trim()); setShown(PAGE); }, 160); return () => clearTimeout(t); }, [qInput]);
  const fq = fold(q);
  const list = useMemo(() => {
    const L = archive.filter((a) => (cat === 'all' || a.category === cat) && (!fq || fold(a.title + ' ' + a.excerpt + ' ' + CATS[a.category].n).includes(fq)));
    return L.sort(sort === 'old' ? byOld : sort === 'read' ? (a, b) => (a.read_minutes ?? 0) - (b.read_minutes ?? 0) || byNew(a, b) : byNew);
  }, [archive, cat, fq, sort]);
  const hl = (t: string): ReactNode => {
    if (!fq) return t;
    const i = fold(t).indexOf(fq);
    return i < 0 ? t : <>{t.slice(0, i)}<mark>{t.slice(i, i + fq.length)}</mark>{t.slice(i + fq.length)}</>;
  };
  const pickCat = (k: 'all' | ArticleCategory) => { setCat(k); setShown(PAGE); };
  const pickTopic = (t: string) => {
    if (t.startsWith('#')) { setQInput(''); setQ(''); pickCat(t.slice(1) as ArticleCategory); }
    else { setQInput(t); setQ(t); setCat('all'); setShown(PAGE); }
    document.getElementById('kho-tin')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  // thanh lọc dính bám theo menu ẩn/hiện của Header
  const [toolsUp, setToolsUp] = useState(false);
  useEffect(() => {
    let tk = false;
    const onScroll = () => { if (tk) return; tk = true; requestAnimationFrame(() => { tk = false; const h = document.getElementById('alm-head'); setToolsUp(!!h && h.style.translate === '0 -100%'); }); };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const readingA = reading ? bySlug(reading) : undefined;
  const regA = reg ? bySlug(reg) ?? null : null;
  let wi = 0;

  return (
    <main className={s.page} ref={root}>
      {/* HERO: BÀI NỔI BẬT + MỚI CẬP NHẬT */}
      <section className={s.hero} id="top" ref={heroRef}>
        <HeroScene heroRef={heroRef} />
        <div className={s.in}>
          <div className={s.ft}>
            <p className={s.kick}>Tin tức</p>
            <div className={s.fm}><CatTag a={f} /><span className={s.dt}>{fmtDate(f.published_at)} · {f.read_minutes ?? '–'} phút đọc</span></div>
            <h1>{f.title.split(' ').map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span style={v({ '--i': wi++ })}>{w}</span></Fragment>)}</h1>
            <p>{f.excerpt}</p>
            <div className={s.cta}>
              <button type="button" className={s.btn} onClick={() => openR(f.slug)}>Đọc bài <span aria-hidden="true">→</span></button>
              <a className={c('btn gl')} href="#kho-tin">Tất cả tin</a>
            </div>
          </div>
          <aside className={s.latest} aria-labelledby="t-lt">
            <h2 id="t-lt">Mới cập nhật</h2>
            <ol>
              {latest.map((a) => (
                <li key={a.slug}><button type="button" onClick={() => openR(a.slug)}><Cover a={a} sizes="72px" /><span><CatTag a={a} /><span className={s.dt}>{fmtDate(a.published_at)}</span><b>{a.title}</b></span></button></li>
              ))}
            </ol>
            <nav className={s.jump} aria-label="Chuyên mục">
              <a href="#su-kien">Sự kiện</a><a href="#khach-hang">Góc khách hàng</a><a href="#noi-bo">Người Ái Linh</a><a href="#kho-tin">Tất cả tin</a>
            </nav>
          </aside>
        </div>
      </section>

      {/* SỰ KIỆN NỔI BẬT */}
      <section className={c('band ev')} id="su-kien" aria-labelledby="t-ev">
        <div className={s.in}>
          <div className={s.hd}>
            <div>
              <p className={c('kick rv')} data-rv>Sự kiện nổi bật</p>
              <h2 id="t-ev" className={s.rv} data-rv style={v({ '--d': '.1s' })}>Gặp nhau tại Ái Linh</h2>
              <p className={c('lead rv')} data-rv style={v({ '--d': '.2s' })}>Ngày trải nghiệm vật liệu, hội thảo cho kiến trúc sư, gặp mặt đại lý. Đăng ký trước để Ái Linh chuẩn bị chỗ và mẫu cho bạn.</p>
            </div>
          </div>
          <div className={s.evg}>
            <div className={c('next rv')} data-rv>
              {nx ? (
                <>
                  <Image src={nx.cover?.src ?? '/img/ailinh-toa-nha.jpg'} alt="" fill sizes="(max-width:980px) 100vw, 50vw" />
                  <span className={s.tag}>Sự kiện tiếp theo</span>
                  <h3>{nx.title}</h3>
                  <p className={s.where}>{fmtDate(nx.event!.start)} · {fmtTime(nx.event!.start)} · {nx.event!.where}<br />Dành cho: {nx.event!.audience}</p>
                  <Countdown to={nx.event!.start} />
                  <div className={s.act}>
                    {nx.event!.registration_open !== false && (
                      <button type="button" className={s.btn} onClick={() => setReg(nx.slug)}>{nx.event!.partner ? 'Xác nhận tham dự' : 'Đăng ký tham dự'} <span aria-hidden="true">→</span></button>
                    )}
                    <button type="button" className={c('btn gl')} onClick={() => openR(nx.slug)}>Chi tiết</button>
                  </div>
                </>
              ) : (
                <>
                  <Image src="/img/ailinh-toa-nha.jpg" alt="" fill sizes="(max-width:980px) 100vw, 50vw" />
                  <span className={s.tag}>Sắp công bố</span><h3>Lịch sự kiện mới đang được chuẩn bị</h3><p className={s.where}>Đăng ký nhận bản tin để biết sớm nhất.</p>
                </>
              )}
            </div>
            <ul className={s.evl}>
              {evList.map((a, i) => {
                const dp = dayParts(a.event ? a.event.start : a.published_at);
                const pst = !a.event;
                return (
                  <li key={a.slug} className={s.rv} data-rv style={v({ '--d': `${0.08 * i}s` })}>
                    <button type="button" className={c(`evi${pst ? ' past' : ''}`)} onClick={() => openR(a.slug)}>
                      <span className={s.dd}><span><b>{dp.d}</b><span>Th {dp.m}/{dp.y}</span></span></span>
                      <span><h3>{a.title}{pst && <span className={s.st}>Đã diễn ra</span>}</h3><p>{a.event ? `${a.event.where} · ${a.event.audience}` : a.excerpt}</p></span>
                      <span className={s.arw}><Arrow /></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* GÓC KHÁCH HÀNG */}
      <section className={s.band} id="khach-hang" aria-labelledby="t-kh">
        <div className={s.in}>
          <div className={s.hd}>
            <div>
              <p className={c('kick rv')} data-rv>Dành cho khách hàng</p>
              <h2 id="t-kh" className={s.rv} data-rv style={v({ '--d': '.1s' })}>Chọn đúng vật liệu từ đầu</h2>
              <p className={c('lead rv')} data-rv style={v({ '--d': '.2s' })}>Cẩm nang chọn ván, phụ kiện, sàn gỗ và các ưu đãi đang chạy, viết cho gia chủ, kiến trúc sư và xưởng.</p>
            </div>
            <div className={c('topics rv')} data-rv style={v({ '--d': '.2s' })} role="group" aria-label="Chủ đề">
              {TOPICS.map(([n, t]) => <button key={n} type="button" onClick={() => pickTopic(t)}>{n}</button>)}
            </div>
          </div>
          <div className={s.cg}>{customer.map((a, i) => <Card key={a.slug} a={a} i={i} now={now} onOpen={openR} extra="rv" />)}</div>
          <div className={c('help rv')} data-rv>
            <p>Cần người tư vấn cho công trình cụ thể? Đội ngũ Ái Linh gọi lại cho bạn.</p>
            <div className={s.act}>
              <Link className={s.btn} href={href('lien-he', 'callback')}>Yêu cầu gọi lại <span aria-hidden="true">→</span></Link>
              <Link className={c('btn gh')} href={href('dang-ky-mau-vat')}>Đăng ký mẫu vật</Link>
            </div>
          </div>
        </div>
      </section>

      {/* NGƯỜI ÁI LINH – TIN NỘI BỘ */}
      <section className={c('band ppl')} id="noi-bo" aria-labelledby="t-nb">
        <div className={s.in}>
          <div className={s.hd}>
            <div>
              <p className={c('kick rv')} data-rv>Tin nội bộ</p>
              <h2 id="t-nb" className={s.rv} data-rv style={v({ '--d': '.1s' })}>Người Ái Linh</h2>
              <p className={c('lead rv')} data-rv style={v({ '--d': '.2s' })}>Chuyện ở kho, ở showroom, trên xe giao hàng. Những người làm nên mỗi đơn hàng đúng hẹn.</p>
            </div>
            <Link className={c('btn gh rv')} data-rv href={href('tuyen-dung')} style={v({ '--d': '.2s' })}>Gia nhập Ái Linh <span aria-hidden="true">→</span></Link>
          </div>
          <div className={s.mos}>
            <div>
              {internal[0] && (
                <button type="button" className={c('big rv')} data-rv onClick={() => openR(internal[0].slug)}>
                  <Cover a={internal[0]} sizes="(max-width:980px) 100vw, 55vw" />
                  <div><CatTag a={internal[0]} /><span className={s.dt}>{fmtDate(internal[0].published_at)}</span></div>
                  <h3>{internal[0].title}</h3><p>{internal[0].excerpt}</p>
                </button>
              )}
            </div>
            <div className={s.sm}>
              {internal.slice(1, 4).map((a, i) => (
                <button key={a.slug} type="button" className={c('row rv')} data-rv style={v({ '--d': `${0.08 * (i + 1)}s` })} onClick={() => openR(a.slug)}>
                  <Cover a={a} sizes="150px" />
                  <span><CatTag a={a} /> <span className={s.dt}>· {fmtDate(a.published_at)}</span><h3>{a.title}</h3><p>{a.excerpt}</p></span>
                </button>
              ))}
              <blockquote className={c('quote rv')} data-rv style={v({ '--d': '.3s' })}>{QUOTE.text}<small>{QUOTE.by}</small></blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* KHO TIN */}
      <section className={s.band} id="kho-tin" aria-labelledby="t-kt">
        <div className={s.in}>
          <p className={c('kick rv')} data-rv>Tất cả tin</p>
          <h2 id="t-kt" className={s.rv} data-rv style={v({ '--d': '.1s' })}>Kho tin Ái Linh</h2>
          <div className={c(`tools${toolsUp ? ' up' : ''}`)}>
            <div className={s.tr}>
              <label className={s.sr}>
                <span className={s.sronly}>Tìm bài viết</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
                <input type="search" placeholder="Tìm bài viết, ví dụ: tu bep, san go, hettich…" autoComplete="off" value={qInput} onChange={(e) => setQInput(e.target.value)} />
              </label>
              <select aria-label="Sắp xếp" value={sort} onChange={(e) => { setSort(e.target.value as typeof sort); setShown(PAGE); }}>
                <option value="new">Mới nhất</option><option value="old">Cũ nhất</option><option value="read">Đọc nhanh trước</option>
              </select>
            </div>
            <div className={s.chips} role="group" aria-label="Lọc theo chuyên mục">
              {([['all', 'Tất cả', archive.length], ...(Object.keys(CATS) as ArticleCategory[]).map((k) => [k, CATS[k].n, archive.filter((a) => a.category === k).length])] as [string, string, number][]).map(([k, n, cnt]) => (
                <button key={k} type="button" aria-pressed={k === cat} onClick={() => pickCat(k as 'all' | ArticleCategory)}>{n}<i>{cnt}</i></button>
              ))}
            </div>
          </div>
          <p className={s.cnt} aria-live="polite">{list.length ? `${list.length} bài${cat !== 'all' ? ' · ' + CATS[cat].n : ''}${q ? ' · từ khoá "' + q + '"' : ''}` : ''}</p>
          <div className={s.ag}>
            {list.length
              ? list.slice(0, shown).map((a, i) => <Card key={a.slug + q + cat + sort} a={a} i={i % PAGE} now={now} title={hl(a.title)} onOpen={openR} />)
              : <div className={s.empty}><b>Chưa có bài phù hợp</b>Thử từ khoá khác, hoặc xem tất cả chuyên mục.<div style={{ marginTop: 18 }}><button type="button" className={c('btn gh')} onClick={() => { setQInput(''); setQ(''); pickCat('all'); }}>Xoá bộ lọc</button></div></div>}
          </div>
          {list.length > shown && <div className={s.more}><button type="button" className={c('btn gh')} onClick={() => setShown(shown + PAGE)}>Xem thêm tin <span aria-hidden="true">↓</span></button></div>}
        </div>
      </section>

      {/* NHẬN BẢN TIN */}
      <section className={c('band nl')} aria-labelledby="t-nl">
        <Image src="/img/ailinh-slide-2.jpg" alt="" fill sizes="100vw" />
        <div className={s.in}>
          <div className={s.rv} data-rv>
            <p className={s.kick}>Nhận bản tin</p>
            <h2 id="t-nl">Không bỏ lỡ sự kiện và ưu đãi</h2>
            <p className={s.lead}>Chọn nội dung bạn quan tâm. Ái Linh gửi bản tin khi có tin mới, không gửi quảng cáo dồn dập.</p>
            <p className={s.mini}>Hoặc nhắn Zalo Ái Linh: <a href={`https://zalo.me/${FOOT.tel}`} style={{ color: 'inherit', textDecoration: 'underline' }}>{FOOT.hot}</a></p>
          </div>
          <NewsletterForm />
        </div>
      </section>

      {/* ĐỌC BÀI */}
      <div className={c(`rd${readingA ? ' on' : ''}`)} role="dialog" aria-modal="true" aria-labelledby="rt" aria-hidden={!readingA} inert={!readingA} onClick={(e) => { if (e.target === e.currentTarget) closeR(); }}>
        <div className={s.box} ref={boxRef} onScroll={(e) => { const b = e.currentTarget, m = b.scrollHeight - b.clientHeight; if (barRef.current) barRef.current.style.scale = `${m > 0 ? b.scrollTop / m : 0} 1`; }}>
          <div className={s.rp}><i ref={barRef} /></div>
          <div className={s.xw}><button className={s.x} type="button" aria-label="Đóng bài viết" onClick={closeR}>×</button></div>
          {readingA && <ArticleView key={readingA.slug} a={readingA} related={relatedOf(readingA, items)} now={now} onRegister={setReg} onToast={toast} onOpen={(sl) => { openR(sl); if (boxRef.current) boxRef.current.scrollTop = 0; }} titleId="rt" />}
        </div>
      </div>

      <RegisterDialog a={regA} onClose={() => setReg(null)} />
      <div className={c(`toast${toastMsg ? ' on' : ''}`)} role="status">{toastMsg}</div>
    </main>
  );
}

/** Đếm ngược tới sự kiện – chỉ chạy sau khi gắn vào trình duyệt (server không dựng số để tránh lệch HTML). */
function Countdown({ to }: { to: string }) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const t0 = +new Date(to);
    const tick = () => setMs(Math.max(0, t0 - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [to]);
  let r = ms ?? 0;
  const D = Math.floor(r / 864e5); r -= D * 864e5;
  const H = Math.floor(r / 36e5); r -= H * 36e5;
  const M = Math.floor(r / 6e4);
  const S = Math.floor((r - M * 6e4) / 1e3);
  const cells: [number, string][] = [[D, 'NGÀY'], [H, 'GIỜ'], [M, 'PHÚT'], [S, 'GIÂY']];
  return (
    <div className={s.cd} aria-label="Đếm ngược đến sự kiện">
      {cells.map(([val, l]) => <div key={l}><b>{ms === null ? '--' : String(val).padStart(2, '0')}</b><span>{l}</span></div>)}
    </div>
  );
}

/** Form nhận bản tin (#nf), gửi POST /api/tin-tuc/ban-tin. */
function NewsletterForm() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topics, setTopics] = useState(() => NL_TOPICS.filter((t) => t.on).map((t) => t.v));
  const [errors, setErrors] = useState<Partial<Record<'name' | 'contact' | 'topics', string>>>({});
  const [ok, setOk] = useState('');
  const [fail, setFail] = useState('');
  const [sending, setSending] = useState(false);
  const ctRef = useRef<HTMLInputElement>(null);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setOk(''); setFail('');
    const val = contact.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val) && !/^[0-9 .+]{9,13}$/.test(val)) {
      setErrors({ contact: 'Email hoặc số điện thoại chưa đúng' });
      ctRef.current?.focus();
      return;
    }
    setErrors({});
    setSending(true);
    const r = await postNewsletter({ name: name.trim(), contact: val, topics });
    setSending(false);
    if (r.ok) {
      setOk(`Đã ghi nhận đăng ký (${topics.length} chủ đề).`);
      setName(''); setContact(''); setTopics(NL_TOPICS.filter((t) => t.on).map((t) => t.v));
    } else if (r.fields) {
      setErrors(r.fields);
      if (r.fields.contact) ctRef.current?.focus();
    } else {
      setFail(`Chưa gửi được đăng ký. Quý khách thử lại, hoặc gọi hotline ${FOOT.hot}.`);
    }
  }

  return (
    <form className={c('nf rv')} data-rv style={v({ '--d': '.15s' })} onSubmit={submit} noValidate>
      <div className={s.opts} role="group" aria-label="Nội dung quan tâm">
        {NL_TOPICS.map((t) => (
          <label key={t.v}><input type="checkbox" name="t" value={t.v} checked={topics.includes(t.v)} onChange={(e) => setTopics(e.target.checked ? [...topics, t.v] : topics.filter((x) => x !== t.v))} />{t.n}</label>
        ))}
      </div>
      {errors.topics && <span className={s.err}>{errors.topics}</span>}
      <div className={s.fg}>
        <label className={s.fl}>Họ và tên<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />{errors.name && <span className={s.err}>{errors.name}</span>}</label>
        <label className={s.fl}>Email hoặc số điện thoại<input ref={ctRef} autoComplete="email" required value={contact} onChange={(e) => setContact(e.target.value)} aria-invalid={!!errors.contact} aria-describedby={errors.contact ? 'nf-e-ct' : undefined} />{errors.contact && <span className={s.err} id="nf-e-ct">{errors.contact}</span>}</label>
      </div>
      <button className={s.btn} type="submit" disabled={sending}>{sending ? 'Đang gửi…' : 'Đăng ký nhận bản tin'} <span aria-hidden="true">→</span></button>
      <div role="status">
        {ok && <div className={c('ok on')}>{ok}</div>}
        {fail && <div className={s.fail}>{fail}</div>}
      </div>
    </form>
  );
}

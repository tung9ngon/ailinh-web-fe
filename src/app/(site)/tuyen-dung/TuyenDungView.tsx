'use client';
import Image from 'next/image';
import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { postJobApplication } from '@/lib/api';
import type { Job, Person } from '@/lib/content';
import { FOOT } from '@/lib/pages';
import { useReveal } from '@/lib/useReveal';
import { ANYWHERE, CV_ACCEPT, CV_MAX_MB, ROLES, STEPS, THREE, roleName } from './data';
import s from './tuyen-dung.module.css';

const v = (o: Record<string, string | number>) => o as CSSProperties;
const ALL = 'Tất cả';
const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const ICONS = [
  <path key="0" d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" />,
  <g key="1" strokeLinejoin="round"><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M12 17.5s-3-1.8-3-3.8a1.6 1.6 0 013-.8 1.6 1.6 0 013 .8c0 2-3 3.8-3 3.8z" /></g>,
  <g key="2" strokeLinejoin="round"><path d="M4 20h16" /><path d="M6 20V9h12v11" /><path d="M9 20v-5h6v5" /><path d="M4 9l8-5 8 5" /></g>,
];
// Tiêu đề tách từng chữ như prototype; 3 chữ gạch chân khớp với 3 thẻ lời mời
const EMS = ['mình', 'nhà', 'đời'];
const H1: (string | { em: number })[] = ['Một', 'công', 'việc', 'tử', 'tế,', 'cho', { em: 0 }, 'cho', { em: 1 }, 'cho', { em: 2 }];

type Errors = Partial<Record<'name' | 'tel' | 'pos' | 'loc' | 'msg' | 'cv', string>>;

export default function TuyenDungView({ jobs, people, locations }: { jobs: Job[] | null; people: Person[] | null; locations: string[] }) {
  const reduce = useRef(false);
  const [motion, setMotion] = useState(false);
  useEffect(() => {
    reduce.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMotion(!reduce.current);
  }, []);
  const smooth = () => (reduce.current ? 'auto' : 'smooth') as ScrollBehavior;

  // hiện dần khi cuộn: lớp `on` giữ trong state để React render lại không xoá mất
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  useReveal(root, s.on, (el) => {
    const k = el.getAttribute('data-rk');
    if (k) setSeen((p) => new Set(p).add(k));
  }, 0.15); // ngưỡng prototype
  const rv = (k: string, cls = '') => ({ 'data-rv': true, 'data-rk': k, className: `${cls} ${s.rv}${seen.has(k) ? ' ' + s.on : ''}`.trim() });

  // ===== lời mời: 3 thẻ sáng lần lượt khớp với chữ gạch chân =====
  const [ci, setCi] = useState(0);
  const [emOn, setEmOn] = useState(false);
  const [tick, setTick] = useState(0); // khởi động lại vạch chạy .tm
  const cT = useRef<ReturnType<typeof setInterval>>(undefined);
  const setC = (n: number) => { setCi(n); setEmOn(true); setTick((t) => t + 1); };
  const cyc = () => {
    clearInterval(cT.current);
    if (!reduce.current) cT.current = setInterval(() => { setCi((c) => (c + 1) % 3); setTick((t) => t + 1); }, 4500);
  };
  useEffect(() => {
    const t = setTimeout(() => { setC(0); cyc(); }, reduce.current ? 0 : 1300);
    return () => { clearTimeout(t); clearInterval(cT.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== vị trí đang mở =====
  const list = jobs ?? [];
  const cats = [ALL, ...new Set(list.map((j) => roleName(j.group)))];
  const [cat, setCat] = useState(ALL);

  // vị trí quan tâm: việc đang mở + khối chưa có việc "(hồ sơ dự phòng)" + "Vị trí khác" (như prototype)
  const posOptions = [
    ...list.map((j) => j.title),
    ...ROLES.filter((r) => !list.some((j) => j.group === r.k)).map((r) => `${r.n} (hồ sơ dự phòng)`),
    'Vị trí khác',
  ];

  // ===== hộp chi tiết =====
  const [dlg, setDlg] = useState<number | null>(null);
  const lastF = useRef<HTMLElement | null>(null);
  const xRef = useRef<HTMLButtonElement>(null);
  const openD = (i: number) => { lastF.current = document.activeElement as HTMLElement; setDlg(i); };
  const closeD = () => { setDlg(null); lastF.current?.focus(); };
  useEffect(() => {
    if (dlg === null) return;
    xRef.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeD(); };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [dlg]);
  const dj = dlg !== null ? list[dlg] : null;

  // ===== form =====
  const [name, setName] = useState('');
  const [tel, setTel] = useState('');
  const [pos, setPos] = useState(posOptions[0]);
  const [loc, setLoc] = useState(ANYWHERE);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [ok, setOk] = useState('');
  const [fail, setFail] = useState(false);
  const [flash, setFlash] = useState(false);
  const refs = {
    name: useRef<HTMLInputElement>(null), tel: useRef<HTMLInputElement>(null), pos: useRef<HTMLSelectElement>(null),
    loc: useRef<HTMLSelectElement>(null), msg: useRef<HTMLTextAreaElement>(null), cv: fileRef,
  };
  const focusFirst = (e: Errors) => {
    const k = (['name', 'tel', 'pos', 'loc', 'cv', 'msg'] as const).find((x) => e[x]);
    if (k) refs[k].current?.focus();
  };
  const goApply = (t?: string) => {
    if (t && posOptions.includes(t)) setPos(t);
    document.getElementById('apply')?.scrollIntoView({ behavior: smooth() });
    setFlash(true);
    setTimeout(() => setFlash(false), 1800);
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setOk('');
    setFail(false);
    const e: Errors = {};
    if (!name.trim()) e.name = 'Vui lòng nhập họ và tên';
    if (!/^[0-9 .+]{9,13}$/.test(tel.trim())) e.tel = 'Số điện thoại chưa đúng';
    const file = fileRef.current?.files?.[0];
    if (file && file.size > CV_MAX_MB * 1024 * 1024) e.cv = `CV tối đa ${CV_MAX_MB} MB`;
    setErrors(e);
    if (Object.keys(e).length) return focusFirst(e);

    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('tel', tel.trim());
    fd.append('pos', pos);
    fd.append('loc', loc);
    fd.append('msg', msg.trim());
    if (file) fd.append('cv', file, file.name);
    setSending(true);
    const r = await postJobApplication(fd);
    setSending(false);
    if (r.ok) {
      setOk(`Cảm ơn ${name.trim()}. Ái Linh đã ghi nhận hồ sơ cho vị trí "${pos}". Mã hồ sơ: ${r.id}.`);
      setName(''); setTel(''); setPos(posOptions[0]); setLoc(ANYWHERE); setMsg('');
      if (fileRef.current) fileRef.current.value = '';
    } else if (r.fields) {
      setErrors(r.fields);
      focusFirst(r.fields);
    } else {
      setFail(true); // giữ nguyên dữ liệu và tệp đã chọn
    }
  }
  const err = (k: keyof Errors) => (errors[k] ? <span className={s.err} id={`e-${k}`}>{errors[k]}</span> : null);
  const inv = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `e-${k}` : undefined });

  // ===== Người Ái Linh kể =====
  const st = people ?? [];
  const [si, setSi] = useState(0); // ảnh + nút chọn
  const [shown, setShown] = useState(0); // lời kể đang hiện (đổi sau hiệu ứng mờ)
  const [fade, setFade] = useState(false);
  const [pgKey, setPgKey] = useState(0);
  const stT = useRef<ReturnType<typeof setInterval>>(undefined);
  const fT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const siRef = useRef(0);
  const setS = (n: number) => {
    siRef.current = n;
    setSi(n);
    setPgKey((k) => k + 1);
    clearTimeout(fT.current);
    if (reduce.current) { setShown(n); return; }
    setFade(true);
    fT.current = setTimeout(() => { setShown(n); setFade(false); }, 400);
  };
  const auto = () => {
    clearInterval(stT.current);
    if (!reduce.current && st.length > 1) stT.current = setInterval(() => setS((siRef.current + 1) % st.length), 7000);
  };
  useEffect(() => {
    auto();
    return () => { clearInterval(stT.current); clearTimeout(fT.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const sp = st[shown];
  const storyGo = () => {
    const k = sp?.job_group;
    const first = k ? list.find((j) => j.group === k) : undefined;
    if (first) {
      setCat(roleName(first.group));
      document.getElementById('job-' + first.slug)?.scrollIntoView({ behavior: smooth(), block: 'center' });
    } else {
      setCat(ALL);
      document.getElementById('jobs')?.scrollIntoView({ behavior: smooth() });
    }
  };

  const n = list.length;
  return (
    <main className={s.page} ref={root}>
      {/* KHỐI 1: LỜI MỜI */}
      <section className={s.inv} id="top" aria-labelledby="h1">
        <Image src="/img/ailinh-slide-3.jpg" alt="" fill sizes="100vw" priority />
        <div className={s.in}>
          <div className={s.invg}>
            <div>
              <p className={s.kick}>Tuyển dụng</p>
              <h1 id="h1">
                {/* khoảng trắng phải nằm ngoài span: span là inline-block nên khoảng trắng cuối bên trong bị bỏ, chữ dính nhau */}
                {H1.map((w, i) => (
                  <Fragment key={i}>
                    <span style={v({ '--i': i })}>
                      {typeof w === 'string' ? w : <><em className={emOn && ci === w.em ? s.on : undefined}>{EMS[w.em]}</em>{w.em < 2 ? ',' : ''}</>}
                    </span>
                    {i < H1.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
              </h1>
              <p className={s.sub}>Chữ <b>Ái</b> trong tên Ái Linh bắt đầu từ chính những người làm ra nó.</p>
              <div className={s.cta}>
                <a className={s.btn} href="#jobs">{n ? `Xem ${n} vị trí đang mở` : 'Xem vị trí đang mở'} <span aria-hidden="true">→</span></a>
                <a className={`${s.btn} ${s.gh}`} href="#apply">Gửi hồ sơ</a>
              </div>
            </div>
            <div className={s.three}>
              {THREE.map((t, k) => (
                <div
                  key={t.h}
                  {...rv('tc' + k, `${s.tc}${ci === k ? ' ' + s.act : ''}`)}
                  style={v({ '--d': `${0.5 + k * 0.15}s` })}
                  onClick={() => { setC(k); cyc(); }}
                  onMouseEnter={() => { setC(k); clearInterval(cT.current); }}
                  onMouseLeave={cyc}
                >
                  <span className={s.ic}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">{ICONS[k]}</svg>
                  </span>
                  <h3>{t.h}</h3>
                  <p>{t.p}</p>
                  <i className={s.tm} key={ci === k ? tick : -1} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* KHỐI 2: VỊ TRÍ ĐANG MỞ */}
      <section className={`${s.band} ${s.jobsB}`} id="jobs" aria-labelledby="t-jb">
        <div className={s.in}>
          <div className={s.jh}>
            <div>
              <p {...rv('jk', s.kick)}>Vị trí đang mở</p>
              <h2 id="t-jb" {...rv('jt')} style={v({ '--d': '.1s' })}>{n ? `${n} vị trí đang chờ người phù hợp` : 'Những vị trí đang chờ người phù hợp'}</h2>
            </div>
            {n > 0 && (
              <div {...rv('jf', s.flt)} role="group" aria-label="Lọc theo khối việc" style={v({ '--d': '.2s' })}>
                {cats.map((c) => <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
              </div>
            )}
          </div>
          {jobs === null && <p className={s.wait}>Danh sách vị trí đang cập nhật.</p>}
          {jobs !== null && n === 0 && <p className={s.wait}>Hiện chưa có vị trí đang mở. Bạn vẫn có thể gửi hồ sơ ở cuối trang.</p>}
          {n > 0 && (
            <div className={s.jobs}>
              {list.map((j, i) => (
                <article
                  key={j.slug}
                  id={'job-' + j.slug}
                  {...rv('j-' + j.slug, `${s.jc}${cat !== ALL && roleName(j.group) !== cat ? ' ' + s.hide : ''}`)}
                  style={v({ '--d': `${0.1 * i}s` })}
                >
                  <div className={s.top}>
                    {j.image && <Image src={j.image.src} alt={j.title} fill sizes="(max-width:600px) 100vw, (max-width:980px) 50vw, 33vw" style={{ objectPosition: j.image.focal }} />}
                    <span className={s.tag}>Đang tuyển</span>
                  </div>
                  <div className={s.bd}>
                    <span className={s.k}>{roleName(j.group)}</span>
                    <h3>{j.title}</h3>
                    <p>{j.summary}</p>
                    <div className={s.act}>
                      <button type="button" className={`${s.btn} ${s.gh}`} onClick={() => openD(i)}>Xem chi tiết</button>
                      <button type="button" className={s.btn} onClick={() => goApply(j.title)}>Ứng tuyển ngay <Arrow /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* KHỐI 3: NGƯỜI ÁI LINH KỂ */}
      <section className={`${s.band} ${s.stB}`} aria-labelledby="t-st">
        <div className={s.in}>
          <p {...rv('sk', s.kick)}>Người Ái Linh</p>
          <h2 id="t-st" {...rv('st')} style={v({ '--d': '.1s' })}>Nghe chính người trong nhà kể</h2>
          {st.length === 0 ? (
            <p className={s.wait}>Câu chuyện người Ái Linh đang cập nhật.</p>
          ) : (
            <div className={s.story}>
              <div {...rv('sph', s.sph)}>
                {st.map((p, k) => (
                  <div key={p.name} className={k === si ? s.on : undefined}>
                    {p.photo && <Image src={p.photo.src} alt={`${p.name}${p.title ? ', ' + p.title : ''}`} fill sizes="(max-width:980px) 460px, 45vw" />}
                  </div>
                ))}
              </div>
              <div {...rv('sq', s.sq)} style={v({ '--d': '.15s' })}>
                <blockquote className={fade ? s.fade : undefined}>{sp?.quote}</blockquote>
                <div className={`${s.who}${fade ? ' ' + s.fade : ''}`}><b>{sp?.name}</b><span>{sp?.title}</span></div>
                {sp?.cta_label && (
                  <button type="button" className={`${s.btn} ${s.sgo}`} onClick={storyGo}>{sp.cta_label} <span aria-hidden="true">→</span></button>
                )}
                <div className={s.thumbs} role="group" aria-label="Chọn câu chuyện">
                  {st.map((p, k) => (
                    <button key={p.name} type="button" aria-pressed={k === si} aria-label={p.name} onClick={() => { setS(k); auto(); }}>
                      {p.photo && <Image src={p.photo.src} alt="" fill sizes="64px" />}
                    </button>
                  ))}
                </div>
                <div className={s.prog}><i key={pgKey} className={motion ? s.run : undefined} /></div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* GỬI HỒ SƠ */}
      <section className={s.band} id="apply" aria-labelledby="t-ap">
        <div className={`${s.in} ${s.apply}`}>
          <div {...rv('ap')}>
            <p className={s.kick}>Gửi hồ sơ</p>
            <h2 id="t-ap">Bắt đầu bằng một lời chào</h2>
            <p className={s.lead}>Chưa thấy vị trí phù hợp? Cứ để lại thông tin. Ái Linh sẽ gọi khi có chỗ cho bạn.</p>
            <ol className={s.steps}>
              {STEPS.map((x, k) => <li key={x.b}><i>{k + 1}</i><div><b>{x.b}</b><span>{x.s}</span></div></li>)}
            </ol>
          </div>
          <form {...rv('fm', `${s.form}${flash ? ' ' + s.flash : ''}`)} style={v({ '--d': '.15s' })} onSubmit={submit} noValidate>
            <div className={s.fg}>
              <label>Họ và tên
                <input ref={refs.name} name="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} {...inv('name')} />
                {err('name')}
              </label>
              <label>Số điện thoại
                <input ref={refs.tel} name="tel" type="tel" required autoComplete="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} {...inv('tel')} />
                {err('tel')}
              </label>
              <label>Vị trí quan tâm
                <select ref={refs.pos} name="pos" value={pos} onChange={(e) => setPos(e.target.value)} {...inv('pos')}>
                  {posOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
                {err('pos')}
              </label>
              <label>Nơi muốn làm việc
                <select ref={refs.loc} name="loc" value={loc} onChange={(e) => setLoc(e.target.value)} {...inv('loc')}>
                  {locations.map((o) => <option key={o}>{o}</option>)}
                </select>
                {err('loc')}
              </label>
              <label className={s.w}>CV (không bắt buộc)
                <input ref={fileRef} name="cv" type="file" accept={CV_ACCEPT} {...inv('cv')} onChange={() => errors.cv && setErrors({ ...errors, cv: undefined })} />
                {err('cv')}
              </label>
              <label className={s.w}>Đôi lời về bạn
                <textarea ref={refs.msg} name="msg" placeholder="Kinh nghiệm, thời gian có thể đi làm…" value={msg} onChange={(e) => setMsg(e.target.value)} {...inv('msg')} />
                {err('msg')}
              </label>
            </div>
            <button className={s.btn} type="submit" disabled={sending}>
              {sending ? 'Đang gửi…' : 'Gửi hồ sơ cho Ái Linh'} <span aria-hidden="true">→</span>
            </button>
            <div role="status">
              {ok && <div className={s.ok}>{ok}</div>}
              {fail && <div className={s.fail}>Chưa gửi được hồ sơ. Bạn thử lại, hoặc gọi hotline {FOOT.hot}.</div>}
            </div>
          </form>
        </div>
      </section>

      {/* hộp chi tiết */}
      <div
        className={`${s.dlg}${dj ? ' ' + s.on : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dt"
        aria-hidden={!dj}
        inert={!dj}
        onClick={(e) => { if (e.target === e.currentTarget) closeD(); }}
      >
        <div className={s.box}>
          <button ref={xRef} className={s.x} type="button" aria-label="Đóng" onClick={closeD}>×</button>
          {dj && (
            <div>
              {dj.image && <Image className={s.dimg} src={dj.image.src} alt="" width={720} height={220} style={{ objectPosition: dj.image.focal }} />}
              <span className={s.dk}>{roleName(dj.group)}</span>
              <h3 id="dt">{dj.title}</h3>
              <h4>Công việc hằng ngày</h4>
              <ul>{dj.duties.map((x) => <li key={x}>{x}</li>)}</ul>
              <h4>Ái Linh mong ở bạn</h4>
              <ul>{dj.requirements.map((x) => <li key={x}>{x}</li>)}</ul>
              <h4>Quyền lợi</h4>
              <p className={s.dp}>Thu nhập, chế độ bảo hiểm, thưởng và lộ trình đào tạo được trao đổi cụ thể trong buổi gặp.</p>
              <div className={s.dact}>
                <button type="button" className={s.btn} onClick={() => { closeD(); goApply(dj.title); }}>Ứng tuyển vị trí này <Arrow /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

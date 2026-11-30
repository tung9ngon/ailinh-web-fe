'use client';
// Phần có tương tác của trang Sản phẩm – chuyển từ <script> của prototype san-pham.html.
import Image from 'next/image';
import { Fragment, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';
import type { Brand } from '@/lib/content';
import { BRAND_H_DEFAULT, BRAND_LOOK, BRAND_SKIP, CAT, LAYERS, ROOMS, norm, type Lnk } from './data';
import s from './san-pham.module.css';

const d = (v: string) => ({ '--d': v }) as CSSProperties;
const Ext = () => <span className={s.ext} aria-hidden="true">↗</span>;
const Ln = ({ x }: { x: Lnk }) => (
  <a className={x.ai ? s.ai : undefined} href={x.u} target="_blank" rel="noopener">{x.t} <Ext /></a>
);

/** Gốc trang: hiện dần khi cuộn; khối tấm ván tự tách lớp sau 0,5 s khi lọt khung nhìn (như prototype). */
export function RevealRoot({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useReveal(root, s.on, (el) => {
    if (!(el as HTMLElement).dataset.stage) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => el.classList.add(s.open), reduce ? 0 : 500);
  }, 0.2); // ngưỡng prototype
  return <main className={s.page} ref={root}>{children}</main>;
}

/** 1. Tấm ván tách lớp – hiển thị từ lõi lên, mở sẵn lớp thứ 2. */
const ORDER = [...LAYERS].reverse();
export function Layers() {
  const [k, setK] = useState(1);
  return (
    <div className={s.lyg}>
      <div className={`${s.stage} ${s.rv}`} data-rv data-stage="1" style={d('.15s')}>
        <div className={s.stack}>
          {ORDER.map((x, i) => (
            <div key={x.k} className={`${s.ly} ${s[x.k]}${i === k ? ' ' + s.on : ''}`} style={{ '--i': i } as CSSProperties} aria-hidden="true" onClick={() => setK(i)} />
          ))}
        </div>
        <span className={s.hint} aria-hidden="true">Chạm vào từng lớp</span>
      </div>
      <ol className={`${s.lsteps} ${s.rv}`} data-rv style={d('.25s')}>
        {ORDER.map((x, i) => (
          <li key={x.k} className={i === k ? s.on : undefined}>
            <button type="button" aria-expanded={i === k} aria-controls={`lb${i}`} onClick={() => setK(i === k ? -1 : i)}>
              <span className={s.n}>0{i + 1}</span>
              <span className={s.t}>{x.t}</span>
              <span className={s.pl} aria-hidden="true" />
            </button>
            <div className={s.lbody} id={`lb${i}`}>
              <div>
                <p>{x.d}</p>
                <div className={s.links}>{x.l.map((y) => <Ln key={y.u} x={y} />)}</div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 2. Theo không gian – tab, chữ mờ ra/vào 0,3 s khi đổi. */
export function Rooms() {
  const [sel, setSel] = useState(0);
  const [shown, setShown] = useState(0);
  const [sw, setSw] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (k: number) => {
    if (k === sel) return;
    setSel(k);
    setSw(true);
    setTimeout(() => { setShown(k); requestAnimationFrame(() => setSw(false)); }, 300);
  };
  const onKey = (e: KeyboardEvent, k: number) => {
    const dd = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dd) return;
    const n = (k + dd + ROOMS.length) % ROOMS.length;
    tabs.current[n]?.focus();
    pick(n);
  };
  const r = ROOMS[shown];
  return (
    <>
      <div className={`${s.rtabs} ${s.rv}`} data-rv role="tablist" style={d('.15s')} aria-label="Chọn không gian">
        {ROOMS.map((x, k) => (
          <button key={x.n} ref={(el) => { tabs.current[k] = el; }} type="button" role="tab" aria-selected={k === sel} tabIndex={k === sel ? 0 : -1}
            onClick={() => pick(k)} onKeyDown={(e) => onKey(e, k)}>{x.n}</button>
        ))}
      </div>
      <div className={`${s.room} ${s.rv}`} data-rv style={d('.2s')} role="tabpanel">
        <div className={s.ph}>
          {ROOMS.map((x, k) => (
            <Image key={x.n} src={`/img/${x.img}`} alt={`Gợi ý vật liệu cho ${x.n.toLowerCase()}`} fill sizes="(max-width: 980px) 100vw, 56vw" className={k === sel ? s.on : undefined} />
          ))}
        </div>
        <div className={`${s.tx}${sw ? ' ' + s.sw : ''}`}>
          <div>
            <span className={s.q}>{r.q}</span>
            <h3>{r.h}</h3>
            <p>{r.p}</p>
            {r.g.map(([gl, ls]) => (
              <Fragment key={gl}>
                <p className={s.gl}>{gl}</p>
                <div className={s.links}>{ls.map((y) => <Ln key={y.u} x={y} />)}</div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/** 4. Danh mục – tìm không dấu theo tên dòng hoặc tên nhóm, tô đậm phần khớp. */
const TOTAL = CAT.reduce((n, g) => n + g[1].length, 0);
export function Catalog() {
  const [raw, setRaw] = useState('');
  const q = norm(raw.trim());
  let shown = 0;
  const groups = CAT.map(([gn, items]) => {
    const rows = items.map((x) => {
      const nt = norm(x.t);
      const ok = !q || nt.includes(q) || norm(gn).includes(q);
      if (ok) shown++;
      const i = ok && q && nt.includes(q) ? nt.indexOf(q) : -1;
      return { x, ok, i };
    });
    return { gn, n: items.length, rows, any: rows.some((r) => r.ok) };
  });
  return (
    <>
      <div className={s.idxh}>
        <div className={s.rv} data-rv>
          <p className={s.kick}>Danh mục An Cường tại Ái Linh</p>
          <h2 id="t-ix">Biết tên sản phẩm?<br />Tìm ngay tại đây</h2>
        </div>
        <div className={s.rv} data-rv style={d('.15s')}>
          <p className={s.lead} style={{ margin: 0 }}>Thông số, bảng mã và bộ sưu tập được An Cường cập nhật liên tục. Mỗi mục dưới đây mở trang chính thức trên ancuong.com ở thẻ mới, Quý khách quay lại Ái Linh bất cứ lúc nào để hỏi tồn kho và báo giá.</p>
          <label className={s.find}>
            <span className={s.sr}>Tìm sản phẩm</span>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <input type="search" placeholder="Ví dụ: acrylic, sàn gỗ, chống cháy…" autoComplete="off" value={raw} onChange={(e) => setRaw(e.target.value)} />
            <span className={s.cnt} aria-live="polite">{q ? `${shown} kết quả` : `${TOTAL} dòng sản phẩm trong ${CAT.length} nhóm`}</span>
          </label>
        </div>
      </div>
      <div className={s.cat}>
        {groups.map((g) => (
          <div key={g.gn} className={`${s.grp}${g.any ? '' : ' ' + s.hide}`}>
            <h3>{g.gn}<small>{g.n}</small></h3>
            <ul>
              {g.rows.map(({ x, ok, i }) => (
                <li key={x.u} className={ok ? undefined : s.hide}>
                  <a href={x.u} target="_blank" rel="noopener">
                    <span>{i < 0 ? x.t : <>{x.t.slice(0, i)}<mark>{x.t.slice(i, i + q.length)}</mark>{x.t.slice(i + q.length)}</>}</span>
                    <Ext />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={`${s.empty}${q && !shown ? ' ' + s.on : ''}`}>
        Chưa thấy sản phẩm Quý khách cần trong danh mục. <a href="#tu-van">Gửi tên hoặc mã cho Ái Linh</a>, chúng tôi kiểm tra ngay với tổng kho.
      </div>
    </>
  );
}

/** 6. Thương hiệu – quầng sáng đỏ chạy theo con trỏ. */
const glow = (e: PointerEvent<HTMLElement>) => {
  const t = e.currentTarget, r = t.getBoundingClientRect();
  t.style.setProperty('--mx', e.clientX - r.left + 'px');
  t.style.setProperty('--my', e.clientY - r.top + 'px');
};
export function Brands({ brands }: { brands: Brand[] }) {
  const keys = Object.keys(BRAND_LOOK);
  const list = brands.filter((b) => !BRAND_SKIP.includes(b.slug));
  const rank = (slug: string) => (keys.includes(slug) ? keys.indexOf(slug) : keys.length);
  const BRANDS = [...list].sort((a, b) => rank(a.slug) - rank(b.slug) || a.order - b.order);
  return (
    <div className={s.brs}>
      {BRANDS.map((b, i) => {
        const inner = (
          <>
            {b.logo
              ? <Image src={b.logo.src} alt={b.name} width={b.logo.w} height={b.logo.h} style={{ '--h': BRAND_LOOK[b.slug]?.h ?? BRAND_H_DEFAULT } as CSSProperties} />
              : <span className={s.wt}>{b.name}</span>}
            <div>
              {b.description && <p>{b.description}</p>}
              {b.website && <span className={s.go}>Xem trang hãng ↗</span>}
            </div>
          </>
        );
        const st = d(`${(0.1 + i * 0.06).toFixed(2)}s`);
        return b.website
          ? <a key={b.slug} className={`${s.brc} ${s.rv}`} data-rv style={st} href={b.website} target="_blank" rel="noopener" onPointerMove={glow}>{inner}</a>
          : <div key={b.slug} className={`${s.brc} ${s.nolink} ${s.rv}`} data-rv style={st} onPointerMove={glow}>{inner}</div>;
      })}
    </div>
  );
}

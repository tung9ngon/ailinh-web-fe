// Mảnh dùng chung cho trang Tin tức và trang bài viết: ảnh bìa vân, nhãn chuyên mục, thẻ bài.
import Image from 'next/image';
import Link from 'next/link';
import { useId, type ReactNode } from 'react';
import type { Article } from '@/lib/content';
import { CATS } from './data';
import s from './tin-tuc.module.css';
import { evState, fmtDate } from './util';

/** Ghép tên lớp prototype sang lớp đã băm của CSS Module. */
export const c = (names: string) => names.split(' ').filter(Boolean).map((k) => s[k] ?? k).join(' ');
export const v = (o: Record<string, string | number>) => o as React.CSSProperties;

export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/** Ảnh bìa SVG theo hoạ tiết `swatch` (svgCover trong prototype). */
function SvgCover({ a }: { a: Article }) {
  const g = 'c' + useId().replace(/:/g, '');
  const C = CATS[a.category];
  const [c1, c2] = C.p;
  const t = a.swatch || 'wood';
  const lines: ReactNode[] = [];
  if (t === 'wood') for (let i = 0; i < 14; i++) { const y = i * 24 + 8; lines.push(<path key={i} d={`M0 ${y}C100 ${y - 12 + (i % 3) * 8} 220 ${y + 14} 400 ${y - 4}`} stroke="#fff" strokeOpacity={0.06 + (i % 4) * 0.03} strokeWidth={1 + (i % 3)} fill="none" />); }
  if (t === 'slat') for (let i = 0; i < 12; i++) lines.push(<rect key={i} x={i * 36} y="0" width="22" height="300" fill="#fff" opacity={0.05 + (i % 3) * 0.04} />);
  if (t === 'wave') for (let i = 0; i < 10; i++) lines.push(<path key={i} d={`M0 ${i * 34}q50 -24 100 0t100 0t100 0t100 0`} stroke="#fff" strokeOpacity=".14" strokeWidth="2" fill="none" />);
  if (t === 'gloss') lines.push(<path key="a" d="M-40 300L180 0h90L50 300z" fill="#fff" opacity=".22" />, <path key="b" d="M90 300L310 0h30L120 300z" fill="#fff" opacity=".16" />);
  if (t === 'stone') for (let i = 0; i < 7; i++) lines.push(<path key={i} d={`M${i * 70 - 40} 0c40 80 -20 160 40 300`} stroke="#fff" strokeOpacity=".18" strokeWidth={1 + (i % 2)} fill="none" />);
  if (t === 'metal') lines.push(<rect key="bg" width="400" height="300" fill={`url(#${g})`} />, ...[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="0" y={i * 50} width="400" height="25" fill="#fff" opacity=".07" />), <circle key="o" cx="290" cy="150" r="56" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="10" />, <circle key="i" cx="290" cy="150" r="16" fill="#fff" opacity=".5" />);
  if (t === 'solid') lines.push(<circle key="a" cx="320" cy="60" r="140" fill="#fff" opacity=".12" />, <circle key="b" cx="80" cy="280" r="110" fill="#fff" opacity=".08" />);
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
      <rect width="400" height="300" fill={`url(#${g})`} />
      {lines}
      <text x="22" y="276" style={{ fontFamily: 'var(--f-serif),serif' }} fontSize="15" fill="#fff" fillOpacity=".7">Ái Linh · {C.n}</text>
    </svg>
  );
}

/** Ảnh bìa: ảnh thật nếu có (đè lên SVG), không thì SVG vân. */
export function Cover({ a, sizes = '(max-width:640px) 100vw, 33vw', priority }: { a: Article; sizes?: string; priority?: boolean }) {
  return (
    <div className={s.cv}>
      <SvgCover a={a} />
      {a.cover && <Image src={a.cover.src} alt="" fill sizes={sizes} priority={priority} />}
    </div>
  );
}

export const CatTag = ({ a }: { a: Article }) => (
  <span className={s.cat} style={v({ '--cc': CATS[a.category].c })}>{CATS[a.category].n}</span>
);

/** Thẻ bài (card trong prototype). Có `onOpen` → nút mở hộp đọc; không có → link sang trang bài. */
export function Card({ a, i = 0, now, title, onOpen, extra = '' }: { a: Article; i?: number; now: number; title?: ReactNode; onOpen?: (slug: string) => void; extra?: string }) {
  const inner = (
    <>
      <Cover a={a} />
      {a.event && <span className={s.rt}>{evState(a, now)}</span>}
      <div className={s.bd}>
        <div className={s.mt}><CatTag a={a} /><span className={s.dt}>{fmtDate(a.published_at)}</span></div>
        <h3>{title ?? a.title}</h3>
        <p>{a.excerpt}</p>
        <div className={s.ft2}><span>{a.read_minutes ?? '–'} phút đọc</span><span className={s.arw}><Arrow /></span></div>
      </div>
    </>
  );
  const cls = c(`card ${extra}`);
  const style = v({ '--d': `${i * 0.06}s` });
  return onOpen
    ? <button type="button" className={cls} style={style} onClick={() => onOpen(a.slug)} {...(extra.includes('rv') ? { 'data-rv': '' } : {})}>{inner}</button>
    : <Link href={`/tin-tuc/${a.slug}`} className={cls} style={style}>{inner}</Link>;
}

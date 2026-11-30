'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Banner } from '@/lib/content';
import type { Film } from './phimMelamine';
import s from './home.module.css';

/**
 * Ảnh nền trang chủ – theo prototype trang-chu.html (artifact Website tổng): slide 01 là phim melamine 3D,
 * các slide sau là banner `home_hero` (quản trị → Banner). Banner đầu tiên làm ảnh nền dự phòng cho slide phim
 * (hiện khi phim chưa nạp xong hoặc máy không có WebGL), giống prototype dùng ảnh toà nhà trời xanh.
 */
export default function HeroSlides({ slides }: { slides: Banner[] }) {
  const [first, ...rest] = slides;
  const count = 1 + rest.length;
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0); // bấm chấm thì đếm lại / phát lại phim
  const [film, setFilm] = useState<Film | null>(null);
  const filmEl = useRef<HTMLDivElement>(null);
  const introEl = useRef<HTMLDivElement>(null);

  // nạp three.js + phim sau khi trang hiện, gỡ khi rời trang
  useEffect(() => {
    let f: Film | null = null;
    let dead = false;
    import('./phimMelamine').then(({ createFilm }) => {
      if (dead || !filmEl.current || !introEl.current) return;
      f = createFilm(filmEl.current, introEl.current);
      setFilm(f);
    });
    return () => { dead = true; f?.destroy(); };
  }, []);

  useEffect(() => {
    if (!film) return;
    if (i === 0) film.start(); else film.stop();
  }, [film, i, tick]);

  // slide 01 là phim: chạy hết 43 giây mới sang slide 02; các slide ảnh giữ nhịp 6,5 giây
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (i === 0 && film) {
      film.onEnd = () => { setI(1 % count); setTick((t) => t + 1); };
      return () => { film.onEnd = null; };
    }
    if (count < 2) return;
    const t = setTimeout(() => setI((n) => (n + 1) % count), 6500);
    return () => clearTimeout(t);
  }, [i, tick, film, count]);

  const fallback = first ? ({ '--fb': `url("${first.image.src}")` } as CSSProperties) : undefined;

  return (
    <>
      <div className={s.slides}>
        {/* lớp `ready` do phim tự gắn khi nạp xong ảnh; ghi lại ở đây để React vẽ lại không xoá mất */}
        <div ref={filmEl} className={`${s.slide} ${s.film}${i === 0 ? ' ' + s.on : ''}${film?.ready() ? ' ready' : ''}`} data-shift-x="0.15" aria-hidden="true" style={fallback}>
          <div ref={introEl} className={s.filmIntro}>Nếu chọn bề mặt cho cả căn nhà nhẹ như lật một tấm mẫu?</div>
        </div>
        {rest.map((x, k) => (
          <div key={`${k}-${x.image.src}`} className={`${s.slide}${x.variant === 'sky' ? ' ' + s.sky : ''}${k + 1 === i ? ' ' + s.on : ''}`}>
            <Image src={x.image.src} alt={x.image.alt} fill sizes="100vw" style={x.image.focal ? { objectPosition: x.image.focal } : undefined} />
          </div>
        ))}
      </div>
      <div className={s.veil} />
      <div className={s.dots} role="group" aria-label="Chọn ảnh nền">
        {Array.from({ length: count }, (_, k) => (
          <button key={k} type="button" aria-current={k === i} aria-label={`Ảnh ${k + 1}`} onClick={() => { setI(k); setTick((t) => t + 1); }}>
            {String(k + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
    </>
  );
}

/** Ô tìm kiếm: prototype chưa có hành vi (plan FE mục 9 câu 1), giữ nguyên là chặn gửi. */
export function FindForm({ style }: { style?: React.CSSProperties }) {
  return (
    <form className={`${s.find} ${s.rise}`} style={style} role="search" onSubmit={(e) => e.preventDefault()}>
      <span aria-hidden="true">⌕</span>
      <label htmlFor="q" className={s.sr}>Tìm kiếm</label>
      <input id="q" type="text" placeholder="Chúng tôi có thể giúp gì cho bạn?" />
      <button type="submit" aria-label="Tìm kiếm">→</button>
    </form>
  );
}

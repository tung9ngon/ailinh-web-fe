'use client';
// 5 lời hứa dạng lam gỗ: tự chuyển 5,5 s (bắt đầu sau 1,5 s), bấm/rê chuột/Enter thì mở và dừng tự chuyển.
import { useEffect, useRef, useState } from 'react';
import { PROMISES } from './data';
import s from './ve-ai-linh.module.css';

export default function Planks() {
  const [open, setOpen] = useState(0);
  const touched = useRef(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    setHover(matchMedia('(hover:hover)').matches);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let iv: ReturnType<typeof setInterval> | undefined;
    const st = setTimeout(() => {
      iv = setInterval(() => { if (!touched.current) setOpen((n) => (n + 1) % PROMISES.length); }, 5500);
    }, 1500);
    return () => { clearTimeout(st); clearInterval(iv); };
  }, []);

  const go = (k: number) => { touched.current = true; setOpen(k); };

  return (
    <div className={s.planks} role="list">
      {PROMISES.map((x, i) => (
        <article
          key={x.v}
          className={`${s.pk}${i === open ? ' ' + s.on : ''}`}
          role="listitem"
          tabIndex={0}
          aria-expanded={i === open}
          onClick={() => go(i)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } }}
          onMouseEnter={hover ? () => go(i) : undefined}
        >
          <span className={s.no}>0{i + 1}</span>
          <span className={s.vt}>{x.s}</span>
          <div className={s.bd}>
            <div className={s.val}>Giá trị cốt lõi · {x.v}</div>
            <h3>{x.t}</h3>
            <p>{x.d}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

'use client';
// Thông điệp lãnh đạo: chọn người bằng nút ảnh; chữ mờ đi 250 ms rồi đổi, ảnh tách nền đổi ngay.
import Image from 'next/image';
import { useRef, useState, type CSSProperties } from 'react';
import type { Leader } from '@/lib/content';
import s from './ve-ai-linh.module.css';

/** Lãnh đạo lấy từ DB `people` kind=leader (quản trị → Người): photo = ảnh nút chọn, cutout = ảnh tách nền. */
export default function Leaders({ leaders: LEADERS }: { leaders: Leader[] }) {
  const [active, setActive] = useState(0); // ảnh + nút
  const [shown, setShown] = useState(0); // chữ
  const [fade, setFade] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);

  const pick = (n: number) => {
    setActive(n);
    setFade(true);
    clearTimeout(t.current);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.current = setTimeout(() => { setShown(n); setFade(false); }, reduce ? 0 : 250);
  };
  const op: CSSProperties = { opacity: fade ? 0 : 1 };
  const l = LEADERS[shown];

  return (
    <div className={`${s.leadMsg} ${s.rv}`} data-rv style={{ '--d': '.1s' } as CSSProperties}>
      <div className={s.bg} aria-hidden="true" />
      <div className={s.q} aria-hidden="true">“</div>
      <blockquote style={op}>{l.quote}</blockquote>
      <div className={s.by} style={op}>
        <div><b>{l.name}</b><span>{l.title}</span></div>
      </div>
      <div className={s.qopt} role="group" aria-label="Chọn thông điệp lãnh đạo">
        {LEADERS.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === active} aria-label={`${x.title ?? ''} ${x.name}`.trim()} title={[x.name, x.title].filter(Boolean).join(' · ')} onClick={() => pick(i)}>
            {x.photo ? <Image src={x.photo.src} alt="" width={46} height={46} /> : <span aria-hidden="true">{x.name.split(' ').pop()?.[0]}</span>}
          </button>
        ))}
      </div>
      <figure className={s.lp} aria-hidden="true">
        {LEADERS.map((x, i) => x.cutout && (
          <Image key={x.name} src={x.cutout.src} alt="" width={x.cutout.w} height={x.cutout.h} sizes="(max-width:980px) 78vw, 40vw" className={i === active ? s.on : undefined} />
        ))}
      </figure>
    </div>
  );
}

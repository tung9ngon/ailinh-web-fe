'use client';
// Thẻ hạng dùng chung (card() + tilt() trong prototype).
import Image from 'next/image';
import { useEffect, type CSSProperties, type Ref, type RefObject } from 'react';
import type { TierCode } from './data';
import s from './khach-hang-uu-tien.module.css';

export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function TierCard({ code, label, sd, cardRef }: { code: TierCode | 'none'; label: string; sd?: string; cardRef?: Ref<HTMLDivElement> }) {
  return (
    <div ref={cardRef} className={s.tc} data-t={code} style={sd ? ({ '--sd': sd } as CSSProperties) : undefined}>
      <i className={s.tx} />
      <i className={s.pr} />
      <i className={s.sh} />
      <i className={s.gl} />
      <i className={s.st} style={{ left: '18%', top: '22%', animationDelay: '.2s' }} />
      <i className={s.st} style={{ left: '72%', top: '58%', animationDelay: '1.1s' }} />
      <i className={s.st} style={{ left: '46%', top: '14%', animationDelay: '1.8s' }} />
      <div className={s['tc-top']}>
        <Image src="/img/logo_white.png" alt="" width={389} height={200} />
        <span>VIP Benefit<br />2026</span>
      </div>
      <div className={s['tc-chip']} aria-hidden="true" />
      <div className={s['tc-bot']}>
        <div><small>Hạng thành viên</small><b>{label}</b></div>
        <em>AL · •••• 2026</em>
      </div>
    </div>
  );
}

/** Nghiêng thẻ theo con trỏ + vệt sáng (tilt() trong prototype). */
export function useTilt(box: RefObject<HTMLElement | null>, card: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const b = box.current, el = card.current;
    if (!b || !el) return;
    const move = (e: PointerEvent) => {
      if (reducedMotion()) return;
      const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add(s.live);
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = `rotateY(${(x - 0.5) * 20}deg) rotateX(${-(y - 0.5) * 16}deg)`;
    };
    const leave = () => { el.classList.remove(s.live); el.style.transform = ''; };
    b.addEventListener('pointermove', move);
    b.addEventListener('pointerleave', leave);
    return () => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); };
  }, [box, card]);
}

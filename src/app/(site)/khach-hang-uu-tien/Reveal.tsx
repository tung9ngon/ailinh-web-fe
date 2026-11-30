'use client';
// Gốc trang: hiện dần các phần tử data-rv khi cuộn tới (useReveal) + thẻ Diamond nhỏ ở lời mời.
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';
import s from './khach-hang-uu-tien.module.css';
import { TierCard, useTilt } from './TierCard';

export function RevealRoot({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useReveal(root, s.on, undefined, 0.18); // ngưỡng prototype
  return <main ref={root} className={s.page}>{children}</main>;
}

export function MiniCard({ d }: { d?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useTilt(box, card);
  return (
    <div ref={box} className={`${s.mini} ${s.rv}`} data-rv style={d ? ({ '--d': d } as CSSProperties) : undefined}>
      <TierCard code="diamond" label="Diamond" cardRef={card} />
    </div>
  );
}

'use client';
// Khung trang Về Ái Linh: hiện dần khi cuộn, đếm số, vạch đỏ chạy theo cuộn ở "Bốn con số",
// quầng sáng theo chuột trên ô thương hiệu – chuyển từ <script> cuối prototype ve-ai-linh.html.
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';
import s from './ve-ai-linh.module.css';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n: number) => n.toLocaleString('vi-VN');

function count(el: HTMLElement) {
  const to = Number(el.dataset.to), suf = el.dataset.suf ?? '';
  if (reduced()) { el.textContent = fmt(to) + suf; return; }
  const t0 = performance.now(), D = 1800;
  const f = (t: number) => {
    const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(to * e)) + (k === 1 ? suf : '');
    if (k < 1) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

export default function RevealRoot({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useReveal(root, s.on, (el) => {
    const f = el.querySelector<HTMLElement>('[data-to]');
    if (f && !f.dataset.done) { f.dataset.done = '1'; count(f); }
    if (el.hasAttribute('data-one')) {
      const rows = root.current?.querySelector('[data-rows]');
      setTimeout(() => rows?.classList.add(s.done), reduced() ? 0 : 900);
    }
  });

  useEffect(() => {
    const rows = root.current!.querySelector<HTMLElement>('[data-rows]')!;
    const onScroll = () => {
      const r = rows.getBoundingClientRect();
      rows.style.setProperty('--p', String(Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / r.height))));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const glow = (e: PointerEvent) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-bt]');
    if (!t) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', e.clientX - r.left + 'px');
    t.style.setProperty('--my', e.clientY - r.top + 'px');
  };

  return (
    <main className={s.page} ref={root} onPointerMove={glow}>
      {children}
    </main>
  );
}

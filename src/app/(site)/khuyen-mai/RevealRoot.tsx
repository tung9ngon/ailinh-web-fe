'use client';
import { useRef } from 'react';
import { useReveal } from '@/lib/useReveal';
import { s } from './cx';

/** <main> của trang: phần tử có data-rv được thêm lớp .on khi cuộn tới (như .rv của prototype). */
export default function RevealRoot({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref, s.on, undefined, 0.12); // ngưỡng prototype
  return <main ref={ref} className={s.root}>{children}</main>;
}

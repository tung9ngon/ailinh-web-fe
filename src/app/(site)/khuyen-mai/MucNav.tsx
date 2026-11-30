'use client';
import { useEffect, useRef, useState } from 'react';
import { c } from './cx';
import { useHeadUp } from './useHeadUp';

/** Mục của chương trình không đang chạy thì bỏ khỏi thanh mục. Số % lấy từ dữ liệu (prototype viết cứng 40%, 5%). */
function links(pk: string | null, mdf: boolean, nol: string | null): [string, React.ReactNode][] {
  return [
    ...(pk ? [['#phu-kien', <><b>{pk}</b> Phụ kiện</>] as [string, React.ReactNode]] : []),
    ...(mdf ? [['#van-mdf', 'Ván MDF 17mm'] as [string, React.ReactNode]] : []),
    [nol ? '#khach-hang' : '#voucher', nol ? <><b>{nol}</b> Noline</> : 'Khách hàng'],
    ['#voucher', 'Voucher'],
    ['#van-chuyen', 'Vận chuyển'],
    ['#quy-tac', 'Quy tắc áp dụng'],
  ];
}

/** Thanh mục dính + đánh dấu mục đang xem (scroll spy) – như prototype. */
export default function MucNav({ pk, mdf, nol }: { pk: string | null; mdf: boolean; nol: string | null }) {
  const LINKS = links(pk, mdf, nol).filter(([h], i, a) => a.findIndex(([x]) => x === h) === i);
  const up = useHeadUp();
  const [cur, setCur] = useState('');
  const wrap = useRef<HTMLElement>(null);

  useEffect(() => {
    const spy = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = '#' + e.target.id;
        setCur(id);
        const w = wrap.current, a = w?.querySelector<HTMLAnchorElement>(`a[href="${id}"]`);
        if (w && a) w.scrollTo({ left: a.offsetLeft - (w.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
      }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LINKS.forEach(([h]) => { const el = document.querySelector(h); if (el) spy.observe(el); });
    return () => spy.disconnect();
  }, [pk, mdf, nol]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={c(`nav${up ? ' up' : ''}`)} id="nav">
      <div className={c('in')}>
        <nav className={c('nav-w')} aria-label="Mục trong trang" ref={wrap}>
          {LINKS.map(([h, label]) => (
            <a key={h} href={h} aria-current={cur === h}>{label}</a>
          ))}
        </nav>
      </div>
    </div>
  );
}

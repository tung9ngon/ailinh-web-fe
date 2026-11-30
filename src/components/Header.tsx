'use client';
// Chuyển từ prototype assets/master.js: menu viên thuốc, cân đối cặp menu, ô kính trượt,
// nút Cổng Đối tác co về biểu tượng khoá, menu di động, thanh tiến trình cuộn, ẩn menu khi cuộn xuống.
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent, type FocusEvent } from 'react';
import { PAGES, currentId, href, type PageId } from '@/lib/pages';

const Lock = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="1.8" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
);

const menuL = PAGES.filter((p) => 'menu' in p && p.menu === 'l');
const menuR = PAGES.filter((p) => 'menu' in p && p.menu === 'r');

function Menu({ side, items, cur, link }: { side: 'l' | 'r'; items: readonly { id: PageId; name: string }[]; cur: string; link: (id: PageId) => string }) {
  const glow = useRef<HTMLSpanElement>(null);
  const put = (e: MouseEvent<HTMLAnchorElement> | FocusEvent<HTMLAnchorElement>) => {
    const a = e.currentTarget, g = glow.current!;
    g.style.left = a.offsetLeft + 'px';
    g.style.width = a.offsetWidth + 'px';
    g.style.opacity = '1';
  };
  const hide = () => { glow.current!.style.opacity = '0'; };
  return (
    <nav
      className={`alm-menu ${side}`}
      aria-label={side === 'l' ? 'Menu trái' : 'Menu phải'}
      onMouseLeave={hide}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) hide(); }}
    >
      <span className="alm-glow" ref={glow} />
      {items.map((p) => (
        <Link key={p.id} href={link(p.id)} aria-current={p.id === cur ? 'page' : undefined} onMouseEnter={put} onFocus={put}>
          {p.name}
        </Link>
      ))}
    </nav>
  );
}

/** `soon`: id các trang đặt "sắp ra mắt" trong quản trị (pages.status) – link về trang tạm. */
export default function Header({ soon = [] }: { soon?: string[] }) {
  const cur = currentId(usePathname());
  const link = (id: PageId) => (id !== 'trang-chu' && soon.includes(id) ? `/dang-xay-dung/${id}` : href(id));
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const bar = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);

  // đóng menu di động khi đổi trang
  useEffect(() => setOpen(false), [cur]);

  // menu đối xứng theo cặp qua logo + nút Cổng Đối tác đủ chỗ thì hiện chữ
  useEffect(() => {
    const h = head.current!, p = pill.current!, c = cta.current!;
    const balance = () => {
      const L = [...h.querySelectorAll<HTMLElement>('.alm-menu.l a')];
      const R = [...h.querySelectorAll<HTMLElement>('.alm-menu.r a')].reverse();
      ['--c1', '--c2', '--c3'].forEach((v) => p.style.removeProperty(v));
      if (!L[0] || !L[0].offsetWidth || L.length !== R.length) return;
      L.forEach((_, k) => p.style.setProperty('--c' + (k + 1), Math.ceil(Math.max(L[k].offsetWidth, R[k].offsetWidth)) + 'px'));
    };
    const fit = () => {
      c.classList.remove('ico');
      const side = (h.clientWidth - p.offsetWidth) / 2;
      if (c.offsetWidth + 24 + 14 > side) c.classList.add('ico');
    };
    const relayout = () => { balance(); fit(); };
    const ro = new ResizeObserver(fit);
    ro.observe(p);
    relayout();
    document.fonts?.ready.then(relayout);
    addEventListener('resize', relayout);
    return () => { ro.disconnect(); removeEventListener('resize', relayout); };
  }, []);

  // tiến trình cuộn, menu ẩn khi cuộn xuống
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.current!.style.scale = (max > 0 ? y / max : 0) + ' 1';
      head.current!.classList.toggle('scrolled', y > 10);
      head.current!.style.translate = y > last && y > 120 && !openRef.current ? '0 -100%' : '0 0';
      last = y;
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    onScroll();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); };
  }, []);

  const partner = link('cong-doi-tac');
  const isPartner = cur === 'cong-doi-tac' ? 'page' : undefined;

  return (
    <>
      <div className="alm-bar" ref={bar} />
      <header className={`alm-head${open ? ' open' : ''}`} id="alm-head" ref={head}>
        <div className="alm-pill" ref={pill}>
          <Menu side="l" items={menuL} cur={cur} link={link} />
          <Link className="alm-logo" href={href('trang-chu')} aria-label="Ái Linh – Trang chủ">
            <Image src="/img/logo_white.png" alt="Ái Linh Company" width={389} height={200} priority style={{ width: 'auto' }} />
          </Link>
          <Menu side="r" items={menuR} cur={cur} link={link} />
          <Link className="alm-key" href={partner} aria-current={isPartner} aria-label="Cổng Đối tác – đăng nhập">
            <Lock />
          </Link>
          <button
            className="alm-burger"
            type="button"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="alm-drawer"
            onClick={() => setOpen(!open)}
          >
            <span />
          </button>
          <div className="alm-drawer" id="alm-drawer">
            <div>
              {[...menuL, ...menuR].map((p) => (
                <Link key={p.id} href={link(p.id)} aria-current={p.id === cur ? 'page' : undefined} onClick={() => setOpen(false)}>
                  {p.name}
                </Link>
              ))}
              <Link className="alm-dcta" href={partner} aria-current={isPartner} onClick={() => setOpen(false)}>
                <Lock />
                Cổng Đối tác
              </Link>
            </div>
          </div>
        </div>
        <Link className="alm-cta" href={partner} aria-current={isPartner} aria-label="Cổng Đối tác – đăng nhập" title="Cổng Đối tác" ref={cta}>
          <i><Lock /></i>
          <span>Cổng Đối tác</span>
        </Link>
      </header>
    </>
  );
}

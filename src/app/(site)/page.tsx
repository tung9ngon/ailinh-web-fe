import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { getBanners, pageMetadata } from '@/lib/content';
import { href, type PageId } from '@/lib/pages';
import HeroSlides, { FindForm } from './HeroSlides';
import s from './home.module.css';

const d = (v: string) => ({ '--d': v }) as CSSProperties;
const icon = (paths: ReactNode) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>
);

// 5 thẻ lối tắt – theo prototype trang-chu.html
const CARDS: { id: PageId; name: string; icon: ReactNode }[] = [
  { id: 'dang-ky-mau-vat', name: 'Đăng ký mẫu vật', icon: icon(<><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><path d="M16.5 13v7M13 16.5h7" /></>) },
  { id: 'hang-thanh-ly', name: 'Hàng thanh lý', icon: icon(<><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="7.5" r="1.5" /></>) },
  { id: 'khach-hang-uu-tien', name: 'Khách hàng ưu tiên', icon: icon(<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />) },
  { id: 'khuyen-mai', name: 'Chương trình khuyến mại', icon: icon(<><path d="M19 5 5 19" /><circle cx="7" cy="7" r="2.5" /><circle cx="17" cy="17" r="2.5" /></>) },
  { id: 'cong-doi-tac', name: 'Cổng Đối tác', icon: icon(<><rect x="4.5" y="10.5" width="15" height="10" rx="1.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><path d="M12 14.5v2.5" /></>) },
];

export const generateMetadata = () => pageMetadata('trang-chu', 'Trang chủ');

export default async function Home() {
  const slides = (await getBanners()) ?? [];
  return (
    <section className={s.hero} id="top">
      <HeroSlides slides={slides} />
      <div className={s.wrap}>
        <div style={{ maxWidth: 900 }}>
          <p className={`${s.tag} ${s.rise}`} style={d('.1s')}>Tổng đại lý An Cường tại miền Bắc</p>
          <h1 className={`${s.title} ${s.rise}`} style={d('.15s')}>Kiến tạo không gian sống từ gỗ An Cường</h1>
        </div>
        <FindForm style={d('.27s')} />
        <div className={s.line} />
        <nav className={s.cards} aria-label="Lối tắt">
          {CARDS.map((c, k) => (
            <Link key={c.id} className={`${s.card} ${s.rise}`} style={d(`${(0.7 + k * 0.08).toFixed(2)}s`)} href={href(c.id)}>
              {c.icon}
              <b>{c.name} <i>→</i></b>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

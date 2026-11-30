import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BUILT, PAGES, getPage, href } from '@/lib/pages';
import s from './tam.module.css';

// Trang tạm cho mục chưa dựng – thay dang-xay-dung.html của prototype (đọc tên trang từ đường dẫn thay vì #id).
export const dynamicParams = false;
// Mọi trang (trừ Trang chủ): trang đã dựng vẫn có thể bị đặt "sắp ra mắt" trong quản trị → menu trỏ về đây.
export const generateStaticParams = () => PAGES.filter((p) => p.id !== 'trang-chu').map((p) => ({ id: p.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPage((await params).id);
  return { title: `${p?.name ?? 'Trang này'} (đang thiết kế)`, robots: { index: false } };
}

export default async function DangXayDung({ params }: Props) {
  const p = getPage((await params).id);
  if (!p) notFound();
  const built = PAGES.filter((x) => BUILT.has(x.id));
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <Image src="/img/ailinh-slide-1.jpg" alt="" fill sizes="100vw" />
        <div className={s.in}>
          <p className={s.kick}>Đang thiết kế</p>
          <h1 className={s.title}>{p.name}</h1>
          <p className={s.lead}>Trang đang được dựng trong một phiên làm việc riêng. Khi chốt, trang tự xuất hiện tại đây với cùng menu và chân trang.</p>
          <nav className={s.go} aria-label="Các trang đã có">
            {built.map((x, i) => (
              <Link key={x.id} className={i ? undefined : s.main} href={href(x.id)}>{x.name}</Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}

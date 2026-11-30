import Link from 'next/link';
import { FOOT, href } from '@/lib/pages';
import { c } from './parts';
import s from './tin-tuc.module.css';

/** Không đọc được dữ liệu từ BE: báo "đang cập nhật", không bao giờ hiện dữ liệu minh hoạ (quy tắc prototype, plan FE mục 5). */
export default function Updating({ title = 'Tin tức đang được cập nhật' }: { title?: string }) {
  return (
    <main className={s.page}>
      <section className={s.updating}>
        <div className={s.in}>
          <p className={s.kick}>Tin tức</p>
          <h1>{title}</h1>
          <p>Quý khách vui lòng quay lại sau ít phút, hoặc gọi hotline <a href={`tel:${FOOT.tel}`} style={{ color: '#FF5A5F' }}>{FOOT.hot}</a> để được hỗ trợ.</p>
          <p><Link className={c('btn gl')} href={href('lien-he', 'callback')}>Yêu cầu gọi lại <span aria-hidden="true">→</span></Link></p>
        </div>
      </section>
    </main>
  );
}

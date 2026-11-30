'use client';
// Nội dung một bài (phần đọc bài #rc của prototype) – dùng trong hộp đọc nhanh và trang /tin-tuc/[slug].
import Link from 'next/link';
import type { Article } from '@/lib/content';
import { getPage, href, type PageId } from '@/lib/pages';
import { SITE } from './data';
import { Arrow, c, Card, CatTag, Cover } from './parts';
import { canRegister, fmtDate, fmtTime } from './util';

type Props = {
  a: Article;
  related: Article[];
  now: number;
  onRegister: (slug: string) => void;
  onToast: (t: string) => void;
  onOpen?: (slug: string) => void; // có trong hộp đọc nhanh: bài cùng chuyên mục mở ngay trong hộp
  titleId?: string;
};

export default function ArticleView({ a, related, now, onRegister, onToast, onOpen, titleId }: Props) {
  const url = `/tin-tuc/${a.slug}`;
  const copy = () => {
    const u = location.origin + url;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject())
      .then(() => onToast('Đã sao chép liên kết bài viết'), () => onToast('Không sao chép được, hãy copy từ thanh địa chỉ'));
  };
  const ev = a.event;
  const page = a.link && getPage(a.link.page) ? (a.link.page as PageId) : null;
  return (
    <>
      <Cover a={a} sizes="(max-width:900px) 100vw, 900px" />
      <article>
        <div className={c('mt')}><CatTag a={a} /><span className={c('dt')}>{fmtDate(a.published_at)} · {a.read_minutes ?? '–'} phút đọc</span></div>
        <h1 id={titleId}>{a.title}</h1>
        <p className={c('ex')}>{a.excerpt}</p>
        {ev && (
          <div className={c('evbox')}>
            <div><span>Thời gian</span><b>{fmtDate(ev.start)}, {fmtTime(ev.start)}{ev.end ? `–${fmtTime(ev.end)}` : ''}</b></div>
            <div><span>Địa điểm</span><b>{ev.where}</b></div>
            <div><span>Dành cho</span><b>{ev.audience}</b></div>
          </div>
        )}
        <div className={c('body')}>
          {a.body?.length
            ? a.body.map((b, i) => (b.type === 'h' ? <h2 key={i}>{b.text}</h2> : <p key={i}>{b.text}</p>))
            : <p>{a.excerpt}</p>}
        </div>
        <div className={c('tools2')}>
          <div>
            {page && a.link
              ? <Link className={c('btn')} href={href(page)}>{a.link.label} <Arrow /></Link>
              : ev && canRegister(a, now)
                ? <button type="button" className={c('btn')} onClick={() => onRegister(a.slug)}>{ev.partner ? 'Xác nhận tham dự' : 'Đăng ký tham dự'} <Arrow /></button>
                : null}
          </div>
          <div className={c('share')}>
            <button type="button" aria-label="Sao chép liên kết" onClick={copy}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></svg>
            </button>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE + url)}`} target="_blank" rel="noopener" aria-label="Chia sẻ Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 8h3V4h-3a4 4 0 00-4 4v2H8v4h2v6h4v-6h3l1-4h-4V8z" /></svg>
            </a>
          </div>
        </div>
        {related.length > 0 && (
          <div className={c('rel')}>
            <h2>Cùng chuyên mục</h2>
            <div className={c('cg')}>{related.map((x, i) => <Card key={x.slug} a={x} i={i} now={now} onOpen={onOpen} />)}</div>
          </div>
        )}
      </article>
    </>
  );
}


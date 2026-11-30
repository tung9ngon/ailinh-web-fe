'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { Forbidden } from '../kit';
import { ARTICLE_STATUS, CAT_LABEL, fmtTime } from '../ui';

type Row = { slug: string; title: string; category: string; status: string; featured?: boolean; published_at: string | null; updated_at: string };
type List = { items: Row[]; page: number; limit: number; total: number };

export default function BaiViet() {
  const [f, setF] = useState({ status: '', cat: '', q: '' });
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<List | null>(null);
  const [err, setErr] = useState('');
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (f.status) p.set('status', f.status);
    if (f.cat) p.set('cat', f.cat);
    if (f.q) p.set('q', f.q);
    api<List>(`/bai-viet?${p}`).then((r) => (r.ok ? (setData(r.data), setErr('')) : r.status === 403 ? setForbidden(true) : setErr(r.message ?? 'Không tải được danh sách bài.')));
  }, [f, page]);

  const set = (k: keyof typeof f, v: string) => { setPage(1); setF((x) => ({ ...x, [k]: v })); };
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  if (forbidden) return <Forbidden />;
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Bài viết &amp; sự kiện</h1>
          <p className={s.sub}>Trang Tin tức. Sự kiện là bài thuộc chuyên mục Sự kiện có lịch. {data ? `${data.total} bài` : ''}</p>
        </div>
        <Link className={`${s.btn} ${s.primary}`} href="/quan-tri/bai-viet/moi">+ Bài mới</Link>
      </div>

      <form className={s.filters} onSubmit={(e) => { e.preventDefault(); set('q', q.trim()); }}>
        <label className={s.field}><span>Trạng thái</span>
          <select className={s.select} value={f.status} onChange={(e) => set('status', e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(ARTICLE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={s.field}><span>Chuyên mục</span>
          <select className={s.select} value={f.cat} onChange={(e) => set('cat', e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={`${s.field} ${s.grow}`}><span>Tìm theo tiêu đề, tóm tắt (không dấu cũng được)</span>
          <input className={s.input} type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button className={s.btn} type="submit">Tìm</button>
      </form>

      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Tiêu đề</th><th>Chuyên mục</th><th>Trạng thái</th><th>Ngày đăng</th><th>Sửa lần cuối</th></tr></thead>
          <tbody>
            {data?.items.map((a) => (
              <tr key={a.slug}>
                <td><Link href={`/quan-tri/bai-viet/${a.slug}`}>{a.title}</Link>{a.featured && <span className={s.muted}> · Nổi bật</span>}<br /><span className={`${s.muted} ${s.mono}`}>/tin-tuc/{a.slug}</span></td>
                <td>{CAT_LABEL[a.category] ?? a.category}</td>
                <td><span className={`${s.chip} ${s[`c_${a.status}`] ?? ''}`}>{ARTICLE_STATUS[a.status] ?? a.status}</span></td>
                <td className={s.muted}>{fmtTime(a.published_at)}</td>
                <td className={s.muted}>{fmtTime(a.updated_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className={s.empty}>Không có bài nào khớp bộ lọc.</p>}
        {!data && !err && <p className={s.empty}>Đang tải…</p>}
      </div>

      {data && pages > 1 && (
        <div className={s.pager}>
          <button className={`${s.btn} ${s.small}`} disabled={page <= 1} onClick={() => setPage(page - 1)}>← Trước</button>
          <span>Trang {page}/{pages}</span>
          <button className={`${s.btn} ${s.small}`} disabled={page >= pages} onClick={() => setPage(page + 1)}>Sau →</button>
        </div>
      )}
    </>
  );
}

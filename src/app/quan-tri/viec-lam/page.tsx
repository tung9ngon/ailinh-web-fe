'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { roleName } from '@/app/(site)/tuyen-dung/data';
import { api } from '../api';
import s from '../admin.module.css';
import { Forbidden } from '../kit';
import { fmtTime, JOB_STATUS } from '../ui';

type Row = { slug: string; title: string; group: string; status: string; order: number; published_at: string | null; updated_at?: string };

export default function ViecLam() {
  const [items, setItems] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    api<{ items: Row[] }>('/viec-lam').then((r) => (r.ok ? setItems(r.data.items) : r.status === 403 ? setForbidden(true) : setErr(r.message ?? 'Không tải được danh sách vị trí.')));
  }, []);

  if (forbidden) return <Forbidden />;
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Việc làm</h1>
          <p className={s.sub}>Vị trí trên trang Tuyển dụng. Chỉ vị trí &quot;Đang tuyển&quot; hiện trên web.</p>
        </div>
        <Link className={`${s.btn} ${s.primary}`} href="/quan-tri/viec-lam/moi">+ Vị trí mới</Link>
      </div>
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Vị trí</th><th>Khối</th><th>Trạng thái</th><th>Thứ tự</th><th>Ngày đăng</th></tr></thead>
          <tbody>
            {items?.map((j) => (
              <tr key={j.slug}>
                <td><Link href={`/quan-tri/viec-lam/${j.slug}`}>{j.title}</Link></td>
                <td>{roleName(j.group)}</td>
                <td><span className={`${s.chip} ${s[`c_${j.status}`] ?? ''}`}>{JOB_STATUS[j.status] ?? j.status}</span></td>
                <td>{j.order}</td>
                <td className={s.muted}>{fmtTime(j.published_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items && items.length === 0 && <p className={s.empty}>Chưa có vị trí nào.</p>}
        {!items && !err && <p className={s.empty}>Đang tải…</p>}
      </div>
    </>
  );
}

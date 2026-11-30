'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from './api';
import s from './admin.module.css';
import { useMe } from './Shell';
import { ERP_LABEL, fmtTime, hasRole, STATUS_LABEL, TYPE_LABEL } from './ui';

type Row = {
  code: string; type: string; status: string; created_at: string;
  contact: { name: string; phone: string }; erp: { status: string }; assignee_name: string | null;
};
type List = { items: Row[]; page: number; limit: number; total: number; types: string[] };

export default function HopThu() {
  const me = useMe();
  const router = useRouter();
  const [f, setF] = useState({ type: '', status: '', erp: '', mine: false, q: '' });
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<List | null>(null);
  const [err, setErr] = useState('');

  // tài khoản không xử lý phiếu: chuyển sang mục của mình
  useEffect(() => {
    if (me && !hasRole(me, 'sales', 'hr')) router.replace(hasRole(me, 'editor') ? '/quan-tri/bai-viet' : '/quan-tri/nguoi-dung');
  }, [me, router]);

  useEffect(() => {
    if (!me || !hasRole(me, 'sales', 'hr')) return;
    const p = new URLSearchParams({ page: String(page) });
    if (f.type) p.set('type', f.type);
    if (f.status) p.set('status', f.status);
    if (f.erp) p.set('erp', f.erp);
    if (f.mine) p.set('assignee', 'me');
    if (f.q) p.set('q', f.q);
    api<List>(`/phieu?${p}`).then((r) => {
      if (r.ok) { setData(r.data); setErr(''); } else setErr(r.message ?? 'Không tải được danh sách phiếu.');
    });
  }, [f, page, me]);

  const set = (k: keyof typeof f, v: string | boolean) => { setPage(1); setF((x) => ({ ...x, [k]: v })); };
  const [exporting, setExporting] = useState(false);

  /** Xuất Excel đúng bộ lọc đang chọn (BE giới hạn số dòng, ghi nhật ký) */
  async function exportXlsx() {
    const p = new URLSearchParams();
    if (f.type) p.set('type', f.type);
    if (f.status) p.set('status', f.status);
    if (f.erp) p.set('erp', f.erp);
    if (f.mine) p.set('assignee', 'me');
    if (f.q) p.set('q', f.q);
    setExporting(true);
    setErr('');
    try {
      const r = await fetch(`/api/quan-tri/phieu/xuat?${p}`, { credentials: 'same-origin', cache: 'no-store' });
      if (!r.ok) {
        const d = await r.json().catch(() => null);
        setErr(d?.error?.message ?? 'Chưa xuất được file. Thử lại.');
        return;
      }
      const name = /filename="([^"]+)"/.exec(r.headers.get('content-disposition') ?? '')?.[1] ?? 'phieu.xlsx';
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setErr('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
    } finally {
      setExporting(false);
    }
  }
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Phiếu yêu cầu</h1>
          <p className={s.sub}>Phiếu khách gửi từ website. {data ? `${data.total} phiếu` : ''}</p>
        </div>
        <button type="button" className={s.btn} onClick={exportXlsx} disabled={exporting || !data || data.total === 0}
          title="Xuất các phiếu đang lọc ra file Excel">
          {exporting ? 'Đang xuất…' : 'Xuất Excel'}
        </button>
      </div>

      <form className={s.filters} onSubmit={(e) => { e.preventDefault(); set('q', q.trim()); }}>
        <label className={s.field}><span>Loại phiếu</span>
          <select className={s.select} value={f.type} onChange={(e) => set('type', e.target.value)}>
            <option value="">Tất cả</option>
            {(data?.types ?? []).map((t) => <option key={t} value={t}>{TYPE_LABEL[t] ?? t}</option>)}
          </select>
        </label>
        <label className={s.field}><span>Trạng thái</span>
          <select className={s.select} value={f.status} onChange={(e) => set('status', e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={s.field}><span>ERP</span>
          <select className={s.select} value={f.erp} onChange={(e) => set('erp', e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(ERP_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className={`${s.field} ${s.grow}`}><span>Tìm mã phiếu, số điện thoại hoặc tên</span>
          <input className={s.input} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="vd GL-261122-0001, 0943 888 863" />
        </label>
        <button className={s.btn} type="submit">Tìm</button>
        <label className={s.check}><input type="checkbox" checked={f.mine} onChange={(e) => set('mine', e.target.checked)} /> Phiếu của tôi</label>
      </form>

      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Mã phiếu</th><th>Loại</th><th>Khách</th><th>Trạng thái</th><th>ERP</th><th>Phụ trách</th><th>Thời gian</th></tr></thead>
          <tbody>
            {data?.items.map((r) => (
              <tr key={r.code}>
                <td className={s.mono}><Link href={`/quan-tri/phieu/${r.code}`}>{r.code}</Link></td>
                <td>{TYPE_LABEL[r.type] ?? r.type}</td>
                <td>{r.contact.name}<br /><span className={`${s.muted} ${s.mono}`}>{r.contact.phone}</span></td>
                <td><span className={`${s.chip} ${s[`c_${r.status}`] ?? ''}`}>{STATUS_LABEL[r.status] ?? r.status}</span></td>
                <td><span className={`${s.chip} ${s[`c_${r.erp?.status}`] ?? ''}`}>{ERP_LABEL[r.erp?.status] ?? r.erp?.status}</span></td>
                <td>{r.assignee_name ?? <span className={s.muted}>Chưa có</span>}</td>
                <td className={s.muted}>{fmtTime(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className={s.empty}>Không có phiếu nào khớp bộ lọc.</p>}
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

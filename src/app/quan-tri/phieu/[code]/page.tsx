'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../../api';
import s from '../../admin.module.css';
import { useMe } from '../../Shell';
import { ERP_LABEL, fmtDay, fmtTime, hasRole, KIND_LABEL, RECV_LABEL, STATUS_LABEL, TYPE_LABEL } from '../../ui';

type Note = { by: string; by_name: string | null; at: string; text: string };
type Doc = {
  code: string; type: string; status: string; created_at: string; updated_at: string;
  contact: { name: string; phone: string; email?: string | null; org?: string | null; role?: string | null };
  payload: Record<string, any>;
  source?: { page?: string; ref?: string | null; user_agent?: string | null };
  erp: { status: string; attempts: number; last_error?: string | null; doctype?: string | null; name?: string | null; synced_at?: string | null; next_try_at?: string | null };
  assignee_id: string | null; assignee_name: string | null; notes: Note[];
};

export default function ChiTietPhieu() {
  const { code } = useParams<{ code: string }>();
  const me = useMe();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [note, setNote] = useState('');
  const [noteErr, setNoteErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await api<Doc>(`/phieu/${encodeURIComponent(code)}`);
    if (r.ok) setDoc(r.data); else setErr(r.message ?? 'Không tải được phiếu.');
  }, [code]);
  useEffect(() => { load(); }, [load]);

  async function act(path: string, body: unknown, method = 'POST', done = 'Đã lưu.') {
    setBusy(true); setMsg(''); setErr('');
    const r = await api(`/phieu/${encodeURIComponent(code)}${path}`, { method, body });
    setBusy(false);
    if (!r.ok) { setErr(r.message ?? 'Chưa lưu được. Thử lại.'); return false; }
    setMsg(done);
    await load();
    return true;
  }

  async function addNote(e: FormEvent) {
    e.preventDefault();
    setNoteErr('');
    if (!note.trim()) return setNoteErr('Nhập nội dung ghi chú.');
    if (await act('/ghi-chu', { text: note })) setNote('');
  }

  if (!doc) {
    return (
      <>
        <Link className={s.back} href="/quan-tri">← Danh sách phiếu</Link>
        {err ? <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div> : <p className={s.empty}>Đang tải…</p>}
      </>
    );
  }

  const p = doc.payload ?? {};
  const mine = me && doc.assignee_id === me.id;

  return (
    <>
      <Link className={s.back} href="/quan-tri">← Danh sách phiếu</Link>
      <div className={s.head}>
        <div>
          <h1 className={s.mono}>{doc.code}</h1>
          <p className={s.sub}>{TYPE_LABEL[doc.type] ?? doc.type} · gửi lúc {fmtTime(doc.created_at)}</p>
        </div>
        <span className={`${s.chip} ${s[`c_${doc.status}`] ?? ''}`}>{STATUS_LABEL[doc.status] ?? doc.status}</span>
      </div>

      {msg && <div className={`${s.note} ${s.okNote}`} role="status">{msg}</div>}
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}

      <div className={s.cols}>
        <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
          <section className={s.card}>
            <h2>Khách</h2>
            <dl className={s.dl}>
              <dt>Họ tên</dt><dd>{doc.contact.name}</dd>
              <dt>Số điện thoại</dt><dd className={s.mono}>{doc.contact.phone}</dd>
              {doc.contact.email && <><dt>Email</dt><dd>{doc.contact.email}</dd></>}
              {doc.contact.org && <><dt>Đơn vị</dt><dd>{doc.contact.org}</dd></>}
              {doc.contact.role && <><dt>Vai trò</dt><dd>{doc.contact.role}</dd></>}
            </dl>
          </section>

          <section className={s.card}>
            <h2>Nội dung phiếu</h2>
            <Payload type={doc.type} p={p} code={doc.code} canCv={hasRole(me, 'hr')} />
          </section>

          <section className={s.card}>
            <h2>Ghi chú xử lý</h2>
            {doc.notes.length ? (
              <ul className={s.notes}>
                {doc.notes.map((n, i) => (
                  <li key={i}><small>{n.by_name ?? 'Nhân viên'} · {fmtTime(n.at)}</small><span className={s.pre}>{n.text}</span></li>
                ))}
              </ul>
            ) : <p className={s.muted}>Chưa có ghi chú.</p>}
            <form onSubmit={addNote} className={s.field}>
              <span>Thêm ghi chú</span>
              <textarea className={`${s.textarea} ${noteErr ? s.invalid : ''}`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} placeholder="vd Đã gọi, hẹn xem showroom thứ 5" />
              {noteErr && <span className={s.err}>{noteErr}</span>}
              <div className={s.row}><button className={s.btn} type="submit" disabled={busy}>Lưu ghi chú</button></div>
            </form>
          </section>
        </div>

        <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
          <section className={s.card}>
            <h2>Xử lý</h2>
            <label className={s.field}><span>Trạng thái</span>
              <select className={s.select} value={doc.status} disabled={busy}
                onChange={(e) => act('', { status: e.target.value }, 'PATCH', 'Đã đổi trạng thái.')}>
                {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <dl className={s.dl}><dt>Phụ trách</dt><dd>{doc.assignee_name ?? <span className={s.muted}>Chưa có</span>}</dd></dl>
            <div className={s.row}>
              {!mine && <button className={`${s.btn} ${s.primary}`} disabled={busy} onClick={() => act('', { assignee: 'me' }, 'PATCH', 'Bạn đã nhận phiếu này.')}>Nhận việc</button>}
              {doc.assignee_id && <button className={s.btn} disabled={busy} onClick={() => act('', { assignee: null }, 'PATCH', 'Đã bỏ người phụ trách.')}>Bỏ nhận</button>}
            </div>
          </section>

          <section className={s.card}>
            <h2>Đẩy sang ERP</h2>
            <dl className={s.dl}>
              <dt>Trạng thái</dt><dd><span className={`${s.chip} ${s[`c_${doc.erp.status}`] ?? ''}`}>{ERP_LABEL[doc.erp.status] ?? doc.erp.status}</span></dd>
              <dt>Số lần gửi</dt><dd>{doc.erp.attempts ?? 0}</dd>
              {doc.erp.name && <><dt>Chứng từ ERP</dt><dd className={s.mono}>{doc.erp.doctype} {doc.erp.name}</dd></>}
              {doc.erp.synced_at && <><dt>Vào ERP lúc</dt><dd>{fmtTime(doc.erp.synced_at)}</dd></>}
              {doc.erp.status === 'pending' && doc.erp.next_try_at && <><dt>Gửi lần tới</dt><dd>{fmtTime(doc.erp.next_try_at)}</dd></>}
              {doc.erp.last_error && <><dt>Lỗi gần nhất</dt><dd className={s.err}>{doc.erp.last_error}</dd></>}
            </dl>
            {doc.erp.status === 'failed' && (
              <div className={s.row}>
                <button className={s.btn} disabled={busy} onClick={() => act('/day-lai-erp', undefined, 'POST', 'Đã đưa phiếu về hàng chờ đẩy ERP.')}>Đẩy lại ERP</button>
              </div>
            )}
          </section>

          <section className={s.card}>
            <h2>Nguồn</h2>
            <dl className={s.dl}>
              <dt>Trang gửi</dt><dd>{doc.source?.page ?? '–'}</dd>
              <dt>Cập nhật</dt><dd>{fmtTime(doc.updated_at)}</dd>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}

function Payload({ type, p, code, canCv }: { type: string; p: Record<string, any>; code: string; canCv: boolean }) {
  if (type === 'callback') return <dl className={s.dl}><dt>Quý khách cần</dt><dd>{p.need}</dd></dl>;
  if (type === 'sample_request') {
    return (
      <>
        <dl className={s.dl}>
          <dt>Vai trò</dt><dd>{p.role ?? '–'}</dd>
          <dt>Nhận tại</dt><dd>{RECV_LABEL[p.recv] ?? p.recv}</dd>
          {p.address && <><dt>Địa chỉ</dt><dd>{p.address}</dd></>}
          <dt>Ngày cần</dt><dd>{fmtDay(p.date_needed)}</dd>
          {p.note && <><dt>Ghi chú khách</dt><dd className={s.pre}>{p.note}</dd></>}
        </dl>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Mã</th><th>Loại</th><th>Số lượng</th></tr></thead>
            <tbody>{(p.items ?? []).map((it: any, i: number) => (
              <tr key={i}><td className={s.mono}>{it.code}</td><td>{KIND_LABEL[it.kind] ?? it.kind}</td><td>{it.qty}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </>
    );
  }
  if (type === 'event_registration') {
    return (
      <dl className={s.dl}>
        <dt>Sự kiện</dt><dd><a href={`/tin-tuc/${p.article_slug}`} target="_blank" rel="noreferrer">{p.article_slug} ↗</a></dd>
        <dt>Số người</dt><dd>{p.attendees}</dd>
      </dl>
    );
  }
  if (type === 'job_application') {
    return (
      <dl className={s.dl}>
        <dt>Vị trí</dt><dd>{p.position}</dd>
        <dt>Nơi làm việc</dt><dd>{p.location ?? '–'}</dd>
        <dt>Lời nhắn</dt><dd className={s.pre}>{p.message ?? '–'}</dd>
        <dt>CV</dt>
        <dd>
          {!p.cv ? <span className={s.muted}>Không gửi CV</span>
            : canCv ? <a className={`${s.btn} ${s.small}`} href={`/api/quan-tri/phieu/${encodeURIComponent(code)}/cv`}>Tải CV ({p.cv.filename})</a>
              : <span className={s.muted}>{p.cv.filename} (chỉ Nhân sự tải được)</span>}
        </dd>
      </dl>
    );
  }
  if (type === 'clearance_hold') {
    return (
      <>
        <dl className={s.dl}><dt>Nhận tại</dt><dd>{RECV_LABEL[p.recv] ?? p.recv}</dd>{p.note && <><dt>Ghi chú</dt><dd>{p.note}</dd></>}</dl>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead><tr><th>Mã hàng</th><th>Tên</th><th>Số lượng</th><th>Đơn giá</th></tr></thead>
            <tbody>{(p.lines ?? []).map((l: any, i: number) => (
              <tr key={i}><td className={s.mono}>{l.item_code}</td><td>{l.item_name ?? '–'}</td><td>{l.qty} {l.uom ?? ''}</td><td>{Number(l.rate).toLocaleString('vi-VN')}đ</td></tr>
            ))}</tbody>
          </table>
        </div>
      </>
    );
  }
  return <pre className={s.pre}>{JSON.stringify(p, null, 2)}</pre>;
}

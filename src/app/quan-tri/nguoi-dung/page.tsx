'use client';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';
import { Forbidden } from '../kit';
import { useMe } from '../Shell';
import { fmtTime, ROLE_LABEL, type Role } from '../ui';

type User = { _id: string; email: string; name: string; roles: Role[]; status: 'active' | 'disabled'; last_login_at: string | null };
const ROLES = Object.keys(ROLE_LABEL) as Role[];

function RoleChecks({ value, onChange }: { value: Role[]; onChange: (r: Role[]) => void }) {
  return (
    <div className={s.checks}>
      {ROLES.map((r) => (
        <label key={r} className={s.check}>
          <input type="checkbox" checked={value.includes(r)} onChange={(e) => onChange(e.target.checked ? [...value, r] : value.filter((x) => x !== r))} />
          {ROLE_LABEL[r]}
        </label>
      ))}
    </div>
  );
}

export default function NguoiDung() {
  const me = useMe();
  const [items, setItems] = useState<User[] | null>(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [forbidden, setForbidden] = useState(false);
  const [edit, setEdit] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await api<{ items: User[] }>('/nguoi-dung');
    if (r.ok) setItems(r.data.items); else if (r.status === 403) setForbidden(true); else setErr(r.message ?? 'Không tải được danh sách tài khoản.');
  }, []);
  useEffect(() => { load(); }, [load]);

  if (forbidden) return <Forbidden />;
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Tài khoản</h1>
          <p className={s.sub}>Quản trị: toàn quyền (gồm thương hiệu, điểm đến, cài đặt site) · Biên tập: bài viết, banner, trang, hạng thành viên, khuyến mại · Kinh doanh: phiếu khách · Nhân sự: ứng tuyển, việc làm, người.</p>
        </div>
      </div>
      {msg && <div className={`${s.note} ${s.okNote}`} role="status">{msg}</div>}
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}

      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th></th></tr></thead>
          <tbody>
            {items?.map((u) => (
              <tr key={u._id}>
                <td>{u.name}{me?.id === u._id && <span className={s.muted}> (bạn)</span>}</td>
                <td>{u.email}</td>
                <td>{u.roles.map((r) => ROLE_LABEL[r] ?? r).join(', ')}</td>
                <td><span className={`${s.chip} ${s[`c_${u.status}`] ?? ''}`}>{u.status === 'active' ? 'Hoạt động' : 'Đã khoá'}</span></td>
                <td className={s.muted}>{fmtTime(u.last_login_at)}</td>
                <td><button type="button" className={`${s.btn} ${s.small}`} onClick={() => setEdit(edit === u._id ? null : u._id)}>{edit === u._id ? 'Đóng' : 'Sửa'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items && !err && <p className={s.empty}>Đang tải…</p>}
      </div>

      {edit && items && (
        <EditUser key={edit} user={items.find((u) => u._id === edit)!} onDone={(m) => { setMsg(m); setEdit(null); load(); }} />
      )}
      <CreateUser onDone={(m) => { setMsg(m); load(); }} />
    </>
  );
}

function CreateUser({ onDone }: { onDone: (m: string) => void }) {
  const [f, setF] = useState({ email: '', name: '', roles: [] as Role[], password: '' });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErrs({}); setErr('');
    setBusy(true);
    const r = await api('/nguoi-dung', { body: f });
    setBusy(false);
    if (!r.ok) { setErrs(r.fields ?? {}); setErr(r.fields ? '' : r.message ?? 'Chưa tạo được tài khoản.'); return; }
    setF({ email: '', name: '', roles: [], password: '' });
    onDone(`Đã tạo tài khoản ${f.email}. Gửi mật khẩu cho người dùng qua kênh riêng.`);
  }

  return (
    <form className={s.card} onSubmit={submit} noValidate>
      <h2>Tạo tài khoản</h2>
      <div className={s.grid2}>
        <label className={s.field}><span>Email</span>
          <input className={`${s.input} ${errs.email ? s.invalid : ''}`} type="email" autoComplete="off" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          {errs.email && <span className={s.err}>{errs.email}</span>}
        </label>
        <label className={s.field}><span>Họ tên</span>
          <input className={`${s.input} ${errs.name ? s.invalid : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          {errs.name && <span className={s.err}>{errs.name}</span>}
        </label>
        <label className={s.field}><span>Mật khẩu (tối thiểu 10 ký tự)</span>
          <input className={`${s.input} ${errs.password ? s.invalid : ''}`} type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          {errs.password && <span className={s.err}>{errs.password}</span>}
        </label>
        <div className={s.field}><span>Vai trò</span>
          <RoleChecks value={f.roles} onChange={(roles) => setF({ ...f, roles })} />
          {errs.roles && <span className={s.err}>{errs.roles}</span>}
        </div>
      </div>
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}
      <div className={s.row}><button className={`${s.btn} ${s.primary}`} type="submit" disabled={busy}>{busy ? 'Đang tạo…' : 'Tạo tài khoản'}</button></div>
    </form>
  );
}

function EditUser({ user, onDone }: { user: User; onDone: (m: string) => void }) {
  const [f, setF] = useState({ name: user.name, roles: user.roles, status: user.status, password: '' });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErrs({}); setErr('');
    const body: Record<string, unknown> = { name: f.name, roles: f.roles, status: f.status };
    if (f.password) body.password = f.password;
    setBusy(true);
    const r = await api(`/nguoi-dung/${user._id}`, { method: 'PATCH', body });
    setBusy(false);
    if (!r.ok) { setErrs(r.fields ?? {}); setErr(r.fields ? '' : r.message ?? 'Chưa lưu được.'); return; }
    onDone(`Đã cập nhật tài khoản ${user.email}.`);
  }

  return (
    <form className={s.card} onSubmit={submit} noValidate>
      <h2>Sửa tài khoản {user.email}</h2>
      <div className={s.grid2}>
        <label className={s.field}><span>Họ tên</span>
          <input className={`${s.input} ${errs.name ? s.invalid : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          {errs.name && <span className={s.err}>{errs.name}</span>}
        </label>
        <label className={s.field}><span>Trạng thái</span>
          <select className={s.select} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as User['status'] })}>
            <option value="active">Hoạt động</option>
            <option value="disabled">Khoá (đăng xuất ngay)</option>
          </select>
        </label>
        <div className={s.field}><span>Vai trò</span>
          <RoleChecks value={f.roles} onChange={(roles) => setF({ ...f, roles })} />
          {errs.roles && <span className={s.err}>{errs.roles}</span>}
        </div>
        <label className={s.field}><span>Đặt lại mật khẩu (bỏ trống nếu giữ nguyên)</span>
          <input className={`${s.input} ${errs.password ? s.invalid : ''}`} type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          {errs.password && <span className={s.err}>{errs.password}</span>}
        </label>
      </div>
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}
      <div className={s.row}><button className={`${s.btn} ${s.primary}`} type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button></div>
    </form>
  );
}

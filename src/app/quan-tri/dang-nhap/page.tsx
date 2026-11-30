'use client';
import { useState, type FormEvent } from 'react';
import { api } from '../api';
import s from '../admin.module.css';

export default function DangNhap() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr('');
    if (!email.trim() || !password) return setErr('Nhập email và mật khẩu.');
    setBusy(true);
    const r = await api('/dang-nhap', { body: { email, password } });
    setPassword(''); // không giữ mật khẩu trong trang
    setBusy(false);
    if (!r.ok) return setErr(r.message ?? 'Đăng nhập chưa được. Thử lại.');
    const next = new URLSearchParams(location.search).get('next');
    location.href = next && next.startsWith('/quan-tri') && !next.startsWith('/quan-tri/dang-nhap') ? next : '/quan-tri';
  }

  return (
    <div className={s.login}>
      <form className={s.loginCard} onSubmit={submit} noValidate>
        <div>
          <h1>Đăng nhập quản trị</h1>
          <p className={s.sub}>Website Ái Linh</p>
        </div>
        <label className={s.field}>
          <span>Email</span>
          <input className={s.input} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        </label>
        <label className={s.field}>
          <span>Mật khẩu</span>
          <input className={s.input} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}
        <button className={`${s.btn} ${s.primary}`} type="submit" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
        <p className={s.hint}>Quên mật khẩu: nhờ tài khoản Quản trị đặt lại.</p>
      </form>
    </div>
  );
}

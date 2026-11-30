'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import { api, LOGIN, toLogin } from './api';
import s from './admin.module.css';
import { hasRole, ROLE_LABEL, type Me, type Role } from './ui';

const MeContext = createContext<Me | null>(null);
export const useMe = () => useContext(MeContext);

type NavItem = { href: string; label: string; roles: Role[] };
// Nhóm menu; roles rỗng ở nhóm = theo từng mục. admin thấy tất cả (hasRole).
const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Phiếu', items: [{ href: '/quan-tri', label: 'Phiếu yêu cầu', roles: ['sales', 'hr'] }] },
  {
    group: 'Nội dung',
    items: [
      { href: '/quan-tri/bai-viet', label: 'Bài viết & sự kiện', roles: ['editor'] },
      { href: '/quan-tri/banner', label: 'Banner trang chủ', roles: ['editor'] },
      { href: '/quan-tri/viec-lam', label: 'Việc làm', roles: ['hr'] },
      { href: '/quan-tri/nguoi', label: 'Người', roles: ['hr'] },
      { href: '/quan-tri/thuong-hieu', label: 'Thương hiệu', roles: ['admin'] },
      { href: '/quan-tri/diem-den', label: 'Điểm đến', roles: ['admin'] },
    ],
  },
  {
    group: 'Chính sách',
    items: [
      { href: '/quan-tri/hang-thanh-vien', label: 'Hạng thành viên', roles: ['editor'] },
      { href: '/quan-tri/khuyen-mai', label: 'Khuyến mại', roles: ['editor'] },
    ],
  },
  {
    group: 'Hệ thống',
    items: [
      { href: '/quan-tri/trang', label: 'Trang (SEO)', roles: ['editor'] },
      { href: '/quan-tri/cai-dat', label: 'Cài đặt site', roles: ['admin'] },
      { href: '/quan-tri/nguoi-dung', label: 'Tài khoản', roles: ['admin'] },
    ],
  },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const onLogin = path.startsWith(LOGIN);
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    if (onLogin) return;
    api<Me>('/toi').then((r) => {
      if (r.ok) setMe(r.data);
      else if (r.status !== 401) toLogin();
    });
  }, [onLogin]);

  if (onLogin) return <div className={s.root} style={{ display: 'block' }}>{children}</div>;
  if (!me) return <div className={s.root} style={{ display: 'block' }}><p className={s.empty}>Đang tải…</p></div>;

  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((n) => hasRole(me, ...n.roles)) })).filter((g) => g.items.length);
  const current = (href: string) => (href === '/quan-tri' ? path === href || path.startsWith('/quan-tri/phieu') : path.startsWith(href));

  async function logout() {
    await api('/dang-xuat', { method: 'POST' });
    location.href = LOGIN;
  }

  return (
    <MeContext.Provider value={me}>
      <div className={s.root}>
        <aside className={s.side}>
          <div className={s.brand}>Ái Linh<small>Trang quản trị</small></div>
          <nav className={s.nav} aria-label="Quản trị">
            {groups.map((g) => (
              <div key={g.group} className={s.navGroup}>
                <span className={s.navLabel}>{g.group}</span>
                {g.items.map((n) => (
                  <Link key={n.href} href={n.href} aria-current={current(n.href) ? 'page' : undefined}>{n.label}</Link>
                ))}
              </div>
            ))}
          </nav>
          <div className={s.who}>
            <span><b>{me.name}</b> · {me.roles.map((r) => ROLE_LABEL[r]).join(', ')}</span>
            <button type="button" className={s.linkBtn} onClick={logout}>Đăng xuất</button>
          </div>
        </aside>
        <main className={s.main}>{children}</main>
      </div>
    </MeContext.Provider>
  );
}

'use client';
// Hạng thành viên đọc từ DB `membership_tiers` (quản trị → Hạng thành viên), trang server truyền xuống một lần.
import { createContext, useContext, type ReactNode } from 'react';
import type { Tier } from './data';

const Ctx = createContext<Tier[] | null>(null);

export function TiersProvider({ tiers, children }: { tiers: Tier[]; children: ReactNode }) {
  return <Ctx.Provider value={tiers}>{children}</Ctx.Provider>;
}

export function useTiers(): Tier[] {
  const t = useContext(Ctx);
  if (!t) throw new Error('Thiếu TiersProvider');
  return t;
}

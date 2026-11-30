'use client';
// Bảng so sánh 5 hạng; rê chuột tô sáng cột. Thanh mức (.mb) chạy khi useReveal thêm .on vào khung bảng.
import { useState, type CSSProperties } from 'react';
import { SW, hhOf, money, pct1, pctN, pkOf, type Tier } from './data';
import { useTiers } from './Tiers';
import s from './khach-hang-uu-tien.module.css';

type Row = { label: string; sub: string; show: (t: Tier) => string; key?: 'discount_material_pct' | 'discount_noline_pct' | 'discount_accessory_pct'; bar?: (t: Tier) => number };

// Thanh mức so với mức cao nhất trong các hạng (prototype: Diamond 3% / 6% / 40%)
const rows = (max: Record<NonNullable<Row['key']>, number>): Row[] => [
  { label: 'Doanh số hàng hoá 2026', sub: 'ngưỡng tối thiểu', show: (t) => '≥ ' + money(hhOf(t)) },
  { label: 'Doanh số phụ kiện 2026', sub: 'ngưỡng tối thiểu', show: (t) => '≥ ' + money(pkOf(t)) },
  { label: 'Chiết khấu nguyên vật liệu', sub: '', show: (t) => pct1(t.discount_material_pct), key: 'discount_material_pct', bar: (t) => t.discount_material_pct / max.discount_material_pct },
  { label: 'Chiết khấu noline', sub: '', show: (t) => pctN(t.discount_noline_pct), key: 'discount_noline_pct', bar: (t) => t.discount_noline_pct / max.discount_noline_pct },
  { label: 'Chiết khấu phụ kiện', sub: '', show: (t) => pctN(t.discount_accessory_pct), key: 'discount_accessory_pct', bar: (t) => t.discount_accessory_pct / max.discount_accessory_pct },
];

export default function CompareTable() {
  const TIERS = useTiers();
  const top = (k: NonNullable<Row['key']>) => Math.max(...TIERS.map((t) => t[k])) || 1;
  const ROWS = rows({ discount_material_pct: top('discount_material_pct'), discount_noline_pct: top('discount_noline_pct'), discount_accessory_pct: top('discount_accessory_pct') });
  const [hi, setHi] = useState<number | null>(null);
  const col = (i: number) => (i === TIERS.length - 1 ? s.coldi : hi === i ? s.colhi : undefined);
  const enter = (i: number) => () => setHi(i);

  return (
    <div className={`${s.tw} ${s.rv}`} data-rv style={{ '--d': '.14s' } as CSSProperties} id="tw">
      <table onPointerLeave={() => setHi(null)}>
        <thead>
          <tr>
            <th />
            {TIERS.map((t, i) => (
              <th key={t.code} className={col(i)} onPointerOver={enter(i)}>
                <span className={s.sw} style={{ background: SW[t.code] }} />
                <b>{t.name}</b>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.label} onPointerOver={(e) => { if ((e.target as HTMLElement).closest('th[scope=row]')) setHi(null); }}>
              <th scope="row">{r.label}{r.sub && <small>{r.sub}</small>}</th>
              {TIERS.map((t, i) => {
                const prev = i > 0 && r.key ? t[r.key] - TIERS[i - 1][r.key] : 0;
                return (
                  <td key={t.code} className={col(i)} onPointerOver={enter(i)}>
                    <span className={s.v}>{r.show(t)}</span>
                    {prev > 0 && <span className={s.inc}>+{(Number.isInteger(prev) ? String(prev) : prev.toFixed(1)).replace('.', ',')}%</span>}
                    {r.bar && (
                      <span className={s.mb}>
                        <i style={{ '--w': `${Math.round(r.bar(t) * 100)}%`, '--d': `${i * 0.12}s` } as CSSProperties} />
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

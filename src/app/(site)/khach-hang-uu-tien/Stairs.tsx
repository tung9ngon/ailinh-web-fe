'use client';
// Bậc thang 5 hạng. Bấm một bậc → đặt thanh kéo ở công cụ tính hạng (sự kiện SET_TIER) rồi cuộn tới đó.
import type { CSSProperties } from 'react';
import { GLOW, MAT, hhOf, money, pct1, pctN, pkOf } from './data';
import { useTiers } from './Tiers';
import s from './khach-hang-uu-tien.module.css';
import { reducedMotion } from './TierCard';

export const SET_TIER = 'alm:set-tier';

export default function Stairs() {
  const TIERS = useTiers();
  const TOP = TIERS.length - 1;
  const pick = (i: number) => {
    window.dispatchEvent(new CustomEvent(SET_TIER, { detail: i }));
    document.getElementById('tinh-hang')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  // data-rv: useReveal thêm lớp .on khi cuộn tới → các bậc mọc lên
  return (
    <div className={s.stairs} data-rv>
      <svg className={s.arrowup} viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
        <path d="M10 380 C 300 360, 600 240, 990 10" />
      </svg>
      {TIERS.map((t, i) => (
        <button
          key={t.code}
          type="button"
          className={`${s.step}${i === TOP ? ' ' + s.top : ''}`}
          style={{ '--h': `${46 + i * 13.5}%`, '--hp': `${300 + i * 40}px`, '--d': `${0.15 + i * 0.14}s`, '--m': MAT[t.code], '--gw': GLOW[t.code] } as CSSProperties}
          onClick={() => pick(i)}
        >
          {i === TOP && <span className={s.crown}>Cao nhất</span>}
          <span className={s.sn}><small>Hạng {i + 1}</small>{t.name}</span>
          <span className={s.th}>Hàng hoá <b>≥ {money(hhOf(t))}</b><br />Phụ kiện <b>≥ {money(pkOf(t))}</b></span>
          <span className={s.bn}>
            <div>Nguyên vật liệu<b>{pct1(t.discount_material_pct)}</b></div>
            <div>Noline<b>{pctN(t.discount_noline_pct)}</b></div>
            <div>Phụ kiện<b>{pctN(t.discount_accessory_pct)}</b></div>
          </span>
          <span className={s.try}>Thử với hạng này →</span>
        </button>
      ))}
    </div>
  );
}

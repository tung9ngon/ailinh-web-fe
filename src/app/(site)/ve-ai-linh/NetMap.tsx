'use client';
// Mạng lưới: bản đồ chấm + danh sách điểm; rê chuột lên điểm hoặc dòng thì sáng cả hai.
// Điểm lấy từ DB `locations` có map_pos (quản trị → Điểm đến); thứ tự và điểm tâm theo prototype.
import { useState, type CSSProperties } from 'react';
import { PLACE_HUB, type Place } from './data';
import s from './ve-ai-linh.module.css';

export default function NetMap({ places }: { places: Place[] }) {
  const [hl, setHl] = useState<number | null>(null);
  const on = (i: number) => ({ onMouseEnter: () => setHl(i), onMouseLeave: () => setHl(null) });
  const cls = (...c: (string | false)[]) => c.filter(Boolean).join(' ');
  const hub = places.find((p) => p.slug === PLACE_HUB) ?? places[0];

  return (
    <div className={s.netg}>
      <div className={`${s.map} ${s.rv}`} data-rv aria-hidden="true">
        <svg viewBox="0 0 640 440">
          {places.filter((p) => p !== hub).map((p) => (
            <path key={p.slug} className={s.ln} d={`M${hub.x} ${hub.y} Q ${(hub.x + p.x) / 2 + 30} ${(hub.y + p.y) / 2 - 40} ${p.x} ${p.y}`} />
          ))}
          {places.map((p, i) => (
            <g key={p.slug} className={cls(s.pt, !!p.soon && s.soon, hl === i && s.hl)} {...on(i)}>
              <circle className={s.r} cx={p.x} cy={p.y} r={9} style={{ animationDelay: `${i * 0.4}s` } as CSSProperties} />
              <circle className={s.c} cx={p.x} cy={p.y} r={p === hub ? 8 : 6} />
              <text x={p.x + p.lx} y={p.y + p.ly}>{p.n}</text>
            </g>
          ))}
        </svg>
      </div>
      <ul className={`${s.places} ${s.rv}`} data-rv style={{ '--d': '.15s' } as CSSProperties}>
        {places.map((p, i) => (
          <li key={p.slug} className={cls(!!p.soon && s.soon, hl === i && s.hl)} {...on(i)}>
            <div>
              <b>{p.n}</b>
              <span>{p.d}</span>
              {p.t && <span className={s.tel}>{p.t}</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

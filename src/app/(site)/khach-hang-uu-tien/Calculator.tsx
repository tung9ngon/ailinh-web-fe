'use client';
// Công cụ tính hạng (section #tinh-hang): 2 thanh kéo doanh số, thẻ lật khi đổi hạng, pháo sáng khi lên hạng,
// 3 mức chiết khấu, khoảng cách tới hạng kế tiếp. Logic xét hạng: tierOf() trong data.ts.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GLOW, hhOf, money, pct1, pctN, pkOf, tierOf, type TierCode } from './data';
import { useTiers } from './Tiers';
import s from './khach-hang-uu-tien.module.css';
import { SET_TIER } from './Stairs';
import { TierCard, reducedMotion, useTilt } from './TierCard';

const MAX_HH0 = 6000, MAX_PK0 = 300; // triệu đồng – như prototype; nới ra nếu ngưỡng hạng cao nhất vượt

/** Số chạy từ giá trị cũ sang mới trong 0,6 s (numAnim của prototype). */
function AnimNum({ value, fmt }: { value: number; fmt: (v: number) => string }) {
  const el = useRef<HTMLElement>(null);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    last.current = value;
    if (!el.current) return;
    if (reducedMotion() || from === value) { el.current.textContent = fmt(value); return; }
    const t0 = performance.now();
    let raf = 0;
    const f = (n: number) => {
      const p = Math.min(1, (n - t0) / 600), v = from + (value - from) * (1 - Math.pow(1 - p, 3));
      if (el.current) el.current.textContent = fmt(v);
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [value, fmt]);
  return <b ref={el}>{fmt(value)}</b>;
}
const fmtNvl = (v: number) => pct1(v);
const fmtInt = (v: number) => Math.round(v) + '%';
/** Đếm tới giá trị đích: đích nguyên thì làm tròn như prototype, đích lẻ thì giữ 1 chữ số thập phân */
const fmtTo = (target: number) => (Number.isInteger(target) ? fmtInt : (v: number) => v.toFixed(1).replace('.', ',') + '%');

// Màu pháo sáng theo hạng (COL trong prototype)
const COL: Record<TierCode, string[]> = {
  silver: ['#fff', '#dfe3e6', '#a9b0b6'], gold: ['#fff6dc', '#e8cc8c', '#c6a15b'], ruby: ['#fff', '#FF5A5F', '#E31B23'],
  platinum: ['#fff', '#e6edf5', '#a9b6c6'], diamond: ['#ff5a5f', '#ffd36e', '#7dffb2', '#6ec8ff', '#b98bff', '#fff'],
};
type P = { x: number; y: number; vx: number; vy: number; l: number; c: string; z: number; sq: boolean };

export default function Calculator() {
  const TIERS = useTiers();
  const TOP = TIERS.length - 1;
  const MAX_HH = Math.max(MAX_HH0, hhOf(TIERS[TOP]));
  const MAX_PK = Math.max(MAX_PK0, pkOf(TIERS[TOP]));
  const [hh, setHh] = useState(1800);
  const [pk, setPk] = useState(80);
  const k = tierOf(hh, pk, TIERS);
  const t = TIERS[k] ?? null;
  const [shown, setShown] = useState(k); // hạng đang in trên thẻ (đổi giữa lúc lật)
  const [badge, setBadge] = useState({ on: false, text: 'Lên hạng' });

  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const parts = useRef<P[]>([]);
  const raf = useRef(0);
  const prevK = useRef(k);
  useTilt(stage, card);

  const setTier = (i: number) => { setHh(hhOf(TIERS[i])); setPk(pkOf(TIERS[i])); };

  // bấm bậc thang ở section trên
  useEffect(() => {
    const on = (e: Event) => setTier((e as CustomEvent<number>).detail);
    window.addEventListener(SET_TIER, on);
    return () => window.removeEventListener(SET_TIER, on);
  }, []);

  function burst(i: number) {
    const c = cv.current;
    if (!c || reducedMotion()) return;
    const dpr = devicePixelRatio, r = c.getBoundingClientRect();
    c.width = r.width * dpr; c.height = r.height * dpr;
    const col = COL[TIERS[i].code], n = i === TOP ? 160 : 70 + i * 12;
    for (let j = 0; j < n; j++) {
      const a = Math.random() * Math.PI * 2, sp = (2 + Math.random() * (i === TOP ? 9 : 6)) * dpr;
      parts.current.push({ x: c.width / 2, y: c.height / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2 * dpr, l: 1, c: col[j % col.length], z: (1.5 + Math.random() * 2.5) * dpr, sq: Math.random() < 0.4 });
    }
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  }
  function tick() {
    const c = cv.current!, cx = c.getContext('2d')!, dpr = devicePixelRatio;
    cx.clearRect(0, 0, c.width, c.height);
    for (const p of parts.current) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.12 * dpr; p.vx *= 0.985; p.l -= 0.013;
      cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = p.c;
      if (p.sq) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.l * 8); cx.fillRect(-p.z, -p.z / 2, p.z * 2, p.z); cx.restore(); }
      else { cx.beginPath(); cx.arc(p.x, p.y, p.z, 0, 7); cx.fill(); }
    }
    parts.current = parts.current.filter((p) => p.l > 0);
    raf.current = parts.current.length ? requestAnimationFrame(tick) : 0;
    if (!raf.current) cx.clearRect(0, 0, c.width, c.height);
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // đổi hạng: lật thẻ, đổi chữ giữa lúc lật; lên hạng thì hiện nhãn + pháo sáng
  useEffect(() => {
    const prev = prevK.current;
    prevK.current = k;
    if (prev === k) return;
    const el = card.current;
    if (el) { el.classList.remove(s.flip); void el.offsetWidth; el.classList.add(s.flip); }
    const t1 = setTimeout(() => setShown(k), 450);
    let t2: ReturnType<typeof setTimeout> | undefined;
    if (k > prev) {
      setBadge({ on: true, text: k === TOP ? 'Đặc quyền cao nhất' : 'Lên hạng ' + TIERS[k].name });
      t2 = setTimeout(() => setBadge((b) => ({ ...b, on: false })), 1800);
      burst(k);
    }
    return () => { clearTimeout(t1); if (t2) clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);

  const sT = TIERS[shown] ?? null;
  const n = TIERS[k + 1];
  const sg = t ? GLOW[t.code].replace(/[\d.]+\)$/, '.2)') : 'rgba(227,27,35,.12)';

  let next: React.ReactNode;
  if (!n) {
    next = (
      <div className={`${s.next} ${s.max}`}>
        <h4>Bạn đang ở hạng cao nhất</h4>
        <p className={s.gap2}>Diamond nhận mức chiết khấu cao nhất của chương trình: <b>3,0%</b> nguyên vật liệu, <b>6%</b> noline, <b>40%</b> phụ kiện.</p>
        <p className={s.gain}>Chiết khấu nguyên vật liệu ước tính trên {money(hh)}: <b>{money((hh * t!.discount_material_pct) / 100)}</b></p>
      </div>
    );
  } else {
    const nH = hhOf(n), nP = pkOf(n);
    const gH = Math.max(0, nH - hh), gP = Math.max(0, nP - pk);
    const base = t ? t.discount_material_pct : 0, diff = n.discount_material_pct - base;
    const need = [gH ? <><b>{money(gH)}</b> doanh số hàng hoá</> : null, gP ? <><b>{money(gP)}</b> doanh số phụ kiện</> : null].filter(Boolean);
    next = (
      <div className={s.next}>
        <h4>Còn một bước tới {n.name}</h4>
        <p className={s.gap2}>Cần thêm {need[0]}{need.length > 1 && <> và {need[1]}</>}.</p>
        <div className={s.bars}>
          <div className={`${s.bar2}${gH ? '' : ' ' + s.ok}`}>
            <div className={s.bl}><span>Hàng hoá</span><b>{money(Math.min(hh, nH))} / {money(nH)}</b></div>
            <div className={s.tr}><i style={{ '--w': Math.min(100, (hh / nH) * 100) + '%' } as CSSProperties} /></div>
          </div>
          <div className={`${s.bar2}${gP ? '' : ' ' + s.ok}`}>
            <div className={s.bl}><span>Phụ kiện</span><b>{money(Math.min(pk, nP))} / {money(nP)}</b></div>
            <div className={s.tr}><i style={{ '--w': Math.min(100, (pk / nP) * 100) + '%' } as CSSProperties} /></div>
          </div>
        </div>
        <p className={s.gain}>
          Lên {n.name}: nguyên vật liệu {pct1(base)} → <b>{pct1(n.discount_material_pct)}</b>, noline {pctN(t ? t.discount_noline_pct : 0)} → <b>{pctN(n.discount_noline_pct)}</b>, phụ kiện {pctN(t ? t.discount_accessory_pct : 0)} → <b>{pctN(n.discount_accessory_pct)}</b>.
          {' '}Với doanh số {money(nH)}, riêng phần chênh {pct1(diff)} chiết khấu nguyên vật liệu tương đương khoảng <b>{money((nH * diff) / 100)}</b>.
        </p>
      </div>
    );
  }

  const ticks = (max: number, f: (i: number) => number, v: number) => (
    <div className={s.ticks}>
      {TIERS.map((x, i) => (
        <span key={x.code} className={v >= f(i) ? s.hit : undefined} style={{ left: (f(i) / max) * 100 + '%' }}>{x.name}</span>
      ))}
    </div>
  );

  return (
    <section className={`${s.band} ${s.sim}`} id="tinh-hang" aria-labelledby="h2b" style={{ '--sg': sg } as CSSProperties}>
      <div className={s.in}>
        <p className={`${s.kick} ${s.rv}`} data-rv>Công cụ tính hạng</p>
        <h2 id="h2b" className={s.rv} data-rv style={{ '--d': '.08s' } as CSSProperties}>Kéo doanh số, xem thẻ của bạn đổi hạng</h2>
        <div className={s.simg}>
          <div className={`${s.panel} ${s.rv}`} data-rv style={{ '--d': '.12s' } as CSSProperties}>
            <div className={s.fld}>
              <div className={s.lab}><span>Doanh số hàng hoá năm 2026</span><span className={s.val}>{money(hh)}</span></div>
              <input className={s.rng} type="range" min={0} max={MAX_HH} step={50} value={hh} onChange={(e) => setHh(+e.target.value)}
                style={{ '--p': (hh / MAX_HH) * 100 + '%' } as CSSProperties} aria-label="Doanh số hàng hoá năm 2026, đơn vị triệu đồng" />
              {ticks(MAX_HH, (i) => hhOf(TIERS[i]), hh)}
            </div>
            <div className={s.fld}>
              <div className={s.lab}><span>Doanh số phụ kiện năm 2026</span><span className={s.val}>{money(pk)}</span></div>
              <input className={s.rng} type="range" min={0} max={MAX_PK} step={5} value={pk} onChange={(e) => setPk(+e.target.value)}
                style={{ '--p': (pk / MAX_PK) * 100 + '%' } as CSSProperties} aria-label="Doanh số phụ kiện năm 2026, đơn vị triệu đồng" />
              {ticks(MAX_PK, (i) => pkOf(TIERS[i]), pk)}
            </div>
            <div className={s.presets}>
              <p>Đặt nhanh theo ngưỡng hạng</p>
              {TIERS.map((x, i) => <button key={x.code} type="button" onClick={() => setTier(i)}>{x.name}</button>)}
            </div>
          </div>
          <div className={`${s.res} ${s.rv}`} data-rv style={{ '--d': '.2s' } as CSSProperties}>
            <div className={s.stage} ref={stage}>
              <span className={`${s.badge}${badge.on ? ' ' + s.on : ''}`}>{badge.text}</span>
              <canvas ref={cv} />
              <TierCard code={sT ? sT.code : 'none'} label={sT ? sT.name : 'Thành viên'} cardRef={card} />
            </div>
            <div className={s.now}><p>Hạng của bạn</p><h3>{t ? t.name : 'Chưa đạt hạng'}</h3></div>
            <div className={s.perk3}>
              <div><AnimNum value={t ? t.discount_material_pct : 0} fmt={fmtNvl} /><span>CK nguyên vật liệu</span></div>
              <div><AnimNum value={t ? t.discount_noline_pct : 0} fmt={fmtTo(t ? t.discount_noline_pct : 0)} /><span>CK noline</span></div>
              <div><AnimNum value={t ? t.discount_accessory_pct : 0} fmt={fmtTo(t ? t.discount_accessory_pct : 0)} /><span>CK phụ kiện</span></div>
            </div>
            {next}
            <p className={s.note}>Ước tính để tham khảo, không phải báo giá. Hạng chính thức do Ái Linh xét theo doanh số ghi nhận.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

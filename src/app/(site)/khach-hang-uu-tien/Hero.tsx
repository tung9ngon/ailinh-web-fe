'use client';
// Số đếm ở hero + xấp thẻ 3D 5 hạng (prototype: "số đếm hero", "xấp thẻ hero").
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { GLOW, pctN } from './data';
import { useTiers } from './Tiers';
import s from './khach-hang-uu-tien.module.css';
import { TierCard, reducedMotion, useTilt } from './TierCard';

export function CountUp({ to, dec = 0, k }: { to: number; dec?: number; k: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const t0 = performance.now() + 1300 + k * 150, D = 1600;
    let raf = 0;
    const f = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / D)), v = to * (1 - Math.pow(1 - p, 3));
      if (el.current) el.current.textContent = v.toFixed(dec).replace('.', ',');
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to, dec, k]);
  return <span ref={el}>0</span>;
}

function Slot({ i, front, onPick }: { i: number; front: number; onPick: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useTilt(box, card);
  const TIERS = useTiers();
  const N = TIERS.length;
  const t = TIERS[i];
  const p = (i - front + N) % N; // 0 = trước nhất
  const back = p === 0 ? 0 : N - p; // các thẻ còn lại xoè lùi phía sau
  const style: CSSProperties = {
    zIndex: 10 - back,
    transform: p === 0 ? 'translate3d(0,0,60px) rotate(-4deg)' : `translate3d(${back * -26}px,${back * -30}px,${-back * 60}px) rotate(${-4 - back * 5}deg)`,
    filter: p === 0 ? 'none' : `brightness(${1 - back * 0.12}) saturate(${1 - back * 0.1})`,
  };
  return (
    <div
      ref={box}
      className={`${s.slot}${p === 0 ? ' ' + s.front : ''}`}
      style={style}
      role="button"
      tabIndex={0}
      aria-label={'Hạng ' + t.name}
      onClick={() => onPick(i)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(i); } }}
    >
      <TierCard code={t.code} label={t.name} sd={`${1 + i * 0.4}s`} cardRef={card} />
    </div>
  );
}

export function Deck() {
  const TIERS = useTiers();
  const N = TIERS.length;
  // dur: thời gian giữ thẻ trước; manual: vừa bấm chọn (giữ 9 giây rồi chạy tiếp như prototype)
  const [st, setSt] = useState({ front: 0, dur: 2800, manual: false, n: 0 });
  const autoDur = (f: number) => (f === N - 1 ? 4800 : 2800);

  useEffect(() => {
    if (reducedMotion()) return;
    const wait = st.manual ? 9000 + autoDur(st.front) : st.dur;
    const t = setTimeout(() => {
      setSt((x) => { const f = (x.front + 1) % N; return { front: f, dur: autoDur(f), manual: false, n: x.n + 1 }; });
    }, wait);
    return () => clearTimeout(t);
  }, [st]);

  const go = (i: number) => setSt((x) => ({ front: i, dur: 9000, manual: true, n: x.n + 1 }));
  const t = TIERS[st.front];

  return (
    <div className={s.deck} aria-label="Năm hạng thẻ thành viên">
      <div className={s.halo} style={{ '--hc': GLOW[t.code] } as CSSProperties} />
      <div className={s.floor} />
      {TIERS.map((x, i) => <Slot key={x.code} i={i} front={st.front} onPick={go} />)}
      <div className={s.dname}>Hạng <b>{t.name}</b> · CK phụ kiện {pctN(t.discount_accessory_pct)}</div>
      <div className={s.dcap} style={{ '--dur': st.dur + 'ms' } as CSSProperties}>
        {TIERS.map((x, i) => (
          // key đổi mỗi lần chuyển thẻ để chạy lại thanh tiến trình
          <button key={`${x.code}-${i === st.front ? st.n : 'x'}`} type="button" className={i === st.front ? s.on : undefined}
            aria-label={'Xem hạng ' + x.name} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}

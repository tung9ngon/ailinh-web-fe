'use client';
// Cảnh động của hero (prototype: "máy quay" 3 lớp ảnh showroom + luồng đèn + bụi sáng, parallax theo chuột/cuộn).
import { useEffect, useRef } from 'react';
import { c, v } from './parts';

export default function HeroScene({ heroRef }: { heroRef: React.RefObject<HTMLElement | null> }) {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const hero = heroRef.current, cv = cvRef.current;
    if (!hero || !cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let tx = 0, ty = 0, mx = 0, my = 0, sy = 0, vis = true, raf = 0;
    const onMove = (e: PointerEvent) => { const r = hero.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width) * 2 - 1; ty = ((e.clientY - r.top) / r.height) * 2 - 1; };
    const onLeave = () => { tx = 0; ty = 0; };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; });
    io.observe(hero);
    const ctx = cv.getContext('2d')!;
    let W = 0, H = 0;
    const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    fit();
    const BX = [0.275, 0.5, 0.695], rnd = (a: number, b: number) => a + Math.random() * (b - a);
    type P = { x: number; y: number; z: number; r: number; vx: number; vy: number; ta: number; life: number; t: number };
    const mk = (): P => { const b = BX[Math.floor(Math.random() * 3)], y = rnd(0.2, 0.62), spread = 0.02 + (y - 0.2) * 0.16, z = Math.random();
      return { x: b + rnd(-spread, spread), y, z, r: 0.5 + z * 2.2, vx: rnd(-0.004, 0.004), vy: rnd(-0.012, -0.002), ta: rnd(0.25, 0.9) * (0.4 + z * 0.6), life: rnd(6, 14), t: 0 }; };
    const ps = Array.from({ length: matchMedia('(max-width:640px)').matches ? 45 : 90 }, () => { const p = mk(); p.t = Math.random() * p.life; return p; });
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      const r = hero.getBoundingClientRect(); sy += (Math.max(0, -r.top) - sy) * 0.15;
      hero.style.setProperty('--mx', mx.toFixed(4)); hero.style.setProperty('--my', my.toFixed(4)); hero.style.setProperty('--sy', sy.toFixed(1));
      if (vis) {
        ctx.clearRect(0, 0, W, H);
        for (const p of ps) {
          p.t += dt; if (p.t > p.life) Object.assign(p, mk());
          p.x += p.vx * dt; p.y += p.vy * dt;
          const k = p.t / p.life, fade = Math.min(1, k * 4, (1 - k) * 4);
          const px = (p.x + mx * -0.01 * (1 + p.z * 2)) * W, py = (p.y + my * -0.006 * (1 + p.z * 2)) * H;
          const g = ctx.createRadialGradient(px, py, 0, px, py, p.r * 3);
          g.addColorStop(0, `rgba(255,240,215,${p.ta * fade})`); g.addColorStop(1, 'rgba(255,240,215,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, p.r * 3, 0, 6.283); ctx.fill();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); hero.removeEventListener('pointermove', onMove); hero.removeEventListener('pointerleave', onLeave); };
  }, [heroRef]);

  return (
    <>
      <div className={c('sw')}>
        <div className={c('stage')} role="img" aria-label="Khu tư vấn vật liệu tại showroom Ái Linh, tường An Cường và Ái Linh Company">
          <div className={c('cam')}>
            <div className={c('ly bg')} /><div className={c('ly ceil')} />
            <span className={c('warm')} style={v({ left: '22%', top: '12%', width: '16%', height: '12%', '--d': '0s' })} />
            <span className={c('warm')} style={v({ left: '72%', top: '10%', width: '18%', height: '13%', '--d': '2.4s' })} />
            <span className={c('beam')} style={v({ left: '27.5%', '--d': '1.3s' })} />
            <span className={c('beam')} style={v({ left: '50%', '--d': '1.65s' })} />
            <span className={c('beam')} style={v({ left: '69.5%', '--d': '2s' })} />
            <span className={c('logo-glow')} /><span className={c('logo-glint')} />
            <canvas ref={cvRef} className={c('dust')} />
            <div className={c('ly fg')} />
          </div>
        </div>
      </div>
      <div className={c('grain')} aria-hidden="true" />
    </>
  );
}

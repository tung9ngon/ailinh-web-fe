'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { href } from '@/lib/pages';
import { accFacts, calcAccessory, grossOf, num, pct, tr, vnd, type Acc, type Nol, type Who } from './data';
import { c, d, s } from './cx';
import { useHeadUp } from './useHeadUp';

const fmt = (v: string) => { const n = num(v); return n ? n.toLocaleString('vi-VN') : ''; };

const Truck = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" />
  </svg>
);

/** Chương trình 01 – bậc thang chiết khấu (tab Khách lẻ / Đại lý) + máy tính thử. Hai khối dùng chung đối tượng `who`. */
export default function PhuKien({ acc: A, noline }: { acc: Acc; noline: Nol | null }) {
  const L = A.retail;
  const F = accFacts(A);
  const MAX = Math.max(...L.map((t) => t.rate)) || 0.4; // bậc cao nhất (prototype 40%) – chiều cao cột
  const up = useHeadUp();
  const [who, setWho] = useState<Who>('le');
  const [to, setTo] = useState<'hn' | 'tinh'>('hn');
  const [g, setG] = useState('20.000.000');
  const [vc, setVc] = useState('');
  const [vm, setVm] = useState('');
  const [vOpen, setVOpen] = useState(false);
  const vcRef = useRef<HTMLInputElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const calcRef = useRef<HTMLElement>(null);
  // className của khối data-rv phải cố định (useReveal thêm .on bằng DOM); lớp .up đổi qua classList
  useEffect(() => { calcRef.current?.classList.toggle(s.up, up); }, [up]);

  const G = num(g);
  const r = calcAccessory(A, who, G, Math.min(num(vc), 100), num(vm));
  const { pk, best } = r;
  const shipTxt = to === 'hn'
    ? 'Hà Nội: miễn phí giao hàng.'
    : 'Đi tỉnh: miễn phí chở ra bến xe Hà Nội, cước nhà xe vào tỉnh do khách trả.';

  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const n: Who = who === 'le' ? 'dl' : 'le'; // 2 tab: trái/phải đều sang tab kia
    setWho(n);
    tabs.current?.querySelector<HTMLButtonElement>(`[data-who=${n}]`)?.focus();
  };

  return (
    <div className={c(`pkg${who === 'dl' ? ' dl-on' : ''}`)}>
      <div className={c('panel rv')} data-rv id="pkpanel">
        <div className={c('ph')}>
          <div className={c('tabs')} role="tablist" aria-label="Đối tượng khách hàng" ref={tabs} onKeyDown={onTabKey}>
            <button type="button" role="tab" id="tab-le" aria-selected={who === 'le'} aria-controls="pkpanel" data-who="le" onClick={() => setWho('le')}>Khách lẻ</button>
            <button type="button" role="tab" id="tab-dl" aria-selected={who === 'dl'} aria-controls="pkpanel" data-who="dl" onClick={() => setWho('dl')}>SRNQ · Dealer · Đại lý</button>
          </div>
          <span className={c('grp')}>Nhóm hàng ERPNext: <b>24 · Phụ kiện</b></span>
        </div>

        <div className={c('lec')}>
          <div className={c('ladder')} style={{ '--cols': L.length } as React.CSSProperties}>
            {L.map((t, i) => {
              const h = t.rate ? 28 + ((t.rate - 0.35) / (MAX - 0.35)) * 72 : t.free_shipping ? 20 : 12;
              const on = who === 'le' && i === pk.index && G > 0;
              return (
                <div key={t.label} className={c(`st${t.rate ? ' d' : ''}${on ? ' on' : ''}`)} style={{ '--h': `${h}%`, '--k': i } as React.CSSProperties}>
                  <span className={c('bar')}>
                    {t.rate ? <b>{pct(t.rate)}</b> : <b className={c('s')}>{t.free_shipping ? 'Miễn phí vận chuyển' : '—'}</b>}
                  </span>
                </div>
              );
            })}
          </div>
          <div className={c('lbl')} style={{ '--cols': L.length } as React.CSSProperties}>
            {L.map((t) => (
              <div key={t.label}>{t.label}{t.rate ? <small>≈ niêm yết từ {tr(grossOf(t))}</small> : null}</div>
            ))}
          </div>
          <ul className={c('notes')}>
            {F.free && F.first && <li><span>Đơn từ {tr(F.free.min_vnd)} đến dưới {tr(F.first.min_vnd)}: không chiết khấu, <b style={{ fontWeight: 500 }}>miễn phí vận chuyển</b>.</span></li>}
            <li><span>Giá trị đơn để xét bậc là số tiền sau chiết khấu, chưa gồm VAT. Dòng nhỏ dưới mỗi bậc là giá trị đơn theo giá niêm yết tương ứng.</span></li>
            <li><span>Không cộng dồn với {noline ? `Noline ${pct(noline.rate)} và ` : ''}voucher CSKH; voucher tiền (VIP, tích luỹ) được trừ thêm.</span></li>
          </ul>
        </div>
        <div className={c('dlc')}>
          <div className={c('big')}><b>{pct(F.dealer.rate)}</b><p><strong>Một mức cho mọi đơn từ {tr(F.dealer.min_vnd)}</strong>Áp dụng cho showroom nhượng quyền (SRNQ), Dealer và Đại lý của Ái Linh. Giá trị đơn tính sau chiết khấu, trước VAT.</p></div>
          <ul className={c('notes')}>
            <li><span>Đơn từ {tr(F.dealer.min_vnd)} sau chiết khấu, tương đương khoảng <b style={{ fontWeight: 500 }} className={c('money')}>{tr(grossOf(F.dealer))}</b> theo giá niêm yết.</span></li>
            <li><span>Đơn dưới {tr(F.dealer.min_vnd)}: liên hệ kinh doanh để được báo giá theo đơn.</span></li>
            <li><span>Giá theo cấp đại lý, công nợ và lịch sử đơn xem trong Cổng Đối tác.</span></li>
          </ul>
          <div className={c('btns')} style={{ marginTop: 20 }}><Link className={c('btn gh')} href={href('cong-doi-tac')}>Vào Cổng Đối tác</Link></div>
        </div>
      </div>

      {/* MÁY TÍNH */}
      <aside className={c('panel calc rv')} ref={calcRef} style={d('.12s')} data-rv id="calc" aria-labelledby="t-calc">
        <h3 id="t-calc">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="3" /><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" /></svg>
          Tính thử ưu đãi đơn phụ kiện
        </h3>
        <p>Nhập tổng tiền theo giá niêm yết, trước VAT.</p>
        <div className={c('f')}>
          <span>Đối tượng</span>
          <div className={c('seg')} role="radiogroup" aria-label="Đối tượng">
            <label><input type="radio" name="who" value="le" checked={who === 'le'} onChange={() => setWho('le')} /><span>Khách lẻ</span></label>
            <label><input type="radio" name="who" value="dl" checked={who === 'dl'} onChange={() => setWho('dl')} /><span>SRNQ · Dealer · Đại lý</span></label>
          </div>
        </div>
        <label className={c('f')}>
          <span>Giá trị đơn phụ kiện (giá niêm yết)</span>
          <span className={c('ip')}><input type="text" id="g" inputMode="numeric" autoComplete="off" value={g} onChange={(e) => setG(fmt(e.target.value))} aria-describedby="t-calc" /><span>đ</span></span>
        </label>
        <div className={c('pre')}>
          {[8e6, 20e6, 45e6, 80e6].map((v) => (
            <button key={v} type="button" onClick={() => setG(v.toLocaleString('vi-VN'))}>{v / 1e6} triệu</button>
          ))}
        </div>
        <button className={c('more')} type="button" aria-expanded={vOpen} aria-controls="vbox"
          onClick={() => { const o = !vOpen; setVOpen(o); if (o) setTimeout(() => vcRef.current?.focus()); }}>
          {vOpen ? '− Ẩn voucher' : '+ Tôi có voucher'}
        </button>
        <div className={c('vbox')} id="vbox" hidden={!vOpen}>
          <div className={c('two')}>
            <label className={c('f mini')}><span>Voucher CSKH (%)</span><span className={c('ip')}><input ref={vcRef} type="text" id="vc" inputMode="numeric" autoComplete="off" placeholder="0" value={vc} onChange={(e) => { const n = Math.min(num(e.target.value), 100); setVc(n ? String(n) : ''); }} /><span>%</span></span></label>
            <label className={c('f mini')}><span>Voucher VIP + tích luỹ (tiền)</span><span className={c('ip')}><input type="text" id="vm" inputMode="numeric" autoComplete="off" placeholder="0" value={vm} onChange={(e) => setVm(fmt(e.target.value))} /><span>đ</span></span></label>
          </div>
        </div>
        <div className={c('f')}>
          <span>Giao đến</span>
          <div className={c('seg')} role="radiogroup" aria-label="Giao đến">
            <label><input type="radio" name="to" value="hn" checked={to === 'hn'} onChange={() => setTo('hn')} /><span>Hà Nội</span></label>
            <label><input type="radio" name="to" value="tinh" checked={to === 'tinh'} onChange={() => setTo('tinh')} /><span>Tỉnh khác</span></label>
          </div>
        </div>
        <div className={c('res')} aria-live="polite">
          <ul className={c('cand')}>
            {r.candidates.map((x) => {
              const win = x.k === best.k && x.rate > 0;
              return <li key={x.k} className={win ? c('win') : undefined}><b>{x.label}</b><em>{win ? 'Được áp' : x.rate > 0 ? 'Không cộng dồn' : 'Chưa áp'}</em></li>;
            })}
            {r.money > 0 && <li className={c('add')}><b>Voucher tiền (VIP, tích luỹ)</b><em>Cộng thêm</em></li>}
          </ul>
          <div className={c('tot')}>
            <div><span>Giá trị theo giá niêm yết</span><span className={c('money')}>{vnd(G)}</span></div>
            <div className={c('sv')}><span>Chiết khấu {best.rate ? pct(best.rate) : ''}</span><b className={c('money')}>−{vnd(r.disc)}</b></div>
            {r.money > 0 && <div className={c('sv')}><span>Voucher tiền</span><b className={c('money')}>−{vnd(r.money)}</b></div>}
            <div className={c('fin')}><span>Tạm tính, chưa VAT</span><b className={c('money')}>{vnd(r.fin)}</b></div>
            <div className={c('ship')}><Truck /><span>{r.shipFree && <b style={{ fontWeight: 500 }}>Đơn được miễn phí vận chuyển theo chương trình phụ kiện. </b>}{shipTxt}</span></div>
            {pk.gap && F.first && <p>Đơn này trên {tr(F.first.min_vnd)} nhưng sau {pct(F.first.rate)} chưa còn đủ {tr(F.first.min_vnd)} nên chưa vào bậc. Liên hệ kinh doanh để được tư vấn gộp đơn.</p>}
            <p>Kết quả tham khảo. Mức ưu đãi cuối cùng ghi trên báo giá của Ái Linh.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}

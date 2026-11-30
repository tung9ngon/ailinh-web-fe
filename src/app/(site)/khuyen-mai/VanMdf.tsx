'use client';
import { Fragment, useState } from 'react';
import { mdfFacts, mdfTier, vnd, type Mdf } from './data';
import { c, d } from './cx';

/** Chương trình 02 – ước tính số tấm/cont và bảng bậc giá ván MDF 17mm (drawMdf của prototype). */
export default function VanMdf({ mdf: M }: { mdf: Mdf }) {
  const { maxC } = mdfFacts(M);
  const [mq, setMq] = useState('320');
  const q = Math.max(1, Math.min(99999, +mq || 1));
  const t = mdfTier(M, q), cn = q / M.sheets_per_container, full = Math.floor(cn), left = q - full * M.sheets_per_container;
  let g0 = '';

  return (
    <div className={c('panel rv')} style={d('.1s')} data-rv>
      <div className={c('est')}>
        <label className={c('f')}>
          <span>Số tấm Quý khách cần</span>
          <span className={c('qty')}>
            <button type="button" aria-label="Bớt 50 tấm" onClick={() => setMq(String(Math.max(1, (+mq || 0) - 50)))}>−</button>
            <input type="number" id="mq" aria-label="Số tấm Quý khách cần" min={1} max={99999} value={mq} inputMode="numeric" onChange={(e) => setMq(e.target.value)} />
            <button type="button" aria-label="Thêm 50 tấm" onClick={() => setMq(String(Math.max(1, (+mq || 0) + 50)))}>+</button>
          </span>
        </label>
        <div className={c('eo')}>
          <b>{t.label}{cn > maxC ? ' trở lên' : ''}</b>
          {full >= 1
            ? `${full} cont${left ? ` + ${left.toLocaleString('vi-VN')} tấm lẻ` : ''}`
            : `${q.toLocaleString('vi-VN')} tấm, ${Math.round(cn * 100)}% một cont`}
          {' '}· tạm tính theo giá niêm yết <span className={c('money')}>{vnd(q * M.list_price_vnd)}</span>
          <div className={c('cont')} aria-hidden="true">
            {Array.from({ length: maxC || 5 }, (_, i) => (
              <i key={i} style={{ '--f': `${Math.max(0, Math.min(1, cn - i)) * 100}%` } as React.CSSProperties} />
            ))}
          </div>
        </div>
      </div>
      <table className={c('tbl')}>
        <thead><tr><th>Bậc mua</th><th>Số lượng</th><th>Đơn giá / tấm</th></tr></thead>
        <tbody>
          {M.tiers.map((x) => {
            const head = x.group !== g0 ? <tr className={c('grp')}><td colSpan={3}>{x.group}</td></tr> : null;
            g0 = x.group;
            return (
              <Fragment key={x.label}>
                {head}
                <tr className={x === t ? c('on') : undefined}>
                  <td>{x.label}</td><td>{x.qty_label}</td>
                  <td>{x.price_vnd ? <b className={c('money')}>{vnd(x.price_vnd)}</b> : M.null_price_display}</td>
                </tr>
              </Fragment>
            );
          })}
          {maxC > 0 && <tr><td>Trên {maxC} cont</td><td>Từ {((maxC + 1) * M.sheets_per_container).toLocaleString('vi-VN')} tấm</td><td>{M.null_price_display}</td></tr>}
        </tbody>
      </table>
      <div className={c('rule')}>
        <div><b><i>↓</i>Báo giá thấp hơn giá khuyến mại</b>Ái Linh giữ nguyên giá trên báo giá Quý khách đã nhận.</div>
        <div><b><i>↓</i>Báo giá cao hơn giá khuyến mại</b>Đơn giá tự điều chỉnh về giá khuyến mại của bậc tương ứng.</div>
      </div>
    </div>
  );
}

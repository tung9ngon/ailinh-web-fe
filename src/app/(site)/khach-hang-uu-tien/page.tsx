import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { getTiers, pageMetadata } from '@/lib/content';
import { href } from '@/lib/pages';
import Calculator from './Calculator';
import CompareTable from './CompareTable';
import { CountUp, Deck } from './Hero';
import { decOf } from './data';
import s from './khach-hang-uu-tien.module.css';
import { MiniCard, RevealRoot } from './Reveal';
import Stairs from './Stairs';
import { TiersProvider } from './Tiers';

export const generateMetadata = () => pageMetadata('khach-hang-uu-tien', 'Khách hàng ưu tiên');

// Trang Khách hàng ưu tiên – chuyển từ prototype khach-hang-uu-tien.html.
// Dữ liệu hạng: DB `membership_tiers` (quản trị → Hạng thành viên). Không đọc được thì không hiện số và không cho tính hạng.
const d = (v: string) => ({ '--d': v }) as CSSProperties;
const WORDS: [string, boolean][] = [['Đồng', false], ['hành', false], ['càng', false], ['xa,', false], ['ưu', true], ['đãi', true], ['càng', true], ['sâu', true]];

export default async function KhachHangUuTien() {
  const tiers = await getTiers();
  if (!tiers) return <Updating />;
  const top = tiers[tiers.length - 1];
  return (
    <TiersProvider tiers={tiers}>
    <RevealRoot>
      <section className={s.hero} aria-labelledby="h1">
        <Image src="/img/ailinh-toa-nha.jpg" alt="" fill sizes="100vw" priority />
        <div className={s.in}>
          <div>
            <p className={s.kick}>Chương trình thành viên VIP Benefit 2026</p>
            <h1 id="h1">
              {WORDS.map(([w, em], i) => (
                <Fragment key={i}>
                  <span style={{ '--i': i } as CSSProperties}>{em ? <em>{w}</em> : w}</span>
                  {i < WORDS.length - 1 && ' '}
                </Fragment>
              ))}
            </h1>
            <p className={s.lead}>Năm hạng thành viên từ Silver đến Diamond. Doanh số năm 2026 càng cao, chiết khấu nguyên vật liệu, hàng noline và phụ kiện càng lớn.</p>
            <div className={s.hstats}>
              <div><small>Chiết khấu nguyên vật liệu</small><b><CountUp to={top.discount_material_pct} dec={1} k={0} /><sup>%</sup></b><span>tối đa ở hạng {top.name}</span></div>
              <div><small>Chiết khấu noline</small><b><CountUp to={top.discount_noline_pct} dec={decOf(top.discount_noline_pct)} k={1} /><sup>%</sup></b><span>tối đa ở hạng {top.name}</span></div>
              <div><small>Chiết khấu phụ kiện</small><b><CountUp to={top.discount_accessory_pct} dec={decOf(top.discount_accessory_pct)} k={2} /><sup>%</sup></b><span>tối đa ở hạng {top.name}</span></div>
            </div>
            <div className={s.hcta}>
              <a className={`${s.btn} ${s.red}`} href="#tinh-hang">Tính hạng của bạn <i>→</i></a>
              <a className={`${s.btn} ${s.ghost}`} href="#bang">Xem bảng quyền lợi</a>
            </div>
          </div>
          <Deck />
        </div>
      </section>

      <section className={`${s.band} ${s.ladder}`} aria-labelledby="h2a">
        <div className={s.in}>
          <div className={s.lhead}>
            <div>
              <p className={`${s.kick} ${s.rv}`} data-rv>Năm nấc hạng</p>
              <h2 id="h2a" className={s.rv} data-rv style={d('.08s')}>Mỗi bậc lên là một mức giá tốt hơn</h2>
            </div>
            <p className={`${s.lead} ${s.rv}`} data-rv style={d('.16s')}>Hạng xét theo doanh số hàng hoá và doanh số phụ kiện trong năm 2026. Bấm vào một bậc để thử ngay trong công cụ tính hạng.</p>
          </div>
          <Stairs />
        </div>
      </section>

      <Calculator />

      <section className={`${s.band} ${s.cmp}`} id="bang" aria-labelledby="h2c">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Bảng quyền lợi</p>
          <h2 id="h2c" className={s.rv} data-rv style={d('.08s')}>So sánh năm hạng</h2>
          <CompareTable />
          <p className={`${s.note} ${s.rv}`} data-rv>Nguồn: Hạng khách hàng 2026 (chính sách VIP Benefit) của Ái Linh. &quot;HH&quot;: doanh số hàng hoá.</p>
        </div>
      </section>

      <section className={`${s.band} ${s.how}`} aria-labelledby="h2d">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Cách tham gia</p>
          <h2 id="h2d" className={s.rv} data-rv style={d('.08s')}>Ba bước để giữ và nâng hạng</h2>
          <div className={s.hsteps}>
            <div className={`${s.hs} ${s.rv}`} data-rv style={d('.1s')}><h3>Mua hàng tại Ái Linh</h3><p>Mọi đơn hàng hoá và phụ kiện trong năm 2026 được cộng vào doanh số của bạn.</p></div>
            <div className={`${s.hs} ${s.rv}`} data-rv style={d('.18s')}><h3>Đạt ngưỡng hạng</h3><p>Đạt cả mức doanh số hàng hoá và mức doanh số phụ kiện của hạng đó.</p></div>
            <div className={`${s.hs} ${s.rv}`} data-rv style={d('.26s')}><h3>Nhận chiết khấu theo hạng</h3><p>Chiết khấu áp dụng trên các đơn tiếp theo, do Kinh doanh lập báo giá cho từng đơn.</p></div>
          </div>
          <div className={`${s.qs} ${s.rv}`} data-rv>
            Theo dõi doanh số và hạng hiện tại trong <Link href={href('cong-doi-tac')} style={{ color: '#FF5A5F' }}>Cổng Đối tác</Link>. Ưu đãi riêng cho thành viên ở trang <Link href={href('khuyen-mai')} style={{ color: '#FF5A5F' }}>Chương trình khuyến mại</Link>.
          </div>
        </div>
      </section>

      <section className={`${s.band} ${s.cta}`} aria-labelledby="h2e">
        <div className={s.in}>
          <MiniCard />
          <h2 id="h2e" className={s.rv} data-rv style={d('.08s')}>Chỉ còn một bước nữa là lên hạng tiếp theo</h2>
          <p className={`${s.lead} ${s.rv}`} data-rv style={d('.14s')}>Để lại số điện thoại, bộ phận Kinh doanh Ái Linh sẽ gọi lại, kiểm tra doanh số và tư vấn cách đạt hạng phù hợp với nhu cầu của bạn.</p>
          <div className={`${s.hcta} ${s.rv}`} data-rv style={d('.2s')}>
            <Link className={`${s.btn} ${s.red}`} href={href('lien-he', 'callback')}>Đăng ký tư vấn nâng hạng <i>→</i></Link>
            <Link className={`${s.btn} ${s.ghost}`} href={href('cong-doi-tac')}>Đăng nhập Cổng Đối tác</Link>
          </div>
        </div>
      </section>
    </RevealRoot>
    </TiersProvider>
  );
}

/** Không đọc được bảng hạng: chỉ báo đang cập nhật, không hiện số liệu cũ (quy tắc prototype). */
function Updating() {
  return (
    <RevealRoot>
      <section className={s.hero} aria-labelledby="h1">
        <Image src="/img/ailinh-toa-nha.jpg" alt="" fill sizes="100vw" priority />
        <div className={s.in}>
          <div>
            <p className={s.kick}>Chương trình thành viên VIP Benefit 2026</p>
            <h1 id="h1">Khách hàng ưu tiên</h1>
            <p className={s.lead}>Bảng hạng thành viên đang cập nhật. Quý khách vui lòng quay lại sau hoặc gọi hotline để được tư vấn.</p>
            <div className={s.hcta}>
              <Link className={`${s.btn} ${s.red}`} href={href('lien-he', 'callback')}>Đăng ký tư vấn <i>→</i></Link>
            </div>
          </div>
        </div>
      </section>
    </RevealRoot>
  );
}

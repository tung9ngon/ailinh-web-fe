import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { getSite, pageMetadata } from '@/lib/content';
import { href } from '@/lib/pages';
import { MP } from './data';
import { Brands, Catalog, Layers, RevealRoot, Rooms } from './parts';
import s from './san-pham.module.css';

export const generateMetadata = () => pageMetadata('san-pham', 'Sản phẩm');

// Chuyển từ prototype san-pham.html (bản 1794827433-e31a), giữ nguyên nội dung.
const d = (v: string) => ({ '--d': v }) as CSSProperties;
const H1 = 'Mọi bề mặt An Cường, một nơi để chạm vào';
const Ext = () => <span className={s.ext} aria-hidden="true">↗</span>;

export default async function SanPham() {
  const site = await getSite();
  return (
    <RevealRoot>
      <section className={s.hero} id="top">
        <Image src="/img/ailinh-slide-3.jpg" alt="Không gian nội thất hoàn thiện bằng vật liệu An Cường" fill sizes="100vw" priority />
        <div className={s.in}>
          <p className={s.kick}>Sản phẩm</p>
          <h1>
            {H1.split(' ').map((w, i) => (
              <Fragment key={i}>{i > 0 && ' '}<span style={{ '--i': i } as CSSProperties}>{w}</span></Fragment>
            ))}
          </h1>
          <p className={s.sub}>Hơn 1.300 mã màu. <b>Sẵn kho miền Bắc.</b></p>
          <nav className={s.jump} aria-label="Cách tìm sản phẩm">
            <a href="#lop"><b>01</b>Theo lớp vật liệu</a>
            <a href="#khong-gian"><b>02</b>Theo không gian</a>
            <a href="#masterpiece"><b>03</b>Masterpiece</a>
            <a href="#danh-muc"><b>04</b>Tra danh mục</a>
          </nav>
        </div>
      </section>

      {/* 1. TẤM VÁN TÁCH LỚP */}
      <section className={`${s.band} ${s['layer-b']}`} id="lop" aria-labelledby="t-ly">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Theo lớp vật liệu</p>
          <h2 id="t-ly" className={s.rv} data-rv style={d('.1s')}>Một món nội thất đẹp<br />được làm từ năm lớp đúng</h2>
          <p className={`${s.lead} ${s.rv}`} data-rv style={d('.2s')}>Lõi ván chịu lực, bề mặt tạo cảm xúc, chỉ cạnh giữ độ bền, gia công tạo dáng, phụ kiện cho trải nghiệm. Ái Linh có đủ cả năm lớp, để Quý khách chọn một lần, đồng bộ từ trong ra ngoài.</p>
          <Layers />
        </div>
      </section>

      {/* 2. THEO KHÔNG GIAN */}
      <section className={`${s.band} ${s['room-b']}`} id="khong-gian" aria-labelledby="t-rm">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Theo không gian</p>
          <h2 id="t-rm" className={s.rv} data-rv style={d('.1s')}>Bắt đầu từ căn phòng<br />Quý khách đang hình dung</h2>
          <Rooms />
        </div>
      </section>

      {/* 3. MASTERPIECE */}
      <section className={`${s.band} ${s.mp}`} id="masterpiece" aria-labelledby="t-mp">
        <div className={s.oak} aria-hidden="true" />
        <div className={`${s.in} ${s.mpg}`}>
          <div className={s.rv} data-rv>
            <p className={s.kick}>Masterpiece Series</p>
            <h2 id="t-mp">PrimeOak®,<br /><em>gỗ sồi</em> trong hình hài kỹ thuật</h2>
            <p className={s.lead}>Dòng cao cấp nhất của An Cường dành cho những không gian muốn sự thật của gỗ tự nhiên: sàn, tấm ốp, cánh tủ và cửa cùng một vân sồi, cùng một tông màu.</p>
            <div className={s.facts}>
              <div><b>100%</b><span>gỗ sồi tự nhiên ở dòng Signature và Restoration</span></div>
              <div><b>0</b><span>formaldehyde bổ sung</span></div>
              <div><b>6</b><span>dòng sản phẩm đồng bộ một vân gỗ</span></div>
            </div>
            <p className={s.src}>Thông tin theo An Cường, xem tại <a href="https://ancuong.com/" target="_blank" rel="noopener">ancuong.com</a></p>
          </div>
          <ul className={`${s.mplist} ${s.rv}`} data-rv style={d('.15s')}>
            {MP.map((x) => (
              <li key={x.u}><a href={x.u} target="_blank" rel="noopener">{x.t} <Ext /></a></li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. DANH MỤC ĐẦY ĐỦ */}
      <section className={`${s.band} ${s['idx-b']}`} id="danh-muc" aria-labelledby="t-ix">
        <div className={s.in}>
          <Catalog />
          <div className={`${s.more} ${s.rv}`} data-rv>
            <a className={`${s.btn} ${s.gh}`} href="https://ancuong.com/bo-suu-tap.html" target="_blank" rel="noopener">Bộ sưu tập <span className={s.ext}>↗</span></a>
            <a className={`${s.btn} ${s.gh}`} href="https://ancuong.com/online-catalogue/masterpieces.html" target="_blank" rel="noopener">Online Catalogue <span className={s.ext}>↗</span></a>
            <a className={`${s.btn} ${s.gh}`} href="https://ancuong.com/du-an.html" target="_blank" rel="noopener">Dự án tham khảo <span className={s.ext}>↗</span></a>
          </div>
        </div>
      </section>

      {/* 5. XEM Ở AN CƯỜNG, CHỌN TẠI ÁI LINH */}
      <section className={`${s.band} ${s['why-b']}`} aria-labelledby="t-why">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Vì sao chọn qua Ái Linh</p>
          <h2 id="t-why" className={s.rv} data-rv style={d('.1s')}>Xem ở An Cường.<br />Chọn tại Ái Linh.</h2>
          <div className={s.vs}>
            <div className={`${s.l} ${s.rv}`} data-rv style={d('.15s')}>
              <div><small>Trên ancuong.com, Quý khách có</small><h3>Thông tin sản phẩm</h3></div>
              <ul><li>Thông số kỹ thuật, bảng mã màu</li><li>Bộ sưu tập, catalogue trực tuyến</li><li>Dự án tham khảo của hãng</li></ul>
            </div>
            <div className={`${s.r} ${s.rv}`} data-rv style={d('.25s')}>
              <small>Tại Ái Linh, Quý khách có thêm</small>
              <h3>Mọi thứ để biến lựa chọn thành công trình</h3>
              <div className={s.adds}>
                <div className={s.add}><i>01</i><b>Chạm mẫu thật</b><span>Showroom 6 tầng, hơn 5.000 m² tại Bắc Ninh. Màu trên màn hình khác màu dưới ánh sáng thật.</span></div>
                <div className={s.add}><i>02</i><b>Mẫu vật tận tay</b><span>Đăng ký mẫu vật để so màu ngay tại công trình, trước khi đặt hàng.</span></div>
                <div className={s.add}><i>03</i><b>Sẵn hàng, giao tận nơi</b><span>Tổng kho Thường Tín, Hà Nội; đúng mã, đủ số lượng, đưa đến chân công trình.</span></div>
                <div className={s.add}><i>04</i><b>Một đầu mối lo đến cùng</b><span>Tư vấn chọn vật liệu, báo giá rõ ràng, gia công và bảo hành do một người phụ trách.</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. THƯƠNG HIỆU */}
      <section className={`${s.band} ${s['br-b']}`} aria-labelledby="t-br">
        <div className={s.in}>
          <p className={`${s.kick} ${s.rv}`} data-rv>Hoàn thiện trọn bộ</p>
          <h2 id="t-br" className={s.rv} data-rv style={d('.1s')}>Ván An Cường cần thêm gì,<br />Ái Linh có sẵn cùng một nơi</h2>
          {site ? <Brands brands={site.brands} /> : <p className={s.lead}>Danh sách thương hiệu đang cập nhật.</p>}
        </div>
      </section>

      {/* 7. LỜI MỜI */}
      <section className={s.cta} id="tu-van" aria-labelledby="t-cta">
        <Image src="/img/ailinh-toa-nha.jpg" alt="" fill sizes="100vw" />
        <div className={`${s.in} ${s.rv}`} data-rv>
          <p className={s.kick}>Tư vấn và báo giá</p>
          <h2 id="t-cta">Đã chọn được mã? Hãy để Ái Linh lo phần còn lại</h2>
          <p className={s.lead}>Gửi danh sách mã màu, kích thước hoặc bản vẽ. Đội tư vấn kiểm tra tồn kho, đề xuất phương án và gửi báo giá cho đúng công trình của Quý khách.</p>
          <div className={s.btns}>
            <Link className={s.btn} href={href('lien-he', 'callback')}>Yêu cầu tư vấn / báo giá <span aria-hidden="true">→</span></Link>
            <Link className={`${s.btn} ${s.gh}`} href={href('dang-ky-mau-vat')}>Đăng ký mẫu vật</Link>
            <a className={`${s.btn} ${s.gh}`} href="tel:0943888863">Gọi 0943.8888.63</a>
          </div>
          <p className={s.small}>Kiến trúc sư, xưởng sản xuất và đại lý: xem giá theo cấp và tồn kho trong <Link href={href('cong-doi-tac')}>Cổng Đối tác →</Link></p>
        </div>
      </section>
    </RevealRoot>
  );
}

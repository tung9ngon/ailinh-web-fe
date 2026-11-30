import Image from 'next/image';
import Link from 'next/link';
import { getPromotions, pageMetadata } from '@/lib/content';
import { FOOT, href } from '@/lib/pages';
import { accFacts, buildPromo, mdfFacts, pct, tr, vnd } from './data';
import { c, d } from './cx';
import MucNav from './MucNav';
import PhuKien from './PhuKien';
import RevealRoot from './RevealRoot';
import VanMdf from './VanMdf';

export const generateMetadata = () => pageMetadata('khuyen-mai', 'Chương trình khuyến mại');

// Chuyển từ prototype khuyen-mai.html. Số liệu: DB `promotions` (quản trị → Khuyến mại). Chương trình nào không chạy thì ẩn khối đó;
// không đọc được dữ liệu hoặc không còn chương trình nào thì trang báo đang cập nhật.
export default async function KhuyenMai() {
  const PROMO = buildPromo(await getPromotions());
  if (!PROMO) return <Updating />;
  const { accessory: A, noline: N, mdf: M } = PROMO;
  const F = A && accFacts(A);
  const FM = M && mdfFacts(M);
  const list = M ? vnd(M.list_price_vnd).replace('đ', '') : '';
  return (
    <RevealRoot>
      {/* HERO */}
      <section className={c('hero')} aria-labelledby="t-hero">
        <div className={c('in hg')}>
          <div>
            <p className={c('kick rv')} data-rv>Chương trình khuyến mại</p>
            <h1 id="t-hero" className={c('rv')} data-rv style={d('.08s')}>Ưu đãi rõ từng con số, <em>áp đúng</em> từng đơn</h1>
            <p className={c('lead rv')} data-rv style={d('.16s')}>Bốn chương trình đang áp dụng tại Ái Linh cho phụ kiện, ván MDF 17mm, hàng Noline và khách hàng thành viên. Các chương trình chiết khấu không cộng dồn: đơn hàng tự nhận mức cao nhất.</p>
            <p className={c('valid rv')} data-rv style={d('.22s')}>
              <i></i><span>Đang áp dụng</span>
              {PROMO.valid_text && <> · <span>{PROMO.valid_text}</span></>}
            </p>
            <div className={c('stats rv')} data-rv style={d('.3s')}>
              {F && <div><b>{pct(F.maxRate)}</b><span>chiết khấu phụ kiện tối đa</span></div>}
              {N && <div><b>{pct(N.rate)}</b><span>giảm đơn Noline đầu tiên</span></div>}
              <div><b>0đ</b><span>giao hàng nội thành Hà Nội</span></div>
            </div>
          </div>
          <div className={c('deck-w')}>
            <nav className={c('deck')} aria-label="Các chương trình">
              {F && <a className={c('cp')} href="#phu-kien"><span className={c('l')}><small>Phụ kiện Hettich · Imundex</small><b>Chiết khấu theo giá trị đơn</b><span>Khách lẻ từ {tr(F.first?.min_vnd ?? 0)}, đại lý từ {tr(F.dealer.min_vnd)}</span></span><span className={c('r')}><b>{pct(F.maxRate)}</b><small>tối đa</small></span></a>}
              {M && <a className={c('cp')} href="#van-mdf"><span className={c('l')}>{M.item_code && <small>Mã {M.item_code}</small>}<b>Ván MDF 17mm</b><span>Giá theo số tấm và số cont</span></span><span className={c('r')}><b className={c('money')} style={{ fontSize: 'clamp(20px,1.8vw,25px)' }}>{Math.round(M.list_price_vnd / 1000)}k</b><small>niêm yết/tấm</small></span></a>}
              {N && <a className={c('cp')} href="#khach-hang"><span className={c('l')}><small>Khách mới, khách quay lại</small><b>Đơn hàng Noline đầu tiên</b><span>Hoặc trên 3 tháng chưa có đơn Noline</span></span><span className={c('r')}><b>{pct(N.rate)}</b><small>giảm</small></span></a>}
              <a className={c('cp')} href="#voucher"><span className={c('l')}><small>Khách hàng thành viên</small><b>Voucher VIP · CSKH · Tích luỹ</b><span>Ái Linh gửi tặng theo từng đợt</span></span><span className={c('r')}><b>3</b><small>loại voucher</small></span></a>
            </nav>
          </div>
        </div>
      </section>

      <MucNav pk={F ? pct(F.maxRate) : null} mdf={!!M} nol={N ? pct(N.rate) : null} />

      {/* PHỤ KIỆN */}
      {A && <section className={c('band pk')} id="phu-kien" aria-labelledby="t-pk">
        <div className={c('in')}>
          <div className={c('sec-h')}>
            <div><p className={c('kick rv')} data-rv>Chương trình 01 · Phụ kiện</p><h2 id="t-pk" className={c('rv')} data-rv style={d('.08s')}>Đơn phụ kiện càng lớn, chiết khấu càng cao</h2></div>
            <p className={c('lead rv')} data-rv style={d('.14s')}>Áp dụng cho nhóm hàng Phụ kiện (phụ kiện nội thất Hettich, Imundex). Mức chiết khấu xác định theo giá trị đơn <b style={{ fontWeight: 500, color: '#1E1A16' }}>sau chiết khấu, trước VAT</b>.</p>
          </div>
          <PhuKien acc={A} noline={N} />
        </div>
      </section>}

      {/* VÁN MDF */}
      {M && FM && <section className={c('band mdf')} id="van-mdf" aria-labelledby="t-mdf">
        <div className={c('in')}>
          <div className={c('sec-h')}>
            <div><p className={c('kick rv')} data-rv>Chương trình 02 · Ván MDF 17mm</p><h2 id="t-mdf" className={c('rv')} data-rv style={d('.08s')}>Mua theo tấm hay theo cont, giá đều xuống theo số lượng</h2></div>
            <p className={c('lead rv')} data-rv style={d('.14s')}>Bậc giá theo số tấm ({FM.sheetSteps}) và theo cont ({M.sheets_per_container.toLocaleString('vi-VN')} tấm một cont, từ 1 đến {FM.maxC} cont). Đại lý có bảng giá riêng.</p>
          </div>
          <div className={c('mg')}>
            <div className={c('rv')} data-rv>
              <article className={c('prod')}>
                <div className={c('board')} aria-hidden="true">
                  {/* chồng ván trên hình minh hoạ */}
                  {Array.from({ length: 7 }, (_, i) => (
                    <span key={i} className={c('sh')} style={{ bottom: `${14 + i * 9.5}%`, left: `${12 + (i % 2) * 2}%`, right: `${12 - (i % 2) * 2}%` }} />
                  ))}
                  <span className={c('tag')}><small>Giá niêm yết</small><b className={c('money')}>{list}đ</b></span>
                  {M.item_code && <span className={c('code')}>MÃ {M.item_code}</span>}
                </div>
                <div className={c('bd')}>
                  <h3>Ván MDF 17mm</h3>
                  <p>Ván MDF dày 17mm{M.item_code ? `, mã hàng ${M.item_code} trên hệ thống Ái Linh` : ''}.</p>
                  <div className={c('pr')}><b className={c('money')}>{list}đ</b><span>/ tấm, giá niêm yết, chưa VAT</span></div>
                  <div className={c('dlr')}><b>Đại lý: bảng giá riêng</b>Bậc theo số tấm và số cont, có giá giao tại kho Bình Dương. Xem đầy đủ khi đăng nhập Cổng Đối tác.<br /><Link href={href('cong-doi-tac')}>Xem giá đại lý →</Link></div>
                </div>
              </article>
              <p className={c('solo')}>Không áp dụng cùng chương trình khuyến mại khác.</p>
            </div>
            <VanMdf mdf={M} />
          </div>
        </div>
      </section>}

      {/* NOLINE + VOUCHER */}
      <section className={c('band')} id="khach-hang" aria-labelledby="t-kh">
        <div className={c('in')}>
          <div className={c('sec-h')}>
            <div><p className={c('kick rv')} data-rv>Chương trình 03 – 04 · Khách hàng</p><h2 id="t-kh" className={c('rv')} data-rv style={d('.08s')}>Ưu đãi dành riêng cho từng khách hàng</h2></div>
            <p className={c('lead rv')} data-rv style={d('.14s')}>Khách hàng ưu tiên và Chương trình khuyến mại dùng chung một chương trình thành viên. Voucher được gửi tặng trực tiếp, không cần đăng ký.</p>
          </div>
          <div className={c('kg')}>
            {N && <article className={c('on5 rv')} data-rv>
              <small>Hàng Noline · Đơn đầu tiên</small>
              <h3>Giảm {pct(N.rate)} đơn Noline đầu tiên</h3>
              <ul>
                <li><span><b>Khách hàng mới</b> đặt đơn hàng Noline lần đầu.</span></li>
                <li><span><b>Khách quay lại</b> đã trên 3 tháng chưa phát sinh đơn Noline.</span></li>
                <li><span>Không cộng dồn với chương trình chiết khấu khác hay voucher CSKH: đơn nhận mức cao hơn.</span></li>
                <li><span>Danh mục hàng Noline và cách nhận ưu đãi: đội tư vấn Ái Linh hướng dẫn khi lên đơn.</span></li>
              </ul>
              <p className={c('ft')}>Ví dụ: đơn hàng Noline 8 triệu được giảm {vnd(8_000_000 * N.rate).replace('đ', '')}đ.</p>
            </article>}
            <div id="voucher" style={{ display: 'grid', gap: 12, scrollMarginTop: 150 }}>
              <div className={c('vs')}>
                <div className={c('vw')}><article className={c('vc rv')} data-rv style={d('.06s')}>
                  <span className={c('ic')}><svg viewBox="0 0 24 24"><path d="m12 3 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8L12 3Z" /></svg></span>
                  <div className={c('hd')}><h3>Voucher khách VIP</h3><span className={c('ty')}>Giảm tiền</span></div>
                  <p>Dành cho khách hàng VIP của Ái Linh, trừ trực tiếp một số tiền vào đơn.</p>
                  <div className={c('sk y')}><i><span>+</span></i>Cộng thêm với chương trình khác</div>
                </article></div>
                <div className={c('vw')}><article className={c('vc rv')} data-rv style={d('.12s')}>
                  <span className={c('ic')}><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1v-6h3M4 12v4a2 2 0 0 0 2 2h1v-6H4" /></svg></span>
                  <div className={c('hd')}><h3>Voucher CSKH</h3><span className={c('ty')}>Giảm theo %</span></div>
                  <p>Gửi tặng trong các đợt chăm sóc khách hàng, giảm theo tỷ lệ phần trăm trên đơn.</p>
                  <div className={c('sk n')}><i><span>=</span></i>So mức, không cộng dồn</div>
                </article></div>
                <div className={c('vw')}><article className={c('vc rv')} data-rv style={d('.18s')}>
                  <span className={c('ic')}><svg viewBox="0 0 24 24"><path d="M5 20V10M10 20V6M15 20v-7M20 20V4" /></svg></span>
                  <div className={c('hd')}><h3>Voucher tích luỹ</h3><span className={c('ty')}>Giảm tiền</span></div>
                  <p>Theo giá trị mua hàng tích luỹ của khách hàng, trừ trực tiếp một số tiền vào đơn.</p>
                  <div className={c('sk y')}><i><span>+</span></i>Cộng thêm với chương trình khác</div>
                </article></div>
              </div>
              <div className={c('vnote rv')} data-rv><span>Ái Linh gửi tặng voucher theo danh sách khách hàng từng đợt. Mệnh giá và hạn dùng ghi trên từng voucher.</span><Link href={href('khach-hang-uu-tien')}>Chương trình Khách hàng ưu tiên →</Link></div>
            </div>
          </div>
        </div>
      </section>

      {/* VẬN CHUYỂN */}
      <section className={c('band vc2')} id="van-chuyen" aria-labelledby="t-vc">
        <div className={c('in')}>
          <div className={c('sec-h')}>
            <div><p className={c('kick rv')} data-rv>Vận chuyển</p><h2 id="t-vc" className={c('rv')} data-rv style={d('.08s')}>Miễn phí trong Hà Nội, miễn phí ra bến xe cho đơn đi tỉnh</h2></div>
            <p className={c('lead rv')} data-rv style={d('.14s')}>Áp dụng cho mọi đơn hàng, không phụ thuộc giá trị đơn.</p>
          </div>
          <div className={c('route rv')} data-rv style={d('.1s')}>
            <span className={c('tk')} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></svg></span>
            <div className={c('stop src')}><span className={c('dot')}><svg viewBox="0 0 24 24"><path d="M3 21V9l9-6 9 6v12" /><path d="M9 21v-6h6v6" /></svg></span><b>Kho Ái Linh</b><p>Hàng xuất từ tổng kho Thường Tín hoặc showroom Bắc Ninh.</p></div>
            <div className={c('stop')}><span className={c('dot')}><svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="9" r="2.5" /></svg></span><b>Hà Nội · Bến xe Hà Nội</b><p>Giao tận nơi mọi đơn trong Hà Nội. Đơn đi tỉnh được chở miễn phí ra bến xe Hà Nội.</p><span className={c('lb fr')}>Miễn phí</span></div>
            <div className={c('stop')}><span className={c('dot')}><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="13" rx="2" /><path d="M4 11h16M7 20v-3M17 20v-3" /><circle cx="8" cy="14" r=".8" /><circle cx="16" cy="14" r=".8" /></svg></span><b>Các tỉnh khác</b><p>Cước xe khách từ bến xe Hà Nội đến tỉnh do khách hàng thanh toán.</p><span className={c('lb pay')}>Khách trả cước nhà xe</span></div>
          </div>
          {F?.free && F.first && <p className={c('shipnote rv')} data-rv>Đơn phụ kiện khách lẻ từ {tr(F.free.min_vnd)} đến dưới {tr(F.first.min_vnd)} được miễn phí vận chuyển.</p>}
        </div>
      </section>

      {/* QUY TẮC */}
      <section className={c('band')} id="quy-tac" aria-labelledby="t-qt">
        <div className={c('in rg')}>
          <div>
            <p className={c('kick rv')} data-rv>Quy tắc áp dụng</p>
            <h2 id="t-qt" className={c('rv')} data-rv style={d('.08s')}>Không cộng dồn, đơn hàng nhận mức cao nhất</h2>
            <div className={c('mx rv')} data-rv style={d('.16s')}>
              <table>
                <thead><tr><th scope="col">Đi cùng nhau?</th><th scope="col">Phụ kiện</th><th scope="col">Noline{N ? ` ${pct(N.rate)}` : ''}</th><th scope="col">Voucher CSKH</th><th scope="col">Voucher tiền</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Phụ kiện</th><td className={c('x')}>·</td><td className={c('n')}>Chọn 1</td><td className={c('n')}>Chọn 1</td><td className={c('y')}>Cộng</td></tr>
                  <tr><th scope="row">Noline{N ? ` ${pct(N.rate)}` : ''}</th><td className={c('n')}>Chọn 1</td><td className={c('x')}>·</td><td className={c('n')}>Chọn 1</td><td className={c('y')}>Cộng</td></tr>
                  <tr><th scope="row">Voucher CSKH</th><td className={c('n')}>Chọn 1</td><td className={c('n')}>Chọn 1</td><td className={c('x')}>·</td><td className={c('y')}>Cộng</td></tr>
                  <tr><th scope="row">Ván MDF 17mm</th><td className={c('n')}>Không</td><td className={c('n')}>Không</td><td className={c('n')}>Không</td><td className={c('n')}>Không</td></tr>
                </tbody>
                <caption>&quot;Chọn 1&quot;: đơn nhận chương trình có chiết khấu cao hơn. Voucher tiền gồm voucher VIP và voucher tích luỹ.</caption>
              </table>
            </div>
          </div>
          <ol className={c('rules')}>
            <li className={c('rv')} data-rv><div><b>Các chương trình chiết khấu không cộng dồn</b><span>Chiết khấu phụ kiện, Noline{N ? ` ${pct(N.rate)}` : ''} và voucher CSKH: chương trình nào chiết khấu cao hơn thì áp chương trình đó.</span></div></li>
            <li className={c('rv')} data-rv style={d('.06s')}><div><b>Voucher tiền được trừ thêm</b><span>Voucher khách VIP và voucher tích luỹ trừ tiếp vào đơn sau khi đã áp chiết khấu.</span></div></li>
            <li className={c('rv')} data-rv style={d('.12s')}><div><b>Giá trị đơn tính sau chiết khấu, trước VAT</b><span>Dùng để xét bậc chiết khấu phụ kiện và mức miễn phí vận chuyển.</span></div></li>
            <li className={c('rv')} data-rv style={d('.18s')}><div><b>Ván MDF 17mm đi riêng</b><span>Không áp cùng chương trình khác. Báo giá thấp hơn giá khuyến mại thì giữ giá báo giá, cao hơn thì về giá khuyến mại.</span></div></li>
            <li className={c('rv')} data-rv style={d('.24s')}><div><b>Ái Linh xác nhận trên báo giá</b><span>Kết quả tính thử trên trang chỉ để tham khảo. Mức ưu đãi cuối cùng ghi trên báo giá do nhân viên kinh doanh gửi.</span></div></li>
          </ol>
        </div>
      </section>

      {/* LỜI MỜI */}
      <section className={c('band cta')} aria-labelledby="t-cta">
        <Image src="/img/ailinh-toa-nha.jpg" alt="" fill sizes="100vw" />
        <div className={c('in rv')} data-rv>
          <p className={c('kick')} style={{ color: '#D6CEC3' }}>Nhận báo giá theo chương trình</p>
          <h2 id="t-cta">Gửi danh sách hàng, Ái Linh tính sẵn mức ưu đãi tốt nhất</h2>
          <p className={c('lead')}>Nhân viên kinh doanh đối chiếu các chương trình đang áp dụng và gửi báo giá đã áp mức cao nhất cho đơn của Quý khách.</p>
          <div className={c('btns')}>
            <Link className={c('btn')} href={href('lien-he', 'callback')}>Yêu cầu báo giá <span aria-hidden="true">→</span></Link>
            <Link className={c('btn gh')} href={href('hang-thanh-ly')}>Xem hàng thanh lý</Link>
            <Link className={c('btn gh')} href={href('cong-doi-tac')}>Vào Cổng Đối tác</Link>
            <a className={c('btn gh')} href={`tel:${FOOT.tel}`}>Gọi {FOOT.hot}</a>
          </div>
        </div>
      </section>
    </RevealRoot>
  );
}

/** Không đọc được chương trình khuyến mại: chỉ báo đang cập nhật, không hiện số cũ, không cho tính thử. */
function Updating() {
  return (
    <RevealRoot>
      <section className={c('hero')} aria-labelledby="t-hero">
        <div className={c('in hg')}>
          <div>
            <p className={c('kick')}>Chương trình khuyến mại</p>
            <h1 id="t-hero">Chương trình khuyến mại</h1>
            <p className={c('lead')}>Thông tin chương trình đang cập nhật. Quý khách vui lòng quay lại sau hoặc gọi hotline <a href={`tel:${FOOT.tel}`}>{FOOT.hot}</a>.</p>
          </div>
        </div>
      </section>
    </RevealRoot>
  );
}

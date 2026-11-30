import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { getLeaders, getSite, pageMetadata, type Brand } from '@/lib/content';
import { href } from '@/lib/pages';
import { BRAND_LOOK, BRAND_LOOK_DEFAULT, HERO_BRAND, NUMS, ROLES, toPlaces } from './data';
import Leaders from './Leaders';
import NetMap from './NetMap';
import Planks from './Planks';
import RevealRoot from './RevealRoot';
import s from './ve-ai-linh.module.css';

export const generateMetadata = () => pageMetadata('ve-ai-linh', 'Về Ái Linh');

const v = (vars: Record<string, string>) => vars as CSSProperties;
const rv = (extra = '') => `${extra ? extra + ' ' : ''}${s.rv}`;
const H1 = 'Đứng sau mỗi không gian sống';

/** Ô thương hiệu nhỏ theo thứ tự/kiểu của prototype (BRAND_LOOK); thương hiệu mới xếp sau, nhịp hiện tiếp nối. */
function smallBrands(brands: Brand[]) {
  const keys = Object.keys(BRAND_LOOK);
  const list = brands.filter((b) => b.slug !== HERO_BRAND);
  const known = keys.map((k) => list.find((b) => b.slug === k)).filter((b): b is Brand => !!b);
  const extra = list.filter((b) => !keys.includes(b.slug));
  return [
    ...known.map((b) => ({ b, look: BRAND_LOOK[b.slug] })),
    ...extra.map((b, i) => ({ b, look: { ...BRAND_LOOK_DEFAULT, d: `${(0.5 + i * 0.06).toFixed(2)}s` } as typeof BRAND_LOOK[string] })),
  ];
}

// Trang Về Ái Linh – chuyển từ prototype ve-ai-linh.html:
// hero → bốn con số → 5 lời hứa → mạng lưới → thương hiệu → lãnh đạo + con người → hai lối đi.
export default async function VeAiLinh() {
  const [site, leaders] = await Promise.all([getSite(), getLeaders()]);
  const places = site ? toPlaces(site.locations) : [];
  const hero = site?.brands.find((b) => b.slug === HERO_BRAND);
  const small = site ? smallBrands(site.brands) : [];
  return (
    <RevealRoot>
      <section className={s.hero} id="top">
        <Image src="/img/ailinh-toa-nha.jpg" alt="Toà nhà showroom Ái Linh tại Bắc Ninh về đêm" fill sizes="100vw" priority />
        <div className={s.in}>
          <p className={s.kick}>Về Ái Linh</p>
          <h1>
            {H1.split(' ').map((w, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span style={v({ '--i': String(i) })}>{w}</span>
              </Fragment>
            ))}
          </h1>
          <p className={s.sub}>Mỗi tấm gỗ đến nhà, <b>một chữ tín ở lại.</b></p>
        </div>
        <div className={s.cue} aria-hidden="true"><i />Cuộn xuống</div>
      </section>

      {/* BỐN CON SỐ */}
      <section className={`${s.band} ${s.nums}`} aria-labelledby="t-num">
        <div className={s.in}>
          <div className={s.head2}>
            <div className={rv()} data-rv><p className={s.kick}>Ái Linh hôm nay</p><h2 id="t-num">Bốn con số,<br />một câu chuyện</h2></div>
            <p className={rv(s.lead)} data-rv style={v({ '--d': '.15s' })}>Con số lớn dần theo từng dòng, rồi dồn về một. Vì phía sau quy mô ấy chỉ có một điều không đổi: tấm lòng với từng khách hàng.</p>
          </div>
          <div className={s.rows} data-rows><span className={s.fill} />
            {NUMS.map((n) => (
              <div key={n.lb} className={rv(s.row)} data-rv>
                <span className={s.lb}>{n.lb}</span>
                {'to' in n
                  ? <span className={s.fig} data-to={n.to} data-suf={n.suf}>0</span>
                  : <span className={s.fig}>{n.fig}</span>}
                <p><b>{n.b}</b>{n.p}</p>
              </div>
            ))}
            <div className={rv(`${s.row} ${s.one}`)} data-rv data-one><span className={s.lb}>Trái tim</span><span className={s.fig}>1</span>
              <p><span className={s.ai}>chữ Ái</span>Ái là yêu thương. Một chữ trong tên gọi, một tinh thần phụng sự trong mỗi việc làm.</p></div>
          </div>
        </div>
      </section>

      {/* NĂM LỜI HỨA */}
      <section className={`${s.band} ${s.promise}`} aria-labelledby="t-pr">
        <div className={s.in}>
          <p className={rv(s.kick)} data-rv>5 lời hứa</p>
          <h2 id="t-pr" className={rv()} data-rv style={v({ '--d': '.1s' })}>5 giá trị chúng tôi giữ,<br />5 điều Quý khách nhận được</h2>
          <Planks />
        </div>
      </section>

      {/* MẠNG LƯỚI */}
      <section className={`${s.band} ${s.net}`} aria-labelledby="t-net">
        <div className={s.in}>
          <p className={rv(s.kick)} data-rv>Mạng lưới</p>
          <h2 id="t-net" className={rv()} data-rv style={v({ '--d': '.1s' })}>Có mặt ở nơi Quý khách cần</h2>
          {places.length ? <NetMap places={places} /> : <p className={s.lead}>Thông tin mạng lưới đang cập nhật.</p>}
        </div>
      </section>

      {/* THƯƠNG HIỆU */}
      <section className={`${s.band} ${s.brands}`} aria-labelledby="t-br">
        <div className={s.in}>
          <p className={rv(s.kick)} data-rv>Thương hiệu Ái Linh phân phối</p>
          <h2 id="t-br" className={rv()} data-rv style={v({ '--d': '.1s' })}>Những cái tên Quý khách tin dùng,<br />cùng hội tụ một nơi</h2>
          {site ? (
            <div className={s.bw}>
              {hero && (
                <div className={rv(`${s.bt} ${s.heroB}`)} data-rv data-bt style={v({ '--d': '.15s' })}>
                  <span className={s.ring} />
                  {hero.logo
                    ? <Image src={hero.logo.src} alt={hero.name} width={hero.logo.w} height={hero.logo.h} unoptimized style={{ filter: 'none', opacity: 1 }} />
                    : <span className={s.wt}>{hero.name}</span>}
                  <span className={s.tag2}>Tổng đại lý An Cường tại miền Bắc</span>
                </div>
              )}
              <div className={s.bwR}>
                {small.map(({ b, look }) => (
                  <div key={b.slug} className={rv(`${s.bt}${look.lt ? ' ' + s.lt : ''}`)} data-rv data-bt style={v(look.dl ? { '--d': look.d, '--dl': look.dl } : { '--d': look.d })}>
                    {b.logo
                      ? <Image src={b.logo.src} alt={b.name} width={b.logo.w} height={b.logo.h} unoptimized style={v({ '--h': look.h ?? BRAND_LOOK_DEFAULT.h })} />
                      : <span className={s.wt}>{b.name}</span>}
                    {b.caption && <span className={s.cap}>{b.caption}</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : <p className={s.lead}>Danh sách thương hiệu đang cập nhật.</p>}
        </div>
      </section>

      {/* CON NGƯỜI */}
      <section className={`${s.band} ${s.pplB}`} aria-labelledby="t-pp">
        <div className={s.in}>
          <p className={rv(s.kick)} data-rv>Lời từ Ban lãnh đạo</p>
          {leaders?.length ? <Leaders leaders={leaders} /> : <p className={s.lead}>Thông điệp lãnh đạo đang cập nhật.</p>}
          <div className={s.ppl}>
            <div className={rv()} data-rv>
              <p className={s.kick}>Người Ái Linh</p>
              <h2 id="t-pp">Hơn 300 người,<br />chung một cách làm</h2>
              <p className={s.lead}>Mỗi sản phẩm đến tay Quý khách đi qua nhiều bàn tay tận tâm. Mỗi người giữ một phần lời hứa, để Quý khách nhận được trọn vẹn.</p>
              <Link className={s.btn} href={href('tuyen-dung')}>Gia nhập Ái Linh <span aria-hidden="true">→</span></Link>
            </div>
            <div className={rv()} data-rv style={v({ '--d': '.15s' })}>
              <ol className={s.roles}>
                {ROLES.map((r) => <li key={r.b}><b>{r.b}</b><span>{r.s}</span></li>)}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* HAI LỐI ĐI */}
      <section className={s.duo} aria-label="Bước tiếp theo">
        <Link className={s.door} href={href('lien-he', 'callback')}>
          <Image src="/img/ailinh-slide-1.jpg" alt="" fill sizes="(max-width:980px) 100vw, 50vw" />
          <div className={s.t}><small>Dành cho gia chủ</small><h3>Đến tận nơi,<br />chạm tận tay</h3>
            <p>Showroom 6 tầng, hơn 5.000 m² tại đường Lạc Long Quân, Bắc Ninh.</p><span className={s.btn}>Đặt lịch tham quan <span aria-hidden="true">→</span></span></div>
        </Link>
        <Link className={s.door} href={href('cong-doi-tac')}>
          <Image src="/img/ailinh-slide-2.jpg" alt="" fill sizes="(max-width:980px) 100vw, 50vw" />
          <div className={s.t}><small>Dành cho kiến trúc sư, xưởng và đại lý</small><h3>Cùng làm nên<br />những không gian đẹp</h3>
            <p>Giá theo cấp đối tác, tồn kho và đơn hàng trong một cổng.</p><span className={`${s.btn} ${s.gh}`}>Vào Cổng Đối tác <span aria-hidden="true">→</span></span></div>
        </Link>
      </section>
    </RevealRoot>
  );
}

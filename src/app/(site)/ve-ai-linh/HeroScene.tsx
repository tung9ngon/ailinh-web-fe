// Cảnh động ở hero (Về Ái Linh, Liên hệ): toà nhà thật (tách nền từ ailinh-toa-nha.jpg) đi qua sáng → chiều → tối trong 40 s,
// mây trôi, đèn bật dần từng tầng, xe chạy ngang. Thuần CSS; giảm chuyển động thì đứng yên lúc lên đèn.
import Image from 'next/image';
import s from './hero-scene.module.css';

const DIR = '/img/ve-ai-linh';
const SIZES = '(max-aspect-ratio:3/2) 230vw, 110vw';
const BOX = { width: 3229, height: 1381, sizes: SIZES };
const LIGHTS = [s.lobby, s.sign, s.f2, s.f3, s.f4, s.f5, s.lamp]; // lamp cuối: cộng sáng vào mép trái các tầng

// Xe: mỗi xe một ảnh ngày, một ảnh đêm chồng lên nhau. Số là giây xuất phát trong vòng của làn.
const SIZE = { sedan: { width: 973, height: 298 }, suv: { width: 938, height: 354 }, gt: { width: 915, height: 269 } };
type CarName = `${keyof typeof SIZE}-${string}`;
const NEAR: [CarName, number][] = [['sedan-trang', 0], ['gt-do', 2.9], ['suv-vang', 6.8], ['sedan-xanh', 9.9], ['suv-trang', 14.2], ['gt-bac', 17.4]];
const FAR: [CarName, number][] = [['suv-trang', 1], ['sedan-xanh', 4.6], ['sedan-trang', 8.1], ['suv-vang', 12.8], ['gt-do', 16.4], ['gt-bac', 20.4]];

const Car = ({ name, at }: { name: CarName; at: number }) => {
  const kind = name.split('-')[0] as keyof typeof SIZE;
  const img = { ...SIZE[kind], alt: '', sizes: '(max-aspect-ratio:3/2) 48vw, 24vw', loading: 'eager' as const };
  return (
    <div className={s.run} style={{ animationDelay: `${-at}s` }}>
      <div className={`${s.car} ${s[kind]}`}>
        <Image {...img} src={`${DIR}/xe-${name}-ngay.webp`} />
        <Image {...img} src={`${DIR}/xe-${name}-dem.webp`} className={s.carNight} />
        <i className={s.beam} /><i className={s.tail} />
      </div>
    </div>
  );
};

export default function HeroScene() {
  return (
    <div className={s.scene}>
      <div className={`${s.sky} ${s.day}`} />
      <div className={`${s.sky} ${s.dusk}`} />
      <div className={`${s.sky} ${s.night}`}><i className={s.stars} /></div>
      <div className={`${s.clouds} ${s.far}`}><i className={s.cDay} /><i className={s.cDusk} /></div>
      <div className={`${s.clouds} ${s.near}`}><i className={s.cDay} /><i className={s.cDusk} /></div>

      <Image className={s.box} src={`${DIR}/nha-ngay.webp`} alt="Toà nhà showroom Ái Linh tại Bắc Ninh" {...BOX} priority />
      <Image className={`${s.box} ${s.bNight}`} src={`${DIR}/nha-dem.webp`} alt="" {...BOX} loading="eager" />
      <div className={s.golden} />
      <div className={`${s.box} ${s.lights}`}>
        {LIGHTS.map((c) => <Image key={c} className={c} src={`${DIR}/anh-den.webp`} alt="" {...BOX} loading="eager" />)}
      </div>

      <div className={`${s.box} ${s.road}`}>
        <div className={`${s.lane} ${s.laneFar}`}>{FAR.map(([name, at]) => <Car key={at} name={name} at={at} />)}</div>
        <div className={`${s.lane} ${s.laneNear}`}>{NEAR.map(([name, at]) => <Car key={at} name={name} at={at} />)}</div>
      </div>
    </div>
  );
}

// Cảnh động ở hero: toà nhà thật (tách nền từ ailinh-toa-nha.jpg) đi qua sáng → chiều → tối trong 40 s,
// mây trôi, đèn bật dần từng tầng, xe chạy ngang. Thuần CSS; giảm chuyển động thì đứng yên lúc lên đèn.
import Image from 'next/image';
import s from './hero-scene.module.css';

const DIR = '/img/ve-ai-linh';
const SIZES = '(max-aspect-ratio:3/2) 230vw, 110vw';
const BOX = { width: 3229, height: 1381, sizes: SIZES };
const LIGHTS = [s.lobby, s.sign, s.f2, s.f3, s.f4, s.f5, s.lamp]; // lamp cuối: cộng sáng vào mép trái các tầng
const CARS = {
  sedan: { src: `${DIR}/xe-con.webp`, width: 810, height: 258 },
  suv: { src: `${DIR}/xe-gam-cao.webp`, width: 810, height: 294 },
};

const Car = ({ kind }: { kind: keyof typeof CARS }) => (
  <div className={`${s.run} ${s[kind]}`}>
    <div className={s.car}>
      <Image {...CARS[kind]} alt="" sizes="30vw" />
      <i className={s.beam} /><i className={s.tail} />
    </div>
  </div>
);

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
        <div className={`${s.lane} ${s.laneFar}`}><Car kind="sedan" /><Car kind="suv" /></div>
        <div className={`${s.lane} ${s.laneNear}`}><Car kind="sedan" /><Car kind="suv" /></div>
      </div>
    </div>
  );
}
